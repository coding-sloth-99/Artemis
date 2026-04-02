import { db } from '../db/index.js';
import { notes } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import type { CreateNoteInput, UpdateNoteInput } from '@artemis/shared';

export async function listByNode(nodeId: string) {
  return db.select().from(notes).where(eq(notes.node_id, nodeId)).orderBy(notes.created_at);
}

export async function create(input: CreateNoteInput) {
  const [note] = await db.insert(notes).values(input).returning();
  return note;
}

export async function update(id: string, input: UpdateNoteInput) {
  const [note] = await db
    .update(notes)
    .set({ ...input, updated_at: new Date() })
    .where(eq(notes.id, id))
    .returning();
  return note ?? null;
}

export async function remove(id: string) {
  await db.delete(notes).where(eq(notes.id, id));
}
