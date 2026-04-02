import { useEffect, useState, useRef } from 'react';
import { Command } from 'cmdk';
import { useUIStore } from '../../stores';
import { api } from '../../lib/api';
import { NODE_TYPE_COLORS } from '@artemis/shared';
import type { SearchResult } from '@artemis/shared';

export default function CommandBar() {
  const { commandBarOpen, setCommandBarOpen, setSelectedNode } = useUIStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandBarOpen(!commandBarOpen);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [commandBarOpen, setCommandBarOpen]);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      try {
        const data = await api.search(query);
        setResults(data);
      } catch {
        setResults([]);
      }
    }, 200);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  // Reset on close
  useEffect(() => {
    if (!commandBarOpen) {
      setQuery('');
      setResults([]);
    }
  }, [commandBarOpen]);

  if (!commandBarOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60"
        onClick={() => setCommandBarOpen(false)}
      />

      <Command
        className="relative w-full max-w-lg rounded-lg border border-gray-700 bg-gray-900 shadow-2xl"
        shouldFilter={false}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setCommandBarOpen(false);
        }}
      >
        <Command.Input
          value={query}
          onValueChange={setQuery}
          placeholder="Search people, teams, skills…"
          className="w-full border-b border-gray-800 bg-transparent px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500"
        />

        <Command.List className="max-h-72 overflow-y-auto p-2">
          {query.trim() && results.length === 0 && (
            <Command.Empty className="px-4 py-6 text-center text-sm text-gray-500">
              No results found.
            </Command.Empty>
          )}

          {results.map((item) => (
            <Command.Item
              key={item.id}
              value={item.id}
              onSelect={() => {
                setSelectedNode(item.id);
                setCommandBarOpen(false);
              }}
              className="flex cursor-pointer items-center gap-3 rounded px-3 py-2 text-sm text-gray-300 aria-selected:bg-gray-800"
            >
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: NODE_TYPE_COLORS[item.type] }}
              />
              <span className="flex-1">{item.name}</span>
              <span className="text-xs text-gray-600">{item.type}</span>
            </Command.Item>
          ))}
        </Command.List>
      </Command>
    </div>
  );
}
