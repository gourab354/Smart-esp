"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Code2, Search, Terminal } from "lucide-react";
import { PROJECTS } from "@/data/esphub-data";
import { useEspHub } from "@/context/EspHubContext";

export default function ProjectsPage() {
  const { setInstallTarget } = useEspHub();
  const [query, setQuery] = useState("");
  const [tagFilter, setTagFilter] = useState<"All" | "Factory" | "Examples">("All");
  const [socFilter, setSocFilter] = useState("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROJECTS.filter((p) => {
      if (tagFilter !== "All" && p.tag !== tagFilter) return false;
      if (socFilter !== "All" && p.soc !== socFilter) return false;
      if (q && !`${p.name} ${p.tagline} ${p.description} ${p.vendor}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [query, tagFilter, socFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="border-b border-black border-2 pb-6">
        <div className="font-mono text-xs uppercase tracking-widest text-[#ff3b30]">
          FIRMWARE LIBRARY
        </div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-black sm:text-4xl">
          Runnable ESP32 Projects.
        </h1>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-600" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects, voice assistants, LED starters..."
            className="w-full rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black border-2 bg-white py-2.5 pl-10 pr-4 font-mono text-xs text-black placeholder-[#64748b] focus:border-black focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {(["All", "Factory", "Examples"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTagFilter(t)}
              className={`rounded-none border-2 border-black px-3 py-1.5 transition ${
                tagFilter === t
                  ? "bg-[#ff3b30] font-bold text-white"
                  : "border border-black border-2 bg-white text-gray-700 hover:text-[#ff3b30]"
              }`}
            >
              {t}
            </button>
          ))}
          <select
            value={socFilter}
            onChange={(e) => setSocFilter(e.target.value)}
            className="rounded-none border-2 border-black border border-black border-2 bg-white px-3 py-1.5 text-black"
          >
            <option value="All">All SoCs</option>
            <option value="ESP32-S3">ESP32-S3</option>
            <option value="ESP32">ESP32</option>
          </select>
        </div>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((proj) => (
          <div
            key={proj.slug}
            className="flex flex-col justify-between rounded-none border-4 border-black shadow-[6px_6px_0px_0px_#000000] border border-black border-2 bg-white p-6 hover:border-black/50 transition"
          >
            <div>
              <div className="flex items-center justify-between font-mono text-[11px]">
                <span className="rounded bg-[#ffcc00] px-2 py-0.5 font-bold text-[#ff3b30]">
                  {proj.tag}
                </span>
                <span className="text-gray-600">{proj.soc}</span>
              </div>
              <Link href={`/projects/${proj.slug}`}>
                <h2 className="mt-3 text-xl font-bold text-black hover:text-[#ff3b30] transition">
                  {proj.name}
                </h2>
              </Link>
              <p className="mt-2 text-xs leading-relaxed text-gray-700">{proj.tagline}</p>
            </div>

            <div className="mt-5 space-y-3 border-t border-black border-2 pt-4">
              <div className="font-mono text-[11px] text-gray-600">
                Supports {proj.supportedBoardSlugs.length} boards · {proj.upstream}
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/studio?project=${encodeURIComponent(proj.slug)}`}
                  className="inline-flex items-center gap-1.5 rounded-none border-2 border-black bg-[#ff3b30] px-3 py-1.5 font-mono text-xs font-bold text-white"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  Code in Studio
                </Link>
                <button
                  onClick={() => setInstallTarget({ projectSlug: proj.slug })}
                  className="inline-flex items-center gap-1.5 rounded-none border-2 border-black border border-black border-2 bg-[#fdfaf6] px-3 py-1.5 font-mono text-xs text-black hover:border-black"
                >
                  <Terminal className="h-3.5 w-3.5 text-[#ff3b30]" />
                  Install via Agent
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
