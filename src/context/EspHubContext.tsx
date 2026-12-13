"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { INITIAL_DEVICES, WorkspaceDevice } from "@/data/esphub-data";

interface InstallModalTarget {
  boardSlug?: string;
  projectSlug?: string;
}

interface EspHubContextValue {
  devices: WorkspaceDevice[];
  flashDeviceFirmware: (
    deviceId: string,
    firmwareName: string,
    summaryLabel: string,
    sizeBytes?: number,
    newLog?: string
  ) => string;
  rollbackDevice: (deviceId: string, releaseHash: string) => void;
  toggleDeviceMode: (deviceId: string) => void;
  appendDeviceLog: (deviceId: string, logLine: string) => void;
  addVirtualDevice: (boardSlug: string, boardName: string, soc: WorkspaceDevice["soc"]) => WorkspaceDevice;
  connectModalOpen: boolean;
  setConnectModalOpen: (v: boolean) => void;
  skillModalOpen: boolean;
  setSkillModalOpen: (v: boolean) => void;
  installTarget: InstallModalTarget | null;
  setInstallTarget: (v: InstallModalTarget | null) => void;
}

const EspHubContext = createContext<EspHubContextValue | null>(null);

const STORAGE_KEY = "esphub_devices_v1";

export function EspHubProvider({ children }: { children: React.ReactNode }) {
  const [devices, setDevices] = useState<WorkspaceDevice[]>(INITIAL_DEVICES);
  const [hydrated, setHydrated] = useState(false);
  const [connectModalOpen, setConnectModalOpen] = useState(false);
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [installTarget, setInstallTarget] = useState<InstallModalTarget | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as WorkspaceDevice[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setDevices(parsed);
          }
        }
      } catch {
        // ignore storage errors
      } finally {
        setHydrated(true);
      }
    });
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(devices));
    } catch {
      // ignore storage errors
    }
  }, [devices, hydrated]);

  const flashDeviceFirmware = (
    deviceId: string,
    firmwareName: string,
    summaryLabel: string,
    sizeBytes = 1284320,
    newLog?: string
  ) => {
    const hash = Math.random().toString(16).slice(2, 9);
    setDevices((prev) =>
      prev.map((d) => {
        if (d.id !== deviceId) return d;
        const release = {
          hash,
          label: `${firmwareName} @ ${hash} (${summaryLabel})`,
          timestamp: "just now",
          sizeBytes,
        };
        const logEntry =
          newLog ??
          `[${new Date().toISOString().slice(11, 19)}] I (ota) Flashed ${firmwareName} @ ${hash} (${(
            sizeBytes / 1024
          ).toFixed(1)} KB) — verified & booted!`;
        return {
          ...d,
          mode: "app",
          online: true,
          firmwareName,
          firmwareHash: hash,
          releases: [release, ...d.releases].slice(0, 8),
          logs: [...d.logs, logEntry].slice(-40),
        };
      })
    );
    return hash;
  };

  const rollbackDevice = (deviceId: string, releaseHash: string) => {
    setDevices((prev) =>
      prev.map((d) => {
        if (d.id !== deviceId) return d;
        const target = d.releases.find((r) => r.hash === releaseHash);
        if (!target) return d;
        return {
          ...d,
          mode: "app",
          firmwareHash: target.hash,
          logs: [
            ...d.logs,
            `[${new Date().toISOString().slice(11, 19)}] I (ota_rollback) Rolled back to release ${target.hash} (${target.label})`,
          ].slice(-40),
        };
      })
    );
  };

  const toggleDeviceMode = (deviceId: string) => {
    setDevices((prev) =>
      prev.map((d) => {
        if (d.id !== deviceId) return d;
        const nextMode = d.mode === "app" ? "bootloader" : "app";
        return {
          ...d,
          mode: nextMode,
          logs: [
            ...d.logs,
            `[${new Date().toISOString().slice(11, 19)}] I (esphub) Switched role -> ${nextMode}`,
          ].slice(-40),
        };
      })
    );
  };

  const appendDeviceLog = (deviceId: string, logLine: string) => {
    setDevices((prev) =>
      prev.map((d) =>
        d.id === deviceId ? { ...d, logs: [...d.logs, logLine].slice(-40) } : d
      )
    );
  };

  const addVirtualDevice = (
    boardSlug: string,
    boardName: string,
    soc: WorkspaceDevice["soc"]
  ) => {
    const id = `dev_virt_${Date.now().toString(36)}`;
    const slug = `${boardName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Math.floor(10 + Math.random() * 89)}`;
    const created: WorkspaceDevice = {
      id,
      slug,
      name: `${boardName} (Virtual)`,
      boardSlug,
      boardName,
      soc,
      online: true,
      mode: "bootloader",
      ip: `10.24.0.${Math.floor(20 + Math.random() * 200)}`,
      rssi: -48,
      appSlotMb: soc === "ESP32" ? "1.875 MB" : "3.750 MB",
      firmwareName: "esphub-bootloader",
      firmwareHash: "boot142",
      publicUrl: `https://${slug}.esphub.sh`,
      isVirtual: true,
      releases: [
        { hash: "boot142", label: "esphub-bootloader v1.4.2", timestamp: "just now", sizeBytes: 512000 },
      ],
      logs: [
        `[${new Date().toISOString().slice(11, 19)}] I (virtual_esp32) Virtual ${boardName} provisioned in EspHub Bootloader mode`,
      ],
    };
    setDevices((prev) => [created, ...prev]);
    return created;
  };

  return (
    <EspHubContext.Provider
      value={{
        devices,
        flashDeviceFirmware,
        rollbackDevice,
        toggleDeviceMode,
        appendDeviceLog,
        addVirtualDevice,
        connectModalOpen,
        setConnectModalOpen,
        skillModalOpen,
        setSkillModalOpen,
        installTarget,
        setInstallTarget,
      }}
    >
      {children}
    </EspHubContext.Provider>
  );
}

export function useEspHub() {
  const ctx = useContext(EspHubContext);
  if (!ctx) throw new Error("useEspHub must be used within EspHubProvider");
  return ctx;
}
