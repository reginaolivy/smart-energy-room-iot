"use client";

import { ActionTabs } from "@/components/ActionTabs";
import BmkgWeatherCard from "@/components/BmkgWeatherCard";
import { ConnectionBar } from "@/components/ConnectionBar";
import { EnergyCard } from "@/components/EnergyCard";
import { SensorCards } from "@/components/SensorCards";
import { useEsp32 } from "@/hooks/useEsp32";

export default function HomePage() {
  const {
    ip,
    setIp,
    status,
    error,
    data,
    connect,
    disconnect,
    setAutoMode,
    sendManualControl,
    sendConfig,
    setDemoMode,
  } = useEsp32();

  const isDisconnected = status !== "connected";

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <ConnectionBar
        ip={ip}
        onIpChange={setIp}
        status={status}
        demoMode={data.demoMode}
        error={error}
        onConnect={connect}
        onDisconnect={disconnect}
      />

      {/* Bagian Atas: Monitoring selalu terlihat (asimetris 7/5 di laptop) */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <SensorCards data={data} />
        </div>
        <div className="lg:col-span-5">
          <EnergyCard data={data} />
        </div>
      </div>

      {/* Bagian Tengah: API Eksternal Prakiraan Cuaca Resmi BMKG */}
      <BmkgWeatherCard />

      {/* Bagian Bawah: Panel Aksi Ringkas dengan Tab */}
      <ActionTabs
        data={data}
        disabled={isDisconnected}
        onSetAutoMode={setAutoMode}
        onManualControl={sendManualControl}
        onSaveConfig={sendConfig}
        onSetDemoMode={setDemoMode}
      />
    </main>
  );
}