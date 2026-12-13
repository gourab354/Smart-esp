"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Code2,
  Copy,
  Cpu,
  FileText,
  Layers,
  Play,
  Radio,
  Terminal,
  UploadCloud,
  Wifi,
  Zap,
} from "lucide-react";
import { BOARDS } from "@/data/esphub-data";
import { useEspHub } from "@/context/EspHubContext";
import { BoardIllustration } from "@/components/BoardIllustration";

const PIPELINE_STEPS = [
  {
    step: "01",
    title: "Code or Vibe-Prompt",
    desc: "Write ESP-IDF C++ directly in smart-esp Studio or describe behavior in plain English.",
    icon: Code2,
    bg: "#ffffff",
  },
  {
    step: "02",
    title: "Simulate in Browser",
    desc: "Test GPIO LEDs, BOOT button interrupts, and 115200 baud serial logs on a virtual board.",
    icon: Play,
    bg: "#ffcc00",
  },
  {
    step: "03",
    title: "Cloud Compile",
    desc: "Verify binary size against your target app0 partition slot with zero local toolchain.",
    icon: Layers,
    bg: "#ffffff",
  },
  {
    step: "04",
    title: "Wireless OTA Flash",
    desc: "Push firmware over Wi-Fi to physical or virtual ESP32 boards with instant rollback.",
    icon: UploadCloud,
    bg: "#007aff",
    dark: true,
  },
];

