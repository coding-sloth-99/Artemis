# Project Nexus — Implementation Plan

> **Dynamic Organizational Knowledge Graph**
> Codename: **Artemis**
> Last Updated: 2026-04-01

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Technology Stack (Final Decisions)](#2-technology-stack-final-decisions)
3. [Data Model & Database Schema](#3-data-model--database-schema)
4. [Project Structure](#4-project-structure)
5. [Phase 1 — The Personal Scout (MVP)](#5-phase-1--the-personal-scout-mvp)
6. [Phase 2 — The AI Search Layer](#6-phase-2--the-ai-search-layer)
7. [Phase 3 — Collaborative Mode](#7-phase-3--collaborative-mode)
8. [API Design](#8-api-design)
9. [Graph Visualization Architecture](#9-graph-visualization-architecture)
10. [AI / NLP Integration Architecture](#10-ai--nlp-integration-architecture)
11. [Markdown Sync System](#11-markdown-sync-system)
12. [Authentication Strategy](#12-authentication-strategy)
13. [Deployment & Infrastructure](#13-deployment--infrastructure)
14. [Security Considerations](#14-security-considerations)
15. [Testing Strategy](#15-testing-strategy)
16. [Risk Analysis & Mitigations](#16-risk-analysis--mitigations)
17. [Sprint Breakdown (Phase 1)](#17-sprint-breakdown-phase-1)

---

## 1. Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────────────┐  │
│  │  Graph View   │  │  Omni-Search │  │  Markdown Editor      │  │
│  │  (Cytoscape)  │  │  Command Bar │  │  (Quick-Add Panel)    │  │
│  └──────────────┘  └──────────────┘  └───────────────────────┘  │
│                     React + TypeScript + Vite                    │
└──────────────────────────────┬──────────────────────────────────┘
                               │ REST / WebSocket
┌──────────────────────────────┴──────────────────────────────────┐
│                        API SERVER                               │
│                   Node.js + Fastify + TypeScript                 │
│  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌───────────┐ │
│  │ Nodes API  │  │ Edges API  │  │ Search API │  │ AI Proxy  │ │
│  └────────────┘  └────────────┘  └────────────┘  └───────────┘ │
│                   Drizzle ORM (Type-safe queries)                │
└──────────────────────────────┬──────────────────────────────────┘
                               │
┌──────────────────────────────┴──────────────────────────────────┐
│                       DATA LAYER                                │
│  ┌──────────────────┐  ┌──────────────────┐  ┌───────────────┐ │
│  │   PostgreSQL      │  │ pgvector         │  │  File System  │ │
│  │   (via Supabase)  │  │ (AI embeddings)  │  │  (MD Sync)    │ │
│  └──────────────────┘  └──────────────────┘  └───────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### Design Principles

| Principle | Implementation |
|---|---|
| **Local-first** | Phase 1 runs entirely on `localhost` with SQLite fallback |
| **Graph-as-truth** | All data is nodes + edges; tables are views over this graph |
| **Low-friction** | Markdown import, NLP quick-add, paste-and-parse |
| **AI-readable** | All data exportable as structured JSON/MD for LLM context windows |
| **Progressive enhancement** | Single-user → multi-user → enterprise without rewrites |

---

## 2. Technology Stack (Final Decisions)

### Frontend

| Technology | Version | Purpose | Rationale |
|---|---|---|---|
| **React** | 19.x | UI framework | Your familiarity; massive ecosystem |
| **Vite** | 6.x | Build tool | Fastest HMR, native TS support |
| **TypeScript** | 5.x | Type safety | End-to-end type safety with Drizzle |
| **Cytoscape.js** | 3.30+ | Graph visualization | Best for large org graphs (thousands of nodes); built-in graph algorithms (BFS, PageRank, clustering); compound node support for team grouping; MIT license; lighter than D3 for this use case |
| **Tailwind CSS** | 4.x | Styling | Rapid prototyping; utility-first |
| **Zustand** | 5.x | State management | Lightweight, no boilerplate, works well with graph state |
| **cmdk** | latest | Command palette (Omni-search bar) | CMD+K pattern; drop-in component |

#### Why Cytoscape.js over React Flow?

| Factor | Cytoscape.js | React Flow |
|---|---|---|
| **Graph algorithms** | Built-in BFS, DFS, Dijkstra, PageRank, clustering | None built-in |
| **Large graphs** | Optimized for 10,000+ nodes via canvas rendering | DOM-based; performance degrades past ~500 nodes |
| **Compound nodes** | Native support (teams containing people) | Requires workarounds |
| **Layout engines** | 10+ built-in (force-directed, hierarchical, circle, etc.) | Manual positioning only |
| **Editing UX** | More code required for drag-and-drop | Better out-of-box editing |
| **Verdict** | **Winner for read-heavy exploration** | Better for flow/diagramming tools |

For the "Map" view (primary use case), Cytoscape.js is the clear choice. It can layout 500+ people across 50 teams with force-directed algorithms, and its `cose-bilkent` layout extension produces beautiful cluster visualizations out of the box.

### Backend

| Technology | Version | Purpose | Rationale |
|---|---|---|---|
| **Node.js** | 22 LTS | Runtime | TS-native; same language as frontend |
| **Fastify** | 5.x | HTTP server | 2-3× faster than Express; built-in JSON schema validation; great TS support |
| **Drizzle ORM** | 1.x | Database access | Type-safe SQL; zero overhead; outputs exactly 1 query per operation; works with both Postgres and SQLite |
| **Zod** | 3.x | Runtime validation | Input validation; shared schemas between frontend/backend |

### Database

| Technology | Purpose | Phase |
|---|---|---|
| **SQLite** (via `better-sqlite3`) | Local-first single-user mode | Phase 1 |
| **PostgreSQL 16+** (via Supabase) | Multi-user, cloud hosted | Phase 2+ |
| **pgvector** extension | AI embedding storage & similarity search | Phase 2+ |

#### Why Dual-Database Strategy?

Phase 1 is a *personal* tool. Requiring PostgreSQL setup creates unnecessary friction for a tool designed to minimize friction. SQLite:
- Zero configuration — just a `.db` file
- Portable — copy the file to move your data
- Drizzle ORM abstracts the dialect, so schema definitions compile to both SQLite and Postgres
- When you're ready for multi-user, migrate to Supabase Postgres with `drizzle-kit push`

### AI Layer

| Technology | Purpose |
|---|---|
| **Google Gemini 2.5 Flash** | Primary LLM for NLP parsing and search (fast, cheap, long context) |
| **OpenAI text-embedding-3-small** (or Gemini equivalent) | Generating embeddings for semantic search |
| **pgvector** | Vector similarity search in Postgres |
| **Structured JSON export** | Fallback RAG: dump graph as JSON into LLM context window |

---

## 3. Data Model & Database Schema

### Entity-Relationship Diagram (Conceptual)

```
                    ┌──────────────┐
                    │    PERSON    │
                    │──────────────│
                    │ id           │
                    │ name         │
                    │ email        │
                    │ title        │
                    │ avatar_url   │
                    │ metadata{}   │
                    └──────┬───────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
     ┌────────▼──────┐ ┌──▼──────────┐ │
     │ MEMBER_OF     │ │ REPORTS_TO  │ │
     │ (person→team) │ │ (person→    │ │
     │               │ │   person)   │ │
     └────────┬──────┘ └─────────────┘ │
              │                         │
     ┌────────▼───────┐  ┌─────────────▼──┐
     │     TEAM       │  │     SKILL      │
     │────────────────│  │────────────────│
     │ id             │  │ id             │
     │ name           │  │ name           │
     │ aliases[]      │  │ category       │
     │ status         │  │                │
     │ parent_team_id│  └────────────────┘
     │ metadata{}     │
     └────────────────┘
```

### Drizzle Schema Definition

```typescript
// schema/nodes.ts
import { pgTable, uuid, text, timestamp, jsonb, pgEnum } from 'drizzle-orm/pg-core';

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

// ── Nodes Table ────────────────────────────────────────
export const nodes = pgTable('nodes', {
  id: uuid('id').defaultRandom().primaryKey(),
  type: nodeTypeEnum('type').notNull(),
  name: text('name').notNull(),
  status: nodeStatusEnum('status').default('active').notNull(),

  // Flexible metadata — different per node type
  // Person: { title, email, avatar_url, phone }
  // Team: { description, lab, channel }
  // Feature: { jira_link, status, deadline }
  // Skill: { category, proficiency_levels }
  metadata: jsonb('metadata').default({}).notNull(),

  // Array of alternative names (solves "Team ABC" vs "Team AB" problem)
  aliases: text('aliases').array().default([]),

  // Ownership & privacy
  created_by: uuid('created_by'), // null for seed data
  visibility: text('visibility').default('public'), // 'public' | 'private' | 'team'

  // Timestamps
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// ── Edges Table ────────────────────────────────────────
export const edges = pgTable('edges', {
  id: uuid('id').defaultRandom().primaryKey(),
  type: edgeTypeEnum('type').notNull(),
  source_id: uuid('source_id').references(() => nodes.id, { onDelete: 'cascade' }).notNull(),
  target_id: uuid('target_id').references(() => nodes.id, { onDelete: 'cascade' }).notNull(),

  // Edge metadata
  // reports_to: { role: 'line' | 'feature' }
  // member_of: { role: 'lead' | 'member' | 'consultant', since: '2025-01' }
  // expertise_in: { level: 'beginner' | 'intermediate' | 'expert' }
  metadata: jsonb('metadata').default({}).notNull(),

  // Temporal — critical for tracking dissolved teams
  started_at: timestamp('started_at').defaultNow(),
  ended_at: timestamp('ended_at'), // null = current/active

  // Source tracking
  created_by: uuid('created_by'),
  confidence: text('confidence').default('verified'), // 'verified' | 'estimated' | 'ai_inferred'

  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// ── Users Table (Phase 2) ──────────────────────────────
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull().unique(),
  display_name: text('display_name'),
  avatar_url: text('avatar_url'),
  // Links to their "person" node in the graph
  person_node_id: uuid('person_node_id').references(() => nodes.id),
  created_at: timestamp('created_at').defaultNow().notNull(),
});

// ── Personal Notes (user-specific annotations) ─────────
export const personalNotes = pgTable('personal_notes', {
  id: uuid('id').defaultRandom().primaryKey(),
  user_id: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  node_id: uuid('node_id').references(() => nodes.id, { onDelete: 'cascade' }).notNull(),
  note: text('note').notNull(),      // e.g., "Go-to person for CSS questions"
  tags: text('tags').array().default([]),
  is_private: text('is_private').default('true'), // 'true' | 'false'
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});

// ── AI Embeddings (Phase 2) ────────────────────────────
// Requires pgvector extension: CREATE EXTENSION IF NOT EXISTS vector;
export const embeddings = pgTable('embeddings', {
  id: uuid('id').defaultRandom().primaryKey(),
  node_id: uuid('node_id').references(() => nodes.id, { onDelete: 'cascade' }).notNull(),
  content: text('content').notNull(),       // The text that was embedded
  // embedding: vector('embedding', { dimensions: 1536 }), // pgvector column
  created_at: timestamp('created_at').defaultNow().notNull(),
});
```

### SQLite Equivalent (Phase 1)

Drizzle supports defining schemas for SQLite with equivalent types. The migration between SQLite → Postgres is handled by:

1. Export all data from SQLite as JSON
2. Run `drizzle-kit push` against Postgres
3. Import JSON data via a migration script

The Drizzle schema is written once and compiled to both dialects using conditional imports.

### Critical Indexes

```sql
-- Full-text search on node names and aliases
CREATE INDEX idx_nodes_name_trgm ON nodes USING gin (name gin_trgm_ops);
CREATE INDEX idx_nodes_type ON nodes (type);
CREATE INDEX idx_nodes_status ON nodes (status);

-- Edge traversal (the core of graph queries)
CREATE INDEX idx_edges_source ON edges (source_id);
CREATE INDEX idx_edges_target ON edges (target_id);
CREATE INDEX idx_edges_type ON edges (type);
CREATE INDEX idx_edges_active ON edges (source_id, target_id) WHERE ended_at IS NULL;

-- Vector similarity search (Phase 2)
CREATE INDEX idx_embeddings_vector ON embeddings USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
```

### Key SQL Patterns

#### Get all current team members (with recursive management chain)

```sql
WITH RECURSIVE management_chain AS (
  -- Base case: direct reports
  SELECT
    n.id, n.name, n.metadata,
    e.type as relationship,
    1 as depth,
    ARRAY[n.id] as path
  FROM nodes n
  JOIN edges e ON e.source_id = n.id
  WHERE e.target_id = :manager_id
    AND e.type IN ('reports_to_line', 'reports_to_feature')
    AND e.ended_at IS NULL

  UNION ALL

  -- Recursive case: reports of reports
  SELECT
    n.id, n.name, n.metadata,
    e.type as relationship,
    mc.depth + 1,
    mc.path || n.id
  FROM nodes n
  JOIN edges e ON e.source_id = n.id
  JOIN management_chain mc ON e.target_id = mc.id
  WHERE e.ended_at IS NULL
    AND NOT n.id = ANY(mc.path) -- cycle detection
)
SELECT * FROM management_chain ORDER BY depth;
```

#### Find people by skill + team overlap

```sql
SELECT DISTINCT p.id, p.name, p.metadata
FROM nodes p
JOIN edges skill_edge ON skill_edge.source_id = p.id
  AND skill_edge.type = 'expertise_in'
  AND skill_edge.ended_at IS NULL
JOIN nodes skill ON skill.id = skill_edge.target_id
  AND skill.name ILIKE '%payment%'
JOIN edges team_edge ON team_edge.source_id = p.id
  AND team_edge.type = 'member_of'
  AND team_edge.ended_at IS NULL
WHERE p.type = 'person' AND p.status = 'active';
```

---

## 4. Project Structure

```
artemis/
├── package.json                    # Root monorepo config (pnpm workspaces)
├── pnpm-workspace.yaml
├── turbo.json                      # Turborepo config for build orchestration
│
├── apps/
│   ├── web/                        # React frontend
│   │   ├── src/
│   │   │   ├── components/
│   │   │   │   ├── graph/          # Cytoscape graph view components
│   │   │   │   │   ├── GraphCanvas.tsx
│   │   │   │   │   ├── NodeCard.tsx
│   │   │   │   │   ├── EdgeLabel.tsx
│   │   │   │   │   └── LayoutControls.tsx
│   │   │   │   ├── search/         # Omni-search / command palette
│   │   │   │   │   ├── CommandBar.tsx
│   │   │   │   │   └── SearchResults.tsx
│   │   │   │   ├── forms/          # Quick-add forms
│   │   │   │   │   ├── AddPersonForm.tsx
│   │   │   │   │   ├── AddTeamForm.tsx
│   │   │   │   │   └── QuickAddParser.tsx
│   │   │   │   ├── panels/         # Side panels for detail views
│   │   │   │   │   ├── PersonPanel.tsx
│   │   │   │   │   ├── TeamPanel.tsx
│   │   │   │   │   └── NotesPanel.tsx
│   │   │   │   └── layout/         # App shell
│   │   │   │       ├── Header.tsx
│   │   │   │       ├── Sidebar.tsx
│   │   │   │       └── AppShell.tsx
│   │   │   ├── hooks/
│   │   │   │   ├── useGraph.ts     # Cytoscape instance management
│   │   │   │   ├── useSearch.ts    # Search state
│   │   │   │   └── useAI.ts       # AI chat interface
│   │   │   ├── stores/
│   │   │   │   ├── graphStore.ts   # Zustand store for graph data
│   │   │   │   └── uiStore.ts     # UI state (selected node, panel open, etc.)
│   │   │   ├── lib/
│   │   │   │   ├── cytoscape.ts   # Cytoscape config, styles, layouts
│   │   │   │   ├── api.ts         # API client (fetch wrapper)
│   │   │   │   └── markdown.ts    # MD parser for bulk import
│   │   │   ├── App.tsx
│   │   │   └── main.tsx
│   │   ├── index.html
│   │   ├── vite.config.ts
│   │   ├── tailwind.config.ts
│   │   ├── tsconfig.json
│   │   └── package.json
│   │
│   └── server/                     # Fastify backend
│       ├── src/
│       │   ├── routes/
│       │   │   ├── nodes.ts        # CRUD for nodes
│       │   │   ├── edges.ts        # CRUD for edges
│       │   │   ├── graph.ts        # Graph queries (traversal, search)
│       │   │   ├── search.ts       # Full-text + AI search
│       │   │   ├── import.ts       # Markdown/JSON import endpoints
│       │   │   └── ai.ts          # AI chat proxy
│       │   ├── services/
│       │   │   ├── graphService.ts # Business logic for graph operations
│       │   │   ├── searchService.ts
│       │   │   ├── importService.ts # Parse markdown into nodes/edges
│       │   │   └── aiService.ts   # LLM integration
│       │   ├── db/
│       │   │   ├── schema.ts      # Drizzle schema (shared)
│       │   │   ├── index.ts       # DB connection (SQLite or Postgres)
│       │   │   └── seed.ts        # Seed data for development
│       │   ├── plugins/
│       │   │   ├── auth.ts        # Auth plugin (Phase 2)
│       │   │   └── cors.ts
│       │   └── app.ts             # Fastify app setup
│       ├── drizzle.config.ts
│       ├── tsconfig.json
│       └── package.json
│
├── packages/
│   └── shared/                     # Shared types and schemas
│       ├── src/
│       │   ├── types.ts           # Node, Edge, Graph types
│       │   ├── schemas.ts         # Zod validation schemas
│       │   └── constants.ts       # Enums, relationship types
│       ├── tsconfig.json
│       └── package.json
│
├── data/                           # Markdown sync folder (user-editable)
│   ├── people/
│   │   └── john-doe.md
│   ├── teams/
│   │   └── squad-alpha.md
│   └── _template.md               # Template for new entries
│
└── docs/
    ├── plan.md                     # Original PRD
    └── implementation_plan.md      # This file
```

---

## 5. Phase 1 — The Personal Scout (MVP)

### Goal
A fully functional single-user tool where **you** can map your organization's structure, search it, and keep it updated with minimal effort.

### Features (Scope)

| Feature | Priority | Description |
|---|---|---|
| **Graph Canvas** | P0 | Interactive Cytoscape.js visualization with zoom, pan, click-to-select |
| **Add Person** | P0 | Form: name, team, manager, title, tags |
| **Add Team** | P0 | Form: name, aliases, parent team, status |
| **Add Relationship** | P0 | Connect two nodes with a typed edge |
| **Side Panel** | P0 | Click a node → see its details, relationships, notes |
| **Omni-Search** | P0 | CMD+K bar for searching by name, team, skill |
| **Markdown Import** | P1 | Paste/upload a markdown list, auto-parse into nodes |
| **Quick-Add (NLP)** | P1 | Type "Add John to Alpha team under Sarah" → system parses |
| **Layout Switching** | P1 | Toggle between force-directed, hierarchical, circle layouts |
| **Export to JSON/MD** | P1 | Dump entire graph for AI consumption or backup |
| **Personal Notes** | P2 | Private annotations on any node |
| **Undo/Redo** | P2 | Undo last operation |

### UI Wireframe (Text)

```
┌─────────────────────────────────────────────────────────────┐
│  🔍 Search or command... (Cmd+K)          [Layout ▾] [+ Add]│
├──────────────┬──────────────────────────────────────────────┤
│              │                                              │
│  FILTERS     │          GRAPH CANVAS                        │
│              │                                              │
│ □ People     │    ┌─────┐     ┌─────┐                      │
│ □ Teams      │    │John │────→│Alpha│                       │
│ □ Features   │    └──┬──┘     └──┬──┘                       │
│ □ Skills     │       │           │                          │
│              │    ┌──▼──┐     ┌──▼──┐                       │
│ STATUS       │    │Sarah│     │ PM  │                       │
│ ○ Active     │    └─────┘     │Team │                       │
│ ○ All        │                └─────┘                       │
│ ○ Dissolved  │                                              │
│              │                                              │
├──────────────┤                                              │
│              │                                              │
│ RECENT       │                                              │
│ • John Doe   │                                              │
│ • Alpha Team │                                              │
│              │                                              │
└──────────────┴──────────────────────────────────────────────┘
```

When a node is clicked, a right-side panel slides in:

```
┌──────────────────────────┐
│ ← John Doe          [✏️] │
│ Software Engineer        │
│                          │
│ TEAMS (current)          │
│ • Alpha Squad (member)   │
│ • Auth Feature (lead)    │
│                          │
│ REPORTS TO               │
│ • Sarah (Line Manager)   │
│ • Mike (Feature Lead)    │
│                          │
│ SKILLS                   │
│ [React] [Node.js] [Auth] │
│                          │
│ YOUR NOTES (private)     │
│ "Go-to for legacy DB     │
│  questions. Mornings."   │
│                          │
│ HISTORY                  │
│ • Was in Beta Squad      │
│   (dissolved 2025-06)    │
└──────────────────────────┘
```

---

## 6. Phase 2 — The AI Search Layer

### Architecture

```
User Query: "Who knows about the payment gateway?"
       │
       ▼
┌──────────────────┐
│  AI Search Flow  │
│                  │
│  1. Keyword      │──→ PostgreSQL trigram search on node names/aliases
│     extraction   │
│                  │
│  2. Semantic     │──→ pgvector similarity search on embeddings
│     search       │
│                  │
│  3. Graph        │──→ Traverse edges from matching nodes to find
│     traversal    │    connected people, teams, skills
│                  │
│  4. LLM          │──→ Send top-N results as context to Gemini
│     synthesis    │    "Given this org data, answer: ..."
│                  │
│  5. Response     │──→ "Mark (Alpha Squad) and Priya (Payment Team)
│                  │    both have payment gateway expertise."
└──────────────────┘
```

### Embedding Strategy

Each node gets an embedding generated from a combined text:

```
Node: Person "John Doe"
Embedding text: "John Doe, Software Engineer. Member of Alpha Squad.
Reports to Sarah Kim (line), Mike Chen (feature). Skills: React,
Node.js, Authentication APIs. Notes: Go-to for legacy DB questions."
```

This "flattened" representation captures the node *and its context* (relationships), making semantic search extremely effective.

### RAG Implementation

For Phase 2 MVP, the RAG approach is intentionally simple:

1. **Context-window RAG** (small orgs < 500 people): Export entire graph as structured JSON, inject into LLM system prompt. With Gemini 2.5 Flash's 1M token context, this handles thousands of employees easily.

2. **Vector RAG** (larger orgs): Use pgvector to retrieve the top-20 most relevant nodes by embedding similarity, then inject those as context.

```typescript
// services/aiService.ts (simplified)
async function answerQuery(query: string): Promise<string> {
  const nodeCount = await db.select({ count: count() }).from(nodes);

  let context: string;

  if (nodeCount < 500) {
    // Small org: dump everything
    context = await exportGraphAsJSON();
  } else {
    // Large org: vector search
    const queryEmbedding = await embed(query);
    const relevant = await db.execute(sql`
      SELECT n.*, e.content,
        1 - (e.embedding <=> ${queryEmbedding}) as similarity
      FROM embeddings e
      JOIN nodes n ON n.id = e.node_id
      ORDER BY e.embedding <=> ${queryEmbedding}
      LIMIT 20
    `);
    context = JSON.stringify(relevant);
  }

  return await llm.generate({
    system: `You are an org knowledge assistant. Answer using ONLY the provided data.
             If unsure, say "I don't have enough data." Never fabricate people or teams.`,
    context,
    query,
  });
}
```

---

## 7. Phase 3 — Collaborative Mode

### Multi-User Features

| Feature | Description |
|---|---|
| **User Accounts** | Magic Link login via work email (Supabase Auth) |
| **Self-Claim** | Users can "claim" their Person node and update their own info |
| **Crowdsourced Edits** | Anyone can add/update nodes; changes are versioned |
| **Visibility Controls** | Nodes/notes can be public, team-only, or private |
| **Conflict Resolution** | If two users disagree on a person's manager, show both with confidence |
| **Activity Feed** | "Sarah moved from Alpha to Beta team" |
| **Alias Merging** | AI detects "Team ABC" and "ABC Squad" refer to the same entity |

### Row-Level Security (Supabase)

```sql
-- Users can read all public nodes
CREATE POLICY "Public nodes are visible to all"
  ON nodes FOR SELECT
  USING (visibility = 'public');

-- Users can read their own private nodes
CREATE POLICY "Users see their own private nodes"
  ON nodes FOR SELECT
  USING (visibility = 'private' AND created_by = auth.uid());

-- Users can update nodes they created
CREATE POLICY "Users can update their nodes"
  ON nodes FOR UPDATE
  USING (created_by = auth.uid());

-- Private notes are only visible to the owner
CREATE POLICY "Private notes are owner-only"
  ON personal_notes FOR ALL
  USING (user_id = auth.uid());
```

---

## 8. API Design

### RESTful Endpoints

```
# ── Nodes ────────────────────────────────────────
GET    /api/nodes                  # List all nodes (with filters)
GET    /api/nodes/:id              # Get single node with relationships
POST   /api/nodes                  # Create node
PATCH  /api/nodes/:id              # Update node
DELETE /api/nodes/:id              # Soft-delete node (set status = inactive)

# ── Edges ────────────────────────────────────────
GET    /api/edges                  # List edges (with filters)
POST   /api/edges                  # Create edge (relationship)
PATCH  /api/edges/:id              # Update edge (e.g., end a relationship)
DELETE /api/edges/:id              # Remove edge

# ── Graph ────────────────────────────────────────
GET    /api/graph                  # Full graph data (nodes + edges) for Cytoscape
GET    /api/graph/neighbors/:id    # Get N-degree neighbors of a node
GET    /api/graph/path/:from/:to   # Shortest path between two nodes
GET    /api/graph/team/:id         # All members of a team (recursive)
GET    /api/graph/person/:id/chain # Management chain for a person

# ── Search ───────────────────────────────────────
GET    /api/search?q=payment       # Keyword search across all nodes
POST   /api/search/ai              # Natural language AI search

# ── Import / Export ──────────────────────────────
POST   /api/import/markdown        # Parse markdown text into nodes/edges
POST   /api/import/json            # Bulk import from JSON
GET    /api/export/json            # Export full graph as JSON
GET    /api/export/markdown        # Export graph as human-readable Markdown

# ── AI ───────────────────────────────────────────
POST   /api/ai/parse               # Parse NLP command ("Add John to Alpha")
POST   /api/ai/query               # Ask a question about the org
```

### Example Payloads

**Create a Person Node:**
```json
POST /api/nodes
{
  "type": "person",
  "name": "John Doe",
  "metadata": {
    "title": "Software Engineer",
    "email": "john.doe@company.com"
  },
  "aliases": ["JD", "Johnny"]
}
```

**Create a Relationship:**
```json
POST /api/edges
{
  "type": "member_of",
  "source_id": "<john-uuid>",
  "target_id": "<alpha-team-uuid>",
  "metadata": {
    "role": "developer",
    "since": "2025-06"
  }
}
```

**Full Graph Response (for Cytoscape):**
```json
GET /api/graph
{
  "elements": {
    "nodes": [
      { "data": { "id": "uuid-1", "label": "John Doe", "type": "person", "metadata": {...} } },
      { "data": { "id": "uuid-2", "label": "Alpha Squad", "type": "team", "metadata": {...} } }
    ],
    "edges": [
      { "data": { "id": "edge-1", "source": "uuid-1", "target": "uuid-2", "type": "member_of" } }
    ]
  }
}
```

---

## 9. Graph Visualization Architecture

### Cytoscape.js Configuration

```typescript
// lib/cytoscape.ts
import cytoscape from 'cytoscape';
import coseBilkent from 'cytoscape-cose-bilkent';
import fcose from 'cytoscape-fcose';

cytoscape.use(coseBilkent);
cytoscape.use(fcose);

export const cytoscapeConfig = {
  style: [
    // Person nodes
    {
      selector: 'node[type="person"]',
      style: {
        'background-color': '#6366f1',  // Indigo
        'label': 'data(label)',
        'shape': 'ellipse',
        'width': 40,
        'height': 40,
        'font-size': '10px',
        'text-valign': 'bottom',
        'text-margin-y': 5,
      },
    },
    // Team nodes (larger, different color)
    {
      selector: 'node[type="team"]',
      style: {
        'background-color': '#10b981',  // Emerald
        'label': 'data(label)',
        'shape': 'round-rectangle',
        'width': 'label',
        'height': 30,
        'padding': '10px',
        'font-size': '12px',
        'font-weight': 'bold',
        'text-valign': 'center',
        'text-halign': 'center',
      },
    },
    // Feature/Project nodes
    {
      selector: 'node[type="feature"]',
      style: {
        'background-color': '#f59e0b',  // Amber
        'label': 'data(label)',
        'shape': 'diamond',
        'width': 35,
        'height': 35,
      },
    },
    // Skill nodes
    {
      selector: 'node[type="skill"]',
      style: {
        'background-color': '#ec4899',  // Pink
        'label': 'data(label)',
        'shape': 'tag',
        'width': 30,
        'height': 20,
        'font-size': '8px',
      },
    },
    // Edge styles by type
    {
      selector: 'edge[type="reports_to_line"]',
      style: {
        'line-color': '#94a3b8',
        'target-arrow-color': '#94a3b8',
        'target-arrow-shape': 'triangle',
        'curve-style': 'bezier',
        'width': 2,
      },
    },
    {
      selector: 'edge[type="member_of"]',
      style: {
        'line-color': '#10b981',
        'target-arrow-shape': 'none',
        'curve-style': 'bezier',
        'width': 1.5,
        'line-style': 'dashed',
      },
    },
    // Selected state
    {
      selector: ':selected',
      style: {
        'border-width': 3,
        'border-color': '#3b82f6',
        'overlay-opacity': 0.1,
      },
    },
  ],
};

// Layout configurations
export const layouts = {
  // Force-directed — best for general exploration
  forcedirected: {
    name: 'fcose',
    quality: 'proof',
    randomize: false,
    animate: true,
    animationDuration: 500,
    nodeSeparation: 75,
    idealEdgeLength: 100,
    nodeRepulsion: 4500,
  },

  // Hierarchical — best for reporting chains
  hierarchical: {
    name: 'breadthfirst',
    directed: true,
    spacingFactor: 1.5,
    animate: true,
  },

  // Circle — best for team overview
  circle: {
    name: 'concentric',
    concentric: (node: any) => node.degree(),
    levelWidth: () => 2,
    animate: true,
  },
};
```

### Compound Nodes for Team Grouping

Cytoscape.js compound nodes allow team members to be visually grouped inside their team node:

```typescript
// When rendering a "team view", convert member_of edges to parent-child:
function buildCompoundGraph(nodes, edges) {
  const cyNodes = nodes.map(n => ({
    data: {
      id: n.id,
      label: n.name,
      type: n.type,
      // If this person is a member of a team, set parent
      parent: edges.find(e =>
        e.source_id === n.id && e.type === 'member_of'
      )?.target_id,
    },
  }));

  return cyNodes;
}
```

---

## 10. AI / NLP Integration Architecture

### NLP Quick-Add Parser

The "Quick-Add" feature parses natural language commands into graph operations:

```typescript
// services/aiService.ts
const PARSE_SYSTEM_PROMPT = `You are a parser for an organizational graph tool.
Given a natural language command, extract the operation and entities.
Return valid JSON only. Supported operations:
- add_person: { name, team?, manager?, title?, skills? }
- add_team: { name, parent_team?, lead? }
- add_relationship: { source, target, type }
- update_person: { name, field, value }
- remove_relationship: { source, target, type }

Examples:
Input: "Add Mark to Payment Squad under Linda"
Output: {"op": "add_person", "data": {"name": "Mark", "team": "Payment Squad", "manager": "Linda"}}

Input: "John moved from Alpha to Beta team"
Output: [
  {"op": "remove_relationship", "data": {"source": "John", "target": "Alpha", "type": "member_of"}},
  {"op": "add_relationship", "data": {"source": "John", "target": "Beta team", "type": "member_of"}}
]`;

async function parseCommand(input: string): Promise<GraphOperation[]> {
  const response = await llm.generate({
    system: PARSE_SYSTEM_PROMPT,
    prompt: input,
    responseFormat: 'json',
  });

  return JSON.parse(response);
}
```

### Fuzzy Entity Matching

When the AI says "Add Mark to Payment Squad," the system must fuzzy-match "Payment Squad" to an existing team. Strategy:

1. **Exact match** on `nodes.name`
2. **Alias match** on `nodes.aliases` array
3. **Trigram similarity** (`pg_trgm`) — `similarity(name, 'Payment Squad') > 0.3`
4. **If no match**: Create a new node, but flag it as `confidence: 'ai_inferred'`

---

## 11. Markdown Sync System

### Markdown Format Specification

```markdown
<!-- data/people/john-doe.md -->
---
type: person
name: John Doe
status: active
---

# John Doe

- **Title:** Software Engineer
- **Email:** john.doe@company.com

## Teams
- Alpha Squad (developer, since: 2025-06)
- Auth Feature (lead, since: 2025-09)

## Reports To
- Sarah Kim (line)
- Mike Chen (feature)

## Skills
- React (expert)
- Node.js (intermediate)
- PostgreSQL (beginner)

## Notes
- Go-to person for legacy database questions
- Usually available in mornings
```

```markdown
<!-- data/teams/alpha-squad.md -->
---
type: team
name: Alpha Squad
status: active
aliases:
  - Team Alpha
  - Alpha Team
---

# Alpha Squad

- **Lab:** Platform Engineering
- **Channel:** #alpha-squad

## Members
- John Doe (developer)
- Jane Smith (designer)
- Mike Chen (lead)

## Features
- User Authentication
- Profile Management
```

### Sync Engine

```typescript
// services/importService.ts
import matter from 'gray-matter';

interface ParsedMarkdown {
  type: NodeType;
  name: string;
  status: string;
  relationships: Array<{
    target: string;
    edgeType: EdgeType;
    metadata: Record<string, unknown>;
  }>;
  metadata: Record<string, unknown>;
}

function parseMarkdownFile(content: string): ParsedMarkdown {
  const { data: frontmatter, content: body } = matter(content);

  // Parse structured sections from the body
  const sections = parseSections(body);

  return {
    type: frontmatter.type,
    name: frontmatter.name,
    status: frontmatter.status || 'active',
    relationships: extractRelationships(sections),
    metadata: extractMetadata(sections),
  };
}

// File watcher for the data/ directory (Phase 1)
import chokidar from 'chokidar';

function watchDataFolder(dataDir: string) {
  const watcher = chokidar.watch(`${dataDir}/**/*.md`, {
    persistent: true,
    ignoreInitial: false,
  });

  watcher.on('change', async (filePath) => {
    const content = await fs.readFile(filePath, 'utf-8');
    const parsed = parseMarkdownFile(content);
    await upsertNodeFromParsed(parsed);
    console.log(`Synced: ${filePath}`);
  });
}
```

---

## 12. Authentication Strategy

### Phase 1: No Auth (Personal Mode)
- Single user, local SQLite
- No login required
- Data stored in `~/.artemis/data.db`

### Phase 2: Supabase Magic Links
- User enters work email → receives a magic link → logged in
- No password management, no enterprise SSO dependency
- Supabase Auth handles session tokens & JWTs
- Each user gets a `users` row linked to their `person` node

### Phase 3: Enterprise OAuth (optional)
- Microsoft Entra ID (Azure AD) OAuth via Supabase Auth
- Google Workspace OAuth
- Only attempted if IT approves the tool

### Configuration

```typescript
// Supabase Auth config (Phase 2)
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_ANON_KEY!
);

// Magic link login
async function signInWithMagicLink(email: string) {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  });
  if (error) throw error;
}
```

---

## 13. Deployment & Infrastructure

### Phase 1: Local Development

```bash
# Start everything locally
pnpm install
pnpm dev          # Starts both web (Vite) and server (Fastify)
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:3001`
- Database: SQLite file at `./data/artemis.db`

### Phase 2: Hosted (Supabase + Vercel/Railway)

| Component | Platform | Cost |
|---|---|---|
| **Database** | Supabase Free tier (500MB, 50K requests/month) | $0 |
| **Auth** | Supabase Auth (50K MAUs on free tier) | $0 |
| **Backend** | Railway.app or Render.com (512MB, always-on) | ~$5/month |
| **Frontend** | Vercel (Hobby — free) | $0 |
| **AI API** | Google Gemini Flash API | ~$0.01/1000 queries |

**Total cost for small org (< 100 users): ~$5/month**

### Docker Compose (Self-hosted Alternative)

```yaml
# docker-compose.yml
version: '3.8'
services:
  db:
    image: pgvector/pgvector:pg16
    environment:
      POSTGRES_DB: artemis
      POSTGRES_USER: artemis
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  server:
    build: ./apps/server
    environment:
      DATABASE_URL: postgres://artemis:${DB_PASSWORD}@db:5432/artemis
      GEMINI_API_KEY: ${GEMINI_API_KEY}
    ports:
      - "3001:3001"
    depends_on:
      - db

  web:
    build: ./apps/web
    ports:
      - "80:80"
    depends_on:
      - server

volumes:
  pgdata:
```

---

## 14. Security Considerations

| Concern | Mitigation |
|---|---|
| **Data sensitivity** | "Shadow org chart" data is sensitive. Phase 1 is local-only. Phase 2+ uses Supabase RLS to enforce per-user access control. |
| **Input validation** | All API inputs validated via Zod schemas. Prevents injection attacks on names, metadata. |
| **SQL injection** | Drizzle ORM uses parameterized queries exclusively. No raw string concatenation. |
| **XSS** | React's JSX auto-escapes output. Markdown content is sanitized via `DOMPurify` before rendering. |
| **AI prompt injection** | LLM outputs are treated as untrusted. AI-suggested graph operations require user confirmation before execution. |
| **Authentication** | Supabase Auth uses JWT tokens with short expiry. Magic links expire after 5 minutes. |
| **CORS** | Fastify CORS plugin configured to allow only the frontend origin. |
| **Rate limiting** | Fastify rate limiter plugin to prevent abuse of AI endpoints. |
| **Data export** | User can export their personal data at any time (GDPR-like compliance). |

---

## 15. Testing Strategy

| Layer | Tool | What to Test |
|---|---|---|
| **Unit** | Vitest | Markdown parser, entity matching, graph traversal helpers |
| **API** | Vitest + Supertest | All REST endpoints, validation, error handling |
| **Integration** | Vitest + Testcontainers | Full DB operations (SQLite for CI, Postgres for staging) |
| **E2E** | Playwright | Graph interaction, search, add person flow |
| **Visual** | Storybook | Component library for node cards, panels, forms |

### Key Test Cases

```
✓ Markdown file with person data is correctly parsed into a Person node + edges
✓ Searching "payment" returns people with payment-related skills or team membership
✓ Recursive CTE correctly traverses 5 levels of management chain
✓ Creating a duplicate node (same name) prompts for merge/conflict resolution
✓ AI parse of "Move John from Alpha to Beta" generates correct remove + add operations
✓ Dissolved team members still appear in "contributed_to" historical view
✓ Private notes are not visible to other users (RLS test)
✓ Graph export JSON is valid Cytoscape.js format
```

---

## 16. Risk Analysis & Mitigations

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| **Cold start problem** (no one uses it) | High | Fatal | Start personal-only. Make it valuable for YOU first. |
| **Data goes stale** | High | High | Markdown sync makes editing as easy as editing a text file. AI flags nodes not updated in 60+ days. |
| **Enterprise IT blocks deployment** | Medium | High | Keep it as a personal "productivity tool" first. Use Supabase (external) not company servers. |
| **AI hallucination** | Medium | Medium | AI never auto-commits changes. All AI suggestions require user confirmation. "Confidence" field tracks AI vs human data. |
| **Schema changes break data** | Low | High | Drizzle migrations are versioned. SQLite backup is a simple file copy. |
| **Graph becomes too large to render** | Low | Medium | Cytoscape.js handles 10K+ nodes. For larger: implement viewport culling (only render visible nodes). |
| **Gemini API cost spikes** | Low | Low | Context-window RAG is extremely cheap. Embeddings are generated once. Caching for repeated queries. |

---

## 17. Sprint Breakdown (Phase 1)

### Sprint 1: Foundation (Week 1-2)

- [ ] Initialize monorepo with pnpm workspaces + Turborepo
- [ ] Set up Vite + React + TypeScript + Tailwind frontend
- [ ] Set up Fastify + TypeScript backend
- [ ] Define Drizzle schema for SQLite
- [ ] Run `drizzle-kit push` to create initial DB
- [ ] Implement basic CRUD API for nodes and edges
- [ ] Create seed script with sample org data (10 people, 3 teams)

### Sprint 2: Graph Visualization (Week 3-4)

- [ ] Integrate Cytoscape.js into React app
- [ ] Build `GraphCanvas` component with zoom/pan/click
- [ ] Implement `fcose` force-directed layout
- [ ] Style nodes by type (person = circle, team = rectangle, etc.)
- [ ] Click-to-select → display `PersonPanel` / `TeamPanel` sidebar
- [ ] Implement layout switcher (force-directed / hierarchical / circle)

### Sprint 3: Data Entry & Search (Week 5-6)

- [ ] Build `AddPersonForm` and `AddTeamForm`
- [ ] Build relationship builder (connect two nodes via dropdown)
- [ ] Implement Omni-Search bar (CMD+K) with keyword filtering
- [ ] Build Markdown import parser
- [ ] Implement `POST /api/import/markdown` endpoint
- [ ] Create data export (`GET /api/export/json` and `/markdown`)

### Sprint 4: AI Integration (Week 7-8)

- [ ] Set up Gemini API client
- [ ] Implement NLP Quick-Add parser
- [ ] Build AI search endpoint (context-window RAG)
- [ ] Add AI chat panel to frontend
- [ ] Implement fuzzy entity matching (trigram search)
- [ ] Add personal notes feature

### Sprint 5: Polish & Dogfooding (Week 9-10)

- [ ] Add your real organizational data
- [ ] Fix UX issues discovered during dogfooding
- [ ] Add undo/redo for graph operations
- [ ] Performance optimization (lazy loading, viewport culling)
- [ ] Write documentation for Markdown format spec
- [ ] Create onboarding flow / empty state
- [ ] Bug fixes and polish

---

## Appendix A: Package Versions (pinned)

```json
{
  "dependencies": {
    "react": "^19.0.0",
    "@xyflow/react": "NOT USED — using Cytoscape instead",
    "cytoscape": "^3.30.0",
    "cytoscape-fcose": "^2.2.0",
    "cytoscape-cose-bilkent": "^4.1.0",
    "zustand": "^5.0.0",
    "cmdk": "^1.0.0",
    "@tanstack/react-query": "^5.0.0",
    "tailwindcss": "^4.0.0"
  },
  "devDependencies (web)": {
    "vite": "^6.0.0",
    "typescript": "^5.7.0",
    "@types/react": "^19.0.0",
    "vitest": "^3.0.0",
    "playwright": "^1.49.0"
  },
  "dependencies (server)": {
    "fastify": "^5.0.0",
    "@fastify/cors": "^10.0.0",
    "@fastify/rate-limit": "^10.0.0",
    "drizzle-orm": "^1.0.0",
    "better-sqlite3": "^11.0.0",
    "zod": "^3.24.0",
    "gray-matter": "^4.0.0",
    "chokidar": "^4.0.0",
    "@google/generative-ai": "^0.21.0"
  },
  "devDependencies (server)": {
    "drizzle-kit": "^1.0.0",
    "tsx": "^4.0.0",
    "vitest": "^3.0.0"
  }
}
```

## Appendix B: Environment Variables

```env
# .env.local (Phase 1)
DATABASE_URL=file:./data/artemis.db
GEMINI_API_KEY=your-key-here

# .env.production (Phase 2+)
DATABASE_URL=postgres://user:pass@host:5432/artemis
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key
GEMINI_API_KEY=your-key-here
```

## Appendix C: Useful Commands

```bash
# Development
pnpm dev                          # Start all apps in dev mode
pnpm --filter web dev             # Start only frontend
pnpm --filter server dev          # Start only backend

# Database
pnpm --filter server db:push      # Push schema to database
pnpm --filter server db:studio    # Open Drizzle Studio (visual DB browser)
pnpm --filter server db:seed      # Seed with sample data

# Testing
pnpm test                         # Run all tests
pnpm --filter web test:e2e        # Run Playwright E2E tests

# Build
pnpm build                        # Build all apps for production
```

---

*This document is the single source of truth for implementing Project Nexus (Artemis). Update it as decisions evolve.*
