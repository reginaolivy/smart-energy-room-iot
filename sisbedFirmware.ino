#include <WiFi.h>
#include <Wire.h>
#include <time.h>
#include <WebSocketsServer.h>
#include <ArduinoJson.h>
#include <Adafruit_INA219.h>
#include <Adafruit_AHTX0.h>

// ==========================================
// 1. KONFIGURASI WI-FI & WAKTU (NTP WIB)
// ==========================================
const char* WIFI_SSID     = "regina";
const char* WIFI_PASSWORD = "33333333";

const char* NTP_SERVER          = "pool.ntp.org";
const long  GMT_OFFSET_SEC      = 7 * 3600; // WIB (UTC+7)
const int   DAYLIGHT_OFFSET_SEC = 0;

// Jadwal Jam Malam (18:00 malam - 05:59 pagi)
const int NIGHT_START_HOUR = 18;
const int NIGHT_END_HOUR   = 6;

// ==========================================
// 2. DEFINISI PIN PERANGKAT KERAS
// ==========================================
#define SDA_PIN         21
#define SCL_PIN         22
#define PIR_PIN         27
#define LDR_PIN         34
#define RELAY_PIN       26
#define FAN_PWM_PIN     25
#define LED_LAMP_PIN    32
#define LED_STATUS_PIN  33   // LED indikator AC

// ==========================================
// 3. OBJEK SENSOR & WEBSOCKET
// ==========================================
Adafruit_AHTX0 aht;
Adafruit_INA219 ina219;
WebSocketsServer webSocket = WebSocketsServer(81);

bool ahtReady = false;
bool inaReady = false;

// ==========================================
// 4. VARIABEL STATUS & PARAMETER
// ==========================================
bool  autoMode      = true;
bool  relayState    = true;
bool  acOn          = false;
bool  demoMode      = false;

int   fanPct        = 0;       // 0 - 100% bertahap
int   lightPct      = 0;       // 0 - 100% bertahap
float tempThresh    = 28.0;    // Batas suhu (°C)
float lightThresh   = 40.0;    // Batas cahaya (%)

float dayIdleSec    = 15.0;    // Waktu idle siang hari (detik)
float nightIdleSec  = 1800.0;  // Waktu idle malam hari saat tidur: 30 menit (1800 detik)
float activeIdleSec = 15.0;    // Nilai idle yang sedang berlaku
float graceSec      = 10.0;    // Masa tenggang sebelum cut-off (detik)

bool  motion        = false;
int   occState      = 0;       // 0 = terisi, 1 = masa tenggang, 2 = cut-off kosong
float idleCount     = 0.0;
bool  isNightNow    = false;

float temp          = 28.0;
float hum           = 65.0;
float lightPctVal   = 50.0;
float voltage       = 0.0;
float current       = 0.0;
float powerW        = 0.0;
float actWh         = 0.0;
float baseWh        = 0.0;
float savedRp       = 0.0;

const float BASELINE_POWER_W = 2.0;      // Daya baseline tanpa sistem (Watt)
const float TARIFF_PER_KWH   = 1444.70;  // Tarif listrik PLN R1 (Rp/kWh)

unsigned long lastTickTime = 0;
unsigned long lastLogTime  = 0;
const unsigned long TICK_MS = 500;       // Update tiap 0.5 detik

// ==========================================
// 5. FUNGSI CEK JAM MALAM (NTP)
// ==========================================
bool checkNightTime(String &timeStr) {
  struct tm timeinfo;
  if (!getLocalTime(&timeinfo, 10)) {
    timeStr = "Belum sinkron NTP";
    return false;
  }

  char buf[16];
  strftime(buf, sizeof(buf), "%H:%M:%S", &timeinfo);
  timeStr = String(buf);

  int hour = timeinfo.tm_hour;
  return (hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR);
}

