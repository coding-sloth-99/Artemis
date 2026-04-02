import { useUIStore } from '../../stores';

export default function Header() {
  return (
    <header className="flex h-12 items-center justify-between border-b border-gray-800 bg-gray-900 px-4">
      <div className="flex items-center gap-3">
        <h1 className="text-sm font-bold tracking-wide text-white">
          <span className="text-indigo-400">◆</span> Artemis
        </h1>
      </div>

      {/* Search trigger */}
      <button
        onClick={() => useUIStore.getState().setCommandBarOpen(true)}
        className="flex items-center gap-2 rounded border border-gray-700 bg-gray-800 px-3 py-1 text-sm text-gray-400 hover:border-gray-600 hover:text-gray-300"
      >
        Search…
        <kbd className="rounded bg-gray-950 px-1.5 py-0.5 text-xs text-gray-500">⌘K</kbd>
      </button>

      <div className="flex items-center gap-2">
        <span className="text-xs text-gray-500">Knowledge Graph</span>
      </div>
    </header>
  );
}
