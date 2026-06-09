export type SvgValidationResult =
  | {
      ok: true;
      svg: string;
      title: string;
      warnings: string[];
    }
  | {
      ok: false;
      error: string;
    };

const BLOCKED_ELEMENT_PATTERN =
  /<(script|foreignObject|iframe|object|embed|link|meta|base|image)\b/i;
const EVENT_HANDLER_PATTERN = /\son[a-z]+\s*=/i;
const EXTERNAL_REFERENCE_PATTERN =
  /\s(?:href|src|xlink:href)\s*=\s*["'](?:https?:|\/\/|data:|javascript:)/i;
const ACTIVE_CSS_PATTERN = /(?:@import|expression\s*\()/i;
const EXTERNAL_URL_PATTERN =
  /url\s*\(\s*["']?(?:https?:|\/\/|data:|javascript:)/i;

export function validateAndSanitizeSvg(input: string): SvgValidationResult {
  const extractedSvg = extractSvg(input);

  if (!extractedSvg) {
    return {
      ok: false,
      error: "The model did not return a complete SVG document.",
    };
  }

  const svg = extractedSvg
    .replace(/```(?:svg)?/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();

  if (!/^<svg[\s>]/i.test(svg) || !/<\/svg>$/i.test(svg)) {
    return {
      ok: false,
      error: "The response must contain exactly one complete <svg> element.",
    };
  }

  if (BLOCKED_ELEMENT_PATTERN.test(svg)) {
    return {
      ok: false,
      error: "The SVG contains blocked elements such as scripts or embeds.",
    };
  }

  if (EVENT_HANDLER_PATTERN.test(svg)) {
    return {
      ok: false,
      error: "The SVG contains event handler attributes, which are not allowed.",
    };
  }

  if (
    EXTERNAL_REFERENCE_PATTERN.test(svg) ||
    ACTIVE_CSS_PATTERN.test(svg) ||
    EXTERNAL_URL_PATTERN.test(svg)
  ) {
    return {
      ok: false,
      error: "The SVG contains external references or active CSS.",
    };
  }

  const warnings: string[] = [];

  if (!/\sviewBox\s*=/i.test(svg)) {
    warnings.push("The SVG is missing a viewBox attribute.");
  }

  if (!/<title[\s>]/i.test(svg)) {
    warnings.push("The SVG is missing a title element.");
  }

  return {
    ok: true,
    svg,
    title: extractTitle(svg) ?? "Generated SVG",
    warnings,
  };
}

export function createSvgFilename(title: string): string {
  const safeTitle = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);

  return `${safeTitle || "generated-svg"}.svg`;
}

function extractSvg(input: string): string | null {
  const withoutCodeFence = input.replace(/```(?:svg)?/gi, "").trim();
  const match = withoutCodeFence.match(/<svg\b[\s\S]*?<\/svg>/i);

  return match?.[0] ?? null;
}

function extractTitle(svg: string): string | null {
  const match = svg.match(/<title[^>]*>([\s\S]*?)<\/title>/i);

  if (!match?.[1]) {
    return null;
  }

  return decodeBasicEntities(match[1].replace(/<[^>]*>/g, "").trim());
}

function decodeBasicEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}
