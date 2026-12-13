"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Code2, Radio } from "lucide-react";

export function Navbar() {
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Overview" },
    { href: "/studio", label: "Studio" },
    { href: "/boards", label: "Boards" },
    { href: "/projects", label: "Projects" },
    { href: "/workspace", label: "Devices" },
    { href: "/guides", label: "Docs" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b-4 border-black bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center border-2 border-black bg-[#ffcc00] text-black shadow-[3px_3px_0px_0px_#000000] transition group-hover:bg-[#ff3b30] group-hover:text-white">
            <Radio className="h-4 w-4 stroke-[2.5]" />
          </div>
          <span className="font-mono text-lg font-black uppercase tracking-tighter text-black">
            smart-<span className="bg-black px-1.5 py-0.5 text-[#ffcc00]">esp</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-1.5">
          {navItems.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`border-2 border-black px-3 py-1.5 text-xs font-black uppercase tracking-wide transition ${
                  active
                    ? "bg-[#ffcc00] text-black shadow-[3px_3px_0px_0px_#000000]"
                    : "bg-white text-black hover:bg-[#fff085]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/studio"
            className="inline-flex items-center gap-1.5 border-2 border-black bg-[#ff3b30] px-3.5 py-1.5 text-xs font-black uppercase text-white shadow-[3px_3px_0px_0px_#000000] hover:bg-[#e40014] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition"
          >
            <Code2 className="h-3.5 w-3.5" />
            Studio →
          </Link>
          <Link
            href="/workspace"
            className="hidden sm:inline-flex items-center gap-1 border-2 border-black bg-[#007aff] px-3 py-1.5 text-xs font-black uppercase text-white shadow-[3px_3px_0px_0px_#000000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none transition"
          >
            Console
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </header>
  );
}
