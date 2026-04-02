# Artemis — Agent Guidelines

## Project Overview

**Artemis** is a Dynamic Organizational Knowledge Graph — a full-stack app for visualizing and managing interconnected knowledge as an interactive graph.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, Vite, Tailwind CSS 4, Cytoscape.js, Zustand |
| Backend | Express 5, Drizzle ORM, PostgreSQL (via Docker) |
| Shared | Zod schemas, TypeScript types in `packages/shared/` |
| Package Manager | pnpm (workspace monorepo) |
| CLI Tools | GitHub CLI (`gh`) for PRs and repo management |

## Project Structure

```
packages/shared/    → Types, Zod schemas (shared contract)
apps/server/        → Express API + Drizzle + PostgreSQL
apps/web/           → React SPA + Cytoscape graph visualization
```

## Build & Dev Commands

```shell
pnpm dev            # Start server (:3001) + web (:5173) in parallel
pnpm dev:server     # Server only
pnpm dev:web        # Web only
pnpm build          # Build all packages
pnpm db:push        # Push Drizzle schema to DB
pnpm db:seed        # Seed test data
pnpm db:reset       # Reset database
```

Docker: `docker compose up -d` for PostgreSQL on `:5432`

## Code Conventions

- **TypeScript strict mode** everywhere
- **ESM modules** — `packages/shared` uses `"type": "module"` with `"exports"` field
- Express 5: `req.params.id` returns `string | string[]` — always cast with `as string`
- postgres-js: `db.execute(sql...)` returns RowList (array-like) — use `Array.from(result)`
- Cytoscape types: use `StylesheetStyle`, not `Stylesheet` or `StylesheetCSS`

## Git Workflow

Follow the conventions in `.agent/rules/git-conventions.md`:
- **Branches**: `<type>/<short-description>` (e.g., `feat/graph-search`)
- **Commits**: Conventional Commits format — `<type>(<scope>): <subject>`
- **PRs**: Created via `gh pr create` with structured descriptions

### Available Skills & Workflows
- **Commit changes**: Use the shipping-git-commits skill (`.agent/skills/shipping-git-commits.md`)
- **Raise a PR**: Use the raise-pr workflow (`.agent/workflow/raise-pr.md`)

## Key Gotchas

- cytoscape-fcose has no `@types` package — needs a custom `.d.ts` file
- pnpm + esbuild requires `"pnpm": {"onlyBuiltDependencies": ["esbuild"]}` in root `package.json`
- Always run `pnpm db:push` after schema changes before testing
