import { generateText } from "ai";
import { NextResponse } from "next/server";

import {
  getGenerationErrorMessage,
  resolveGenerationModel,
} from "@/lib/ai";
import { validateAndSanitizeSvg } from "@/lib/svg";

type GenerateSvgRequest = {
  prompt: string;
  style?: string;
  palette?: string;
  aspectRatio?: string;
  detailLevel?: string;
};

const MAX_PROMPT_LENGTH = 800;

export async function POST(request: Request) {
  let body: GenerateSvgRequest;

  try {
    body = parseRequestBody(await request.json());
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Invalid request body. Send JSON with a prompt.",
      },
      { status: 400 },
    );
  }

  try {
    const { text } = await generateText({
      model: resolveGenerationModel(),
      maxRetries: 2,
      system: [
        "You are an expert SVG illustrator.",
        "Return only one complete inline SVG document. Do not use Markdown.",
        "The SVG must be self-contained and must not include scripts, event handlers, foreignObject, external URLs, data URLs, imports, raster images, or animation.",
        "Use only inline defs for gradients, patterns, and filters. Reference them with url(#id) only — never url(http...) or url(data:...).",
        "Do not use @import, <style> blocks with external URLs, or xlink:href to remote resources.",
        "Include a viewBox, width, height, a descriptive <title>, and accessible vector-only shapes.",
        "Prefer clean semantic grouping, compact markup, and valid XML-compatible SVG.",
      ].join(" "),
      prompt: buildSvgPrompt(body),
    });

    const result = validateAndSanitizeSvg(text);

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 502 });
    }

    return NextResponse.json({
      svg: result.svg,
      title: result.title,
      warnings: result.warnings,
    });
  } catch (error) {
    console.error("SVG generation failed", error);

    return NextResponse.json(
      { error: getGenerationErrorMessage(error) },
      { status: 500 },
    );
  }
}

function parseRequestBody(value: unknown): GenerateSvgRequest {
  if (!isObject(value)) {
    throw new Error("Invalid request body. Send a JSON object.");
  }

  const prompt = readString(value.prompt).trim();

  if (!prompt) {
    throw new Error("Prompt is required.");
  }

  if (prompt.length > MAX_PROMPT_LENGTH) {
    throw new Error(`Prompt must be ${MAX_PROMPT_LENGTH} characters or less.`);
  }

  return {
    prompt,
    style: readString(value.style),
    palette: readString(value.palette),
    aspectRatio: readString(value.aspectRatio),
    detailLevel: readString(value.detailLevel),
  };
}

function buildSvgPrompt({
  prompt,
  style = "flat-vector",
  palette = "balanced",
  aspectRatio = "1:1",
  detailLevel = "medium",
}: GenerateSvgRequest): string {
  return [
    `Create an SVG for this prompt: ${prompt}`,
    `Visual style: ${style}.`,
    `Color palette: ${palette}.`,
    `Aspect ratio: ${aspectRatio}.`,
    `Detail level: ${detailLevel}.`,
    "Use only SVG vector primitives, gradients, paths, text, masks, and groups that are safe in inline SVG.",
    "Do not explain the result. Return only the SVG markup.",
  ].join("\n");
}

function readString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
