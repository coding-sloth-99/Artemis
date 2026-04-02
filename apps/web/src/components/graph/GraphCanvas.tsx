import { useEffect, useRef, useCallback } from 'react';
import cytoscape from 'cytoscape';
import fcose from 'cytoscape-fcose';
import { cytoscapeStylesheet, layouts } from '../../lib/cytoscape-config';
import { useGraphStore, useUIStore } from '../../stores';

cytoscape.use(fcose);

export default function GraphCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);
  const { elements, isLoading, fetchGraph } = useGraphStore();
  const { currentLayout, filters, setSelectedNode } = useUIStore();

  // Initial fetch
  useEffect(() => {
    fetchGraph();
  }, [fetchGraph]);

  // Initialize Cytoscape
  useEffect(() => {
    if (!containerRef.current) return;

    const cy = cytoscape({
      container: containerRef.current,
      style: cytoscapeStylesheet,
      minZoom: 0.2,
      maxZoom: 3,
      wheelSensitivity: 0.3,
    });

    cy.on('tap', 'node', (evt) => {
      setSelectedNode(evt.target.id());
    });

    cy.on('tap', (evt) => {
      if (evt.target === cy) {
        setSelectedNode(null);
      }
    });

    cyRef.current = cy;

    return () => {
      cy.destroy();
    };
  }, [setSelectedNode]);

  // Update elements when data changes
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy || !elements.nodes.length) return;

    cy.elements().remove();
    cy.add([...elements.nodes, ...elements.edges]);

    const layoutConfig = layouts[currentLayout] || layouts.fcose;
    cy.layout(layoutConfig).run();
  }, [elements, currentLayout]);

  // Apply filters
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    cy.elements().removeClass('dimmed');

    // Dim nodes whose type is not in the filter
    cy.nodes().forEach((node) => {
      const nodeType = node.data('type');
      if (!filters.types.includes(nodeType)) {
        node.addClass('dimmed');
        node.connectedEdges().addClass('dimmed');
      }
    });
  }, [filters]);

  // Fit to viewport
  const handleFit = useCallback(() => {
    cyRef.current?.fit(undefined, 50);
  }, []);

  // Re-run layout
  const handleRelayout = useCallback(() => {
    const cy = cyRef.current;
    if (!cy) return;
    const layoutConfig = layouts[currentLayout] || layouts.fcose;
    cy.layout(layoutConfig).run();
  }, [currentLayout]);

  return (
    <div className="relative h-full w-full">
      {isLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-gray-950/50">
          <div className="text-gray-400">Loading graph...</div>
        </div>
      )}
      <div ref={containerRef} className="h-full w-full" />
      <div className="absolute bottom-4 right-4 flex gap-2">
        <button
          onClick={handleFit}
          className="rounded bg-gray-800 px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-700"
        >
          Fit
        </button>
        <button
          onClick={handleRelayout}
          className="rounded bg-gray-800 px-3 py-1.5 text-xs text-gray-300 hover:bg-gray-700"
        >
          Relayout
        </button>
      </div>
    </div>
  );
}
