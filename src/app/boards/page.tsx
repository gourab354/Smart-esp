"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Grid, List, Search, SlidersHorizontal } from "lucide-react";
import { BOARDS } from "@/data/esphub-data";
import { BoardIllustration } from "@/components/BoardIllustration";

const VENDORS = ["All", "Espressif", "M5Stack", "Waveshare", "LILYGO", "Seeed Studio", "Adafruit", "DOIT"];
const SOCS = ["All", "ESP32-S3", "ESP32", "ESP32-C6"];

export default function BoardsPage() {
  const [query, setQuery] = useState("");
  const [vendorFilter, setVendorFilter] = useState("All");
  const [socFilter, setSocFilter] = useState("All");
  const [onlyDisplay, setOnlyDisplay] = useState(false);
  const [onlyBattery, setOnlyBattery] = useState(false);
  const [sortBy, setSortBy] = useState<"featured" | "projects" | "name">("featured");
  const [viewMode, setViewMode] = useState<"grid" | "table">("grid");
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = BOARDS.filter((b) => {
      if (vendorFilter !== "All" && b.vendor !== vendorFilter) return false;
      if (socFilter !== "All" && b.soc !== socFilter) return false;
      if (onlyDisplay && b.display.startsWith("None")) return false;
      if (onlyBattery && !b.battery.toLowerCase().includes("lipo")) return false;
      if (
        q &&
        !`${b.name} ${b.vendor} ${b.soc} ${b.flash} ${b.form} ${b.slug}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "projects") {
      list = [...list].sort((a, b) => b.projectCount - a.projectCount);
    } else if (sortBy === "name") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [query, vendorFilter, socFilter, onlyDisplay, onlyBattery, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-black border-2 pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-[#ff3b30]">
            HARDWARE CATALOG
          </div>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-black sm:text-4xl">
            Supported ESP32 Boards.
          </h1>
        </div>
        <div className="font-mono text-xs text-gray-700">
          Showing <span className="text-black">{filtered.length}</span> of {BOARDS.length} boards
        </div>
      </div>

      {/* Search + Controls */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-600" />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search model, vendor, SoC, flash, or form factor..."
            className="w-full rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black border-2 bg-white py-2.5 pl-10 pr-12 font-mono text-xs text-black placeholder-[#64748b] focus:border-black focus:outline-none"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-black border-2 bg-[#fdfaf6] px-1.5 py-0.5 font-mono text-[10px] text-gray-600">
            /
          </span>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "featured" | "projects" | "name")}
            className="rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black border-2 bg-white px-3 py-2.5 font-mono text-xs text-black focus:border-black focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="projects">Sort: Most Projects</option>
            <option value="name">Sort: Name A → Z</option>
          </select>

          <div className="flex rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black border-2 bg-white p-1">
            <button
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`rounded-none border-2 border-black p-1.5 transition ${
                viewMode === "grid" ? "bg-[#ff3b30] text-white" : "text-gray-700 hover:text-[#ff3b30]"
              }`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode("table")}
              aria-label="Table view"
              className={`rounded-none border-2 border-black p-1.5 transition ${
                viewMode === "table" ? "bg-[#ff3b30] text-white" : "text-gray-700 hover:text-[#ff3b30]"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content with Sidebar Filters */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <aside className="space-y-6 lg:col-span-3">
          <div className="rounded-none border-4 border-black shadow-[6px_6px_0px_0px_#000000] border border-black border-2 bg-white p-4">
            <div className="flex items-center gap-2 font-mono text-xs font-semibold text-black">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#ff3b30]" />
              FILTERS
            </div>

            <div className="mt-4">
              <div className="font-mono text-[11px] uppercase text-gray-600">Vendor</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {VENDORS.map((v) => (
                  <button
                    key={v}
                    onClick={() => setVendorFilter(v)}
                    className={`rounded-none border-2 border-black px-2.5 py-1 font-mono text-[11px] transition ${
                      vendorFilter === v
                        ? "bg-[#ff3b30] font-bold text-white"
                        : "border border-black border-2 bg-[#fdfaf6] text-gray-700 hover:text-[#ff3b30]"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <div className="font-mono text-[11px] uppercase text-gray-600">SoC</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {SOCS.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSocFilter(s)}
                    className={`rounded-none border-2 border-black px-2.5 py-1 font-mono text-[11px] transition ${
                      socFilter === s
                        ? "bg-[#ff3b30] font-bold text-white"
                        : "border border-black border-2 bg-[#fdfaf6] text-gray-700 hover:text-[#ff3b30]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5 space-y-2 border-t border-black border-2 pt-4">
              <label className="flex cursor-pointer items-center gap-2 font-mono text-xs text-black">
                <input
                  type="checkbox"
                  checked={onlyDisplay}
                  onChange={(e) => setOnlyDisplay(e.target.checked)}
                  className="accent-[#22d3ee]"
                />
                Has built-in display
              </label>
              <label className="flex cursor-pointer items-center gap-2 font-mono text-xs text-black">
                <input
                  type="checkbox"
                  checked={onlyBattery}
                  onChange={(e) => setOnlyBattery(e.target.checked)}
                  className="accent-[#22d3ee]"
                />
                LiPo battery support
              </label>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-9">
          {viewMode === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((board) => (
                <Link
                  key={board.slug}
                  href={`/boards/${board.vendorSlug}/${board.modelSlug}`}
                  className="group flex flex-col justify-between rounded-none border-4 border-black shadow-[6px_6px_0px_0px_#000000] border border-black border-2 bg-white p-5 transition hover:border-black/60"
                >
                  <div>
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="uppercase text-[#ff3b30]">{board.vendor}</span>
                      <span className="rounded border border-black border-2 bg-[#fdfaf6] px-2 py-0.5 text-gray-700">
                        {board.soc}
                      </span>
                    </div>

                    <div className="my-4 flex items-center justify-center rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] bg-white p-4">
                      <BoardIllustration board={board} className="h-24 w-24" />
                    </div>

                    <h2 className="text-lg font-bold text-black group-hover:text-[#ff3b30] transition">
                      {board.name}
                    </h2>
                    <p className="mt-1 line-clamp-2 text-xs text-gray-700">{board.summary}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-black border-2 pt-3 font-mono text-[11px] text-gray-600">
                    <span>{board.flash}</span>
                    <span className="text-black">{board.projectCount} projects →</span>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-none border-4 border-black shadow-[6px_6px_0px_0px_#000000] border border-black border-2 bg-white">
              <table className="w-full text-left font-mono text-xs">
                <thead className="border-b border-black border-2 bg-[#fdfaf6] text-[11px] uppercase text-gray-600">
                  <tr>
                    <th className="px-4 py-3">Board</th>
                    <th className="px-4 py-3">Vendor</th>
                    <th className="px-4 py-3">SoC</th>
                    <th className="px-4 py-3">Flash</th>
                    <th className="px-4 py-3">PSRAM</th>
                    <th className="px-4 py-3 text-right">Projects</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1e293b]">
                  {filtered.map((b) => (
                    <tr key={b.slug} className="hover:bg-[#ffcc00] transition">
                      <td className="px-4 py-3 font-sans font-semibold text-black">
                        <Link
                          href={`/boards/${b.vendorSlug}/${b.modelSlug}`}
                          className="hover:text-[#ff3b30]"
                        >
                          {b.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-gray-700">{b.vendor}</td>
                      <td className="px-4 py-3 text-[#ff3b30]">{b.soc}</td>
                      <td className="px-4 py-3 text-black">{b.flash}</td>
                      <td className="px-4 py-3 text-gray-700">{b.psram}</td>
                      <td className="px-4 py-3 text-right text-black">{b.projectCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
