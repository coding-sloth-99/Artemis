import { db } from '../db/index.js';
import { nodes } from '../db/schema.js';
import { sql } from 'drizzle-orm';

interface SearchOptions {
  q: string;
  type?: string;
  limit?: number;
}

export async function search({ q, type, limit = 20 }: SearchOptions) {
  const results = await db.execute(sql`
    SELECT
      id, type, name, status, metadata, aliases,
      similarity(name, ${q}) as name_sim,
      (SELECT MAX(similarity(alias, ${q}))
       FROM unnest(aliases) alias) as alias_sim
    FROM nodes
    WHERE status = 'active'
      AND (
        similarity(name, ${q}) > 0.2
        OR EXISTS (
          SELECT 1 FROM unnest(aliases) alias
          WHERE similarity(alias, ${q}) > 0.2
        )
        OR name ILIKE ${'%' + q + '%'}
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

  return Array.from(results);
}
