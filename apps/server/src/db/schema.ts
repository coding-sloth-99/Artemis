import {
  pgTable,
  uuid,
  text,
  timestamp,
  jsonb,
  pgEnum,
  index,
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

// ── Nodes Table ────────────────────────────────────────

export const nodes = pgTable(
  'nodes',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    type: nodeTypeEnum('type').notNull(),
    name: text('name').notNull(),
    status: nodeStatusEnum('status').default('active').notNull(),
    metadata: jsonb('metadata').default({}).notNull(),
    aliases: text('aliases').array().default([]),
    created_at: timestamp('created_at').defaultNow().notNull(),
    updated_at: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_nodes_type').on(table.type),
    index('idx_nodes_status').on(table.status),
  ],
);

// ── Edges Table ────────────────────────────────────────

export const edges = pgTable(
  'edges',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    type: edgeTypeEnum('type').notNull(),
    source_id: uuid('source_id')
      .references(() => nodes.id, { onDelete: 'cascade' })
      .notNull(),
    target_id: uuid('target_id')
      .references(() => nodes.id, { onDelete: 'cascade' })
      .notNull(),
    metadata: jsonb('metadata').default({}).notNull(),
    started_at: timestamp('started_at').defaultNow(),
    ended_at: timestamp('ended_at'),
    confidence: text('confidence').default('verified'),
    created_at: timestamp('created_at').defaultNow().notNull(),
    updated_at: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('idx_edges_source').on(table.source_id),
    index('idx_edges_target').on(table.target_id),
    index('idx_edges_type').on(table.type),
  ],
);

// ── Notes Table ────────────────────────────────────────

export const notes = pgTable('notes', {
  id: uuid('id').defaultRandom().primaryKey(),
  node_id: uuid('node_id')
    .references(() => nodes.id, { onDelete: 'cascade' })
    .notNull(),
  content: text('content').notNull(),
  tags: text('tags').array().default([]),
  created_at: timestamp('created_at').defaultNow().notNull(),
  updated_at: timestamp('updated_at').defaultNow().notNull(),
});
