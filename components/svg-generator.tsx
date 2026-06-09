"use client";

import { FormEvent, useMemo, useState } from "react";

import { SvgPreview } from "@/components/svg-preview";

type GeneratedSvg = {
  svg: string;
  title: string;
  warnings: string[];
};

const examplePrompts = [
  "A cute robot watering a tiny houseplant, flat vector style",
  "A neon cyberpunk fox logo with geometric shapes",
  "A calm mountain sunrise badge for an outdoor brand",
];

const styles = ["flat-vector", "minimal", "logo", "isometric", "line-art"];
const palettes = ["balanced", "pastel", "blue", "sunset", "monochrome"];
const aspectRatios = ["1:1", "16:9", "4:3", "3:4"];
const detailLevels = ["low", "medium", "high"];

export function SvgGenerator() {
  const [prompt, setPrompt] = useState(examplePrompts[0]);
  const [style, setStyle] = useState(styles[0]);
  const [palette, setPalette] = useState(palettes[0]);
  const [aspectRatio, setAspectRatio] = useState(aspectRatios[0]);
  const [detailLevel, setDetailLevel] = useState(detailLevels[1]);
  const [result, setResult] = useState<GeneratedSvg | null>(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const canGenerate = useMemo(
    () => prompt.trim().length > 0 && !isLoading,
    [isLoading, prompt],
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/generate-svg", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt,
          style,
          palette,
          aspectRatio,
          detailLevel,
        }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "SVG generation failed.");
      }

      setResult(payload);
    } catch (generationError) {
      setError(
        generationError instanceof Error
          ? generationError.message
          : "SVG generation failed.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="rounded-[2rem] border border-white/70 bg-white/85 p-6 shadow-2xl shadow-slate-200/70 backdrop-blur dark:border-white/10 dark:bg-slate-950/80 dark:shadow-black/30">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-cyan-600 dark:text-cyan-300">
          Prompt to SVG
        </p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-5xl">
          Generate editable vector art from a prompt.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 dark:text-slate-300">
          Describe an icon, logo, illustration, or scene. The server asks an AI
          model for safe SVG markup, validates it, then returns a preview you
          can copy or download.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <label className="block">
            <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Image prompt
            </span>
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              maxLength={800}
              rows={6}
              className="mt-2 w-full resize-none rounded-3xl border border-slate-200 bg-white px-4 py-3 text-base leading-7 text-slate-950 outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:ring-cyan-900/40"
              placeholder="Describe the SVG you want to generate..."
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <SelectField
              label="Style"
              value={style}
              options={styles}
              onChange={setStyle}
            />
            <SelectField
              label="Palette"
              value={palette}
              options={palettes}
              onChange={setPalette}
            />
            <SelectField
              label="Aspect ratio"
              value={aspectRatio}
              options={aspectRatios}
              onChange={setAspectRatio}
            />
            <SelectField
              label="Detail"
              value={detailLevel}
              options={detailLevels}
              onChange={setDetailLevel}
            />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
              Try an example
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {examplePrompts.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setPrompt(example)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-2 text-left text-xs font-medium text-slate-600 transition hover:border-cyan-300 hover:text-cyan-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-cyan-500 dark:hover:text-cyan-200"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          {error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-400/30 dark:bg-red-400/10 dark:text-red-200">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={!canGenerate}
            className="flex w-full items-center justify-center rounded-full bg-cyan-500 px-6 py-4 text-base font-bold text-white shadow-lg shadow-cyan-500/25 transition hover:bg-cyan-600 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none dark:disabled:bg-slate-700"
          >
            {isLoading ? "Generating SVG..." : "Generate SVG"}
          </button>
        </form>
      </section>

      {result ? (
        <SvgPreview
          svg={result.svg}
          title={result.title}
          warnings={result.warnings}
          onClear={() => setResult(null)}
        />
      ) : (
        <EmptyPreview />
      )}
    </div>
  );
}

type SelectFieldProps = {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
};

function SelectField({ label, value, options, onChange }: SelectFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">
        {label}
      </span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-800 outline-none transition focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100 dark:border-slate-800 dark:bg-slate-900 dark:text-white dark:focus:ring-cyan-900/40"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

function EmptyPreview() {
  return (
    <section className="flex min-h-[560px] flex-col items-center justify-center rounded-[2rem] border border-dashed border-slate-300 bg-white/50 p-8 text-center shadow-2xl shadow-slate-200/50 backdrop-blur dark:border-slate-700 dark:bg-slate-950/50 dark:shadow-black/20">
      <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-cyan-100 text-3xl text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-200">
        SVG
      </div>
      <h2 className="mt-6 text-2xl font-semibold text-slate-950 dark:text-white">
        Your vector preview appears here.
      </h2>
      <p className="mt-3 max-w-md text-sm leading-6 text-slate-600 dark:text-slate-300">
        Generated markup is validated on the server before it reaches this
        isolated preview frame.
      </p>
    </section>
  );
}
