"use client";

import { Telemetry } from "@/lib/types";

interface DemoPanelProps {
  data: Telemetry;
  disabled: boolean;
  onSetDemoMode: (enabled: boolean) => void;
}

export function DemoPanel({
  data,
  disabled,
  onSetDemoMode,
}: DemoPanelProps) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="max-w-xl space-y-1.5">
        <h3 className="text-sm font-semibold text-zinc-900">
          Mode Presentasi Cepat (Demo Mode)
        </h3>
        <p className="text-xs leading-relaxed text-zinc-500">
          Saat aktif, sensor fisik tetap dibaca normal, namun ESP32 mempercepat{" "}
          <strong className="text-zinc-800">hitung mundur PIR 3×</strong> dan{" "}
          <strong className="text-zinc-800">
            akumulasi energi &amp; Rupiah 40×
          </strong>{" "}
          agar efek penghematan langsung terlihat saat presentasi.
        </p>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={() => onSetDemoMode(!data.demoMode)}
        className={`shrink-0 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors duration-150 disabled:opacity-40 ${
          data.demoMode
            ? "border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
            : "bg-zinc-900 text-white hover:bg-zinc-800"
        }`}
      >
        {data.demoMode ? "Matikan Mode Demo" : "Aktifkan Mode Demo"}
      </button>
    </div>
  );
}
