import { createAnthropic } from "@ai-sdk/anthropic";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { createOpenAI } from "@ai-sdk/openai";
import type { LanguageModel } from "ai";

const DEFAULT_GATEWAY_MODEL = "google/gemini-2.5-pro";
const DEFAULT_GEMINI_MODEL = "gemini-2.5-flash";
const DEFAULT_ANTHROPIC_MODEL = "claude-opus-4-8";
const DEFAULT_OPENAI_MODEL = "gpt-4o";

export function resolveGenerationModel(): LanguageModel | string {
  const geminiApiKey = resolveGeminiApiKey();
  if (geminiApiKey) {
    const google = createGoogleGenerativeAI({ apiKey: geminiApiKey });
    return google(resolveGeminiModelId());
  }

  const anthropicApiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (anthropicApiKey) {
    const anthropic = createAnthropic({ apiKey: anthropicApiKey });
    return anthropic(resolveAnthropicModelId());
  }

  const openaiApiKey = process.env.OPENAI_API_KEY?.trim();
  if (openaiApiKey) {
    const openai = createOpenAI({ apiKey: openaiApiKey });
    // Use the Chat API — the default Responses API can drop long-lived connections.
    return openai.chat(resolveOpenAiModelId());
  }

  return process.env.AI_MODEL ?? DEFAULT_GATEWAY_MODEL;
}

function resolveGeminiApiKey(): string | undefined {
  return (
    process.env.GEMINI_API_KEY?.trim() ||
    process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim()
  );
}

function resolveGeminiModelId(): string {
  const geminiModel = process.env.GEMINI_MODEL?.trim();
  if (geminiModel) {
    return geminiModel;
  }

  return resolveProviderModelId(DEFAULT_GEMINI_MODEL);
}

function resolveAnthropicModelId(): string {
  const anthropicModel = process.env.ANTHROPIC_MODEL?.trim();
  if (anthropicModel) {
    return anthropicModel;
  }

  return resolveProviderModelId(DEFAULT_ANTHROPIC_MODEL);
}

function resolveOpenAiModelId(): string {
  const openaiModel = process.env.OPENAI_MODEL?.trim();
  if (openaiModel) {
    return openaiModel;
  }

  return resolveProviderModelId(DEFAULT_OPENAI_MODEL);
}

function resolveProviderModelId(fallback: string): string {
  const sharedModel = process.env.AI_MODEL?.trim();
  if (sharedModel?.includes("/")) {
    return sharedModel.split("/").pop() ?? fallback;
  }

  if (sharedModel) {
    return sharedModel;
  }

  return fallback;
}

export function getGenerationErrorMessage(error: unknown): string {
  if (!isObject(error)) {
    return "Could not generate an SVG.";
  }

  const lastError = error.lastError;
  if (lastError instanceof Error && lastError.message) {
    return lastError.message;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Could not generate an SVG.";
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
