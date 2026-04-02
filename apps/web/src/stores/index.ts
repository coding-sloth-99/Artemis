import { create } from 'zustand';
import { api } from '../lib/api';
import type { NodeType } from '@artemis/shared';

interface GraphState {
  elements: { nodes: any[]; edges: any[] };
  isLoading: boolean;
  error: string | null;
  fetchGraph: () => Promise<void>;
}

export const useGraphStore = create<GraphState>((set) => ({
  elements: { nodes: [], edges: [] },
  isLoading: false,
  error: null,

  fetchGraph: async () => {
    set({ isLoading: true, error: null });
    try {
      const data = await api.getGraph();
      set({ elements: data.elements, isLoading: false });
    } catch (err: any) {
      set({ error: err.message, isLoading: false });
    }
  },
}));

interface UIState {
  selectedNodeId: string | null;
  detailPanelOpen: boolean;
  commandBarOpen: boolean;
  currentLayout: 'fcose' | 'breadthfirst' | 'concentric';
  filters: {
    types: NodeType[];
    status: 'active' | 'all';
  };
  setSelectedNode: (id: string | null) => void;
  setCommandBarOpen: (open: boolean) => void;
  setLayout: (layout: UIState['currentLayout']) => void;
  toggleTypeFilter: (type: NodeType) => void;
  setStatusFilter: (status: 'active' | 'all') => void;
}

export const useUIStore = create<UIState>((set) => ({
  selectedNodeId: null,
  detailPanelOpen: false,
  commandBarOpen: false,
  currentLayout: 'fcose',
  filters: {
    types: ['person', 'team', 'feature', 'skill', 'channel'],
    status: 'active',
  },

  setSelectedNode: (id) => set({ selectedNodeId: id, detailPanelOpen: id !== null }),

  setCommandBarOpen: (open) => set({ commandBarOpen: open }),

  setLayout: (layout) => set({ currentLayout: layout }),

  toggleTypeFilter: (type) =>
    set((state) => {
      const types = state.filters.types.includes(type)
        ? state.filters.types.filter((t) => t !== type)
        : [...state.filters.types, type];
      return { filters: { ...state.filters, types } };
    }),

  setStatusFilter: (status) =>
    set((state) => ({ filters: { ...state.filters, status } })),
}));
