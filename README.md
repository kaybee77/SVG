# SVG Image Generator

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-black?logo=next.js&logoColor=white)](https://nextjs.org)
[![Vercel AI SDK](https://img.shields.io/badge/Vercel%20AI%20SDK-v6-000?logo=vercel&logoColor=white)](https://sdk.vercel.ai)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)

Open-source AI app that turns text prompts into **safe, editable SVG artwork**. Describe what you want, pick style options, preview the result, and download the markup.

**Repository:** [github.com/kaybee77/SVG](https://github.com/kaybee77/SVG) · **Website:** [www.kwameaieng.com](https://www.kwameaieng.com) · **License:** [MIT](LICENSE)

Built with **Next.js 16 App Router**, **React 19**, **TypeScript**, **Tailwind CSS 4**, and the **Vercel AI SDK v6**. Supports direct **Gemini**, **Anthropic Claude**, and **OpenAI** APIs, plus **Vercel AI Gateway** as a fallback.

## Tech stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16.2 (App Router, Turbopack) |
| Language | TypeScript 5 |
| UI | React 19, Tailwind CSS 4, Geist font |
| AI SDK | `ai` v6 · `@ai-sdk/google` · `@ai-sdk/anthropic` · `@ai-sdk/openai` |
| Default models | `gemini-2.5-flash` (direct Gemini) · `claude-opus-4-8` (Anthropic) · `gpt-4o` (OpenAI) · `google/gemini-2.5-pro` (Gateway) |
| API route | `POST /api/generate-svg` |
| Security | Server-side SVG extraction, validation, and sanitization (`lib/svg.ts`) |
| Provider routing | Env-based priority in `lib/ai.ts` — Gemini → Anthropic → OpenAI → Gateway |
| Hosting | [Vercel](https://vercel.com) (recommended) |

## Architecture

```mermaid
flowchart LR
  subgraph client [Browser]
    UI[SvgGenerator UI]
    Preview[SvgPreview]
  end
  subgraph next [Next.js]
    API["/api/generate-svg"]
    AI[lib/ai.ts]
    SVG[lib/svg.ts]
  end
  subgraph providers [AI providers]
    Gemini[Google Gemini]
    Anthropic[Anthropic Claude]
    OpenAI[OpenAI]
    Gateway[Vercel AI Gateway]
  end
  UI --> API
  API --> AI
  AI --> Gemini
  AI --> Anthropic
  AI --> OpenAI
  AI --> Gateway
  API --> SVG
  SVG --> Preview
```

**Request flow:** the UI POSTs a prompt and style options to `/api/generate-svg`. The route resolves an AI provider from environment variables, calls `generateText`, then validates and sanitizes the returned SVG before sending it to the browser. Unsafe markup is rejected on the server.

**Provider priority:** Gemini → Anthropic → OpenAI → Vercel AI Gateway.

## Project structure

```
app/
  page.tsx                  Landing page
  layout.tsx                Root layout and metadata
  globals.css               Global styles
  api/generate-svg/
    route.ts                Prompt-to-SVG API route
components/
  svg-generator.tsx         Prompt form and generation controls
  svg-preview.tsx           Live SVG preview and download
lib/
  ai.ts                     Provider and model resolution
  svg.ts                    SVG extraction, validation, sanitization
public/                     Static assets
.env.example                Environment variable template
```

## Quick start

```bash
git clone https://github.com/kaybee77/SVG.git
cd SVG
npm install
cp .env.example .env.local
```

Add your AI API key to `.env.local` (see [Environment variables](#environment-variables)), then:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint |

## Environment variables

Copy [`.env.example`](.env.example) to `.env.local` for local development:

```bash
cp .env.example .env.local
```

Never use `NEXT_PUBLIC_` for AI secrets — those values are exposed to the browser bundle.

### Direct provider keys (recommended)

| Variable | Required | Description |
| --- | --- | --- |
| `GEMINI_API_KEY` | One provider required | Google AI Studio API key. Takes highest priority. |
| `GEMINI_MODEL` | Optional | Gemini model ID (default: `gemini-2.5-flash`; use `gemini-2.5-pro` with billing enabled) |
| `ANTHROPIC_API_KEY` | One provider required | Anthropic API key |
| `ANTHROPIC_MODEL` | Optional | Claude model ID (default: `claude-opus-4-8`) |
| `OPENAI_API_KEY` | One provider required | OpenAI API key |
| `OPENAI_MODEL` | Optional | OpenAI model ID (default: `gpt-4o`) |

### Vercel AI Gateway (alternative)

| Variable | Required | Description |
| --- | --- | --- |
| `VERCEL_OIDC_TOKEN` | Optional | Provisioned by `vercel env pull .env.local` after `vercel link` |
| `AI_GATEWAY_API_KEY` | Optional | Server-only Gateway key for non-Vercel environments |
| `AI_MODEL` | Optional | Gateway model string (default: `google/gemini-2.5-pro`) |

Gateway setup:

```bash
npm install -g vercel
vercel login
vercel link
vercel env pull .env.local
```

Refresh an expired OIDC token with `vercel env pull .env.local --yes`.

## API reference

Endpoint:

```http
POST /api/generate-svg
Content-Type: application/json
```

Request body:

```json
{
  "prompt": "A cute robot watering a plant, flat vector style",
  "style": "flat-vector",
  "palette": "pastel",
  "aspectRatio": "1:1",
  "detailLevel": "medium"
}
```

Successful response:

```json
{
  "svg": "<svg ...>...</svg>",
  "title": "Robot watering a plant",
  "warnings": []
}
```

Error response:

```json
{
  "error": "Could not generate an SVG."
}
```

Frontend example:

```ts
const response = await fetch("/api/generate-svg", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    prompt: "A blue mountain logo in minimal SVG style",
    style: "minimal",
    palette: "blue",
    aspectRatio: "1:1",
    detailLevel: "low",
  }),
});

const result = await response.json();
```

Manual API test:

```bash
curl -X POST http://localhost:3000/api/generate-svg \
  -H "Content-Type: application/json" \
  -d "{\"prompt\":\"A blue mountain logo in minimal SVG style\",\"style\":\"minimal\",\"palette\":\"blue\",\"aspectRatio\":\"1:1\",\"detailLevel\":\"low\"}"
```

## Design choices

- **Multi-provider AI routing** — `lib/ai.ts` picks Gemini, Anthropic, OpenAI, or Gateway from env vars so contributors can use whichever API key they already have.
- **Server-side SVG validation** — generated markup is checked before the browser receives it. Scripts, event handlers, `foreignObject`, external URLs, data URLs, `@import`, and raster embeds are rejected.
- **Inline `url(#id)` allowed** — gradients, patterns, and filters using internal SVG references pass validation; only external `url(http...)` and `url(data:...)` are blocked.
- **Prompt controls in the UI** — style, palette, aspect ratio, and detail level are sent to the model to steer output without editing code.
- **OpenAI Chat API** — OpenAI calls use the Chat API instead of the Responses API to avoid long-lived connection drops during generation.
- **Gemini-first defaults** — `gemini-2.5-flash` is the recommended direct model for local development and the free tier.

## Deployment

Deploy on [Vercel](https://vercel.com) and set your chosen AI provider keys in the project environment settings.

| Setting | Value |
| --- | --- |
| Install command | `npm ci` |
| Build command | `npm run build` |
| Output directory | `.next` (default) |

When the project is linked to Vercel, OIDC auth for AI Gateway is available automatically. For most local setups, a direct `GEMINI_API_KEY` is simpler and avoids Gateway billing requirements.

## Contributing

This project is open source under the [MIT License](LICENSE).

- **Issues & feature requests:** [github.com/kaybee77/SVG/issues](https://github.com/kaybee77/SVG/issues)
- **Workflow:** fork the repo, create a branch, open a pull request
- **Secrets:** never commit `.env.local` or API keys

## License

MIT — see [LICENSE](LICENSE).
