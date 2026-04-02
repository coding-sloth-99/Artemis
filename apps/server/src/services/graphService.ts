import { db } from '../db/index.js';
import { nodes, edges } from '../db/schema.js';
import { eq, isNull, sql } from 'drizzle-orm';

export async function getFullGraph() {
  const allNodes = await db.select().from(nodes).where(eq(nodes.status, 'active'));
  const allEdges = await db.select().from(edges).where(isNull(edges.ended_at));

  return {
    elements: {
      nodes: allNodes.map((n) => ({
        data: {
          id: n.id,
          label: n.name,
          type: n.type,
          status: n.status,
          ...(n.metadata as Record<string, unknown>),
        },
      })),
      edges: allEdges.map((e) => ({
        data: {
          id: e.id,
          source: e.source_id,
          target: e.target_id,
          type: e.type,
          ...(e.metadata as Record<string, unknown>),
        },
      })),
    },
  };
}

export async function getNeighbors(nodeId: string, depth: number = 1) {
  const result = await db.execute(sql`
    WITH RECURSIVE neighbors AS (
      SELECT n.id, n.name, n.type, n.metadata, n.status,
             e.id as edge_id, e.type as edge_type, e.source_id, e.target_id, e.metadata as edge_metadata,
             1 as depth
      FROM edges e
      JOIN nodes n ON (n.id = e.target_id OR n.id = e.source_id)
        AND n.id != ${nodeId}
      WHERE (e.source_id = ${nodeId} OR e.target_id = ${nodeId})
        AND e.ended_at IS NULL

      UNION ALL

      SELECT n.id, n.name, n.type, n.metadata, n.status,
             e.id as edge_id, e.type as edge_type, e.source_id, e.target_id, e.metadata as edge_metadata,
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

  return Array.from(result);
}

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

  return Array.from(result);
}

export async function getTeamMembers(teamId: string) {
  const members = await db.execute(sql`
    SELECT n.*, e.metadata as edge_metadata
    FROM nodes n
    JOIN edges e ON e.source_id = n.id
    WHERE e.target_id = ${teamId}
      AND e.type = 'member_of'
      AND e.ended_at IS NULL
      AND n.status = 'active'
    ORDER BY n.name
  `);

  return Array.from(members);
}
