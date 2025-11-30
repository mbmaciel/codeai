# Repository Guidelines

## Project Structure & Module Organization
- `main.js`: Express entry point; loads environment variables, serves `public/`, and exposes `GET /` plus `POST /chat` that streams OpenRouter responses over Server-Sent Events. Keep streaming logic cohesive here.
- `public/index.html`: Single-page chat UI; uses `fetch` to post to `/chat`, renders Markdown with `marked` and syntax highlighting with `highlight.js`.
- `.env` (not committed): Provide `API_KEY`, `MODEL`, and optional `SYSTEM_PROMPT`; `PORT` defaults to `3000`.

## Build, Test, and Development Commands
- Install deps once: `npm install`.
- Run locally: `npm start` (runs `node main.js`).
- Linting is not yet configured; consider running `node --check main.js` for quick syntax validation before pushing.
- No build step is required; static assets are served directly from `public/`.

## Coding Style & Naming Conventions
- JavaScript uses ES modules and 2-space indentation; prefer `const`/`let`, arrow functions, and camelCase identifiers (`chatBox`, `reasoningTokens`).
- Keep server routes thin and defensive: validate payloads early and return JSON errors with proper status codes.
- On the client, avoid inline `innerHTML` except when using `marked`; sanitize or parse Markdown as already implemented.
- Do not hardcode secrets or models—read from `.env` and document any new keys in this guide.

## Testing Guidelines
- No automated tests exist yet. When adding tests, use a lightweight runner such as `vitest` or `jest` and `supertest` for the `/chat` endpoint.
- Name tests after the behavior (e.g., `chat-streams-usage-info.test.js`) and keep fixtures under `__tests__/` or `tests/`.
- For manual smoke tests: start the server, load `/`, send a prompt, and confirm streamed chunks, usage token badge, and error handling for empty messages.

## Commit & Pull Request Guidelines
- No historical git conventions in this repo; favor concise, imperative commit messages (e.g., `Add streaming usage metric to chat response`).
- In pull requests, include: what changed, why, testing performed, and any screenshots of UI tweaks. Link related tickets or issues when available.
- Keep changes scoped: separate server and UI alterations into distinct commits where practical.

## Security & Configuration Tips
- Never commit `.env` or API keys. Use `.env.example` when introducing new configuration.
- Validate inputs at `/chat` to prevent empty or oversized payloads; log errors server-side only.
- If adding external libraries, pin versions in `package.json` and document required env vars or setup steps here.
