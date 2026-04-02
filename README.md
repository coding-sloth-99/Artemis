# Artemis

Dynamic Organizational Knowledge Graph — visualize and manage interconnected knowledge as an interactive graph.

![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)
![React](https://img.shields.io/badge/React-19-61dafb)
![Express](https://img.shields.io/badge/Express-5-000)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)
![pnpm](https://img.shields.io/badge/pnpm-monorepo-f69220)

## Overview

Artemis models organizational knowledge as a graph of **nodes** (people, teams, features, skills, channels) connected by **edges** (reporting lines, memberships, expertise, contributions). The frontend renders the graph with Cytoscape.js and supports interactive exploration, search, and detail panels.

### Architecture

```
┌─────────────────────────────────────────────────┐
│                   apps/web                       │
│   React 19 · Vite · Tailwind 4 · Cytoscape.js   │
│            Zustand · cmdk (⌘K search)            │
│                   :5173                          │
└───────────────────┬─────────────────────────────┘
                    │ /api proxy
┌───────────────────▼─────────────────────────────┐
│                  apps/server                     │
│     Express 5 · Drizzle ORM · Zod validation     │
│                   :3001                          │
└───────────────────┬─────────────────────────────┘
                    │
┌───────────────────▼─────────────────────────────┐
│               PostgreSQL 16                      │
│   uuid-ossp · pg_trgm (fuzzy search)            │
│                   :5432                          │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│             packages/shared                      │
│   Zod schemas · TypeScript types (shared         │
│   contract between server and web)               │
└─────────────────────────────────────────────────┘
```

## Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| **Node.js** | ≥ 20 | [nodejs.org](https://nodejs.org/) |
| **pnpm** | ≥ 9 | `npm install -g pnpm` |
| **Docker** | ≥ 24 | [docker.com](https://www.docker.com/) |
| **GitHub CLI** | ≥ 2.x | [cli.github.com](https://cli.github.com/) (optional, for PRs) |

## Quick Start

```bash
# 1. Clone the repo
git clone git@github.com:coding-sloth-99/Artemis.git
cd Artemis

# 2. Install dependencies
pnpm install

# 3. Start PostgreSQL
docker compose up -d

# 4. Push the database schema
pnpm db:push

# 5. Seed test data
pnpm db:seed

# 6. Start development servers
pnpm dev
```

The app is now running:
- **Web UI**: http://localhost:5173
- **API Server**: http://localhost:3001
- **Health check**: http://localhost:3001/api/health

## Project Structure

```
Artemis/
├── apps/
│   ├── server/                # Express 5 API
│   │   ├── src/
│   │   │   ├── index.ts       # Server entry point
│   │   │   ├── app.ts         # Express app setup, routes, middleware
│   │   │   ├── db/
│   │   │   │   ├── schema.ts  # Drizzle ORM table definitions
│   │   │   │   ├── index.ts   # Database connection
│   │   │   │   ├── seed.ts    # Test data seeder
│   │   │   │   └── init.sql   # PostgreSQL extensions (uuid-ossp, pg_trgm)
│   │   │   ├── routes/        # Express route handlers
│   │   │   │   ├── nodes.ts
│   │   │   │   ├── edges.ts
│   │   │   │   ├── graph.ts
│   │   │   │   ├── notes.ts
│   │   │   │   └── search.ts
│   │   │   ├── services/      # Business logic
│   │   │   └── middleware/     # Error handling, validation
│   │   └── drizzle.config.ts  # Drizzle Kit configuration
│   │
│   └── web/                   # React 19 SPA
│       ├── src/
│       │   ├── main.tsx       # App entry point
│       │   ├── App.tsx        # Root component
│       │   ├── components/
│       │   │   ├── graph/     # GraphCanvas (Cytoscape.js)
│       │   │   ├── layout/    # Header, Sidebar
│       │   │   ├── panels/    # DetailPanel
│       │   │   └── search/    # CommandBar (⌘K)
│       │   ├── stores/        # Zustand state management
│       │   ├── lib/           # API client, Cytoscape config
│       │   └── types/         # Custom type declarations
│       └── vite.config.ts
│
├── packages/
│   └── shared/                # Shared contract
│       └── src/
│           ├── types.ts       # TypeScript interfaces & constants
│           ├── schemas.ts     # Zod validation schemas
│           └── index.ts       # Re-exports
│
├── docker-compose.yml         # PostgreSQL service
├── pnpm-workspace.yaml        # Monorepo workspace config
└── package.json               # Root scripts
```

## Available Scripts

All commands are run from the project root.

### Development

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start server + web in parallel |
| `pnpm dev:server` | Start API server only (`:3001`) |
| `pnpm dev:web` | Start Vite dev server only (`:5173`) |
| `pnpm build` | Build all packages |

### Database

| Command | Description |
|---------|-------------|
| `pnpm db:push` | Push Drizzle schema to PostgreSQL |
| `pnpm db:seed` | Seed database with test data |
| `pnpm db:reset` | Reset database (drop and recreate) |
| `pnpm db:studio` | Open Drizzle Studio (DB browser) |

### Docker

| Command | Description |
|---------|-------------|
| `docker compose up -d` | Start PostgreSQL in background |
| `docker compose down` | Stop PostgreSQL |
| `docker compose down -v` | Stop PostgreSQL and delete data |
| `docker compose logs db` | View database logs |

## Database

### Connection

Default connection string (no `.env` file needed for local dev):

```
postgres://artemis:artemis_local@localhost:5432/artemis
```

### Schema

Three tables managed by Drizzle ORM:

**`nodes`** — Graph vertices
| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key (auto-generated) |
| `type` | Enum | `person`, `team`, `feature`, `skill`, `channel` |
| `name` | Text | Display name |
| `status` | Enum | `active`, `inactive`, `dissolved` |
| `metadata` | JSONB | Arbitrary key-value data |
| `aliases` | Text[] | Alternative names (for fuzzy search) |

**`edges`** — Graph connections
| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `type` | Enum | `reports_to_line`, `reports_to_feature`, `member_of`, `expertise_in`, `contributed_to`, `alias_of` |
| `source_id` | UUID | Source node (FK, cascade delete) |
| `target_id` | UUID | Target node (FK, cascade delete) |
| `confidence` | Text | `verified` or `estimated` |

**`notes`** — Annotations on nodes
| Column | Type | Description |
|--------|------|-------------|
| `id` | UUID | Primary key |
| `node_id` | UUID | Parent node (FK, cascade delete) |
| `content` | Text | Note body |
| `tags` | Text[] | Categorization tags |

### Schema Changes

After modifying `apps/server/src/db/schema.ts`, always run:

```bash
pnpm db:push
```

## API Endpoints

Base URL: `http://localhost:3001`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check |
| `GET` | `/api/nodes` | List all nodes |
| `POST` | `/api/nodes` | Create a node |
| `GET` | `/api/nodes/:id` | Get node with relationships |
| `PATCH` | `/api/nodes/:id` | Update a node |
| `DELETE` | `/api/nodes/:id` | Delete a node |
| `GET` | `/api/edges` | List all edges |
| `POST` | `/api/edges` | Create an edge |
| `DELETE` | `/api/edges/:id` | Delete an edge |
| `GET` | `/api/graph` | Full graph (Cytoscape format) |
| `GET` | `/api/search?q=...` | Fuzzy search nodes |
| `GET` | `/api/notes?node_id=...` | Get notes for a node |
| `POST` | `/api/notes` | Create a note |
| `DELETE` | `/api/notes/:id` | Delete a note |

## Tech Stack

### Frontend (`apps/web`)

| Package | Version | Purpose |
|---------|---------|---------|
| React | 19 | UI framework |
| Vite | 6 | Build tool & dev server |
| Tailwind CSS | 4 | Utility-first styling |
| Cytoscape.js | 3.30 | Graph rendering |
| cytoscape-fcose | 2.2 | Force-directed layout |
| react-cytoscapejs | 2.0 | React wrapper for Cytoscape |
| Zustand | 5 | State management |
| cmdk | 1.0 | Command palette (⌘K search) |

### Backend (`apps/server`)

| Package | Version | Purpose |
|---------|---------|---------|
| Express | 5 | HTTP framework |
| Drizzle ORM | 0.39 | Type-safe SQL queries |
| Drizzle Kit | 0.30 | Schema migrations & studio |
| postgres (postgres.js) | 3.4 | PostgreSQL driver |
| Zod | 3.24 | Request validation |
| tsx | 4.19 | TypeScript execution (dev) |

### Shared (`packages/shared`)

| Package | Version | Purpose |
|---------|---------|---------|
| Zod | 3.24 | Schema definitions |
| TypeScript | 5.7 | Type definitions |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3001` | API server port |
| `DATABASE_URL` | `postgres://artemis:artemis_local@localhost:5432/artemis` | PostgreSQL connection string |

No `.env` file is required for local development — defaults work with the Docker Compose setup.

## Git Workflow

This project uses [Conventional Commits](https://www.conventionalcommits.org/) with a branch-based workflow:

- **Branches**: `<type>/<description>` — e.g., `feat/graph-search`, `fix/node-deletion`
- **Commits**: `<type>(<scope>): <subject>` — e.g., `feat(graph): add node clustering`
- **PRs**: Created via `gh pr create` — never push directly to `main`

See [`.agent/rules/git-conventions.md`](.agent/rules/git-conventions.md) for full details.

## License

Private — all rights reserved.
