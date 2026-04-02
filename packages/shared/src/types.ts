// ── Node Types ─────────────────────────────────────

export const NODE_TYPES = ['person', 'team', 'feature', 'skill', 'channel'] as const;
export type NodeType = (typeof NODE_TYPES)[number];

export const EDGE_TYPES = [
  'reports_to_line',
  'reports_to_feature',
  'member_of',
  'expertise_in',
  'contributed_to',
  'alias_of',
] as const;
export type EdgeType = (typeof EDGE_TYPES)[number];

export const NODE_STATUSES = ['active', 'inactive', 'dissolved'] as const;
export type NodeStatus = (typeof NODE_STATUSES)[number];

export const CONFIDENCE_LEVELS = ['verified', 'estimated'] as const;
export type ConfidenceLevel = (typeof CONFIDENCE_LEVELS)[number];

// ── Data Interfaces ────────────────────────────────

export interface GraphNode {
  id: string;
  type: NodeType;
  name: string;
  status: NodeStatus;
  metadata: Record<string, unknown>;
  aliases: string[];
  created_at: string;
  updated_at: string;
}

export interface GraphEdge {
  id: string;
  type: EdgeType;
  source_id: string;
  target_id: string;
  metadata: Record<string, unknown>;
  started_at: string | null;
  ended_at: string | null;
  confidence: ConfidenceLevel;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: string;
  node_id: string;
  content: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

// ── API Response Types ─────────────────────────────

export interface NodeWithRelationships extends GraphNode {
  edges: GraphEdge[];
  related_nodes: GraphNode[];
  notes: Note[];
}

export interface CytoscapeGraph {
  elements: {
    nodes: Array<{ data: Record<string, unknown> }>;
    edges: Array<{ data: Record<string, unknown> }>;
  };
}

export interface SearchResult extends GraphNode {
  name_sim: number | null;
  alias_sim: number | null;
}

// ── Edge Type Labels (for UI) ──────────────────────

export const EDGE_TYPE_LABELS: Record<EdgeType, string> = {
  reports_to_line: 'Reports To (Line)',
  reports_to_feature: 'Reports To (Feature)',
  member_of: 'Member Of',
  expertise_in: 'Has Expertise In',
  contributed_to: 'Contributed To',
  alias_of: 'Alias Of',
};

// ── Node Type Colors (for graph styling) ───────────

export const NODE_TYPE_COLORS: Record<NodeType, string> = {
  person: '#6366f1',   // Indigo
  team: '#10b981',     // Emerald
  feature: '#f59e0b',  // Amber
  skill: '#ec4899',    // Pink
  channel: '#8b5cf6',  // Violet
};
