"use client";

import React, { Suspense, use } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Code2, ExternalLink, Terminal } from "lucide-react";
import { BOARDS, PROJECTS } from "@/data/esphub-data";
import { useEspHub } from "@/context/EspHubContext";

function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) notFound();

  const { setInstallTarget } = useEspHub();
  const supportedBoards = BOARDS.filter((b) =>
    project.supportedBoardSlugs.includes(b.slug)
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <nav className="flex items-center gap-2 font-mono text-xs text-gray-600">
        <Link href="/projects" className="hover:text-[#ff3b30]">
          Projects
        </Link>
        <span>/</span>
        <span className="text-black">{project.name}</span>
      </nav>

      <div className="mt-6 flex flex-col justify-between gap-6 border-b border-black border-2 pb-8 lg:flex-row lg:items-end">
        <div className="max-w-3xl">
          <div className="flex items-center gap-2 font-mono text-xs">
            <span className="rounded bg-[#ff3b30] px-2 py-0.5 font-bold text-white">
              smart-esp {project.tag}
            </span>
            <span className="text-gray-600">Adapted from {project.upstream}</span>
          </div>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-black sm:text-4xl">
            {project.name}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-gray-800 sm:text-base">
            {project.description}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href={`/studio?project=${encodeURIComponent(project.slug)}`}
            className="inline-flex items-center gap-2 rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] bg-[#ff3b30] px-4 py-2.5 font-mono text-xs font-bold text-white"
          >
            <Code2 className="h-4 w-4" />
            Open in Web Studio
          </Link>
          <button
            onClick={() => setInstallTarget({ projectSlug: project.slug })}
            className="inline-flex items-center gap-2 rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black/60 bg-white px-4 py-2.5 font-mono text-xs font-semibold text-[#ff3b30]"
          >
            <Terminal className="h-4 w-4" />
            Install via Agent →
          </button>
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black border-2 px-4 py-2.5 font-mono text-xs text-black hover:text-[#ff3b30]"
          >
            View source <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Source Preview */}
      {project.files[0] && (
        <section className="mt-8">
          <div className="flex items-center justify-between rounded-t-xl border border-black border-2 bg-white px-4 py-2.5 font-mono text-xs text-gray-700">
            <span>{project.files[0].path}</span>
            <Link
              href={`/studio?project=${encodeURIComponent(project.slug)}`}
              className="text-[#ff3b30] hover:underline"
            >
              Edit &amp; Flash in Web Studio →
            </Link>
          </div>
          <pre className="overflow-x-auto rounded-b-xl border border-t-0 border-black border-2 bg-[#1c1c1e] p-4 font-mono text-xs leading-relaxed text-white">
            {project.files[0].content}
          </pre>
        </section>
      )}

      {/* Supported Boards */}
      <section className="mt-10">
        <h2 className="text-xl font-bold text-black">
          Supported Boards ({supportedBoards.length})
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {supportedBoards.map((b) => (
            <div
              key={b.slug}
              className="rounded-none border-2 border-black shadow-[4px_4px_0px_0px_#000000] border border-black border-2 bg-white p-4"
            >
              <div className="font-mono text-[11px] uppercase text-[#ff3b30]">{b.vendor}</div>
              <div className="mt-1 font-bold text-black">{b.name}</div>
              <div className="mt-1 font-mono text-xs text-gray-600">
                {b.soc} · {b.flash}
              </div>
              <div className="mt-4 flex gap-2">
                <Link
                  href={`/studio?board=${encodeURIComponent(b.slug)}&project=${encodeURIComponent(
                    project.slug
                  )}`}
                  className="rounded-none border-2 border-black bg-[#ff3b30] px-2.5 py-1 font-mono text-[11px] font-bold text-white"
                >
                  Flash / Studio
                </Link>
                <Link
                  href={`/boards/${b.vendorSlug}/${b.modelSlug}`}
                  className="rounded-none border-2 border-black border border-black border-2 px-2.5 py-1 font-mono text-[11px] text-black"
                >
                  Spec
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-6 py-16 font-mono text-xs text-gray-700">
          Loading project...
        </div>
      }
    >
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}
