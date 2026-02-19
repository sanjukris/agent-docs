# Node TS Demo

Simple Express + TypeScript service with zod validation and pino logging.

## Requirements
- Node.js 18+
- npm 9+

## Setup
```bash
npm install
```

Create an `.env` file (optional) to override defaults:
```
PORT=3000
LOG_LEVEL=info
SERVICE_NAME=node-ts-demo
```

## Scripts
- `npm run dev` – start the server with automatic reload via `tsx watch`
- `npm run build` – compile TypeScript to `dist/`
- `npm start` – run the compiled server from `dist/`
- `npm run lint` – run ESLint on the source files
- `npm run typecheck` – run TypeScript in `--noEmit` mode
- `npm run docs:sync` – regenerate `.agent-docs` and refresh the docs index in `AGENTS.md`

## API
- `GET /health` – returns service health & timestamp
- `GET /v1/echo?msg=hello` – validates query parameter and echoes it back
- `POST /v1/echo` – validates JSON body `{ "msg": string }` and echoes the message

Every response includes an `x-request-id` header. Provide one on the request to reuse, or the service generates one.

### Example requests
```bash
curl -i http://localhost:3000/health
curl -i "http://localhost:3000/v1/echo?msg=hello"
curl -i -X POST http://localhost:3000/v1/echo \
  -H "Content-Type: application/json" \
  -d '{"msg":"hello"}'
```

## Project Structure
```
src/
  app.ts            # Express app wiring
  server.ts         # Server bootstrap
  config.ts         # Environment parsing
  routes/
    health.ts       # /health endpoint
    echo.ts         # Echo endpoints
  middleware/
    requestLogger.ts  # pino request logging + request id header
    errorHandler.ts   # Centralized error responses
```

Routes validate inputs with `zod`, errors funnel through a JSON error handler, and pino logs each request with a stable request id.

## Agent Workflow
- `AGENTS.md` houses the permanent project overview, folder map, conventions, and a machine-readable docs index to keep future changes grounded.
- `.agent-docs/` is a generated snapshot of the exact Node + TypeScript help output plus dependency READMEs, guaranteeing that referenced docs match the installed versions.
- `npm install` automatically runs `npm run docs:sync` (or you can rerun it manually) which executes `scripts/sync-agent-docs.ts` to capture Node help, `npx tsc --help --all`, and vendor READMEs before compressing the docs index back into `AGENTS.md`.

## Mini Experiment
1. Ask an agent to switch the project to NodeNext ESM by updating `tsconfig.json` while keeping `npm run build` green.
2. Require the agent to consult `.agent-docs/typescript/tsc-help-all.txt` first and cite it in the response to prove retrieval-led reasoning.
3. Repeat on a repo without `AGENTS.md`/`.agent-docs` and compare how much harder it is to reason about TypeScript options without a local, version-matched knowledge base.
