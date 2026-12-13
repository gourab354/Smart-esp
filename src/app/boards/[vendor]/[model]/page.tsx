"use client";

import React, { Suspense, use, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Check, Code2, Copy, ExternalLink, Terminal, Zap } from "lucide-react";
import { BOARDS, PROJECTS } from "@/data/esphub-data";
import { useEspHub } from "@/context/EspHubContext";
import { BoardIllustration } from "@/components/BoardIllustration";

function BoardDetailContent({
  params,
}: {
  params: Promise<{ vendor: string; model: string }>;
}) {
  const { vendor, model } = use(params);
  const board = BOARDS.find((b) => b.vendorSlug === vendor && b.modelSlug === model);
  if (!board) notFound();

  const { setInstallTarget, addVirtualDevice } = useEspHub();
  const [copiedSlug, setCopiedSlug] = useState(false);
  const [provisionedMsg, setProvisionedMsg] = useState<string | null>(null);

  const runnableProjects = PROJECTS.filter((p) =>
    p.supportedBoardSlugs.includes(board.slug)
  );

  const copySlug = async () => {
    try {
      await navigator.clipboard.writeText(board.slug);
      setCopiedSlug(true);
      setTimeout(() => setCopiedSlug(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleFlashBootloader = () => {
    const dev = addVirtualDevice(board.slug, board.name, board.soc);
    setProvisionedMsg(`Provisioned "${dev.name}" in Workspace (${dev.ip})`);
  };

  const specCells = [
    { label: "SoC", value: board.soc },
    { label: "Flash", value: board.flash },
    { label: "PSRAM", value: board.psram },
    { label: "Form", value: board.form },
    { label: "USB", value: board.usb },
    { label: "Battery", value: board.battery },
    { label: "Wireless", value: board.wireless },
    { label: "Display", value: board.display },
    { label: "Audio", value: board.audio },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 font-mono text-xs text-gray-600">
        <Link href="/boards" className="hover:text-[#ff3b30]">
          Boards
        </Link>
        <span>/</span>
        <span>{board.vendor}</span>
        <span>/</span>
        <span className="text-black">{board.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Left: White Showcase Card with Corner Reticles */}
        <div className="lg:col-span-5">
          <div className="relative flex aspect-square items-center justify-center rounded-none border-4 border-black shadow-[6px_6px_0px_0px_#000000] border border-black border-2 bg-white p-10">
            <span className="absolute left-4 top-4 h-4 w-4 border-l-2 border-t-2 border-[#060913]/40" />
            <span className="absolute right-4 top-4 h-4 w-4 border-r-2 border-t-2 border-[#060913]/40" />
            <span className="absolute bottom-4 left-4 h-4 w-4 border-b-2 border-l-2 border-[#060913]/40" />
            <span className="absolute bottom-4 right-4 h-4 w-4 border-b-2 border-r-2 border-[#060913]/40" />
            <BoardIllustration board={board} className="h-56 w-56" />
          </div>
        </div>

        {/* Right: Specs + Actions */}
        <div className="lg:col-span-7">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#ff3b30]">
              {board.vendor}
            </span>
            <button
              onClick={copySlug}
              className="inline-flex items-center gap-1.5 rounded-none border-2 border-black border border-black border-2 bg-white px-2.5 py-1 font-mono text-xs text-black hover:border-black"
            >
              {board.slug}
              {copiedSlug ? (
                <Check className="h-3 w-3 text-[#ff3b30]" />
              ) : (
                <Copy className="h-3 w-3 text-gray-600" />
              )}
            </button>
          </div>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-black sm:text-4xl">
            {board.name}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-700">{board.summary}</p>

          {/* 3x3 Bordered Spec Grid */}
          <div className="mt-6 grid grid-cols-1 overflow-hidden rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black border-2 bg-white sm:grid-cols-3">
            {specCells.map((cell) => (
              <div
                key={cell.label}
                className="border-b border-r border-black border-2 p-3.5 last:border-r-0"
              >
                <div className="font-mono text-[10px] uppercase tracking-wider text-gray-600">
                  {cell.label}
                </div>
                <div className="mt-1 font-mono text-xs font-semibold text-black">
                  {cell.value}
                </div>
              </div>
            ))}
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={handleFlashBootloader}
              className="inline-flex items-center gap-2 rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] bg-[#ff3b30] px-4 py-2.5 font-mono text-xs font-bold text-white hover:brightness-95 transition"
            >
              <Zap className="h-4 w-4" />
              Flash Bootloader
            </button>

            <button
              onClick={() => setInstallTarget({ boardSlug: board.slug })}
              className="inline-flex items-center gap-2 rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black border-2 bg-white px-4 py-2.5 font-mono text-xs font-semibold text-black hover:border-black"
            >
              <Terminal className="h-4 w-4 text-[#ff3b30]" />
              Connect to coding agent
            </button>

            <Link
              href={`/studio?board=${encodeURIComponent(board.slug)}`}
              className="inline-flex items-center gap-2 rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black/50 bg-[#ffcc00] px-4 py-2.5 font-mono text-xs font-semibold text-[#ff3b30] hover:bg-[#ff3b30]/20"
            >
              <Code2 className="h-4 w-4" />
              Code in Web Studio
            </Link>

            <a
              href={board.productUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-mono text-xs text-gray-700 hover:text-[#ff3b30]"
            >
              Product page <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {provisionedMsg && (
            <div className="mt-4 flex items-center justify-between rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black/50 bg-[#ffcc00] px-4 py-2.5 font-mono text-xs text-[#ff3b30]">
              <span>{provisionedMsg}</span>
              <Link href="/workspace" className="underline font-bold">
                Open Workspace →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Runnable Projects */}
      <section className="mt-14 border-t border-black border-2 pt-10">
        <h2 className="text-2xl font-bold text-black">
          Runnable Projects ({runnableProjects.length})
        </h2>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {runnableProjects.map((proj) => (
            <div
              key={proj.slug}
              className="flex flex-col justify-between rounded-none border-4 border-black shadow-[6px_6px_0px_0px_#000000] border border-black border-2 bg-white p-5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded bg-[#ffcc00] px-2 py-0.5 font-mono text-[10px] font-bold text-[#ff3b30]">
                    {proj.tag}
                  </span>
                  <span className="font-mono text-[11px] text-gray-600">{proj.upstream}</span>
                </div>
                <h3 className="mt-2.5 text-lg font-bold text-black">{proj.name}</h3>
                <p className="mt-1 text-xs text-gray-700">{proj.tagline}</p>
              </div>
              <div className="mt-4 flex flex-wrap gap-2 border-t border-black border-2 pt-3">
                <Link
                  href={`/studio?board=${encodeURIComponent(board.slug)}&project=${encodeURIComponent(
                    proj.slug
                  )}`}
                  className="rounded-none border-2 border-black bg-[#ff3b30] px-3 py-1.5 font-mono text-xs font-bold text-white"
                >
                  Open in Studio
                </Link>
                <button
                  onClick={() =>
                    setInstallTarget({ boardSlug: board.slug, projectSlug: proj.slug })
                  }
                  className="rounded-none border-2 border-black border border-black border-2 bg-[#fdfaf6] px-3 py-1.5 font-mono text-xs text-black hover:border-black"
                >
                  Install via Agent
                </button>
                <Link
                  href={`/projects/${proj.slug}`}
                  className="rounded-none border-2 border-black px-3 py-1.5 font-mono text-xs text-gray-700 hover:text-[#ff3b30]"
                >
                  Details →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function BoardDetailPage({
  params,
}: {
  params: Promise<{ vendor: string; model: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-16 font-mono text-xs text-gray-700">
          Loading board specification...
        </div>
      }
    >
      <BoardDetailContent params={params} />
    </Suspense>
  );
}
