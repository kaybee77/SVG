"use client";

import { createSvgFilename } from "@/lib/svg";

type SvgPreviewProps = {
  svg: string;
  title: string;
  warnings: string[];
  onClear: () => void;
};

export function SvgPreview({ svg, title, warnings, onClear }: SvgPreviewProps) {
  async function copySvg() {
    await navigator.clipboard.writeText(svg);
  }

  function downloadSvg() {
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = createSvgFilename(title);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="flex h-full min-h-[560px] flex-col rounded-[2rem] border border-white/70 bg-white/80 p-4 shadow-2xl shadow-slate-200/70 backdrop-blur dark:border-white/10 dark:bg-slate-950/80 dark:shadow-black/30">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-600 dark:text-cyan-300">
            Preview
          </p>
          <h2 className="mt-2 text-xl font-semibold text-slate-950 dark:text-white">
            {title}
          </h2>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copySvg}
            className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-cyan-300 hover:text-cyan-700 dark:border-slate-800 dark:text-slate-200 dark:hover:border-cyan-500 dark:hover:text-cyan-200"
          >
            Copy SVG
          </button>
          <button
            type="button"
            onClick={downloadSvg}
            className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-700 dark:bg-white dark:text-slate-950 dark:hover:bg-cyan-100"
          >
            Download
          </button>
          <button
            type="button"
            onClick={onClear}
            className="rounded-full px-4 py-2 text-sm font-semibold text-slate-500 transition hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
          >
            Clear
          </button>
        </div>
      </div>

      {warnings.length > 0 ? (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-400/30 dark:bg-amber-400/10 dark:text-amber-100">
          {warnings.join(" ")}
        </div>
      ) : null}

      <div className="mt-4 flex flex-1 items-center justify-center overflow-hidden rounded-[1.5rem] border border-slate-200 bg-[radial-gradient(circle_at_1px_1px,rgba(15,23,42,0.12)_1px,transparent_0)] [background-size:20px_20px] dark:border-slate-800 dark:bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.13)_1px,transparent_0)]">
        <iframe
          title={title}
          srcDoc={svg}
          sandbox=""
          className="h-full min-h-[420px] w-full bg-white dark:bg-slate-950"
        />
      </div>
    </section>
  );
}
