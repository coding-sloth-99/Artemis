# Copilot Instructions — Artemis

## Project Context

Artemis is a Dynamic Organizational Knowledge Graph — a pnpm monorepo with a React + Cytoscape.js frontend, Express 5 + Drizzle ORM backend, and shared Zod schemas.

## Code Style

- TypeScript strict mode everywhere, ESM modules
- Use `as string` for Express 5 `req.params` (returns `string | string[]`)
- Use `Array.from(result)` for postgres-js RowList results
- Cytoscape types: `StylesheetStyle` (not `Stylesheet` or `StylesheetCSS`)
- Prefer Zod schemas from `@artemis/shared` for validation — don't duplicate schemas

## Architecture

```
packages/shared/    → Zod schemas + TypeScript types (shared contract)
apps/server/        → Express 5 API + Drizzle ORM + PostgreSQL
apps/web/           → React 19 SPA + Vite + Tailwind 4 + Cytoscape.js + Zustand
```

- Shared types are the source of truth — `packages/shared/src/types.ts` and `schemas.ts`
- Server routes delegate to service files in `apps/server/src/services/`
- Web state management uses Zustand in `apps/web/src/stores/`
- Graph visualization config lives in `apps/web/src/lib/cytoscape-config.ts`

## Build & Test

```shell
pnpm dev              # Full dev (server :3001 + web :5173)
pnpm build            # Build all packages
pnpm db:push          # Push Drizzle schema → must run after schema changes
pnpm db:seed          # Seed test data
docker compose up -d  # PostgreSQL on :5432
```

## Git Workflow

Follow `.agent/rules/git-conventions.md` for all git operations:
- Branch format: `<type>/<description>` (e.g., `feat/node-search`)
- Commit format: `<type>(<scope>): <subject>` (Conventional Commits)
- Use `.agent/skills/shipping-git-commits.md` for committing
- Use `.agent/workflow/raise-pr.md` for pull requests
- Use `gh` CLI for PR creation — never push directly to `main`

## Key Gotchas

- cytoscape-fcose has no `@types` — use the custom `.d.ts` in `apps/web/src/types/`
- `pnpm` + esbuild needs `"pnpm": {"onlyBuiltDependencies": ["esbuild"]}` in root `package.json`
- Always `pnpm db:push` after changing `apps/server/src/db/schema.ts`
