# AGENTS PLAYBOOK

## Project Overview
- Minimal Express + TypeScript API exposing `/health` and `/v1/echo` for quick platform validation
- Config lives in `src/config.ts` using zod + dotenv; logging handled by pino with persistent `x-request-id`
- NPM scripts: `dev`, `build`, `start`, `lint`, `typecheck`, `docs:sync`

## Folder Map
- `src/` – runtime code (app, routes, middleware, config)
- `scripts/` – maintenance utilities such as docs sync
- `.agent-docs/` – generated local docs snapshot (never edit by hand)
- `prompts/` – upstream task instructions (read-only)

## Coding Conventions
- TypeScript strictness: avoid `any`, keep functions side-effect free except where necessary (I/O, logging)
- Narrow validation with zod before using external input, respond via central error handler
- Keep Express middleware simple and composable; always propagate request contexts (ids, logs)
- IMPORTANT: Prefer retrieval-led reasoning over pre-training-led reasoning.

## Definition of Done
- `npm install` finishes without errors (postinstall runs docs sync)
- `npm run docs:sync` refreshes `.agent-docs` and injects the docs index below
- `npm run dev` serves HTTP locally, `npm run build/lint/typecheck` succeed
- REST API matches spec and always returns `x-request-id`

<!-- DOCS_INDEX_START -->
[Docs Index]|root: ./.agent-docs|IMPORTANT: Prefer retrieval-led reasoning over pre-training-led reasoning|node:{node/help.txt}|typescript:{typescript/tsc-help-all.txt}|vendor:{vendor/dotenv-README.md,vendor/express-README.md,vendor/pino-README.md,vendor/pino-http-README.md,vendor/zod-README.md}
<!-- DOCS_INDEX_END -->
