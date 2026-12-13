"use client";

import { useState } from "react";
import { Telemetry } from "@/lib/types";

interface SettingsPanelProps {
  data: Telemetry;
  disabled: boolean;
  onSaveConfig: (config: {
    tempThresh: number;
    lightThresh: number;
    idleSec: number;
    graceSec: number;
  }) => void;
}

export function SettingsPanel({
  data,
  disabled,
  onSaveConfig,
}: SettingsPanelProps) {
  const [tempThresh, setTempThresh] = useState(28);
  const [lightThresh, setLightThresh] = useState(40);
  const [idleSec, setIdleSec] = useState(15);
  const [graceSec, setGraceSec] = useState(10);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSaveConfig({ tempThresh, lightThresh, idleSec, graceSec });
      }}
      className="space-y-5"
    >
      <div>
        <h3 className="text-sm font-semibold text-zinc-900">
          Ambang Batas Mode AUTO
        </h3>
        <p className="mt-1 text-xs text-zinc-500">
          Nilai aktif di ESP32 saat ini:{" "}
          <span className="tabular-nums text-zinc-800">
            {data.tempThresh}°C · {data.lightThresh}% cahaya · {data.idleSec}s
            timeout · {data.graceSec}s soft-off
          </span>
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-xs text-zinc-600">
          Ambang Suhu (°C)
          <input
            type="number"
            step="0.5"
            min={16}
            max={45}
            value={tempThresh}
            onChange={(e) => setTempThresh(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm tabular-nums text-zinc-900 focus:border-zinc-900 focus:outline-none"
          />
        </label>

        <label className="block text-xs text-zinc-600">
          Ambang Cahaya Redup (%)
          <input
            type="number"
            min={1}
            max={100}
            value={lightThresh}
            onChange={(e) => setLightThresh(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm tabular-nums text-zinc-900 focus:border-zinc-900 focus:outline-none"
          />
        </label>

        <label className="block text-xs text-zinc-600">
          Timeout PIR Idle (detik)
          <input
            type="number"
            min={1}
            max={3600}
            value={idleSec}
            onChange={(e) => setIdleSec(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm tabular-nums text-zinc-900 focus:border-zinc-900 focus:outline-none"
          />
        </label>

        <label className="block text-xs text-zinc-600">
          Masa Tenggang Soft-Off (detik)
          <input
            type="number"
            min={1}
            max={600}
            value={graceSec}
            onChange={(e) => setGraceSec(Number(e.target.value))}
            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm tabular-nums text-zinc-900 focus:border-zinc-900 focus:outline-none"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={disabled}
        className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-zinc-800 disabled:opacity-40"
      >
        Terapkan Pengaturan ke ESP32
      </button>
    </form>
  );
}
