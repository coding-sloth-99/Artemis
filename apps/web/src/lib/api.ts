const BASE_URL = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `Request failed: ${res.status}`);
  }
  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  // Graph
  getGraph: () => request<any>('/graph'),
  getNeighbors: (id: string, depth = 1) => request<any>(`/graph/neighbors/${id}?depth=${depth}`),
  getChain: (id: string) => request<any>(`/graph/chain/${id}`),
  getTeamMembers: (id: string) => request<any>(`/graph/team/${id}`),

  // Nodes
  getNodes: (params?: { type?: string; status?: string }) => {
    const qs = new URLSearchParams(params as Record<string, string>).toString();
    return request<any[]>(`/nodes${qs ? `?${qs}` : ''}`);
  },
  getNode: (id: string) => request<any>(`/nodes/${id}`),
  createNode: (data: any) => request<any>('/nodes', { method: 'POST', body: JSON.stringify(data) }),
  updateNode: (id: string, data: any) =>
    request<any>(`/nodes/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteNode: (id: string) => request<void>(`/nodes/${id}`, { method: 'DELETE' }),

  // Edges
  getEdges: (params?: Record<string, string>) => {
    const qs = new URLSearchParams(params).toString();
    return request<any[]>(`/edges${qs ? `?${qs}` : ''}`);
  },
  createEdge: (data: any) => request<any>('/edges', { method: 'POST', body: JSON.stringify(data) }),
  updateEdge: (id: string, data: any) =>
    request<any>(`/edges/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteEdge: (id: string) => request<void>(`/edges/${id}`, { method: 'DELETE' }),

  // Search
  search: (q: string, type?: string) => {
    const params = new URLSearchParams({ q });
    if (type) params.set('type', type);
    return request<any[]>(`/search?${params}`);
  },

  // Notes
  getNotes: (nodeId: string) => request<any[]>(`/notes?node_id=${nodeId}`),
  createNote: (data: any) => request<any>('/notes', { method: 'POST', body: JSON.stringify(data) }),
  updateNote: (id: string, data: any) =>
    request<any>(`/notes/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteNote: (id: string) => request<void>(`/notes/${id}`, { method: 'DELETE' }),
};
