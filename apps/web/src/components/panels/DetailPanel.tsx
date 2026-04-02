import { useEffect, useState } from 'react';
import { useUIStore, useGraphStore } from '../../stores';
import { api } from '../../lib/api';
import type { NodeWithRelationships } from '@artemis/shared';
import { NODE_TYPE_COLORS, EDGE_TYPE_LABELS } from '@artemis/shared';

export default function DetailPanel() {
  const { selectedNodeId, detailPanelOpen, setSelectedNode } = useUIStore();
  const [node, setNode] = useState<NodeWithRelationships | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedNodeId) {
      setNode(null);
      return;
    }
    setLoading(true);
    api
      .getNode(selectedNodeId)
      .then(setNode)
      .catch(() => setNode(null))
      .finally(() => setLoading(false));
  }, [selectedNodeId]);

  if (!detailPanelOpen) return null;

  return (
    <aside className="flex h-full w-80 flex-col border-l border-gray-800 bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-800 p-4">
        <h2 className="text-sm font-semibold text-white">Details</h2>
        <button
          onClick={() => setSelectedNode(null)}
          className="text-gray-500 hover:text-gray-300"
        >
          ✕
        </button>
      </div>

      {loading && (
        <div className="flex flex-1 items-center justify-center text-sm text-gray-500">
          Loading…
        </div>
      )}

      {!loading && !node && (
        <div className="flex flex-1 items-center justify-center text-sm text-gray-500">
          Not found
        </div>
      )}

      {!loading && node && (
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto p-4">
          {/* Name & type badge */}
          <div>
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-3 w-3 rounded-full"
                style={{ backgroundColor: NODE_TYPE_COLORS[node.type] }}
              />
              <span className="text-xs font-medium uppercase text-gray-500">{node.type}</span>
              <span
                className={`ml-auto rounded-full px-2 py-0.5 text-xs ${
                  node.status === 'active'
                    ? 'bg-green-900/40 text-green-400'
                    : 'bg-gray-800 text-gray-500'
                }`}
              >
                {node.status}
              </span>
            </div>
            <h3 className="mt-1 text-lg font-bold text-white">{node.name}</h3>
            {node.aliases.length > 0 && (
              <p className="mt-1 text-xs text-gray-500">
                aka {node.aliases.join(', ')}
              </p>
            )}
          </div>

          {/* Metadata */}
          {Object.keys(node.metadata).length > 0 && (
            <section>
              <h4 className="mb-1 text-xs font-semibold uppercase text-gray-500">Info</h4>
              <dl className="space-y-1">
                {Object.entries(node.metadata).map(([key, val]) => (
                  <div key={key} className="flex gap-2 text-sm">
                    <dt className="text-gray-500">{key}:</dt>
                    <dd className="text-gray-300">{String(val)}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {/* Relationships */}
          {node.edges.length > 0 && (
            <section>
              <h4 className="mb-1 text-xs font-semibold uppercase text-gray-500">
                Relationships ({node.edges.length})
              </h4>
              <ul className="space-y-1">
                {node.edges.map((edge) => {
                  const related = node.related_nodes.find(
                    (n) => n.id === (edge.source_id === node.id ? edge.target_id : edge.source_id)
                  );
                  const direction = edge.source_id === node.id ? '→' : '←';
                  return (
                    <li key={edge.id}>
                      <button
                        onClick={() => {
                          if (related) setSelectedNode(related.id);
                        }}
                        className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-left text-sm hover:bg-gray-800"
                      >
                        <span className="text-gray-600">{direction}</span>
                        <span className="text-gray-300">{related?.name ?? 'Unknown'}</span>
                        <span className="ml-auto text-xs text-gray-600">
                          {EDGE_TYPE_LABELS[edge.type]}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          {/* Notes */}
          <section>
            <h4 className="mb-1 text-xs font-semibold uppercase text-gray-500">
              Notes ({node.notes.length})
            </h4>
            {node.notes.length === 0 && (
              <p className="text-xs text-gray-600">No notes yet.</p>
            )}
            {node.notes.map((note) => (
              <div key={note.id} className="mb-2 rounded bg-gray-800 p-2 text-sm text-gray-300">
                {note.content}
                {note.tags.length > 0 && (
                  <div className="mt-1 flex gap-1">
                    {note.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded bg-gray-700 px-1.5 py-0.5 text-xs text-gray-400"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </section>
        </div>
      )}
    </aside>
  );
}
