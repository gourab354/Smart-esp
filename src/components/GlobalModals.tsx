"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, Terminal, X, Code2 } from "lucide-react";
import { useEspHub } from "@/context/EspHubContext";
import {
  buildAgentPrompt,
  CODING_AGENTS,
  SKILL_MD_CONTENT,
} from "@/data/esphub-data";

export function GlobalModals() {
  const {
    connectModalOpen,
    setConnectModalOpen,
    skillModalOpen,
    setSkillModalOpen,
    installTarget,
    setInstallTarget,
  } = useEspHub();

  const [selectedAgent, setSelectedAgent] = useState(CODING_AGENTS[0].id);
  const [copied, setCopied] = useState(false);

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  const downloadSkillMd = () => {
    const blob = new Blob([SKILL_MD_CONTENT], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "SKILL.md";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {/* 1. Connect smart-esp Modal */}
      {connectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="neo-card relative w-full max-w-2xl p-6 sm:p-8">
            <button
              onClick={() => setConnectModalOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center border-4 border-black bg-[#ff3b30] text-white shadow-[3px_3px_0px_0px_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none"
            >
              <X className="h-5 w-5 stroke-[3]" />
            </button>

            <div className="inline-block bg-[#ffcc00] border-2 border-black px-2.5 py-0.5 font-mono text-xs font-black uppercase">
              SMART-ESP MCP CONNECTOR
            </div>
            <h2 className="mt-2 text-2xl font-black uppercase tracking-tight text-black">
              Pair your AI coding agent
            </h2>
            <p className="mt-1 border-b-4 border-black pb-2 text-sm font-bold text-black">
              Connect any MCP-capable agent to build, simulate, and OTA-flash your ESP32 fleet.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {CODING_AGENTS.map((agent) => {
                const active = selectedAgent === agent.id;
                return (
                  <button
                    key={agent.id}
                    onClick={() => setSelectedAgent(agent.id)}
                    className={`flex flex-col items-start border-4 border-black p-3 text-left transition ${
                      active
                        ? "bg-[#ffcc00] shadow-[4px_4px_0px_0px_#000000] -translate-y-0.5"
                        : "bg-white hover:bg-[#fff085]"
                    }`}
                  >
                    <span className="flex h-9 w-9 items-center justify-center border-2 border-black bg-white p-1">
                      <img
                        src={agent.logo}
                        alt={agent.name}
                        className="h-full w-full object-contain"
                      />
                    </span>
                    <span className="mt-2 text-xs font-black uppercase text-black">
                      {agent.name}
                    </span>
                    <span className="text-[11px] font-medium text-gray-600">{agent.tagline}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 border-4 border-black bg-[#1c1c1e] p-4 text-white shadow-[4px_4px_0px_0px_#000000]">
              <div className="flex items-center justify-between font-mono text-xs text-[#ffcc00]">
                <span className="font-bold">
                  PROMPT FOR{" "}
                  {CODING_AGENTS.find((a) => a.id === selectedAgent)?.name.toUpperCase()}
                </span>
                <button
                  onClick={() =>
                    copyText(
                      buildAgentPrompt(
                        CODING_AGENTS.find((a) => a.id === selectedAgent)?.name || "Agent"
                      )
                    )
                  }
                  className="inline-flex items-center gap-1.5 border-2 border-black bg-[#ffcc00] px-2.5 py-1 text-[11px] font-black uppercase text-black hover:bg-[#ffe02a]"
                >
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? "Copied" : "Copy prompt"}
                </button>
              </div>
              <p className="mt-2.5 font-mono text-xs leading-relaxed text-white">
                {buildAgentPrompt(
                  CODING_AGENTS.find((a) => a.id === selectedAgent)?.name || "Agent"
                )}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-2 text-xs">
              <span className="font-mono font-bold text-black">
                MCP: <span className="bg-[#ffcc00] px-1.5 py-0.5 border border-black">https://api.smart-esp.dev/mcp</span>
              </span>
              <Link
                href="/studio"
                onClick={() => setConnectModalOpen(false)}
                className="neo-btn inline-flex items-center gap-1.5 text-xs"
              >
                <Code2 className="h-3.5 w-3.5" />
                Open Web Studio →
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* 2. Read SKILL.md Modal */}
      {skillModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="neo-card relative w-full max-w-2xl p-6 sm:p-8">
            <button
              onClick={() => setSkillModalOpen(false)}
              aria-label="Close modal"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center border-4 border-black bg-[#ff3b30] text-white shadow-[3px_3px_0px_0px_#000000]"
            >
              <X className="h-5 w-5 stroke-[3]" />
            </button>

            <div className="inline-flex items-center gap-1.5 border-2 border-black bg-[#007aff] px-2.5 py-0.5 font-mono text-xs font-black uppercase text-white">
              <Terminal className="h-3.5 w-3.5" />
              SKILL.MD SPECIFICATION
            </div>
            <h2 className="mt-2 text-2xl font-black uppercase tracking-tight text-black">
              smart-esp Agent Instructions
            </h2>

            <pre className="mt-4 max-h-80 overflow-auto border-4 border-black bg-[#1c1c1e] p-4 font-mono text-xs leading-relaxed text-white shadow-[4px_4px_0px_0px_#000000]">
              {SKILL_MD_CONTENT}
            </pre>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => copyText(SKILL_MD_CONTENT)}
                className="neo-btn-white inline-flex items-center gap-1.5 text-xs"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Copied" : "Copy Markdown"}
              </button>
              <button
                onClick={downloadSkillMd}
                className="neo-btn-secondary inline-flex items-center gap-1.5 text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                Download SKILL.md →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Install via Agent Modal */}
      {installTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="neo-card relative w-full max-w-xl p-6 sm:p-7">
            <button
              onClick={() => setInstallTarget(null)}
              aria-label="Close modal"
              className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center border-4 border-black bg-[#ff3b30] text-white shadow-[3px_3px_0px_0px_#000000]"
            >
              <X className="h-5 w-5 stroke-[3]" />
            </button>

            <div className="inline-block border-2 border-black bg-[#ffcc00] px-2.5 py-0.5 font-mono text-xs font-black uppercase">
              DEPLOY VIA AGENT
            </div>
            <h2 className="mt-2 text-xl font-black uppercase text-black">
              {installTarget.projectSlug || installTarget.boardSlug}
            </h2>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {CODING_AGENTS.slice(0, 4).map((agent) => (
                <button
                  key={agent.id}
                  onClick={() => setSelectedAgent(agent.id)}
                  className={`inline-flex items-center gap-2 border-2 border-black px-3 py-1.5 font-mono text-xs font-black uppercase transition ${
                    selectedAgent === agent.id
                      ? "bg-[#ffcc00] text-black shadow-[3px_3px_0px_0px_#000000]"
                      : "bg-white text-black hover:bg-[#fff085]"
                  }`}
                >
                  <img src={agent.logo} alt={agent.name} className="h-4 w-4 object-contain" />
                  {agent.name}
                </button>
              ))}
            </div>

            <div className="mt-4 border-4 border-black bg-[#1c1c1e] p-4 font-mono text-xs leading-relaxed text-white">
              {buildAgentPrompt(
                CODING_AGENTS.find((a) => a.id === selectedAgent)?.name || "Claude Code",
                installTarget.boardSlug,
                installTarget.projectSlug
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() =>
                  copyText(
                    buildAgentPrompt(
                      CODING_AGENTS.find((a) => a.id === selectedAgent)?.name || "Claude Code",
                      installTarget.boardSlug,
                      installTarget.projectSlug
                    )
                  )
                }
                className="neo-btn-accent inline-flex items-center gap-1.5 text-xs"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied
                  ? "Copied!"
                  : `Copy for ${CODING_AGENTS.find((a) => a.id === selectedAgent)?.name}`}
              </button>

              <Link
                href={`/studio?${new URLSearchParams({
                  ...(installTarget.boardSlug ? { board: installTarget.boardSlug } : {}),
                  ...(installTarget.projectSlug ? { project: installTarget.projectSlug } : {}),
                }).toString()}`}
                onClick={() => setInstallTarget(null)}
                className="neo-btn inline-flex items-center gap-1.5 text-xs"
              >
                <Code2 className="h-3.5 w-3.5" />
                Open in Studio →
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
