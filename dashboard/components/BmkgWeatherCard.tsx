"use client";

import { useEffect, useState } from "react";

interface BmkgData {
  wilayah: string;
  suhuLuar: number | null;
  kelembapanLuar: number | null;
  kondisi: string;
  waktuPrakiraan: string;
  sumber: string;
}

export default function BmkgWeatherCard({ indoorTemp }: { indoorTemp?: number }) {
  const [data, setData] = useState<BmkgData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/bmkg")
      .then((res) => res.json())
      .then((result) => {
        if (!result.error) setData(result);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="rounded-xl border border-slate-700 bg-slate-900/60 p-4 text-sm text-slate-400">
        Memuat data cuaca BMKG...
      </div>
    );
  }

  if (!data) return null;

  const selisihSuhu =
    indoorTemp !== undefined && data.suhuLuar !== null
      ? (data.suhuLuar - indoorTemp).toFixed(1)
      : null;

  return (
    <div className="rounded-xl border border-sky-500/30 bg-slate-900/70 p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-sky-400">
            Cuaca Luar Ruangan (API Eksternal)
          </p>
          <h3 className="text-base font-semibold text-white">{data.wilayah}</h3>
        </div>
        <span className="rounded-full bg-sky-500/10 px-3 py-1 text-xs font-medium text-sky-300">
          {data.kondisi}
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <div className="rounded-lg bg-slate-800/80 p-3">
          <p className="text-xs text-slate-400">Suhu Luar (BMKG)</p>
          <p className="text-xl font-bold text-white">{data.suhuLuar ?? "--"} °C</p>
        </div>
        <div className="rounded-lg bg-slate-800/80 p-3">
          <p className="text-xs text-slate-400">Kelembapan Luar</p>
          <p className="text-xl font-bold text-white">{data.kelembapanLuar ?? "--"} %</p>
        </div>
      </div>

      {selisihSuhu !== null && (
        <p className="mt-3 text-xs text-slate-300">
          Selisih suhu luar terhadap ruangan:{" "}
          <span className="font-semibold text-sky-300">
            {Number(selisihSuhu) >= 0 ? `+${selisihSuhu}` : selisihSuhu} °C
          </span>
        </p>
      )}

      <p className="mt-2 text-[11px] text-slate-500">
        {data.sumber} • Update: {data.waktuPrakiraan}
      </p>
    </div>
  );
}