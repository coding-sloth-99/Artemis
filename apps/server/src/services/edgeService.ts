import { db } from '../db/index.js';
import { edges } from '../db/schema.js';
import { eq, and, isNull, sql } from 'drizzle-orm';
import type { CreateEdgeInput, UpdateEdgeInput } from '@artemis/shared';

export async function list(filters: { type?: string; source_id?: string; target_id?: string }) {
  const conditions = [];
  if (filters.type) conditions.push(eq(edges.type, filters.type as any));
  if (filters.source_id) conditions.push(eq(edges.source_id, filters.source_id));
  if (filters.target_id) conditions.push(eq(edges.target_id, filters.target_id));

  if (conditions.length === 0) {
    return db.select().from(edges);
  }
  return db
    .select()
    .from(edges)
    .where(and(...conditions));
}

export async function getById(id: string) {
  const result = await db.select().from(edges).where(eq(edges.id, id)).limit(1);
  return result[0] ?? null;
}

export async function create(input: CreateEdgeInput) {
  const [edge] = await db
    .insert(edges)
    .values({
      ...input,
      started_at: input.started_at ?? new Date(),
    })
    .returning();
  return edge;
}

export async function update(id: string, input: UpdateEdgeInput) {
  const [edge] = await db
    .update(edges)
    .set({ ...input, updated_at: new Date() })
    .where(eq(edges.id, id))
    .returning();
  return edge ?? null;
}

export async function remove(id: string) {
  await db.delete(edges).where(eq(edges.id, id));
}
