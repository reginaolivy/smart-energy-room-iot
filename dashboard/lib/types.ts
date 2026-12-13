// Format JSON telemetri yang dikirim oleh sisbedFirmware.ino (buildTelemetryJSON)
export interface Telemetry {
  // Sensor
  temp: number;
  hum: number;
  light: number;
  motion: boolean;
  voltage: number;
  current: number;
  powerW: number;

  // Energi & Penghematan
  actWh: number;
  baseWh: number;
  savedRp: number;

  // Aktuator & Status
  relay: boolean;
  acOn: boolean;
  fanPct: number;
  lightPct: number;
  occState: 0 | 1 | 2; // 0: Berpenghuni, 1: Peringatan Soft-Off, 2: Kosong

  // Konfigurasi Tersimpan (NVS)
  autoMode: boolean;
  tempThresh: number;
  lightThresh: number;
  idleSec: number;
  graceSec: number;
  demoMode: boolean;
}

export type ConnectionStatus = "disconnected" | "connecting" | "connected";

export const DEFAULT_TELEMETRY: Telemetry = {
  temp: 0,
  hum: 0,
  light: 0,
  motion: false,
  voltage: 0,
  current: 0,
  powerW: 0,
  actWh: 0,
  baseWh: 0,
  savedRp: 0,
  relay: false,
  acOn: false,
  fanPct: 0,
  lightPct: 0,
  occState: 2,
  autoMode: true,
  tempThresh: 28,
  lightThresh: 40,
  idleSec: 15,
  graceSec: 10,
  demoMode: false,
};

export const OCCUPANCY_LABELS: Record<0 | 1 | 2, string> = {
  0: "Berpenghuni",
  1: "Peringatan Soft-Off",
  2: "Kosong",
};
