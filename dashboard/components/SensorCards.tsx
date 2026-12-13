"use client";

import { OCCUPANCY_LABELS, Telemetry } from "@/lib/types";

interface SensorCardsProps {
  data: Telemetry;
}

export function SensorCards({ data }: SensorCardsProps) {
  const occStyle =
    data.occState === 0
      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
      : data.occState === 1
        ? "border-amber-200 bg-amber-50 text-amber-800"
        : "border-zinc-200 bg-zinc-100 text-zinc-600";

  return (
    <section className="rounded-xl border border-zinc-200 bg-white">
      {/* Baris Atas: Status Okupansi & Mode */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-zinc-900">
            Kondisi Ruangan
          </h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            Sensor PIR: {data.motion ? "Gerakan terdeteksi" : "Tidak ada gerakan"}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${occStyle}`}
          >
            {OCCUPANCY_LABELS[data.occState] ?? "Tidak diketahui"}
          </span>
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
            {data.autoMode ? "AUTO" : "MANUAL"}
          </span>
        </div>
      </div>

      {/* Baris Tengah: 3 Metrik Lingkungan */}
      <div className="grid grid-cols-1 divide-y divide-zinc-200 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        <div className="px-5 py-5">
          <p className="text-xs font-medium text-zinc-500">Suhu (AHT10)</p>
          <p className="mt-2 font-semibold tabular-nums text-3xl text-zinc-900">
            {data.temp.toFixed(1)}
            <span className="ml-1 text-base font-normal text-zinc-400">°C</span>
          </p>
          <p className="mt-1.5 text-xs text-zinc-500">
            Ambang aktif: {data.tempThresh} °C
          </p>
        </div>

        <div className="px-5 py-5">
          <p className="text-xs font-medium text-zinc-500">
            Kelembapan (AHT10)
          </p>
          <p className="mt-2 font-semibold tabular-nums text-3xl text-zinc-900">
            {data.hum.toFixed(1)}
            <span className="ml-1 text-base font-normal text-zinc-400">%</span>
          </p>
          <p className="mt-1.5 text-xs text-zinc-500">Kelembapan relatif</p>
        </div>

        <div className="px-5 py-5">
          <p className="text-xs font-medium text-zinc-500">
            Cahaya Alami (LDR)
          </p>
          <p className="mt-2 font-semibold tabular-nums text-3xl text-zinc-900">
            {data.light.toFixed(1)}
            <span className="ml-1 text-base font-normal text-zinc-400">%</span>
          </p>
          <p className="mt-1.5 text-xs text-zinc-500">
            Ambang redup: {data.lightThresh}%
          </p>
        </div>
      </div>

      {/* Baris Bawah: Status Aktuator Real-Time */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-zinc-200 bg-zinc-50/70 px-5 py-3 text-xs text-zinc-500">
        <span>
          Relay:{" "}
          <strong className={data.relay ? "text-zinc-900" : "text-zinc-400"}>
            {data.relay ? "ON" : "OFF"}
          </strong>
        </span>
        <span>
          Indikator AC:{" "}
          <strong className={data.acOn ? "text-zinc-900" : "text-zinc-400"}>
            {data.acOn ? "ON" : "OFF"}
          </strong>
        </span>
        <span className="tabular-nums">
          Kipas PWM: <strong className="text-zinc-900">{data.fanPct}%</strong>
        </span>
        <span className="tabular-nums">
          Lampu PWM: <strong className="text-zinc-900">{data.lightPct}%</strong>
        </span>
      </div>
    </section>
  );
}
