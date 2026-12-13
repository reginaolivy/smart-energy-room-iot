"use client";

import { useState } from "react";
import { Telemetry } from "@/lib/types";

interface ControlPanelProps {
  data: Telemetry;
  disabled: boolean;
  onSetAutoMode: (auto: boolean) => void;
  onManualControl: (
    relay: boolean,
    acOn: boolean,
    fanPct: number,
    lightPct: number
  ) => void;
}

export function ControlPanel({
  data,
  disabled,
  onSetAutoMode,
  onManualControl,
}: ControlPanelProps) {
  const [relay, setRelay] = useState(true);
  const [acOn, setAcOn] = useState(false);
  const [fanPct, setFanPct] = useState(0);
  const [lightPct, setLightPct] = useState(0);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Kolom Kiri: Pilihan Mode Operasi */}
      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">
            Mode Operasi Sistem
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            Mode AUTO mengatur kipas, indikator AC, dan lampu secara otomatis
            dari sensor. Mode MANUAL memberi kendali penuh dari dashboard.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-zinc-200 bg-zinc-100 p-1">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSetAutoMode(true)}
            className={`rounded-md px-4 py-1.5 text-xs font-medium transition-colors duration-150 disabled:opacity-40 ${
              data.autoMode
                ? "bg-zinc-900 text-white"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            AUTO (Otomatis)
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onSetAutoMode(false)}
            className={`rounded-md px-4 py-1.5 text-xs font-medium transition-colors duration-150 disabled:opacity-40 ${
              !data.autoMode
                ? "bg-zinc-900 text-white"
                : "text-zinc-600 hover:text-zinc-900"
            }`}
          >
            MANUAL (Override)
          </button>
        </div>

        {/* Status output saat ini */}
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-zinc-200 pt-4 text-xs">
          <div>
            <dt className="text-zinc-500">Master Relay</dt>
            <dd className="mt-0.5 font-semibold text-zinc-900">
              {data.relay ? "ON (Daya Aktif)" : "OFF (Cut-off)"}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500">Indikator AC</dt>
            <dd className="mt-0.5 font-semibold text-zinc-900">
              {data.acOn ? "ON" : "Standby / OFF"}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500">Output Kipas (PWM)</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-zinc-900">
              {data.fanPct}%
            </dd>
          </div>
          <div>
            <dt className="text-zinc-500">Output Lampu (PWM)</dt>
            <dd className="mt-0.5 font-semibold tabular-nums text-zinc-900">
              {data.lightPct}%
            </dd>
          </div>
        </dl>
      </div>

      {/* Kolom Kanan: Form Override Manual */}
      <div className="space-y-4 border-t border-zinc-200 pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
        <div>
          <h3 className="text-sm font-semibold text-zinc-900">
            Kontrol Manual Aktuator
          </h3>
          <p className="mt-1 text-xs text-zinc-500">
            Menekan tombol terapkan akan otomatis memindahkan ESP32 ke mode
            MANUAL.
          </p>
        </div>

        <label className="flex items-center justify-between text-sm text-zinc-700">
          <span>Master Relay (Jalur 5V)</span>
          <input
            type="checkbox"
            checked={relay}
            onChange={(e) => setRelay(e.target.checked)}
            className="h-4 w-4 accent-zinc-900"
          />
        </label>

        <label className="flex items-center justify-between text-sm text-zinc-700">
          <span>Nyalakan Indikator AC</span>
          <input
            type="checkbox"
            checked={acOn}
            onChange={(e) => setAcOn(e.target.checked)}
            className="h-4 w-4 accent-zinc-900"
          />
        </label>

        <label className="block">
          <div className="flex justify-between text-xs text-zinc-500">
            <span>Kecepatan Kipas (PWM)</span>
            <span className="font-semibold tabular-nums text-zinc-900">
              {fanPct}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={fanPct}
            onChange={(e) => setFanPct(Number(e.target.value))}
            className="mt-2 w-full"
          />
        </label>

        <label className="block">
          <div className="flex justify-between text-xs text-zinc-500">
            <span>Kecerahan Lampu (PWM)</span>
            <span className="font-semibold tabular-nums text-zinc-900">
              {lightPct}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={lightPct}
            onChange={(e) => setLightPct(Number(e.target.value))}
            className="mt-2 w-full"
          />
        </label>

        <button
          type="button"
          disabled={disabled}
          onClick={() => onManualControl(relay, acOn, fanPct, lightPct)}
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-zinc-800 disabled:opacity-40"
        >
          Terapkan Kontrol Manual
        </button>
      </div>
    </div>
  );
}
