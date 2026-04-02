import { useUIStore } from '../../stores';
import type { NodeType } from '@artemis/shared';
import { NODE_TYPE_COLORS } from '@artemis/shared';

const LAYOUT_OPTIONS = [
  { value: 'fcose' as const, label: 'Force Directed' },
  { value: 'breadthfirst' as const, label: 'Hierarchical' },
  { value: 'concentric' as const, label: 'Circle' },
];

const TYPE_OPTIONS: { value: NodeType; label: string }[] = [
  { value: 'person', label: 'People' },
  { value: 'team', label: 'Teams' },
  { value: 'feature', label: 'Features' },
  { value: 'skill', label: 'Skills' },
  { value: 'channel', label: 'Channels' },
];

export default function Sidebar() {
  const { currentLayout, setLayout, filters, toggleTypeFilter, setStatusFilter } = useUIStore();

  return (
    <aside className="flex h-full w-56 flex-col gap-6 border-r border-gray-800 bg-gray-900 p-4">
      {/* Layout selector */}
      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Layout
        </h3>
        <div className="flex flex-col gap-1">
          {LAYOUT_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setLayout(opt.value)}
              className={`rounded px-2 py-1 text-left text-sm ${
                currentLayout === opt.value
                  ? 'bg-indigo-600/20 text-indigo-400'
                  : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {/* Type filters */}
      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Show
        </h3>
        <div className="flex flex-col gap-1">
          {TYPE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm text-gray-300 hover:bg-gray-800"
            >
              <input
                type="checkbox"
                checked={filters.types.includes(opt.value)}
                onChange={() => toggleTypeFilter(opt.value)}
                className="accent-indigo-500"
              />
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: NODE_TYPE_COLORS[opt.value] }}
              />
              {opt.label}
            </label>
          ))}
        </div>
      </section>

      {/* Status filter */}
      <section>
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Status
        </h3>
        <div className="flex flex-col gap-1">
          {(['active', 'all'] as const).map((s) => (
            <label
              key={s}
              className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm text-gray-300 hover:bg-gray-800"
            >
              <input
                type="radio"
                name="status"
                checked={filters.status === s}
                onChange={() => setStatusFilter(s)}
                className="accent-indigo-500"
              />
              {s === 'active' ? 'Active Only' : 'All'}
            </label>
          ))}
        </div>
      </section>
    </aside>
  );
}