// ==========================================
// 6. HANDLER PERINTAH DARI DASHBOARD WEB
// ==========================================
void onWebSocketEvent(uint8_t num, WStype_t type, uint8_t* payload, size_t length) {
  if (type == WStype_t::WStype_CONNECTED) {
    IPAddress ip = webSocket.remoteIP(num);
    Serial.printf("[WS] Dashboard terhubung dari %s\n", ip.toString().c_str());
  } 
  else if (type == WStype_t::WStype_DISCONNECTED) {
    Serial.printf("[WS] Dashboard #%u terputus\n", num);
  } 
  else if (type == WStype_t::WStype_TEXT) {
    StaticJsonDocument<256> doc;
    if (deserializeJson(doc, payload, length)) return;

    const char* cmd = doc["cmd"];
    if (!cmd) return;

    if (strcmp(cmd, "autoMode") == 0) {
      autoMode = doc["value"].as<bool>();
    } else if (strcmp(cmd, "relay") == 0) {
      relayState = doc["value"].as<bool>();
    } else if (strcmp(cmd, "acOn") == 0) {
      acOn = doc["value"].as<bool>();
    } else if (strcmp(cmd, "fanPct") == 0) {
      fanPct = constrain(doc["value"].as<int>(), 0, 100);
    } else if (strcmp(cmd, "lightPct") == 0) {
      lightPct = constrain(doc["value"].as<int>(), 0, 100);
    } else if (strcmp(cmd, "tempThresh") == 0) {
      tempThresh = doc["value"].as<float>();
    } else if (strcmp(cmd, "lightThresh") == 0) {
      lightThresh = doc["value"].as<float>();
    } else if (strcmp(cmd, "idleSec") == 0) {
      float newIdle = max(1.0f, doc["value"].as<float>());
      if (isNightNow) {
        nightIdleSec = newIdle;
      } else {
        dayIdleSec = newIdle;
      }
    } else if (strcmp(cmd, "graceSec") == 0) {
      graceSec = max(1.0f, doc["value"].as<float>());
    } else if (strcmp(cmd, "demoMode") == 0) {
      demoMode = doc["value"].as<bool>();
    }
  }
}

// ==========================================
// 7. PEMBACAAN SENSOR & LOGIKA REGULASI
// ==========================================
void updateSystem(float dtSec) {
  // 1. Baca AHT10 (Suhu & Kelembapan)
  if (ahtReady) {
    sensors_event_t humEvent, tempEvent;
    aht.getEvent(&humEvent, &tempEvent);
    temp = tempEvent.temperature;
    hum  = humEvent.relative_humidity;
  }

  // 2. Baca LDR (konversi ADC 0-4095 ke persen cahaya 0-100%)
  int ldrRaw = analogRead(LDR_PIN);
  lightPctVal = constrain((4095.0 - ldrRaw) / 4095.0 * 100.0, 0.0, 100.0);

  // 3. Cek Waktu (Siang vs Malam) & Tentukan Batas Idle Aktif
  String currentTimeStr;
  isNightNow = checkNightTime(currentTimeStr);
  activeIdleSec = isNightNow ? nightIdleSec : dayIdleSec;

  // 4. Baca PIR & Hitung State Ruangan (occState: 0, 1, 2)
  motion = (digitalRead(PIR_PIN) == HIGH);
  if (motion) {
    idleCount = 0.0;
    occState = 0;
  } else {
    float speedMult = demoMode ? (isNightNow ? 60.0 : 3.0) : 1.0;
    idleCount += dtSec * speedMult;

    if (idleCount < activeIdleSec) {
      occState = 0; // Terisi
    } else if (idleCount < (activeIdleSec + graceSec)) {
      occState = 1; // Masa tenggang
    } else {
      occState = 2; // Cut-off: kosong
    }
  }

  // Log ke Serial Monitor tiap 5 detik
  if (millis() - lastLogTime >= 5000) {
    lastLogTime = millis();
    Serial.printf("[WAKTU] %s WIB | %s | Idle: %.0f/%.0fs | Suhu: %.1f C | AC: %s | Kipas: %d%%\n",
                  currentTimeStr.c_str(),
                  isNightNow ? "MALAM (Sleep Idle 30m)" : "SIANG",
                  idleCount,
                  activeIdleSec,
                  temp,
                  acOn ? "ON" : "OFF",
                  relayState ? fanPct : 0);
  }

  // 5. Regulasi Otomatis Aktuator Berbasis Sensor + Waktu
  if (autoMode) {
    relayState = (occState != 2);

    if (!relayState) {
      acOn   = false;
      fanPct = 0;
    } else if (isNightNow) {
      // JAM MALAM (18:00 - 05:59): Kipas mati total, AC aktif jika suhu >= batas
      fanPct = 0;
      acOn   = (temp >= tempThresh);
    } else {
      // JAM SIANG (06:00 - 17:59): AC mati total, Kipas mengatur kecepatan bertahap
      acOn = false;
      if (temp >= (tempThresh - 2.0)) {
        float rawFan = (temp - (tempThresh - 2.0)) * 20.0;
        fanPct = constrain((int)(round(rawFan / 5.0) * 5), 35, 100);
      } else {
        fanPct = 0;
      }
    }

    // Regulasi Lampu mengikuti cahaya ruangan (LDR) saat ruangan terisi
    if (relayState && lightPctVal < lightThresh) {
      float rawLight = (lightThresh - lightPctVal) * 2.5 + 20.0;
      lightPct = constrain((int)(round(rawLight / 5.0) * 5), 0, 100);
    } else {
      lightPct = 0;
    }
  }

  // 6. Eksekusi Pin Fisik
  digitalWrite(RELAY_PIN, relayState ? HIGH : LOW);
  digitalWrite(LED_STATUS_PIN, (relayState && acOn) ? HIGH : LOW);

  // Konversi 1-100% ke PWM 90-255 (minimum 90 agar torsi awal motor tetap kuat)
  int pwmFanVal  = (relayState && fanPct > 0) ? map(fanPct, 1, 100, 90, 255) : 0;
  int pwmLampVal = (lightPct > 0) ? map(lightPct, 1, 100, 20, 255) : 0;
  ledcWrite(FAN_PWM_PIN, pwmFanVal);
  ledcWrite(LED_LAMP_PIN, pwmLampVal);

  // 7. Baca INA219 (Tegangan, Arus, Daya & Penghematan Energi)
  if (inaReady) {
    voltage = ina219.getBusVoltage_V();
    current = max(0.0f, ina219.getCurrent_mA());
    powerW  = max(0.0f, ina219.getPower_mW() / 1000.0f);
  }

  float energyMult = demoMode ? 40.0 : 1.0;
  float dtHours = (dtSec / 3600.0) * energyMult;
  actWh  += powerW * dtHours;
  baseWh += BASELINE_POWER_W * dtHours;
  savedRp = max(0.0f, ((baseWh - actWh) / 1000.0f) * TARIFF_PER_KWH);
}

