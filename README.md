# Smart Energy Room — Sistem Regulasi & Monitoring Energi Ruangan Berbasis IoT

Sistem otomasi dan pemantauan konsumsi energi ruangan berbasis **ESP32** dan **Next.js Web Dashboard**. Proyek ini mengintegrasikan pembacaan sensor lingkungan dalam ruangan secara *real-time* melalui protokol **WebSocket** serta data prakiraan cuaca luar ruangan dari **API Terbuka BMKG** untuk mendukung efisiensi penggunaan pendingin ruangan (AC/kipas) dan pencahayaan.

---

## Fitur Utama

* **Otomatisasi Hemat Energi (*Auto Mode*):** Mengatur kecepatan kipas DC (PWM 1000 Hz), status AC, dan intensitas lampu ruangan secara otomatis berdasarkan deteksi keberadaan penghuni (sensor PIR), suhu/kelembapan ruangan (AHT10), dan cahaya alami (LDR).
* **Monitoring Daya & Biaya Listrik *Real-Time*:** Mengukur tegangan, arus, konsumsi daya (Watt), dan akumulasi energi secara langsung menggunakan sensor **INA219**.
* **Integrasi API Eksternal (Data Terbuka BMKG):** Menampilkan kondisi cuaca, suhu, dan kelembapan luar ruangan secara *real-time* (wilayah Kel. Srengseng Sawah, Jakarta Selatan) melalui Next.js API Route proxy untuk dibandingkan dengan kondisi suhu di dalam ruangan.
* **Kontrol Manual & Mode Demo (*Manual & Demo Mode*):** Mendukung kendali aktuator langsung dari antarmuka web maupun simulasi data sensor tanpa perangkat keras terhubung.
* **Proteksi Stabilitas Daya Perangkat Keras:** Dilengkapi *Bulk Decoupling Capacitor* (`1000 µF / 16V`) pada jalur daya 5V untuk meredam lonjakan arus awal (*inrush current*) motor kipas agar suplai tegangan relay dan mikrokontroler tetap stabil.

---

## Arsitektur & Struktur Repository

```text
smart-energy-room/
├── firmware/                  # Kode sumber mikrokontroler ESP32 (Arduino C++)
│   └── sisbedFirmware.ino
└── dashboard/                 # Aplikasi web dashboard (Next.js + TypeScript)
    ├── app/
    │   ├── api/bmkg/route.ts  # Server proxy API Prakiraan Cuaca Resmi BMKG
    │   └── page.tsx           # Halaman utama monitoring & kontrol ruangan
    ├── components/            # Komponen UI (SensorCards, EnergyCard, BmkgWeatherCard, ActionTabs)
    ├── hooks/                 # Custom hook koneksi WebSocket ke ESP32
    └── package.json
```
This repository only exist for personal college assignment only. Do not use/duplicate this repository as it still has a large space for improvement
