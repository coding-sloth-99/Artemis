import { db } from '../db/index.js';
import { nodes, edges, notes } from '../db/schema.js';
import { eq, and, sql } from 'drizzle-orm';
import type { CreateNodeInput, UpdateNodeInput } from '@artemis/shared';

export async function list(filters: { type?: string; status?: string }) {
  const conditions = [];
  if (filters.type) conditions.push(eq(nodes.type, filters.type as any));
  if (filters.status) conditions.push(eq(nodes.status, filters.status as any));

  if (conditions.length === 0) {
    return db.select().from(nodes).orderBy(nodes.name);
  }
  return db
    .select()
    .from(nodes)
    .where(and(...conditions))
    .orderBy(nodes.name);
}

export async function getById(id: string) {
  const result = await db.select().from(nodes).where(eq(nodes.id, id)).limit(1);
  return result[0] ?? null;
}

export async function getWithRelationships(id: string) {
  const node = await getById(id);
  if (!node) return null;

  const nodeEdges = await db
    .select()
    .from(edges)
    .where(sql`(${edges.source_id} = ${id} OR ${edges.target_id} = ${id})`);

  const relatedIds = new Set<string>();
  for (const edge of nodeEdges) {
    if (edge.source_id !== id) relatedIds.add(edge.source_id);
    if (edge.target_id !== id) relatedIds.add(edge.target_id);
  }

  let relatedNodes: typeof node[] = [];
  if (relatedIds.size > 0) {
    relatedNodes = await db
      .select()
      .from(nodes)
      .where(sql`${nodes.id} IN ${[...relatedIds]}`);
  }

  const nodeNotes = await db.select().from(notes).where(eq(notes.node_id, id));

  return {
    ...node,
    edges: nodeEdges,
    related_nodes: relatedNodes,
    notes: nodeNotes,
  };
}

export async function create(input: CreateNodeInput) {
  const [node] = await db.insert(nodes).values(input).returning();
  return node;
}

export async function update(id: string, input: UpdateNodeInput) {
  const [node] = await db
    .update(nodes)
    .set({ ...input, updated_at: new Date() })
    .where(eq(nodes.id, id))
    .returning();
  return node ?? null;
}

export async function softDelete(id: string) {
  await db
    .update(nodes)
    .set({ status: 'inactive', updated_at: new Date() })
    .where(eq(nodes.id, id));
}
