"use client";

import { Telemetry } from "@/lib/types";

interface EnergyCardProps {
  data: Telemetry;
}

export function EnergyCard({ data }: EnergyCardProps) {
  return (
    <section className="flex flex-col justify-between rounded-xl border border-zinc-200 bg-white">
      <div className="px-5 py-4">
        <h2 className="text-base font-semibold text-zinc-900">
          Daya &amp; Penghematan
        </h2>

        <div className="mt-4">
          <p className="text-xs font-medium text-zinc-500">
            Estimasi Penghematan (Tarif PLN)
          </p>
          <p className="mt-1 font-bold tabular-nums text-3xl text-emerald-700">
            Rp {Math.round(data.savedRp).toLocaleString("id-ID")}
          </p>
          <p className="mt-1 text-xs tabular-nums text-zinc-500">
            Aktual <span className="text-zinc-800">{data.actWh.toFixed(2)} Wh</span>{" "}
            vs Baseline 2W{" "}
            <span className="text-zinc-800">{data.baseWh.toFixed(2)} Wh</span>
          </p>
        </div>
      </div>

      {/* Pembacaan Listrik INA219 */}
      <div className="grid grid-cols-3 divide-x divide-zinc-200 border-t border-zinc-200 bg-zinc-50/70">
        <div className="px-4 py-3">
          <p className="text-xs text-zinc-500">Tegangan</p>
          <p className="mt-0.5 font-semibold tabular-nums text-sm text-zinc-900">
            {data.voltage.toFixed(2)} V
          </p>
        </div>
        <div className="px-4 py-3">
          <p className="text-xs text-zinc-500">Arus</p>
          <p className="mt-0.5 font-semibold tabular-nums text-sm text-zinc-900">
            {data.current.toFixed(1)} mA
          </p>
        </div>
        <div className="px-4 py-3">
          <p className="text-xs text-zinc-500">Daya Beban</p>
          <p className="mt-0.5 font-semibold tabular-nums text-sm text-zinc-900">
            {data.powerW.toFixed(2)} W
          </p>
        </div>
      </div>
    </section>
  );
}
