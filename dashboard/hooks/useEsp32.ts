"use client";

import { useEffect, useRef, useState } from "react";
import {
  ConnectionStatus,
  DEFAULT_TELEMETRY,
  Telemetry,
} from "@/lib/types";

export function useEsp32(initialIp = "192.168.43.100") {
  const [ip, setIp] = useState(initialIp);
  const [status, setStatus] = useState<ConnectionStatus>("disconnected");
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<Telemetry>(DEFAULT_TELEMETRY);

  const wsRef = useRef<WebSocket | null>(null);

  // Tutup WebSocket saat halaman ditutup
  useEffect(() => {
    return () => {
      wsRef.current?.close();
    };
  }, []);

  function connect() {
    const cleanIp = ip.trim();
    if (!cleanIp) {
      setError("Masukkan alamat IP ESP32 terlebih dahulu.");
      return;
    }

    wsRef.current?.close();
    setError(null);
    setStatus("connecting");

    const ws = new WebSocket(`ws://${cleanIp}:81`);
    wsRef.current = ws;

    ws.onopen = () => {
      setStatus("connected");
      setError(null);
    };

    ws.onmessage = (event) => {
      try {
        const parsed = JSON.parse(event.data);
        if (parsed && typeof parsed === "object") {
          setData((prev) => ({ ...prev, ...parsed }));
        }
      } catch {
        // Abaikan pesan yang bukan JSON
      }
    };

    ws.onerror = () => {
      setError(
        `Gagal terhubung ke ws://${cleanIp}:81. Pastikan laptop dan ESP32 berada di jaringan Wi-Fi yang sama.`
      );
    };

    ws.onclose = () => {
      setStatus("disconnected");
    };
  }

  function disconnect() {
    wsRef.current?.close();
    wsRef.current = null;
    setStatus("disconnected");
  }

  // Semua perintah ke sisbedFirmware.ino memakai format: { cmd: "<nama>", value: <nilai> }
  function sendValue(cmd: string, value: boolean | number) {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ cmd, value }));
    }
  }

  function setAutoMode(auto: boolean) {
    sendValue("autoMode", auto);
  }

  function sendManualControl(
    relay: boolean,
    acOn: boolean,
    fanPct: number,
    lightPct: number
  ) {
    sendValue("autoMode", false);
    sendValue("relay", relay);
    sendValue("acOn", acOn);
    sendValue("fanPct", fanPct);
    sendValue("lightPct", lightPct);
  }

  function sendConfig(config: {
    tempThresh: number;
    lightThresh: number;
    idleSec: number;
    graceSec: number;
  }) {
    sendValue("tempThresh", config.tempThresh);
    sendValue("lightThresh", config.lightThresh);
    sendValue("idleSec", config.idleSec);
    sendValue("graceSec", config.graceSec);
  }

  function setDemoMode(enabled: boolean) {
    sendValue("demoMode", enabled);
  }

  return {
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
  };
}
