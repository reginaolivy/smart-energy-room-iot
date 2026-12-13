"use client";

import { ConnectionStatus } from "@/lib/types";

interface ConnectionBarProps {
  ip: string;
  onIpChange: (value: string) => void;
  status: ConnectionStatus;
  demoMode: boolean;
  error: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
}

const STATUS_META: Record<
  ConnectionStatus,
  { label: string; dotClass: string; textClass: string }
> = {
  connected: {
    label: "Terhubung",
    dotClass: "bg-emerald-500",
    textClass: "text-zinc-700",
  },
  connecting: {
    label: "Menghubungkan...",
    dotClass: "bg-amber-500 animate-pulse",
    textClass: "text-zinc-600",
  },
  disconnected: {
    label: "Terputus",
    dotClass: "bg-zinc-400",
    textClass: "text-zinc-500",
  },
};

export function ConnectionBar({
  ip,
  onIpChange,
  status,
  demoMode,
  error,
  onConnect,
  onDisconnect,
}: ConnectionBarProps) {
  const isConnected = status === "connected";
  const isConnecting = status === "connecting";
  const meta = STATUS_META[status];

  return (
    <header className="border-b border-zinc-200 pb-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900">
              Smart Energy Room
            </h1>

            <span
              className={`inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-2.5 py-0.5 text-xs font-medium ${meta.textClass}`}
            >
              <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
              {meta.label}
            </span>

            {demoMode && isConnected && (
              <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                Mode Demo
              </span>
            )}
          </div>

          <p className="mt-1 text-sm text-zinc-500">
            {isConnected
              ? `Terhubung ke ESP32 melalui ws://${ip}:81`
              : "Masukkan IP lokal ESP32 di jaringan Wi-Fi yang sama."}
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (isConnected) {
              onDisconnect();
            } else {
              onConnect();
            }
          }}
          className="flex flex-wrap items-center gap-2"
        >
          <label htmlFor="esp32-ip" className="sr-only">
            Alamat IP ESP32
          </label>
          <div className="flex items-center rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm focus-within:border-zinc-900">
            <span className="select-none font-mono text-xs text-zinc-400">
              ws://
            </span>
            <input
              id="esp32-ip"
              type="text"
              value={ip}
              onChange={(e) => onIpChange(e.target.value)}
              placeholder="192.168.43.100"
              disabled={isConnected}
              className="w-36 bg-transparent px-1 font-mono text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none disabled:opacity-60"
            />
            <span className="select-none font-mono text-xs text-zinc-400">
              :81
            </span>
          </div>

          {isConnected ? (
            <button
              type="submit"
              className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition-colors duration-150 hover:bg-zinc-100"
            >
              Putuskan
            </button>
          ) : (
            <button
              type="submit"
              disabled={isConnecting}
              className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-zinc-800 disabled:opacity-50"
            >
              {isConnecting ? "Menghubungkan..." : "Hubungkan"}
            </button>
          )}
        </form>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-sm text-rose-700"
        >
          {error}
        </p>
      )}
    </header>
  );
}
