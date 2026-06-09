# SVG Image Generator App

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![GitHub](https://img.shields.io/badge/GitHub-kaybee77%2FSVG-181717?logo=github)](https://github.com/kaybee77/SVG)

Open-source AI app that generates safe, editable SVG artwork from a text prompt.
It uses a Next.js App Router UI plus a server-side API route that calls the
Vercel AI SDK and validates the returned SVG before previewing it in the browser.

## Open Source

This project is released under the [MIT License](LICENSE). You are free to use,
modify, and distribute it.

- **Repository:** https://github.com/kaybee77/SVG
- **Issues & feature requests:** https://github.com/kaybee77/SVG/issues
- **Contributing:** fork the repo, create a branch, open a pull request

Bring your own API key. Copy `.env.example` to `.env.local` and never commit
secrets.

## Setup

Install dependencies:

```bash
npm install
```

Set up AI Gateway authentication. The preferred local setup is Vercel OIDC,
which lets the app call AI Gateway without storing provider-specific API keys.

1. Install the Vercel CLI if you do not already have it:

```bash
npm install -g vercel
```

2. Log in to your Vercel account:

```bash
vercel login
```

3. Link this local folder to a Vercel project:

```bash
vercel link
```

Follow the prompts in the terminal. You can choose an existing Vercel project or
create a new one. After linking, Vercel creates a local `.vercel` folder with
project metadata.

4. Enable AI Gateway for the linked project in the Vercel dashboard:

```text
Vercel Dashboard -> Your Project -> Settings -> AI Gateway
```

5. Pull development environment variables into `.env.local`:

```bash
vercel env pull .env.local
```

That writes a server-only `VERCEL_OIDC_TOKEN` to `.env.local`. Next.js loads
`.env.local` automatically when you run the app, and the AI SDK uses that token
to authenticate server-side requests.

6. If generation later fails because the local token expired, refresh it:

```bash
vercel env pull .env.local --yes
```

For non-Vercel environments, set a server-only AI Gateway key instead:

```bash
AI_GATEWAY_API_KEY=your-key-here
```

You can optionally override the model:

```bash
AI_MODEL=google/gemini-2.5-pro
```

For direct Gemini access (no Gateway), set `GEMINI_API_KEY` in `.env.local`.
It takes priority over Anthropic, OpenAI, and Gateway when present.

Never use `NEXT_PUBLIC_` for AI secrets. Variables with that prefix are exposed
to the browser bundle.

## Run The App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## API Usage

The UI calls the generation route directly, and you can call it from your own
code while the app is running.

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
  "error": "Could not generate a valid SVG. Try a more specific prompt."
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

## Safety Rules

Generated output is checked on the server before the browser receives it. The
route rejects SVGs containing scripts, event handler attributes, embedded
foreign objects, external URLs, data URLs, active CSS imports, and raster image
embeds.

## Scripts

```bash
npm run dev
npm run build
npm run lint
```

## Deploy

Deploy on Vercel and enable AI Gateway for the project. On Vercel deployments,
OIDC auth is provided automatically after the project is linked and configured.

## License

MIT — see [LICENSE](LICENSE).
