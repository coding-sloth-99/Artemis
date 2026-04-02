import { z } from 'zod';
import { NODE_TYPES, EDGE_TYPES, NODE_STATUSES, CONFIDENCE_LEVELS } from './types';

// ── Node Schemas ───────────────────────────────────

export const CreateNodeSchema = z.object({
  type: z.enum(NODE_TYPES),
  name: z.string().min(1).max(200),
  status: z.enum(NODE_STATUSES).optional().default('active'),
  metadata: z.record(z.unknown()).optional().default({}),
  aliases: z.array(z.string().max(200)).optional().default([]),
});
export type CreateNodeInput = z.infer<typeof CreateNodeSchema>;

export const UpdateNodeSchema = z.object({
  name: z.string().min(1).max(200).optional(),
  status: z.enum(NODE_STATUSES).optional(),
  metadata: z.record(z.unknown()).optional(),
  aliases: z.array(z.string().max(200)).optional(),
});
export type UpdateNodeInput = z.infer<typeof UpdateNodeSchema>;

// ── Edge Schemas ───────────────────────────────────

export const CreateEdgeSchema = z.object({
  type: z.enum(EDGE_TYPES),
  source_id: z.string().uuid(),
  target_id: z.string().uuid(),
  metadata: z.record(z.unknown()).optional().default({}),
  started_at: z.coerce.date().optional(),
  confidence: z.enum(CONFIDENCE_LEVELS).optional().default('verified'),
});
export type CreateEdgeInput = z.infer<typeof CreateEdgeSchema>;

export const UpdateEdgeSchema = z.object({
  metadata: z.record(z.unknown()).optional(),
  ended_at: z.coerce.date().nullable().optional(),
  confidence: z.enum(CONFIDENCE_LEVELS).optional(),
});
export type UpdateEdgeInput = z.infer<typeof UpdateEdgeSchema>;

// ── Note Schemas ───────────────────────────────────

export const CreateNoteSchema = z.object({
  node_id: z.string().uuid(),
  content: z.string().min(1).max(5000),
  tags: z.array(z.string().max(50)).optional().default([]),
});
export type CreateNoteInput = z.infer<typeof CreateNoteSchema>;

export const UpdateNoteSchema = z.object({
  content: z.string().min(1).max(5000).optional(),
  tags: z.array(z.string().max(50)).optional(),
});
export type UpdateNoteInput = z.infer<typeof UpdateNoteSchema>;

// ── Search Schema ──────────────────────────────────

export const SearchQuerySchema = z.object({
  q: z.string().min(1).max(200),
  type: z.enum(NODE_TYPES).optional(),
  limit: z.coerce.number().min(1).max(100).optional().default(20),
});
export type SearchQuery = z.infer<typeof SearchQuerySchema>;
