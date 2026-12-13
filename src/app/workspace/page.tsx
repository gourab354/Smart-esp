"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Battery,
  Code2,
  Cpu,
  ExternalLink,
  Plus,
  Radio,
  RotateCcw,
  Terminal,
  Wifi,
} from "lucide-react";
import { BOARDS } from "@/data/esphub-data";
import { useEspHub } from "@/context/EspHubContext";

export default function WorkspacePage() {
  const { devices, rollbackDevice, toggleDeviceMode, addVirtualDevice } = useEspHub();
  const [selectedId, setSelectedId] = useState(devices[0]?.id ?? "");
  const [newBoardSlug, setNewBoardSlug] = useState(BOARDS[0].slug);

  const selected = devices.find((d) => d.id === selectedId) ?? devices[0];

  const handleAddVirtual = () => {
    const board = BOARDS.find((b) => b.slug === newBoardSlug) ?? BOARDS[0];
    const created = addVirtualDevice(board.slug, board.name, board.soc);
    setSelectedId(created.id);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-black border-2 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-[#ff3b30]">
            smart-esp WORKSPACE · DEVICES
          </div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-black">
            Device Fleet &amp; Remote Console
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={newBoardSlug}
            onChange={(e) => setNewBoardSlug(e.target.value)}
            className="rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black border-2 bg-white px-3 py-2 font-mono text-xs text-black"
          >
            {BOARDS.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name} ({b.soc})
              </option>
            ))}
          </select>
          <button
            onClick={handleAddVirtual}
            className="inline-flex items-center gap-1.5 rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] bg-[#ff3b30] px-3.5 py-2 font-mono text-xs font-bold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Virtual ESP32
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Device List */}
        <div className="space-y-3 lg:col-span-4">
          {devices.map((dev) => {
            const active = selected?.id === dev.id;
            return (
              <button
                key={dev.id}
                onClick={() => setSelectedId(dev.id)}
                className={`w-full rounded-none border-4 border-black shadow-[6px_6px_0px_0px_#000000] border p-4 text-left transition ${
                  active
                    ? "border-black bg-[#ffcc00]"
                    : "border-black border-2 bg-white hover:border-[#3c4436]"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="inline-flex items-center gap-1.5 text-[#ff3b30]">
                    <Radio className="h-3 w-3" />
                    {dev.online ? "online" : "offline"} · {dev.mode}
                  </span>
                  <span className="rounded bg-[#fdfaf6] px-2 py-0.5 text-gray-700">
                    {dev.isVirtual ? "Virtual" : "Hardware"}
                  </span>
                </div>
                <div className="mt-2 font-bold text-black">{dev.name}</div>
                <div className="mt-1 font-mono text-xs text-gray-600">
                  {dev.boardSlug} · {dev.ip}
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Device Details */}
        {selected && (
          <div className="space-y-6 lg:col-span-8">
            <div className="rounded-none border-4 border-black shadow-[6px_6px_0px_0px_#000000] border border-black border-2 bg-white p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex items-center gap-2 font-mono text-xs text-[#ff3b30]">
                    <Cpu className="h-4 w-4" />
                    <span>{selected.boardSlug}</span>
                  </div>
                  <h2 className="mt-1 text-2xl font-bold text-black">{selected.name}</h2>
                  <div className="mt-1 flex flex-wrap items-center gap-4 font-mono text-xs text-gray-700">
                    <span className="inline-flex items-center gap-1">
                      <Wifi className="h-3.5 w-3.5 text-[#ff3b30]" />
                      {selected.ip} ({selected.rssi} dBm)
                    </span>
                    <span>Slot: {selected.appSlotMb}</span>
                    {selected.batteryPct !== undefined && (
                      <span className="inline-flex items-center gap-1">
                        <Battery className="h-3.5 w-3.5 text-[#ff3b30]" />
                        {selected.batteryPct}%
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => toggleDeviceMode(selected.id)}
                    className="rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black border-2 bg-[#fdfaf6] px-3 py-2 font-mono text-xs text-black hover:border-black"
                  >
                    Mode: <strong className="text-[#ff3b30]">{selected.mode}</strong>
                  </button>
                  <Link
                    href={`/studio?device=${encodeURIComponent(selected.id)}&board=${encodeURIComponent(
                      selected.boardSlug
                    )}`}
                    className="inline-flex items-center gap-1.5 rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] bg-[#ff3b30] px-3.5 py-2 font-mono text-xs font-bold text-white"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    Code &amp; Flash in Studio
                  </Link>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black border-2 bg-[#fdfaf6] px-4 py-2.5 font-mono text-xs">
                <span className="text-gray-700">
                  Tunnel: <span className="text-black">{selected.publicUrl}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-[#ff3b30]">
                  Authenticated <ExternalLink className="h-3 w-3" />
                </span>
              </div>

              {/* Releases / Rollback */}
              <div className="mt-6">
                <div className="flex items-center gap-2 font-mono text-xs font-semibold uppercase text-gray-600">
                  <RotateCcw className="h-3.5 w-3.5 text-[#ff3b30]" />
                  OTA Releases &amp; Instant Rollback
                </div>
                <div className="mt-3 space-y-2">
                  {selected.releases.map((rel) => {
                    const isCurrent = rel.hash === selected.firmwareHash;
                    return (
                      <div
                        key={rel.hash}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black border-2 bg-[#fdfaf6] px-3.5 py-2.5 font-mono text-xs"
                      >
                        <div>
                          <span className="font-bold text-[#ff3b30]">{rel.hash}</span>
                          <span className="ml-3 text-black">{rel.label}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-gray-600">
                            {(rel.sizeBytes / 1024).toFixed(0)} KB · {rel.timestamp}
                          </span>
                          {isCurrent ? (
                            <span className="rounded bg-[#ffcc00] px-2 py-0.5 text-[10px] font-bold text-[#ff3b30]">
                              ACTIVE
                            </span>
                          ) : (
                            <button
                              onClick={() => rollbackDevice(selected.id, rel.hash)}
                              className="rounded border border-black border-2 px-2 py-0.5 text-[11px] text-black hover:border-black hover:text-[#ff3b30]"
                            >
                              Roll back
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Remote Serial Console */}
            <div className="rounded-none border-4 border-black shadow-[6px_6px_0px_0px_#000000] border border-black border-2 bg-[#1c1c1e] p-5">
              <div className="flex items-center justify-between border-b border-black border-2 pb-3 font-mono text-xs">
                <span className="flex items-center gap-2 text-black">
                  <Terminal className="h-4 w-4 text-[#ff3b30]" />
                  Remote Console (`logs_read`)
                </span>
                <span className="text-gray-600">115200 baud · MQTT stream</span>
              </div>
              <div className="mt-3 max-h-56 space-y-1.5 overflow-y-auto font-mono text-xs leading-relaxed text-gray-200">
                {selected.logs.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