export default function HomePage() {
  const { setConnectModalOpen, setSkillModalOpen } = useEspHub();
  const [copiedMcp, setCopiedMcp] = useState(false);
  const [demoLed, setDemoLed] = useState(true);

  const copyMcpUrl = async () => {
    try {
      await navigator.clipboard.writeText("https://api.smart-esp.dev/mcp");
      setCopiedMcp(true);
      setTimeout(() => setCopiedMcp(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <div className="bg-[#fdfaf6]">
      {/* HERO: FULL-BLEED NEO YELLOW (#ffcc00) BACKDROP LIKE /login */}
      <section className="border-b-4 border-black bg-[#ffcc00]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
          {/* Left Column */}
          <div className="lg:col-span-6">
            <div className="inline-block -rotate-1 border-4 border-black bg-white px-3 py-1 font-mono text-xs font-black uppercase shadow-[4px_4px_0px_0px_#000000]">
              SMART-ESP · BROWSER IDE &amp; WIRELESS OTA
            </div>

            <h1 className="mt-5 text-4xl font-black uppercase tracking-tighter text-black sm:text-5xl lg:text-6xl lg:leading-[1.02]">
              CODE, SIMULATE &amp;{" "}
              <span className="inline-block bg-black px-3 py-1 text-[#ffcc00]">
                FLASH ESP32
              </span>{" "}
              WIRELESSLY.
            </h1>

            <p className="mt-5 max-w-xl border-l-4 border-black bg-white/80 p-3 text-base font-bold leading-relaxed text-black">
              Write firmware directly in your browser with smart-esp Studio, test on a live virtual
              microcontroller, or connect Claude Code, Codex, and Cursor via MCP.
            </p>

            {/* Primary CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/studio"
                className="neo-btn inline-flex items-center gap-2 text-sm"
              >
                <Code2 className="h-4 w-4" />
                OPEN WEB STUDIO →
              </Link>

              <button
                onClick={() => setConnectModalOpen(true)}
                className="neo-btn-accent inline-flex items-center gap-2 text-sm"
              >
                <Terminal className="h-4 w-4" />
                CONNECT AI AGENT
              </button>

              <button
                onClick={() => setSkillModalOpen(true)}
                className="neo-btn-white inline-flex items-center gap-1.5 font-mono text-xs"
              >
                <FileText className="h-4 w-4" />
                SKILL.MD
              </button>
            </div>

            {/* Copyable MCP Endpoint */}
            <div className="mt-6 flex max-w-md items-center justify-between border-4 border-black bg-white px-3 py-2 shadow-[4px_4px_0px_0px_#000000]">
              <div className="flex items-center gap-2.5 overflow-hidden">
                <span className="shrink-0 border-2 border-black bg-[#ff3b30] px-2 py-0.5 font-mono text-[10px] font-black text-white">
                  MCP
                </span>
                <code className="truncate font-mono text-xs font-bold text-black">
                  https://api.smart-esp.dev/mcp
                </code>
              </div>
              <button
                onClick={copyMcpUrl}
                className="ml-2 inline-flex shrink-0 items-center gap-1 border-2 border-black bg-[#ffcc00] px-2.5 py-1 font-mono text-[11px] font-black uppercase text-black hover:bg-[#ffe02a]"
              >
                {copiedMcp ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                {copiedMcp ? "Copied" : "Copy"}
              </button>
            </div>
          </div>

          {/* Right Column: White Neo-Card Interactive Studio & Hardware Preview */}
          <div className="lg:col-span-6">
            <div className="neo-card p-5 sm:p-6">
              <div className="flex items-center justify-between border-b-4 border-black pb-3 font-mono text-xs font-black uppercase">
                <span>smart-esp Studio · main/app_main.cpp</span>
                <span className="border-2 border-black bg-[#00c758] px-2 py-0.5 text-[10px] text-black">
                  ESP32-S3 · OTA READY
                </span>
              </div>

              <pre className="mt-3 overflow-x-auto border-4 border-black bg-[#1c1c1e] p-4 font-mono text-xs leading-relaxed text-white">
{`#define LED_GPIO  GPIO_NUM_2
#define BOOT_GPIO GPIO_NUM_0

if (gpio_get_level(BOOT_GPIO) == 0) {
    led_on = !led_on;
    gpio_set_level(LED_GPIO, led_on);
    ESP_LOGI("smart_esp", "LED -> %s", led_on ? "ON" : "OFF");
}`}
              </pre>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between border-4 border-black bg-[#fdfaf6] p-3.5 shadow-[4px_4px_0px_0px_#000000]">
                  <div>
                    <div className="font-mono text-[10px] font-black uppercase text-gray-600">
                      VIRTUAL HARDWARE
                    </div>
                    <div className="mt-0.5 text-sm font-black uppercase text-black">
                      DOIT DevKit V1
                    </div>
                    <button
                      onClick={() => setDemoLed((v) => !v)}
                      className="mt-2 inline-flex items-center gap-1 border-2 border-black bg-[#ffcc00] px-2.5 py-1 font-mono text-[11px] font-black uppercase text-black hover:bg-[#ffe02a] active:translate-x-[2px] active:translate-y-[2px]"
                    >
                      <Zap className="h-3 w-3" />
                      Press BOOT (GPIO 0)
                    </button>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div
                      className={`h-9 w-9 rounded-full border-4 border-black transition ${
                        demoLed ? "bg-[#00c758]" : "bg-gray-300"
                      }`}
                    />
                    <span className="font-mono text-[10px] font-black text-black">
                      {demoLed ? "HIGH" : "LOW"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col justify-between border-4 border-black bg-[#fdfaf6] p-3.5 font-mono text-xs shadow-[4px_4px_0px_0px_#000000]">
                  <div className="flex items-center justify-between text-[11px] font-black">
                    <span>CLOUD TELEMETRY</span>
                    <span className="inline-flex items-center gap-1 bg-[#dcfce7] border border-black px-1.5 py-0.5 text-[#016630]">
                      <Radio className="h-3 w-3" /> ONLINE
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between font-bold text-black">
                    <span className="inline-flex items-center gap-1">
                      <Wifi className="h-3.5 w-3.5" /> −52 dBm
                    </span>
                    <span>1.875 MB slot</span>
                  </div>
                  <Link
                    href="/studio"
                    className="mt-2 font-black uppercase text-[#007aff] hover:underline decoration-4 underline-offset-4"
                  >
                    Open full IDE →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-STAGE PIPELINE */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <div className="inline-block border-2 border-black bg-[#ff3b30] px-2.5 py-0.5 font-mono text-xs font-black uppercase text-white">
              WORKFLOW
            </div>
            <h2 className="mt-2 text-3xl font-black uppercase tracking-tight text-black">
              From browser code to wireless silicon
            </h2>
          </div>
          <Link
            href="/workspace"
            className="font-mono text-xs font-black uppercase text-[#007aff] hover:underline decoration-4 underline-offset-4"
          >
            View connected devices →
          </Link>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PIPELINE_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                style={{ backgroundColor: item.bg }}
                className={`border-4 border-black p-5 shadow-[6px_6px_0px_0px_#000000] ${
                  item.dark ? "text-white" : "text-black"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`border-2 border-black px-2 py-0.5 font-mono text-xs font-black ${
                      item.dark ? "bg-black text-[#ffcc00]" : "bg-black text-white"
                    }`}
                  >
                    STEP {item.step}
                  </span>
                  <Icon className="h-5 w-5 stroke-[2.5]" />
                </div>
                <h3 className="mt-4 text-lg font-black uppercase">{item.title}</h3>
                <p className={`mt-1.5 text-xs font-bold leading-relaxed ${item.dark ? "text-white/90" : "text-gray-800"}`}>
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* HARDWARE FLEET BENTO */}
      <section className="border-t-4 border-black bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <div className="inline-block border-2 border-black bg-[#ffcc00] px-2.5 py-0.5 font-mono text-xs font-black uppercase">
                SUPPORTED HARDWARE
              </div>
              <h2 className="mt-2 text-3xl font-black uppercase tracking-tight text-black">
                Ready for {BOARDS.length}+ ESP32 Boards
              </h2>
            </div>
            <Link
              href="/boards"
              className="neo-btn-secondary inline-flex items-center gap-1.5 text-xs"
            >
              Browse all boards →
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {BOARDS.slice(0, 8).map((board) => (
              <div
                key={board.slug}
                className="neo-card flex flex-col justify-between p-5 hover:-translate-y-1"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[11px] font-black uppercase">
                    <span className="bg-[#ffcc00] border border-black px-1.5 py-0.5">
                      {board.vendor}
                    </span>
                    <span className="border border-black bg-[#fdfaf6] px-1.5 py-0.5">
                      {board.soc}
                    </span>
                  </div>

                  <div className="my-4 flex items-center justify-center border-4 border-black bg-[#fdfaf6] p-4">
                    <BoardIllustration board={board} className="h-20 w-20" />
                  </div>

                  <h3 className="text-base font-black uppercase text-black">{board.name}</h3>
                  <p className="mt-1 font-mono text-[11px] font-bold text-gray-600">
                    {board.flash} · {board.display === "None" ? "Headless" : board.display}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t-4 border-black pt-3">
                  <Link
                    href={`/studio?board=${encodeURIComponent(board.slug)}`}
                    className="flex-1 border-2 border-black bg-[#ff3b30] py-1.5 text-center font-mono text-[11px] font-black uppercase text-white shadow-[3px_3px_0px_0px_#000000] hover:bg-[#e40014]"
                  >
                    Code in Studio
                  </Link>
                  <Link
                    href={`/boards/${board.vendorSlug}/${board.modelSlug}`}
                    className="border-2 border-black bg-[#fdfaf6] px-2.5 py-1.5 font-mono text-[11px] font-black text-black hover:bg-[#ffcc00]"
                  >
                    <Cpu className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