void broadcastTelemetry() {
  StaticJsonDocument<512> doc;
  doc["temp"]        = round(temp * 10.0) / 10.0;
  doc["hum"]         = round(hum * 10.0) / 10.0;
  doc["light"]       = round(lightPctVal * 10.0) / 10.0;
  doc["motion"]      = motion;
  doc["voltage"]     = round(voltage * 100.0) / 100.0;
  doc["current"]     = round(current * 10.0) / 10.0;
  doc["powerW"]      = round(powerW * 100.0) / 100.0;
  doc["actWh"]       = round(actWh * 100.0) / 100.0;
  doc["baseWh"]      = round(baseWh * 100.0) / 100.0;
  doc["savedRp"]     = round(savedRp);
  doc["relay"]       = relayState;
  doc["acOn"]        = acOn;
  doc["fanPct"]      = (relayState ? fanPct : 0);
  doc["lightPct"]    = lightPct;
  doc["occState"]    = occState;
  doc["autoMode"]    = autoMode;
  doc["tempThresh"]  = tempThresh;
  doc["lightThresh"] = lightThresh;
  doc["idleSec"]     = activeIdleSec;
  doc["graceSec"]    = graceSec;
  doc["demoMode"]    = demoMode;

  String output;
  serializeJson(doc, output);
  webSocket.broadcastTXT(output);
}

// ==========================================
// 8. SETUP & LOOP UTAMA
// ==========================================
void setup() {
  Serial.begin(115200);
  delay(500);
  Serial.println("\n--- [1] BOOT OK, INISIALISASI PIN & SENSOR ---");

  pinMode(PIR_PIN, INPUT_PULLDOWN);
  pinMode(LDR_PIN, INPUT);
  pinMode(RELAY_PIN, OUTPUT);
  pinMode(LED_STATUS_PIN, OUTPUT);

  digitalWrite(RELAY_PIN, LOW);
  digitalWrite(LED_STATUS_PIN, LOW);

  // Frekuensi PWM kipas 1000 Hz (1 kHz) agar responsif pada MOSFET D4184
  ledcAttach(FAN_PWM_PIN, 1000, 8);
  ledcAttach(LED_LAMP_PIN, 5000, 8);
  ledcWrite(FAN_PWM_PIN, 0);
  ledcWrite(LED_LAMP_PIN, 0);

  Wire.begin(SDA_PIN, SCL_PIN);
  if (aht.begin()) {
    ahtReady = true;
    Serial.println("[SENSOR] AHT10 OK");
  }
  if (ina219.begin()) {
    inaReady = true;
    Serial.println("[SENSOR] INA219 OK");
  }

  Serial.println("--- [2] MENGHUBUNGKAN WI-FI ---");
  WiFi.disconnect(true);
  delay(200);
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  WiFi.setTxPower(WIFI_POWER_8_5dBm);

  int retry = 0;
  while (WiFi.status() != WL_CONNECTED && retry < 20) {
    delay(1000);
    Serial.print("Status WiFi: ");
    Serial.println(WiFi.status());
    retry++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.print("IP Address ESP32 : ");
    Serial.println(WiFi.localIP());

    configTime(GMT_OFFSET_SEC, DAYLIGHT_OFFSET_SEC, NTP_SERVER, "time.nist.gov");
    Serial.println("[NTP] Sinkronisasi waktu WIB dimulai...");
  }

  webSocket.begin();
  webSocket.onEvent(onWebSocketEvent);
  lastTickTime = millis();
}

void loop() {
  webSocket.loop();

  unsigned long now = millis();
  if (now - lastTickTime >= TICK_MS) {
    float dtSec = (now - lastTickTime) / 1000.0;
    lastTickTime = now;
    updateSystem(dtSec);
    broadcastTelemetry();
  }
}