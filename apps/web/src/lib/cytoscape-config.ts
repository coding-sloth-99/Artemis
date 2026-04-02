import type { StylesheetStyle, LayoutOptions } from 'cytoscape';

export const cytoscapeStylesheet: StylesheetStyle[] = [
  // Person nodes
  {
    selector: 'node[type="person"]',
    style: {
      'background-color': '#6366f1',
      label: 'data(label)',
      shape: 'ellipse',
      width: 40,
      height: 40,
      'font-size': '10px',
      'text-valign': 'bottom',
      'text-margin-y': 5,
      color: '#e2e8f0',
      'text-outline-color': '#0f172a',
      'text-outline-width': 2,
    },
  },
  // Team nodes
  {
    selector: 'node[type="team"]',
    style: {
      'background-color': '#10b981',
      label: 'data(label)',
      shape: 'round-rectangle',
      width: 'label',
      height: 30,
      padding: '10px' as any,
      'font-size': '11px',
      'font-weight': 'bold',
      'text-valign': 'center',
      'text-halign': 'center',
      color: '#ffffff',
      'text-outline-color': '#064e3b',
      'text-outline-width': 1,
    },
  },
  // Feature nodes
  {
    selector: 'node[type="feature"]',
    style: {
      'background-color': '#f59e0b',
      label: 'data(label)',
      shape: 'diamond',
      width: 35,
      height: 35,
      'font-size': '9px',
      'text-valign': 'bottom',
      'text-margin-y': 5,
      color: '#e2e8f0',
      'text-outline-color': '#0f172a',
      'text-outline-width': 2,
    },
  },
  // Skill nodes
  {
    selector: 'node[type="skill"]',
    style: {
      'background-color': '#ec4899',
      label: 'data(label)',
      shape: 'round-tag',
      width: 30,
      height: 20,
      'font-size': '8px',
      'text-valign': 'center',
      'text-halign': 'center',
      color: '#ffffff',
      'text-outline-width': 0,
    },
  },
  // Channel nodes
  {
    selector: 'node[type="channel"]',
    style: {
      'background-color': '#8b5cf6',
      label: 'data(label)',
      shape: 'round-rectangle',
      width: 30,
      height: 30,
      'font-size': '9px',
      color: '#e2e8f0',
      'text-outline-color': '#0f172a',
      'text-outline-width': 2,
    },
  },
  // ── Edge styles ───────────────────────
  {
    selector: 'edge[type="reports_to_line"]',
    style: {
      'line-color': '#94a3b8',
      'target-arrow-color': '#94a3b8',
      'target-arrow-shape': 'triangle',
      'curve-style': 'bezier',
      width: 2,
    },
  },
  {
    selector: 'edge[type="reports_to_feature"]',
    style: {
      'line-color': '#60a5fa',
      'target-arrow-color': '#60a5fa',
      'target-arrow-shape': 'triangle',
      'curve-style': 'bezier',
      width: 1.5,
      'line-style': 'dashed',
    },
  },
  {
    selector: 'edge[type="member_of"]',
    style: {
      'line-color': '#10b981',
      'target-arrow-shape': 'none',
      'curve-style': 'bezier',
      width: 1.5,
      'line-style': 'dashed',
    },
  },
  {
    selector: 'edge[type="expertise_in"]',
    style: {
      'line-color': '#ec4899',
      'target-arrow-shape': 'none',
      'curve-style': 'bezier',
      width: 1,
      'line-style': 'dotted',
    },
  },
  {
    selector: 'edge[type="contributed_to"]',
    style: {
      'line-color': '#f59e0b',
      'target-arrow-color': '#f59e0b',
      'target-arrow-shape': 'triangle',
      'curve-style': 'bezier',
      width: 1,
    },
  },
  // ── State styles ──────────────────────
  {
    selector: ':selected',
    style: {
      'border-width': 3,
      'border-color': '#3b82f6',
      'overlay-opacity': 0.1,
    },
  },
  {
    selector: '.highlighted',
    style: {
      'border-width': 2,
      'border-color': '#fbbf24',
      'overlay-opacity': 0.08,
    },
  },
  {
    selector: '.dimmed',
    style: {
      opacity: 0.25,
    },
  },
];

export const layouts: Record<string, LayoutOptions> = {
  fcose: {
    name: 'fcose',
    quality: 'proof',
    randomize: false,
    animate: true,
    animationDuration: 500,
    nodeSeparation: 75,
    idealEdgeLength: 120,
    nodeRepulsion: 6000,
  } as any,
  breadthfirst: {
    name: 'breadthfirst',
    directed: true,
    spacingFactor: 1.5,
    animate: true,
    animationDuration: 500,
  } as any,
  concentric: {
    name: 'concentric',
    concentric: (node: any) => node.degree(),
    levelWidth: () => 2,
    animate: true,
    animationDuration: 500,
  } as any,
};
