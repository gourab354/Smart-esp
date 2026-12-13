import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t-4 border-black bg-[#ffcc00] py-8 text-xs text-black">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-3 font-mono font-black uppercase">
          <span className="bg-black px-2 py-0.5 text-[#ffcc00]">smart-esp</span>
          <span>·</span>
          <span>Browser ESP32 IDE, Simulator &amp; Wireless OTA</span>
        </div>
        <div className="flex flex-wrap items-center gap-5 font-black uppercase">
          <Link href="/" className="hover:underline decoration-4 underline-offset-4">
            Overview
          </Link>
          <Link href="/studio" className="text-[#ff3b30] hover:underline decoration-4 underline-offset-4">
            Web Studio
          </Link>
          <Link href="/boards" className="hover:underline decoration-4 underline-offset-4">
            Boards
          </Link>
          <Link href="/projects" className="hover:underline decoration-4 underline-offset-4">
            Projects
          </Link>
          <Link href="/workspace" className="hover:underline decoration-4 underline-offset-4">
            Devices
          </Link>
          <Link href="/guides" className="hover:underline decoration-4 underline-offset-4">
            Docs
          </Link>
        </div>
      </div>
    </footer>
  );
}
