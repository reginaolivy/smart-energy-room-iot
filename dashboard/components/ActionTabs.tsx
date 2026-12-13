"use client";

import { useState } from "react";
import { ControlPanel } from "@/components/ControlPanel";
import { DemoPanel } from "@/components/DemoPanel";
import { SettingsPanel } from "@/components/SettingsPanel";
import { Telemetry } from "@/lib/types";

type TabId = "control" | "settings" | "demo";

interface ActionTabsProps {
  data: Telemetry;
  disabled: boolean;
  onSetAutoMode: (auto: boolean) => void;
  onManualControl: (
    relay: boolean,
    acOn: boolean,
    fanPct: number,
    lightPct: number
  ) => void;
  onSaveConfig: (config: {
    tempThresh: number;
    lightThresh: number;
    idleSec: number;
    graceSec: number;
  }) => void;
  onSetDemoMode: (enabled: boolean) => void;
}

const TABS: { id: TabId; label: string }[] = [
  { id: "control", label: "Kontrol" },
  { id: "settings", label: "Pengaturan" },
  { id: "demo", label: "Demo" },
];

export function ActionTabs({
  data,
  disabled,
  onSetAutoMode,
  onManualControl,
  onSaveConfig,
  onSetDemoMode,
}: ActionTabsProps) {
  const [activeTab, setActiveTab] = useState<TabId>("control");

  return (
    <section className="rounded-xl border border-zinc-200 bg-white">
      <div
        role="tablist"
        aria-label="Panel Kontrol dan Pengaturan"
        className="flex border-b border-zinc-200 px-3 pt-2"
      >
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`border-b-2 px-4 py-2.5 text-sm font-medium transition-colors duration-150 ${
                isActive
                  ? "border-zinc-900 text-zinc-900"
                  : "border-transparent text-zinc-500 hover:text-zinc-900"
              }`}
            >
              {tab.label}
              {tab.id === "demo" && data.demoMode && (
                <span className="ml-2 inline-block h-2 w-2 rounded-full bg-amber-500" />
              )}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="p-5">
        {activeTab === "control" && (
          <ControlPanel
            data={data}
            disabled={disabled}
            onSetAutoMode={onSetAutoMode}
            onManualControl={onManualControl}
          />
        )}

        {activeTab === "settings" && (
          <SettingsPanel
            data={data}
            disabled={disabled}
            onSaveConfig={onSaveConfig}
          />
        )}

        {activeTab === "demo" && (
          <DemoPanel
            data={data}
            disabled={disabled}
            onSetDemoMode={onSetDemoMode}
          />
        )}
      </div>
    </section>
  );
}
