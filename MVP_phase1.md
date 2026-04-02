# Artemis — MVP Phase 1: The Personal Scout

> **Scope:** Local-only, single-user org knowledge graph with AI-readable file export
> **Stack:** React + Express + PostgreSQL (Docker) + TypeScript
> **Goal:** A tool YOU use daily to map your org, search it, and generate files that any AI agent can consume

---

## Table of Contents

1. [Scope Definition](#1-scope-definition)
2. [Architecture](#2-architecture)
3. [Tech Stack (MVP)](#3-tech-stack-mvp)
4. [Docker & Local Infrastructure](#4-docker--local-infrastructure)
5. [Database Schema (PostgreSQL)](#5-database-schema-postgresql)
6. [Project Structure](#6-project-structure)
7. [Backend — Express API](#7-backend--express-api)
8. [Frontend — React App](#8-frontend--react-app)
9. [AI-Readable File Export System](#9-ai-readable-file-export-system)
10. [Search & Filtering](#10-search--filtering)
11. [Markdown Import System](#11-markdown-import-system)
12. [Seed Data & Dev Workflow](#12-seed-data--dev-workflow)
13. [Sprint Plan](#13-sprint-plan)
14. [What Is Explicitly OUT of Scope](#14-what-is-explicitly-out-of-scope)
15. [Future Vision (Context Only)](#15-future-vision-context-only)

---

## 1. Scope Definition

### What MVP Phase 1 IS

A **personal, local tool** that runs via `docker compose up` and lets you:

1. **Add people, teams, skills, features** as nodes in a graph
2. **Draw relationships** between them (reports-to, member-of, expertise-in, etc.)
3. **Visualize** the org as an interactive graph with multiple layouts
4. **Search** by name, team, skill, or keyword
5. **Export AI-readable files** (JSON + Markdown per entity) to a folder that any external AI agent (M365 Copilot, ChatGPT, Gemini, etc.) can consume
6. **Import from Markdown** — paste or upload structured markdown to bulk-create nodes

### What MVP Phase 1 is NOT

- No built-in AI/LLM integration (no Gemini calls, no embeddings, no RAG)
- No authentication / no multi-user
- No OneDrive integration (future)
- No real-time collaboration
- No Slack/Teams bot

### The AI Strategy (Why File Export Matters)

Instead of building an AI layer into the app, Phase 1 takes a **decoupled approach**:

```
┌─────────────────┐     generates      ┌──────────────────────┐
│   Artemis Web    │ ──────────────────→ │  /export/             │
│   (this app)     │                     │  ├── people/           │
│                  │                     │  │   ├── john-doe.json │
│  Add, edit,      │                     │  │   ├── john-doe.md   │
│  search, view    │                     │  ├── teams/            │
│                  │                     │  │   ├── alpha.json     │
│                  │                     │  ├── graph.json         │
│                  │                     │  └── org-summary.md     │
└─────────────────┘                     └──────────┬───────────┘
                                                   │
                                        Any AI agent reads these
                                                   │
                                    ┌──────────────▼───────────────┐
                                    │  M365 Copilot Agent           │
                                    │  ChatGPT (upload folder)      │
                                    │  Gemini (paste context)       │
                                    │  Custom RAG pipeline          │
                                    └──────────────────────────────┘
```

This means:
- **Zero AI vendor lock-in** — the files work with any LLM
- **Enterprise-friendly** — files can live on OneDrive/SharePoint for Copilot Agents
- **No API keys required** — Phase 1 has zero external dependencies beyond Docker
- **Offline-capable** — everything runs locally

---

## 2. Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Docker Compose                         │
│                                                          │
│  ┌──────────────────────────────────────────────────┐   │
│  │                 artemis-web                        │   │
│  │          React + TypeScript + Vite                 │   │
│  │     (dev server on http://localhost:5173)          │   │
│  └────────────────────┬─────────────────────────────┘   │
│                       │ HTTP (REST)                      │
│  ┌────────────────────▼─────────────────────────────┐   │
│  │                artemis-server                      │   │
│  │        Express + TypeScript + Drizzle ORM          │   │
│  │         (API on http://localhost:3001)              │   │
│  │                                                    │   │
│  │   ┌────────────┐  ┌──────────┐  ┌──────────────┐  │   │
│  │   │ CRUD APIs  │  │ Search   │  │ File Export  │  │   │
│  │   │ (nodes,    │  │ (keyword │  │ (JSON + MD   │  │   │
│  │   │  edges)    │  │  filter) │  │  generator)  │  │   │
│  │   └────────────┘  └──────────┘  └──────────────┘  │   │
│  └────────────────────┬─────────────────────────────┘   │
│                       │                                  │
│  ┌────────────────────▼─────────────────────────────┐   │
│  │                 artemis-db                         │   │
│  │             PostgreSQL 16                          │   │
│  │        (port 5432, data persisted                  │   │
│  │         via Docker volume)                         │   │
│  └──────────────────────────────────────────────────┘   │
│                                                          │
└─────────────────────────────────────────────────────────┘
         │
         │  Mounted volume: ./export/
         ▼
   ┌─────────────┐
   │ Local disk   │  AI-readable JSON + MD files
   │ ./export/    │  (consumed by external AI agents)
   └─────────────┘
```

---

## 3. Tech Stack (MVP)

| Layer | Technology | Why |
|---|---|---|
| **Frontend** | React 19 + TypeScript + Vite | Familiarity, speed, ecosystem |
| **Styling** | Tailwind CSS 4 | Rapid prototyping |
| **Graph Viz** | Cytoscape.js + react-cytoscapejs | Canvas rendering for large graphs, built-in layouts & algorithms |
| **State** | Zustand | Lightweight, no boilerplate |
| **Command Bar** | cmdk | Drop-in CMD+K palette |
| **Backend** | Express 5 + TypeScript | Simple, well-known, huge middleware ecosystem |
| **ORM** | Drizzle ORM | Type-safe, zero overhead, works with PostgreSQL |
| **Validation** | Zod | Runtime validation, shared schemas front/back |
| **Database** | PostgreSQL 16 | JSONB metadata, trigram search, recursive CTEs |
| **Container** | Docker + Docker Compose | One-command local setup |
| **MD Parser** | gray-matter + remark | Parse markdown frontmatter + body |
| **Dev Runner** | tsx (server), Vite HMR (web) | Fast TypeScript execution |

### What's NOT in the stack (deferred)

| Removed | Reason |
|---|---|
| Fastify | User prefers Express |
| SQLite | Going straight to PostgreSQL via Docker |
| Gemini / OpenAI | No built-in AI — file export instead |
| pgvector | No embeddings needed in Phase 1 |
| Supabase | No auth, no cloud — local Docker only |
| Turborepo | Overkill for 2 apps in MVP; simple npm scripts |

---

## 4. Docker & Local Infrastructure

### docker-compose.yml

```yaml
services:
  db:
    image: postgres:16-alpine
    container_name: artemis-db
    environment:
      POSTGRES_DB: artemis
      POSTGRES_USER: artemis
      POSTGRES_PASSWORD: artemis_local
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./apps/server/src/db/init.sql:/docker-entrypoint-initdb.d/init.sql
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U artemis"]
      interval: 5s
      timeout: 3s
      retries: 5

  server:
    build:
      context: .
      dockerfile: apps/server/Dockerfile
    container_name: artemis-server
    ports:
      - "3001:3001"
    environment:
      DATABASE_URL: postgres://artemis:artemis_local@db:5432/artemis
      NODE_ENV: development
      EXPORT_DIR: /app/export
    volumes:
      - ./apps/server/src:/app/apps/server/src  # Hot reload
      - ./export:/app/export                     # AI-readable output
    depends_on:
      db:
        condition: service_healthy

  web:
    build:
      context: .
      dockerfile: apps/web/Dockerfile
    container_name: artemis-web
    ports:
      - "5173:5173"
    environment:
      VITE_API_URL: http://localhost:3001
    volumes:
      - ./apps/web/src:/app/apps/web/src  # Hot reload
    depends_on:
      - server

volumes:
  pgdata:
```

### Alternative: DB-only Docker (recommended for dev speed)

For faster iteration, run only PostgreSQL in Docker and the app natively:

```yaml
# docker-compose.dev.yml — just the database
services:
  db:
    image: postgres:16-alpine
    container_name: artemis-db
    environment:
      POSTGRES_DB: artemis
      POSTGRES_USER: artemis
      POSTGRES_PASSWORD: artemis_local
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
      - ./apps/server/src/db/init.sql:/docker-entrypoint-initdb.d/init.sql

volumes:
  pgdata:
```

Then run the apps natively:
```bash
docker compose -f docker-compose.dev.yml up -d   # Start DB
cd apps/server && pnpm dev                        # Start Express
cd apps/web && pnpm dev                           # Start React
```

### init.sql (PostgreSQL Extensions)

```sql
-- apps/server/src/db/init.sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";  -- trigram fuzzy search
```

---

## 5. Database Schema (PostgreSQL)

### Drizzle Schema

```typescript
// apps/server/src/db/schema.ts
import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  pgEnum,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// ── Enums ──────────────────────────────────────────────

export const nodeTypeEnum = pgEnum('node_type', [
  'person',
  'team',
  'feature',
  'skill',
  'channel',
]);

export const edgeTypeEnum = pgEnum('edge_type', [
  'reports_to_line',
  'reports_to_feature',
  'member_of',
  'expertise_in',
  'contributed_to',
  'alias_of',
]);

export const nodeStatusEnum = pgEnum('node_status', [
  'active',
  'inactive',
  'dissolved',
]);

// ── Nodes ──────────────────────────────────────────────

export const nodes = pgTable('nodes', {
  id:         uuid('id').defaultRandom().primaryKey(),
  type:       nodeTypeEnum('type').notNull(),
  name:       text('name').notNull(),
  status:     nodeStatusEnum('status').default('active').notNull(),
  metadata:   jsonb('metadata').default({}).notNull(),
  aliases:    text('aliases').array().default([]),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('idx_nodes_type').on(table.type),
  index('idx_nodes_status').on(table.status),
  // Trigram index for fuzzy name search (requires pg_trgm)
  // Created via raw SQL in init or migration
]);

// ── Edges ──────────────────────────────────────────────

export const edges = pgTable('edges', {
  id:         uuid('id').defaultRandom().primaryKey(),
  type:       edgeTypeEnum('type').notNull(),
  source_id:  uuid('source_id').references(() => nodes.id, { onDelete: 'cascade' }).notNull(),
  target_id:  uuid('target_id').references(() => nodes.id, { onDelete: 'cascade' }).notNull(),
  metadata:   jsonb('metadata').default({}).notNull(),
  started_at: timestamp('started_at').defaultNow(),
  ended_at:   timestamp('ended_at'),       // null = currently active
  confidence: text('confidence').default('verified'), // 'verified' | 'estimated'
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('idx_edges_source').on(table.source_id),
  index('idx_edges_target').on(table.target_id),
  index('idx_edges_type').on(table.type),
]);

// ── Personal Notes ─────────────────────────────────────
// Single-user for now, but structured for multi-user later

export const notes = pgTable('notes', {
  id:         uuid('id').defaultRandom().primaryKey(),
  node_id:    uuid('node_id').references(() => nodes.id, { onDelete: 'cascade' }).notNull(),
  content:    text('content').notNull(),
  tags:       text('tags').array().default([]),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});
```

### Additional Indexes (raw SQL migration)

```sql
-- migrations/0001_indexes.sql
-- Trigram index for fuzzy name search
CREATE INDEX idx_nodes_name_trgm ON nodes USING gin (name gin_trgm_ops);

-- Composite index for active edges (most common query pattern)
CREATE INDEX idx_edges_active ON edges (source_id, target_id)
  WHERE ended_at IS NULL;

-- Partial index for active nodes
CREATE INDEX idx_nodes_active ON nodes (type)
  WHERE status = 'active';
```

### Key Metadata Shapes (by node type)

```typescript
// Person metadata
interface PersonMetadata {
  title?: string;         // "Software Engineer"
  email?: string;         // "john@company.com"
  avatar_url?: string;
  phone?: string;
  location?: string;      // "Building 3, Floor 2"
  slack_handle?: string;  // "@johndoe"
}

// Team metadata
interface TeamMetadata {
  description?: string;
  lab?: string;           // Parent org unit, e.g., "Platform Engineering"
  channel?: string;       // "#squad-alpha"
  jira_board?: string;    // "ALPHA"
}

// Feature metadata
interface FeatureMetadata {
  description?: string;
  status?: 'planning' | 'active' | 'completed' | 'cancelled';
  jira_link?: string;
  deadline?: string;
}

// Skill metadata
interface SkillMetadata {
  category?: string;      // "frontend" | "backend" | "devops" | "soft-skill"
}

// Edge metadata examples
interface MemberOfMetadata {
  role?: string;          // "developer" | "lead" | "designer" | "pm"
  since?: string;         // "2025-06"
}

interface ExpertiseInMetadata {
  level?: 'beginner' | 'intermediate' | 'expert';
}
```

---

## 6. Project Structure

```
artemis/
├── docker-compose.yml              # Full stack (DB + server + web)
├── docker-compose.dev.yml          # DB only (for native dev)
├── package.json                    # Root workspace config
├── pnpm-workspace.yaml
│
├── apps/
│   ├── web/                        # React frontend
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.ts
│   │   ├── tsconfig.json
│   │   ├── index.html
│   │   └── src/
│   │       ├── main.tsx
│   │       ├── App.tsx
│   │       ├── components/
│   │       │   ├── graph/
│   │       │   │   ├── GraphCanvas.tsx       # Cytoscape wrapper
│   │       │   │   ├── GraphToolbar.tsx      # Layout switcher, filters
│   │       │   │   └── NodeTooltip.tsx       # Hover info
│   │       │   ├── panels/
│   │       │   │   ├── DetailPanel.tsx       # Right-side detail view
│   │       │   │   ├── PersonDetail.tsx
│   │       │   │   ├── TeamDetail.tsx
│   │       │   │   └── NotesSection.tsx
│   │       │   ├── forms/
│   │       │   │   ├── AddNodeForm.tsx       # Unified add form (type selector)
│   │       │   │   ├── AddEdgeForm.tsx       # Relationship creator
│   │       │   │   ├── EditNodeForm.tsx
│   │       │   │   └── MarkdownImport.tsx    # Paste MD → parse → preview → save
│   │       │   ├── search/
│   │       │   │   ├── CommandBar.tsx        # CMD+K omni-search
│   │       │   │   └── SearchResults.tsx
│   │       │   └── layout/
│   │       │       ├── AppShell.tsx
│   │       │       ├── Header.tsx
│   │       │       └── Sidebar.tsx
│   │       ├── hooks/
│   │       │   ├── useGraph.ts              # Fetch & manage graph data
│   │       │   ├── useNodes.ts              # CRUD hooks for nodes
│   │       │   ├── useEdges.ts              # CRUD hooks for edges
│   │       │   └── useSearch.ts             # Search state
│   │       ├── stores/
│   │       │   ├── graphStore.ts            # Zustand: graph data cache
│   │       │   └── uiStore.ts              # Zustand: selected node, panels, filters
│   │       ├── lib/
│   │       │   ├── api.ts                   # Fetch wrapper for Express API
│   │       │   ├── cytoscape-config.ts      # Styles, layouts, extensions
│   │       │   └── utils.ts
│   │       └── types/
│   │           └── index.ts                 # Shared types (mirrored from server)
│   │
│   └── server/                     # Express backend
│       ├── Dockerfile
│       ├── package.json
│       ├── tsconfig.json
│       ├── drizzle.config.ts
│       └── src/
│           ├── index.ts                     # Express app entry point
│           ├── app.ts                       # Express app setup (middleware, routes)
│           ├── routes/
│           │   ├── nodes.ts                 # CRUD /api/nodes
│           │   ├── edges.ts                 # CRUD /api/edges
│           │   ├── graph.ts                 # /api/graph (full graph, neighbors, paths)
│           │   ├── search.ts                # /api/search
│           │   ├── import.ts                # /api/import/markdown
│           │   ├── export.ts                # /api/export (JSON, MD file generation)
│           │   └── notes.ts                 # /api/notes
│           ├── services/
│           │   ├── nodeService.ts
│           │   ├── edgeService.ts
│           │   ├── graphService.ts          # Traversal, neighbors, paths
│           │   ├── searchService.ts         # Trigram + keyword search
│           │   ├── importService.ts         # Markdown → nodes/edges parser
│           │   └── exportService.ts         # Generate AI-readable files
│           ├── db/
│           │   ├── index.ts                 # Drizzle connection
│           │   ├── schema.ts                # Drizzle schema (see §5)
│           │   ├── init.sql                 # Extensions (uuid-ossp, pg_trgm)
│           │   └── seed.ts                  # Sample org data for dev
│           ├── middleware/
│           │   ├── errorHandler.ts
│           │   └── validate.ts              # Zod validation middleware
│           └── types/
│               └── index.ts
│
├── packages/
│   └── shared/                     # Shared types & Zod schemas
│       ├── package.json
│       ├── tsconfig.json
│       └── src/
│           ├── types.ts                     # Node, Edge, Note types
│           ├── schemas.ts                   # Zod schemas for API validation
│           └── constants.ts                 # Enums, edge type labels, colors
│
├── export/                         # ← Generated AI-readable files (git-ignored)
│   ├── people/
│   │   ├── john-doe.json
│   │   └── john-doe.md
│   ├── teams/
│   │   ├── alpha-squad.json
│   │   └── alpha-squad.md
│   ├── features/
│   ├── skills/
│   ├── graph.json                  # Full graph (Cytoscape format)
│   └── org-summary.md              # Human/AI-readable org overview
│
├── data/                           # ← User-authored markdown (import source)
│   ├── people/
│   │   └── _template.md
│   ├── teams/
│   │   └── _template.md
│   └── README.md
│
└── docs/
    ├── plan.md
    ├── implementation_plan.md
    └── MVP_phase1.md               # This file
```

---

## 7. Backend — Express API

### App Setup

```typescript
// apps/server/src/app.ts
import express from 'express';
import cors from 'cors';
import { nodesRouter } from './routes/nodes';
import { edgesRouter } from './routes/edges';
import { graphRouter } from './routes/graph';
import { searchRouter } from './routes/search';
import { importRouter } from './routes/import';
import { exportRouter } from './routes/export';
import { notesRouter } from './routes/notes';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json({ limit: '5mb' }));  // Markdown imports can be large

// Routes
app.use('/api/nodes', nodesRouter);
app.use('/api/edges', edgesRouter);
app.use('/api/graph', graphRouter);
app.use('/api/search', searchRouter);
app.use('/api/import', importRouter);
app.use('/api/export', exportRouter);
app.use('/api/notes', notesRouter);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler (must be last)
app.use(errorHandler);

export { app };
```

### Full API Reference

#### Nodes

| Method | Endpoint | Body / Query | Description |
|---|---|---|---|
| `GET` | `/api/nodes` | `?type=person&status=active` | List nodes with optional filters |
| `GET` | `/api/nodes/:id` | — | Single node with its edges and notes |
| `POST` | `/api/nodes` | `{ type, name, metadata?, aliases? }` | Create a node |
| `PATCH` | `/api/nodes/:id` | `{ name?, metadata?, status?, aliases? }` | Update a node |
| `DELETE` | `/api/nodes/:id` | — | Soft-delete (set status=inactive) |

#### Edges

| Method | Endpoint | Body / Query | Description |
|---|---|---|---|
| `GET` | `/api/edges` | `?type=member_of&source_id=...` | List edges with filters |
| `POST` | `/api/edges` | `{ type, source_id, target_id, metadata? }` | Create a relationship |
| `PATCH` | `/api/edges/:id` | `{ metadata?, ended_at? }` | Update (e.g., end a relationship) |
| `DELETE` | `/api/edges/:id` | — | Hard-delete an edge |

#### Graph

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/graph` | Full graph (all active nodes + active edges) in Cytoscape format |
| `GET` | `/api/graph/neighbors/:id?depth=2` | N-degree neighbors of a node |
| `GET` | `/api/graph/team/:id` | All members of a team (follows member_of edges) |
| `GET` | `/api/graph/chain/:id` | Management chain for a person (recursive CTE) |
| `GET` | `/api/graph/path/:fromId/:toId` | Shortest connection between two nodes |

#### Search

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/search?q=payment` | Keyword + trigram fuzzy search across names, aliases, metadata |

#### Import

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/import/markdown` | Body: `{ content: string }` — Parse MD text into nodes/edges (with preview) |
| `POST` | `/api/import/markdown/preview` | Same body, but returns parsed result without saving (dry run) |
| `POST` | `/api/import/json` | Body: `{ nodes: [...], edges: [...] }` — Bulk JSON import |

#### Export

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/export/generate` | Regenerate all AI-readable files in `./export/` |
| `GET`  | `/api/export/graph.json` | Download full graph as JSON |
| `GET`  | `/api/export/org-summary.md` | Download org summary as Markdown |

#### Notes

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/notes?node_id=...` | Get notes for a node |
| `POST` | `/api/notes` | `{ node_id, content, tags? }` — Add a note |
| `PATCH` | `/api/notes/:id` | Update a note |
| `DELETE` | `/api/notes/:id` | Delete a note |

### Zod Validation Schemas

```typescript
// packages/shared/src/schemas.ts
import { z } from 'zod';

export const NodeTypeSchema = z.enum(['person', 'team', 'feature', 'skill', 'channel']);
export const EdgeTypeSchema = z.enum([
  'reports_to_line', 'reports_to_feature', 'member_of',
  'expertise_in', 'contributed_to', 'alias_of',
]);
export const NodeStatusSchema = z.enum(['active', 'inactive', 'dissolved']);

export const CreateNodeSchema = z.object({
  type: NodeTypeSchema,
  name: z.string().min(1).max(200),
  status: NodeStatusSchema.optional().default('active'),
  metadata: z.record(z.unknown()).optional().default({}),
  aliases: z.array(z.string().max(200)).optional().default([]),
});

export const UpdateNodeSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  status: NodeStatusSchema.optional(),
  metadata: z.record(z.unknown()).optional(),
  aliases: z.array(z.string().max(200)).optional(),
});

export const CreateEdgeSchema = z.object({
  type: EdgeTypeSchema,
  source_id: z.string().uuid(),
  target_id: z.string().uuid(),
  metadata: z.record(z.unknown()).optional().default({}),
  started_at: z.coerce.date().optional(),
  confidence: z.enum(['verified', 'estimated']).optional().default('verified'),
});

export const UpdateEdgeSchema = z.object({
  metadata: z.record(z.unknown()).optional(),
  ended_at: z.coerce.date().nullable().optional(),
  confidence: z.enum(['verified', 'estimated']).optional(),
});

export const CreateNoteSchema = z.object({
  node_id: z.string().uuid(),
  content: z.string().min(1).max(5000),
  tags: z.array(z.string().max(50)).optional().default([]),
});

export const SearchQuerySchema = z.object({
  q: z.string().min(1).max(200),
  type: NodeTypeSchema.optional(),
  limit: z.coerce.number().min(1).max(100).optional().default(20),
});
```

### Express Validation Middleware

```typescript
// apps/server/src/middleware/validate.ts
import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';

export function validateBody(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          error: 'Validation failed',
          details: error.errors,
        });
        return;
      }
      next(error);
    }
  };
}

export function validateQuery(schema: ZodSchema) {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      req.query = schema.parse(req.query);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          error: 'Validation failed',
          details: error.errors,
        });
        return;
      }
      next(error);
    }
  };
}
```

### Example Route: Nodes CRUD

```typescript
// apps/server/src/routes/nodes.ts
import { Router } from 'express';
import { validateBody, validateQuery } from '../middleware/validate';
import { CreateNodeSchema, UpdateNodeSchema } from '@artemis/shared';
import * as nodeService from '../services/nodeService';

export const nodesRouter = Router();

// GET /api/nodes?type=person&status=active
nodesRouter.get('/', async (req, res, next) => {
  try {
    const { type, status } = req.query;
    const result = await nodeService.list({
      type: type as string | undefined,
      status: status as string | undefined,
    });
    res.json(result);
  } catch (err) { next(err); }
});

// GET /api/nodes/:id (with relationships and notes)
nodesRouter.get('/:id', async (req, res, next) => {
  try {
    const result = await nodeService.getWithRelationships(req.params.id);
    if (!result) return res.status(404).json({ error: 'Node not found' });
    res.json(result);
  } catch (err) { next(err); }
});

// POST /api/nodes
nodesRouter.post('/', validateBody(CreateNodeSchema), async (req, res, next) => {
  try {
    const node = await nodeService.create(req.body);
    res.status(201).json(node);
  } catch (err) { next(err); }
});

// PATCH /api/nodes/:id
nodesRouter.patch('/:id', validateBody(UpdateNodeSchema), async (req, res, next) => {
  try {
    const node = await nodeService.update(req.params.id, req.body);
    if (!node) return res.status(404).json({ error: 'Node not found' });
    res.json(node);
  } catch (err) { next(err); }
});

// DELETE /api/nodes/:id (soft delete)
nodesRouter.delete('/:id', async (req, res, next) => {
  try {
    await nodeService.softDelete(req.params.id);
    res.status(204).end();
  } catch (err) { next(err); }
});
```

### Key Graph Queries

```typescript
// apps/server/src/services/graphService.ts
import { db } from '../db';
import { nodes, edges } from '../db/schema';
import { eq, and, isNull, sql } from 'drizzle-orm';

// Full graph for Cytoscape (all active nodes + active edges)
export async function getFullGraph() {
  const allNodes = await db
    .select()
    .from(nodes)
    .where(eq(nodes.status, 'active'));

  const allEdges = await db
    .select()
    .from(edges)
    .where(isNull(edges.ended_at));

  return {
    elements: {
      nodes: allNodes.map(n => ({
        data: {
          id: n.id,
          label: n.name,
          type: n.type,
          status: n.status,
          ...n.metadata as Record<string, unknown>,
        },
      })),
      edges: allEdges.map(e => ({
        data: {
          id: e.id,
          source: e.source_id,
          target: e.target_id,
          type: e.type,
          ...e.metadata as Record<string, unknown>,
        },
      })),
    },
  };
}

// Management chain (recursive CTE)
export async function getManagementChain(personId: string) {
  const result = await db.execute(sql`
    WITH RECURSIVE chain AS (
      SELECT
        n.id, n.name, n.metadata, e.type as edge_type,
        1 as depth, ARRAY[${personId}::uuid] as path
      FROM edges e
      JOIN nodes n ON n.id = e.target_id
      WHERE e.source_id = ${personId}
        AND e.type IN ('reports_to_line', 'reports_to_feature')
        AND e.ended_at IS NULL

      UNION ALL

      SELECT
        n.id, n.name, n.metadata, e.type as edge_type,
        c.depth + 1, c.path || n.id
      FROM edges e
      JOIN nodes n ON n.id = e.target_id
      JOIN chain c ON e.source_id = c.id
      WHERE e.type IN ('reports_to_line', 'reports_to_feature')
        AND e.ended_at IS NULL
        AND NOT n.id = ANY(c.path)
    )
    SELECT * FROM chain ORDER BY depth
  `);

  return result.rows;
}

// N-degree neighbors
export async function getNeighbors(nodeId: string, depth: number = 1) {
  const result = await db.execute(sql`
    WITH RECURSIVE neighbors AS (
      -- Direct connections (outgoing)
      SELECT n.id, n.name, n.type, n.metadata, n.status,
             e.id as edge_id, e.type as edge_type, e.source_id, e.target_id,
             1 as depth
      FROM edges e
      JOIN nodes n ON (n.id = e.target_id OR n.id = e.source_id)
        AND n.id != ${nodeId}
      WHERE (e.source_id = ${nodeId} OR e.target_id = ${nodeId})
        AND e.ended_at IS NULL

      UNION ALL

      -- Recursive expansion
      SELECT n.id, n.name, n.type, n.metadata, n.status,
             e.id as edge_id, e.type as edge_type, e.source_id, e.target_id,
             nb.depth + 1
      FROM edges e
      JOIN nodes n ON (n.id = e.target_id OR n.id = e.source_id)
        AND n.id != nb.id
      JOIN neighbors nb ON (e.source_id = nb.id OR e.target_id = nb.id)
      WHERE e.ended_at IS NULL
        AND nb.depth < ${depth}
    )
    SELECT DISTINCT ON (id) * FROM neighbors ORDER BY id, depth
  `);

  return result.rows;
}
```

### Search Service (Trigram)

```typescript
// apps/server/src/services/searchService.ts
import { db } from '../db';
import { nodes } from '../db/schema';
import { sql, eq, and } from 'drizzle-orm';

interface SearchOptions {
  q: string;
  type?: string;
  limit?: number;
}

export async function search({ q, type, limit = 20 }: SearchOptions) {
  // Sanitize: Drizzle parameterizes automatically
  const results = await db.execute(sql`
    SELECT
      id, type, name, status, metadata, aliases,
      similarity(name, ${q}) as name_sim,
      -- Also check aliases
      (SELECT MAX(similarity(alias, ${q}))
       FROM unnest(aliases) alias) as alias_sim
    FROM nodes
    WHERE status = 'active'
      AND (
        -- Trigram similarity on name
        similarity(name, ${q}) > 0.2
        -- Or trigram similarity on any alias
        OR EXISTS (
          SELECT 1 FROM unnest(aliases) alias
          WHERE similarity(alias, ${q}) > 0.2
        )
        -- Or ILIKE fallback for short queries
        OR name ILIKE ${'%' + q + '%'}
        -- Or search inside JSONB metadata (title, description, etc.)
        OR metadata::text ILIKE ${'%' + q + '%'}
      )
      ${type ? sql`AND type = ${type}` : sql``}
    ORDER BY GREATEST(
      COALESCE(similarity(name, ${q}), 0),
      COALESCE(
        (SELECT MAX(similarity(alias, ${q})) FROM unnest(aliases) alias),
        0
      )
    ) DESC
    LIMIT ${limit}
  `);

  return results.rows;
}
```

---

## 8. Frontend — React App

### Page Layout

```
┌─────────────────────────────────────────────────────────────────┐
│  HEADER                                                         │
│  [Artemis]  🔍 Search or command... (Ctrl+K)  [Layout▾] [+ Add]│
├───────────┬───────────────────────────────────────┬─────────────┤
│           │                                       │             │
│  SIDEBAR  │           GRAPH CANVAS                │   DETAIL    │
│           │          (Cytoscape.js)                │   PANEL     │
│  Filters  │                                       │             │
│  ☑ People │      ┌──────┐    ┌──────┐            │  John Doe   │
│  ☑ Teams  │      │ John ├───→│Alpha │            │  SE II      │
│  ☐ Skills │      └──┬───┘    └──┬───┘            │             │
│  ☐ Feats  │         │           │                │  TEAMS      │
│           │      ┌──▼───┐    ┌──▼───┐            │  • Alpha    │
│  Status   │      │Sarah │    │ Beta │            │             │
│  ● Active │      └──────┘    └──────┘            │  REPORTS TO │
│  ○ All    │                                       │  • Sarah    │
│  ○ Gone   │                                       │             │
│           │         [Zoom: +/-] [Fit]              │  NOTES      │
│  Recent   │                                       │  "Knows     │
│  · John   │                                       │   legacy    │
│  · Alpha  │                                       │   DB well"  │
│           │                                       │             │
└───────────┴───────────────────────────────────────┴─────────────┘
```

### Key Components

#### GraphCanvas.tsx

```typescript
// Wraps Cytoscape.js with React lifecycle
import CytoscapeComponent from 'react-cytoscapejs';
import { cytoscapeStylesheet, layouts } from '../lib/cytoscape-config';

interface GraphCanvasProps {
  elements: cytoscape.ElementDefinition[];
  layout: keyof typeof layouts;
  onNodeSelect: (nodeId: string) => void;
}

export function GraphCanvas({ elements, layout, onNodeSelect }: GraphCanvasProps) {
  const cyRef = useRef<cytoscape.Core | null>(null);

  return (
    <CytoscapeComponent
      elements={elements}
      stylesheet={cytoscapeStylesheet}
      layout={layouts[layout]}
      cy={(cy) => {
        cyRef.current = cy;
        cy.on('tap', 'node', (evt) => {
          onNodeSelect(evt.target.id());
        });
      }}
      style={{ width: '100%', height: '100%' }}
    />
  );
}
```

#### CommandBar.tsx (Omni-Search)

```typescript
import { Command } from 'cmdk';
import { useSearch } from '../hooks/useSearch';

export function CommandBar() {
  const [open, setOpen] = useState(false);
  const { query, setQuery, results, isLoading } = useSearch();

  // Ctrl+K to toggle
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(o => !o);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  return (
    <Command.Dialog open={open} onOpenChange={setOpen}>
      <Command.Input
        value={query}
        onValueChange={setQuery}
        placeholder="Search people, teams, skills..."
      />
      <Command.List>
        {isLoading && <Command.Loading>Searching...</Command.Loading>}
        {results.map(node => (
          <Command.Item
            key={node.id}
            value={node.name}
            onSelect={() => { /* navigate to node */ }}
          >
            <NodeIcon type={node.type} />
            <span>{node.name}</span>
            <span className="text-gray-400">{node.type}</span>
          </Command.Item>
        ))}
      </Command.List>
    </Command.Dialog>
  );
}
```

#### AddNodeForm.tsx

A single form that adapts based on selected type:

- **Person**: name, title, email, team (select), manager (select), skills (multi-select)
- **Team**: name, aliases, lab, channel, status
- **Feature**: name, description, status, team
- **Skill**: name, category

When creating a person with a team selected, the form automatically creates the `member_of` edge. When a manager is selected, it creates `reports_to_line`.

#### MarkdownImport.tsx

A two-step flow:

1. **Paste/Upload**: User pastes markdown text or drops a `.md` file
2. **Preview**: System parses the markdown and shows what nodes/edges will be created
3. **Confirm**: User reviews and clicks "Import"

```
┌──────────────────────────────────────────┐
│  Import from Markdown                     │
│                                          │
│  ┌────────────────────────────────────┐  │
│  │ Paste markdown here...             │  │
│  │                                    │  │
│  │ ---                                │  │
│  │ type: person                       │  │
│  │ name: John Doe                     │  │
│  │ ---                                │  │
│  │ ## Teams                           │  │
│  │ - Alpha Squad (developer)          │  │
│  │ ## Reports To                      │  │
│  │ - Sarah Kim (line)                 │  │
│  └────────────────────────────────────┘  │
│                                          │
│  [Parse & Preview]                       │
│                                          │
│  Preview:                                │
│  ✓ CREATE Person: "John Doe"             │
│  ✓ LINK member_of → "Alpha Squad"        │
│    (Alpha Squad exists) ✓                │
│  ✓ LINK reports_to_line → "Sarah Kim"    │
│    (Sarah Kim exists) ✓                  │
│                                          │
│  [Cancel]  [Import 1 node, 2 edges]      │
└──────────────────────────────────────────┘
```

### Zustand Stores

```typescript
// stores/graphStore.ts
import { create } from 'zustand';

interface GraphStore {
  nodes: CyNode[];
  edges: CyEdge[];
  isLoading: boolean;
  fetchGraph: () => Promise<void>;
  addNode: (node: CreateNodeInput) => Promise<void>;
  addEdge: (edge: CreateEdgeInput) => Promise<void>;
  deleteNode: (id: string) => Promise<void>;
}

// stores/uiStore.ts
interface UIStore {
  selectedNodeId: string | null;
  detailPanelOpen: boolean;
  currentLayout: 'force' | 'hierarchy' | 'circle';
  filters: {
    types: NodeType[];
    status: 'active' | 'all' | 'dissolved';
  };
  setSelectedNode: (id: string | null) => void;
  setLayout: (layout: string) => void;
  toggleFilter: (type: NodeType) => void;
}
```

---

## 9. AI-Readable File Export System

This is the **core differentiator** of Phase 1. Instead of building AI into the app, make the data maximally consumable by *any* AI.

### Export Trigger

- **Manual**: User clicks "Export Files" button or calls `POST /api/export/generate`
- **Auto** (optional): Regenerate on every write operation (debounced 5s)

### Generated File Structure

```
export/
├── people/
│   ├── john-doe.json             # Structured data (for programmatic access)
│   ├── john-doe.md               # Human + AI readable profile
│   ├── sarah-kim.json
│   └── sarah-kim.md
├── teams/
│   ├── alpha-squad.json
│   ├── alpha-squad.md
│   ├── beta-team.json
│   └── beta-team.md
├── features/
│   ├── checkout-flow.json
│   └── checkout-flow.md
├── skills/
│   └── index.json                # All skills with who has them
├── graph.json                    # Full graph in node/edge format
├── relationships.json            # Edge list with metadata
└── org-summary.md                # Complete org overview for LLM context
```

### Person JSON Format

```json
// export/people/john-doe.json
{
  "id": "uuid-123",
  "type": "person",
  "name": "John Doe",
  "status": "active",
  "title": "Software Engineer II",
  "email": "john.doe@company.com",
  "aliases": ["JD"],
  "current_teams": [
    {
      "team": "Alpha Squad",
      "role": "developer",
      "since": "2025-06"
    }
  ],
  "reports_to": [
    {
      "name": "Sarah Kim",
      "type": "line"
    },
    {
      "name": "Mike Chen",
      "type": "feature"
    }
  ],
  "skills": [
    { "name": "React", "level": "expert" },
    { "name": "Node.js", "level": "intermediate" }
  ],
  "past_teams": [
    {
      "team": "Beta Squad",
      "role": "developer",
      "from": "2024-09",
      "to": "2025-05",
      "reason": "team dissolved"
    }
  ],
  "notes": [
    "Go-to person for legacy database questions",
    "Usually available in mornings"
  ],
  "last_updated": "2026-04-01T10:30:00Z"
}
```

### Person Markdown Format

```markdown
// export/people/john-doe.md
# John Doe

**Title:** Software Engineer II
**Email:** john.doe@company.com
**Status:** Active

## Current Teams
- **Alpha Squad** — developer (since June 2025)

## Reports To
- **Sarah Kim** (Line Manager)
- **Mike Chen** (Feature Lead)

## Skills
- React (expert)
- Node.js (intermediate)

## Past Teams
- **Beta Squad** — developer (Sep 2024 – May 2025, team dissolved)

## Notes
- Go-to person for legacy database questions
- Usually available in mornings

---
*Last updated: April 1, 2026*
```

### Team Markdown Format

```markdown
// export/teams/alpha-squad.md
# Alpha Squad

**Status:** Active
**Lab:** Platform Engineering
**Channel:** #squad-alpha
**Also known as:** Team Alpha, Alpha Team

## Members (3)
| Name | Role | Since |
|---|---|---|
| Mike Chen | Lead | Jan 2025 |
| John Doe | Developer | Jun 2025 |
| Jane Smith | Designer | Mar 2025 |

## Works On
- User Authentication (active)
- Profile Management (active)

## Reporting
- Members report to **Sarah Kim** (Line Manager)
- Feature lead: **Mike Chen**

---
*Last updated: April 1, 2026*
```

### Org Summary (the "AI context dump")

```markdown
// export/org-summary.md
# Organization Knowledge Graph — Summary

Generated: April 1, 2026
Total: 47 people, 8 teams, 12 features, 23 skills

## Active Teams

### Alpha Squad (Platform Engineering)
- Lead: Mike Chen
- Members: John Doe, Jane Smith
- Features: User Authentication, Profile Management

### Beta Team (Payments)
- Lead: Priya Patel
- Members: Mark Wilson, Lisa Zhang
- Features: Checkout Flow, Payment Gateway

[... all teams ...]

## Key People

### Sarah Kim — Engineering Manager
- Line manages: John Doe, Jane Smith, Mark Wilson (+ 5 others)
- Teams overseen: Alpha Squad, Beta Team

[... all managers and their reports ...]

## Skill Distribution
- React: 12 people (3 expert, 6 intermediate, 3 beginner)
- Node.js: 8 people
- Payment Systems: 3 people (Mark Wilson, Priya Patel, Lisa Zhang)

[... all skills with counts ...]
```

### Export Service Implementation

```typescript
// apps/server/src/services/exportService.ts
import fs from 'fs/promises';
import path from 'path';
import { db } from '../db';
import { nodes, edges, notes } from '../db/schema';
import { eq, and, isNull } from 'drizzle-orm';

const EXPORT_DIR = process.env.EXPORT_DIR || './export';

export async function generateAllFiles() {
  // Fetch everything from DB
  const allNodes = await db.select().from(nodes);
  const allEdges = await db.select().from(edges).where(isNull(edges.ended_at));
  const allNotes = await db.select().from(notes);
  const historicalEdges = await db.select().from(edges);

  // Ensure directories exist
  await fs.mkdir(path.join(EXPORT_DIR, 'people'), { recursive: true });
  await fs.mkdir(path.join(EXPORT_DIR, 'teams'), { recursive: true });
  await fs.mkdir(path.join(EXPORT_DIR, 'features'), { recursive: true });
  await fs.mkdir(path.join(EXPORT_DIR, 'skills'), { recursive: true });

  // Generate per-entity files
  const people = allNodes.filter(n => n.type === 'person');
  for (const person of people) {
    const slug = slugify(person.name);
    const data = buildPersonData(person, allNodes, allEdges, historicalEdges, allNotes);
    await fs.writeFile(
      path.join(EXPORT_DIR, 'people', `${slug}.json`),
      JSON.stringify(data, null, 2)
    );
    await fs.writeFile(
      path.join(EXPORT_DIR, 'people', `${slug}.md`),
      renderPersonMarkdown(data)
    );
  }

  const teams = allNodes.filter(n => n.type === 'team');
  for (const team of teams) {
    const slug = slugify(team.name);
    const data = buildTeamData(team, allNodes, allEdges, historicalEdges);
    await fs.writeFile(
      path.join(EXPORT_DIR, 'teams', `${slug}.json`),
      JSON.stringify(data, null, 2)
    );
    await fs.writeFile(
      path.join(EXPORT_DIR, 'teams', `${slug}.md`),
      renderTeamMarkdown(data)
    );
  }

  // Full graph export (Cytoscape format)
  const graph = {
    nodes: allNodes.map(n => ({ data: { id: n.id, label: n.name, type: n.type, ...n.metadata as object } })),
    edges: allEdges.map(e => ({ data: { id: e.id, source: e.source_id, target: e.target_id, type: e.type } })),
  };
  await fs.writeFile(
    path.join(EXPORT_DIR, 'graph.json'),
    JSON.stringify(graph, null, 2)
  );

  // Org summary markdown
  const summary = renderOrgSummary(allNodes, allEdges, allNotes);
  await fs.writeFile(path.join(EXPORT_DIR, 'org-summary.md'), summary);

  return {
    files_generated: people.length * 2 + teams.length * 2 + 2,
    people: people.length,
    teams: teams.length,
  };
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}
```

---

## 10. Search & Filtering

### Search Architecture

```
User types in Ctrl+K bar
       │
       ▼
Debounce 300ms
       │
       ▼
GET /api/search?q=payment&type=person
       │
       ▼
┌──────────────────────────────────┐
│ PostgreSQL Search Pipeline       │
│                                  │
│ 1. pg_trgm similarity on name   │
│    similarity(name, 'payment')   │
│                                  │
│ 2. pg_trgm on aliases array     │
│    unnest(aliases) → similarity  │
│                                  │
│ 3. ILIKE fallback on name       │
│    name ILIKE '%payment%'        │
│                                  │
│ 4. JSONB text search on metadata │
│    metadata::text ILIKE '%…%'    │
│                                  │
│ ORDER BY best similarity score   │
│ LIMIT 20                         │
└──────────────────────────────────┘
       │
       ▼
Results displayed in CommandBar
with type icons & similarity badges
```

### Client-Side Filtering (Graph Canvas)

In addition to search, the sidebar has **live filters** that filter the Cytoscape graph:

```typescript
// Applied via Cytoscape show/hide
function applyFilters(cy: cytoscape.Core, filters: Filters) {
  // Show all first
  cy.elements().show();

  // Hide by type
  const allTypes = ['person', 'team', 'feature', 'skill', 'channel'];
  const hiddenTypes = allTypes.filter(t => !filters.types.includes(t));
  hiddenTypes.forEach(t => {
    cy.nodes(`[type="${t}"]`).hide();
  });

  // Hide by status
  if (filters.status !== 'all') {
    cy.nodes().filter(n => n.data('status') !== filters.status).hide();
  }

  // Hide orphan edges (where source or target is hidden)
  cy.edges().forEach(edge => {
    if (edge.source().hidden() || edge.target().hidden()) {
      edge.hide();
    }
  });
}
```

---

## 11. Markdown Import System

### Supported Formats

#### Format A: Frontmatter + Sections (full person/team profile)

```markdown
---
type: person
name: John Doe
---
## Teams
- Alpha Squad (developer, since: 2025-06)
## Reports To
- Sarah Kim (line)
## Skills
- React (expert)
```

#### Format B: Quick List (multiple people at once)

```markdown
# Alpha Squad
- John Doe: developer, reports to Sarah Kim
- Jane Smith: designer, reports to Sarah Kim
- Mike Chen: lead
```

#### Format C: Relationship List

```markdown
# Reporting Structure
- John Doe → Sarah Kim (line)
- John Doe → Mike Chen (feature)
- Jane Smith → Sarah Kim (line)
```

### Parser Implementation

```typescript
// apps/server/src/services/importService.ts
import matter from 'gray-matter';

interface ParseResult {
  nodes_to_create: Array<{ type: string; name: string; metadata: Record<string, unknown> }>;
  edges_to_create: Array<{ type: string; source_name: string; target_name: string; metadata: Record<string, unknown> }>;
  nodes_matched: Array<{ name: string; existing_id: string }>;  // Already exist in DB
  warnings: string[];
}

export async function parseMarkdown(content: string): Promise<ParseResult> {
  const { data: frontmatter, content: body } = matter(content);
  const result: ParseResult = {
    nodes_to_create: [],
    edges_to_create: [],
    nodes_matched: [],
    warnings: [],
  };

  if (frontmatter.type === 'person') {
    return parsePersonMarkdown(frontmatter, body, result);
  }

  if (frontmatter.type === 'team') {
    return parseTeamMarkdown(frontmatter, body, result);
  }

  // No frontmatter → try quick-list format
  return parseQuickList(body, result);
}

function parsePersonMarkdown(
  frontmatter: Record<string, unknown>,
  body: string,
  result: ParseResult,
): ParseResult {
  // Add the person node
  result.nodes_to_create.push({
    type: 'person',
    name: frontmatter.name as string,
    metadata: {},
  });

  // Parse ## Teams section
  const teamsSection = extractSection(body, 'Teams');
  if (teamsSection) {
    const teamLines = teamsSection.match(/^- .+$/gm) || [];
    for (const line of teamLines) {
      // Parse: "- Alpha Squad (developer, since: 2025-06)"
      const match = line.match(/^- (.+?)(?:\s*\((.+)\))?$/);
      if (match) {
        const teamName = match[1].trim();
        const meta = parseInlineMetadata(match[2]);
        result.edges_to_create.push({
          type: 'member_of',
          source_name: frontmatter.name as string,
          target_name: teamName,
          metadata: meta,
        });
      }
    }
  }

  // Parse ## Reports To section
  const reportsSection = extractSection(body, 'Reports To');
  if (reportsSection) {
    const reportLines = reportsSection.match(/^- .+$/gm) || [];
    for (const line of reportLines) {
      const match = line.match(/^- (.+?)\s*\((\w+)\)$/);
      if (match) {
        const managerName = match[1].trim();
        const reportType = match[2].trim().toLowerCase();
        result.edges_to_create.push({
          type: reportType === 'feature' ? 'reports_to_feature' : 'reports_to_line',
          source_name: frontmatter.name as string,
          target_name: managerName,
          metadata: {},
        });
      }
    }
  }

  // Parse ## Skills section
  const skillsSection = extractSection(body, 'Skills');
  if (skillsSection) {
    const skillLines = skillsSection.match(/^- .+$/gm) || [];
    for (const line of skillLines) {
      const match = line.match(/^- (.+?)(?:\s*\((\w+)\))?$/);
      if (match) {
        const skillName = match[1].trim();
        const level = match[2]?.trim() || 'intermediate';
        result.edges_to_create.push({
          type: 'expertise_in',
          source_name: frontmatter.name as string,
          target_name: skillName,
          metadata: { level },
        });
      }
    }
  }

  return result;
}
```

### Entity Resolution During Import

When the parser finds edge targets like "Alpha Squad" or "Sarah Kim," it must resolve them to existing database nodes:

```typescript
async function resolveEntity(name: string, type?: string): Promise<{
  id: string | null;
  confidence: 'exact' | 'fuzzy' | 'not_found';
}> {
  // 1. Exact name match
  const exact = await db.select()
    .from(nodes)
    .where(eq(nodes.name, name))
    .limit(1);

  if (exact.length) return { id: exact[0].id, confidence: 'exact' };

  // 2. Alias match
  const aliased = await db.execute(sql`
    SELECT id FROM nodes WHERE ${name} = ANY(aliases) LIMIT 1
  `);

  if (aliased.rows.length) return { id: aliased.rows[0].id, confidence: 'exact' };

  // 3. Trigram fuzzy match (> 0.4 similarity)
  const fuzzy = await db.execute(sql`
    SELECT id, name, similarity(name, ${name}) as sim
    FROM nodes
    WHERE similarity(name, ${name}) > 0.4
    ORDER BY sim DESC
    LIMIT 1
  `);

  if (fuzzy.rows.length) return { id: fuzzy.rows[0].id, confidence: 'fuzzy' };

  // 4. Not found
  return { id: null, confidence: 'not_found' };
}
```

---

## 12. Seed Data & Dev Workflow

### Seed Script

```typescript
// apps/server/src/db/seed.ts
import { db } from './index';
import { nodes, edges } from './schema';

export async function seed() {
  console.log('🌱 Seeding database...');

  // ── People ────────────────────────────────────
  const [sarah] = await db.insert(nodes).values({
    type: 'person',
    name: 'Sarah Kim',
    metadata: { title: 'Engineering Manager', email: 'sarah.kim@company.com' },
  }).returning();

  const [mike] = await db.insert(nodes).values({
    type: 'person',
    name: 'Mike Chen',
    metadata: { title: 'Tech Lead', email: 'mike.chen@company.com' },
  }).returning();

  const [john] = await db.insert(nodes).values({
    type: 'person',
    name: 'John Doe',
    metadata: { title: 'Software Engineer II', email: 'john.doe@company.com' },
  }).returning();

  const [jane] = await db.insert(nodes).values({
    type: 'person',
    name: 'Jane Smith',
    metadata: { title: 'UX Designer', email: 'jane.smith@company.com' },
  }).returning();

  const [priya] = await db.insert(nodes).values({
    type: 'person',
    name: 'Priya Patel',
    metadata: { title: 'Senior Engineer', email: 'priya.patel@company.com' },
  }).returning();

  // ── Teams ─────────────────────────────────────
  const [alpha] = await db.insert(nodes).values({
    type: 'team',
    name: 'Alpha Squad',
    metadata: { lab: 'Platform Engineering', channel: '#squad-alpha' },
    aliases: ['Team Alpha', 'Alpha Team'],
  }).returning();

  const [beta] = await db.insert(nodes).values({
    type: 'team',
    name: 'Beta Team',
    metadata: { lab: 'Payments', channel: '#team-beta' },
    aliases: ['Beta Squad', 'Payment Team'],
  }).returning();

  // ── Features ──────────────────────────────────
  const [authFeature] = await db.insert(nodes).values({
    type: 'feature',
    name: 'User Authentication',
    metadata: { status: 'active', jira_board: 'AUTH' },
  }).returning();

  const [checkoutFeature] = await db.insert(nodes).values({
    type: 'feature',
    name: 'Checkout Flow',
    metadata: { status: 'active', jira_board: 'CHECKOUT' },
  }).returning();

  // ── Skills ────────────────────────────────────
  const [react] = await db.insert(nodes).values({
    type: 'skill', name: 'React', metadata: { category: 'frontend' },
  }).returning();

  const [nodejs] = await db.insert(nodes).values({
    type: 'skill', name: 'Node.js', metadata: { category: 'backend' },
  }).returning();

  const [payments] = await db.insert(nodes).values({
    type: 'skill', name: 'Payment Systems', metadata: { category: 'domain' },
  }).returning();

  // ── Relationships ─────────────────────────────
  await db.insert(edges).values([
    // Team memberships
    { type: 'member_of', source_id: john.id, target_id: alpha.id, metadata: { role: 'developer', since: '2025-06' } },
    { type: 'member_of', source_id: jane.id, target_id: alpha.id, metadata: { role: 'designer', since: '2025-03' } },
    { type: 'member_of', source_id: mike.id, target_id: alpha.id, metadata: { role: 'lead', since: '2025-01' } },
    { type: 'member_of', source_id: priya.id, target_id: beta.id, metadata: { role: 'developer', since: '2025-01' } },

    // Reporting lines
    { type: 'reports_to_line', source_id: john.id, target_id: sarah.id },
    { type: 'reports_to_line', source_id: jane.id, target_id: sarah.id },
    { type: 'reports_to_line', source_id: priya.id, target_id: sarah.id },
    { type: 'reports_to_feature', source_id: john.id, target_id: mike.id },

    // Skills
    { type: 'expertise_in', source_id: john.id, target_id: react.id, metadata: { level: 'expert' } },
    { type: 'expertise_in', source_id: john.id, target_id: nodejs.id, metadata: { level: 'intermediate' } },
    { type: 'expertise_in', source_id: priya.id, target_id: payments.id, metadata: { level: 'expert' } },

    // Feature contributions
    { type: 'contributed_to', source_id: alpha.id, target_id: authFeature.id },
    { type: 'contributed_to', source_id: beta.id, target_id: checkoutFeature.id },
  ]);

  console.log('✅ Seed complete: 5 people, 2 teams, 2 features, 3 skills, 13 edges');
}
```

### Development Commands

```jsonc
// apps/server/package.json scripts
{
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc",
    "db:push": "drizzle-kit push",
    "db:studio": "drizzle-kit studio",
    "db:seed": "tsx src/db/seed.ts",
    "db:reset": "tsx src/db/reset.ts",
    "test": "vitest"
  }
}
```

### Quick Start (First Run)

```bash
# 1. Start database
docker compose -f docker-compose.dev.yml up -d

# 2. Install dependencies
pnpm install

# 3. Push schema to database
pnpm --filter server db:push

# 4. Seed with sample data
pnpm --filter server db:seed

# 5. Start backend
pnpm --filter server dev

# 6. Start frontend (new terminal)
pnpm --filter web dev

# 7. Open http://localhost:5173
```

---

## 13. Sprint Plan

### Sprint 1: Skeleton & Database (5 days)

| Day | Task | Deliverable |
|---|---|---|
| 1 | Init monorepo, pnpm workspaces, Docker Compose | Working `docker compose up` with Postgres |
| 1 | Init Express app with TypeScript, cors, health endpoint | `GET /api/health` returns 200 |
| 2 | Define Drizzle schema, `drizzle.config.ts` | `db:push` creates all tables |
| 2 | Write seed script | 5 people, 2 teams, 3 skills, 13 edges |
| 3 | Implement nodes CRUD routes + service + Zod validation | Full `POST/GET/PATCH/DELETE` for nodes |
| 3 | Implement edges CRUD routes + service | Full CRUD for edges |
| 4 | Implement `GET /api/graph` (full graph in Cytoscape format) | JSON response matching Cytoscape spec |
| 4 | Init Vite + React + Tailwind app | Blank page running on :5173 |
| 5 | Wire up API client (`lib/api.ts`) | Fetch graph data and log to console |

### Sprint 2: Graph Visualization (5 days)

| Day | Task | Deliverable |
|---|---|---|
| 1 | Integrate Cytoscape.js + react-cytoscapejs | Render seed data as graph |
| 1 | Configure node styles by type (colors, shapes) | Person=circle, Team=rectangle, etc. |
| 2 | Implement fcose force-directed layout | Nodes auto-arrange |
| 2 | Add breadthfirst (hierarchy) and concentric layouts | Layout switcher dropdown |
| 3 | Implement node click → fire `onNodeSelect` | Console logs selected node ID |
| 3 | Build AppShell layout (header, sidebar, detail panel) | Three-column layout |
| 4 | Build DetailPanel (PersonDetail, TeamDetail) | Shows name, metadata, relationships |
| 4 | Fetch `GET /api/nodes/:id` with relationships for detail panel | Full node info on click |
| 5 | Build sidebar with type filters + status filters | Toggle visibility of node types |
| 5 | Implement client-side filtering (show/hide on Cytoscape) | Filters work in real-time |

### Sprint 3: Data Entry & Search (5 days)

| Day | Task | Deliverable |
|---|---|---|
| 1 | Build AddNodeForm (type selector → dynamic fields) | Can create person, team, skill, feature |
| 1 | Auto-create edges when form includes team/manager selects | Person creation also creates member_of/reports_to |
| 2 | Build AddEdgeForm (source/target node pickers + type) | Can create any relationship |
| 2 | Build EditNodeForm (pre-filled, update on save) | Can edit existing nodes |
| 3 | Implement search service (trigram + ILIKE) on backend | `GET /api/search?q=` returns ranked results |
| 3 | Build CommandBar (cmdk, Ctrl+K) on frontend | Search opens, results render |
| 4 | Wire search → graph (select + focus matched node) | Clicking search result highlights on graph |
| 4 | Build NotesSection in detail panel | Add/edit/delete notes per node |
| 5 | Implement notes API (`/api/notes`) | Full CRUD for notes |

### Sprint 4: Import & Export (5 days)

| Day | Task | Deliverable |
|---|---|---|
| 1 | Build markdown parser (frontmatter + sections) | Parses person/team markdown |
| 1 | Implement entity resolution (exact → alias → fuzzy) | Matches names to existing nodes |
| 2 | Build `POST /api/import/markdown/preview` endpoint | Returns parsed preview without saving |
| 2 | Build `POST /api/import/markdown` endpoint (save) | Creates nodes + edges from markdown |
| 3 | Build MarkdownImport UI (paste → preview → confirm) | Full import flow in frontend |
| 3 | Build export service (person JSON + MD generator) | Per-person files |
| 4 | Build team/feature/skill export generators | All entity types |
| 4 | Build org-summary.md generator | Complete org overview |
| 5 | Build `POST /api/export/generate` route | Button trigger → files written to ./export/ |
| 5 | Build export button in UI, show file count | "Export 47 files" button |

### Sprint 5: Polish (5 days)

| Day | Task | Deliverable |
|---|---|---|
| 1 | Add graph.json export (full Cytoscape format) | `./export/graph.json` |
| 1 | Add auto-export on data change (debounced) | Files stay in sync with DB |
| 2 | Add node deletion confirmation dialog | Prevent accidental deletes |
| 2 | Add loading states, empty states, error toasts | UX polish |
| 3 | Seed with YOUR real org data | Personally useful tool |
| 3 | Fix bugs and UX issues from dogfooding | — |
| 4 | Add graph viewport controls (zoom to fit, zoom to selection) | Better graph navigation |
| 4 | Add "Quick List" markdown import format | Bulk create people from simple list |
| 5 | Write README.md with setup instructions | Onboarding documentation |
| 5 | Test full workflow end-to-end | Import → visualize → search → export |

---

## 14. What Is Explicitly OUT of Scope

| Feature | Why Deferred |
|---|---|
| Built-in AI/LLM | File export is the AI strategy for now |
| Authentication | Single user, localhost only |
| OneDrive integration | Phase 2+ (when enterprise tooling is needed) |
| M365 Copilot Agent | Separate project; reads from `./export/` files |
| Real-time collaboration | No multi-user yet |
| Slack/Teams bot | Passive data harvesting is future |
| pgvector / embeddings | No vector search; trigram is sufficient for MVP |
| Mobile responsive | Desktop-first for Phase 1 |
| Data versioning / audit log | Nice to have but not MVP |
| Turborepo / CI/CD | Simple npm scripts are enough |

---

## 15. Future Vision (Context Only)

This section is **not part of Phase 1**. It documents the intended evolution to inform architecture decisions made now.

### Phase 2: Enterprise AI Integration

```
┌────────────────┐     personal notes      ┌──────────────────┐
│  User's         │ ──────────────────────→ │   OneDrive        │
│  Private Notes  │     (per-person .md)    │   (Personal)      │
└────────────────┘                          └─────────┬────────┘
                                                      │
                                                      │ reads
                                                      ▼
┌────────────────┐                          ┌──────────────────┐
│  Artemis App    │     common org data     │  M365 Copilot     │
│  (this tool)    │ ──────────────────────→ │  Agent            │
│                 │     (./export/ files)   │                    │
└────────────────┘                          │  2 data sources:  │
                                            │  1. OneDrive      │
                                            │  2. Knowledge     │
                                            │     Center        │
                                            │                    │
                                            │  "Who knows about │
                                            │   the payment     │
                                            │   gateway?"       │
                                            └──────────────────┘
```

The AI-readable file export system built in Phase 1 **directly feeds** this Phase 2 architecture. The `./export/` folder becomes the "Common Knowledge Centre" that the M365 Copilot Agent reads from, while each user's personal notes live in their OneDrive.

This architecture means:
- **Zero custom AI code** needed in Artemis
- **Enterprise-compliant** — data stays in Microsoft's ecosystem
- **Per-user personalization** — each person's Copilot sees their private notes + the shared org data

### Phase 3: Collaborative Web App

- Supabase Auth (Magic Links)
- Self-claim your Person node
- Crowdsourced edits with conflict resolution
- Activity feed
- Row-Level Security

---

*This is the detailed execution plan for MVP Phase 1. Start with Sprint 1, Day 1.*
