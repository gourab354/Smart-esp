"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, Code2, Cpu, Terminal } from "lucide-react";
import { SKILL_MD_CONTENT } from "@/data/esphub-data";
import { useEspHub } from "@/context/EspHubContext";

const GUIDES = [
  {
    title: "Program & Wireless OTA Flash ESP32 with Claude Code, Codex, and Cursor",
    category: "Workflow Guide",
    summary:
      "Connect smart-esp MCP via OAuth + PKCE, flash the smart-esp Bootloader once over USB, and ship custom firmware wirelessly with zero cables.",
  },
  {
    title: "smart-esp vs ESPHome vs PlatformIO OTA",
    category: "Comparison",
    summary:
      "How MCP-driven Vibe OTA and in-browser Web Studio compare to YAML-based ESPHome and local PlatformIO builds.",
  },
  {
    title: "ESP32-S3 vs ESP32-C6 (and ESP32-C5): Hardware & Board Comparison",
    category: "Hardware Guide",
    summary:
      "Choosing between Xtensa dual-core AI acceleration (ESP32-S3) and RISC-V Wi-Fi 6 / Thread / Zigbee (ESP32-C6).",
  },
];

export default function GuidesPage() {
  const { setSkillModalOpen } = useEspHub();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="border-b border-black border-2 pb-6">
        <div className="font-mono text-xs uppercase tracking-widest text-[#ff3b30]">
          DOCUMENTATION &amp; SKILL.MD
        </div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-black sm:text-4xl">
          ESP32 Wireless OTA &amp; MCP Guides
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-gray-700">
          Everything you need to bind an ESP32 board, connect your coding agent via MCP, or write
          and flash firmware directly in Web Studio.
        </p>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {GUIDES.map((g) => (
          <div
            key={g.title}
            className="flex flex-col justify-between rounded-none border-4 border-black shadow-[6px_6px_0px_0px_#000000] border border-black border-2 bg-white p-6"
          >
            <div>
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase text-[#ff3b30]">
                <BookOpen className="h-3.5 w-3.5" />
                {g.category}
              </div>
              <h2 className="mt-2.5 text-lg font-bold text-black">{g.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-gray-700">{g.summary}</p>
            </div>
            <div className="mt-5 flex items-center gap-3 border-t border-black border-2 pt-3 font-mono text-xs">
              <button
                onClick={() => setSkillModalOpen(true)}
                className="text-[#ff3b30] hover:underline"
              >
                Read SKILL.md →
              </button>
              <Link href="/studio" className="text-black hover:text-[#ff3b30]">
                Try in Studio
              </Link>
            </div>
          </div>
        ))}
      </div>

      {/* Inline SKILL.md Reference */}
      <section className="mt-12 rounded-none border-4 border-black shadow-[6px_6px_0px_0px_#000000] border border-black border-2 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black border-2 pb-4">
          <div className="flex items-center gap-2 font-mono text-sm font-bold text-black">
            <Terminal className="h-4 w-4 text-[#ff3b30]" />
            SKILL.md (MCP Agent Specification)
          </div>
          <div className="flex gap-2">
            <Link
              href="/studio"
              className="inline-flex items-center gap-1.5 rounded-none border-2 border-black bg-[#ff3b30] px-3 py-1.5 font-mono text-xs font-bold text-white"
            >
              <Code2 className="h-3.5 w-3.5" />
              Open Web Studio
            </Link>
            <Link
              href="/boards"
              className="inline-flex items-center gap-1.5 rounded-none border-2 border-black border border-black border-2 px-3 py-1.5 font-mono text-xs text-black"
            >
              <Cpu className="h-3.5 w-3.5" />
              Browse Boards
            </Link>
          </div>
        </div>
        <pre className="mt-4 overflow-x-auto rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black border-2 bg-[#1c1c1e] p-4 font-mono text-xs leading-relaxed text-white">
          {SKILL_MD_CONTENT}
        </pre>
      </section>
    </div>
  );
}
