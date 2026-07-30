/**
 * Second Brain - Knowledge Graph Visualizer
 * Demagh Darsh Knowledge Management Engine
 */

import React, { useState, useEffect, useRef } from 'react';
import { ZoomIn, ZoomOut, RefreshCw, Filter, Sparkles, Share2 } from 'lucide-react';
import { Note, KnowledgeNode, KnowledgeLink } from '../../brain/BrainTypes';
import { SecondBrainEngine } from '../../brain/SecondBrainEngine';

interface BrainGraphCanvasProps {
  notes: Note[];
  onSelectNodeNote?: (noteId: string) => void;
}

export const BrainGraphCanvas: React.FC<BrainGraphCanvasProps> = ({ notes, onSelectNodeNote }) => {
  const brain = SecondBrainEngine.getInstance();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [zoom, setZoom] = useState(1);
  const [selectedGroupFilter, setSelectedGroupFilter] = useState<string>('all');
  const [graphData, setGraphData] = useState<{ nodes: KnowledgeNode[]; links: KnowledgeLink[] }>({ nodes: [], links: [] });

  useEffect(() => {
    const data = brain.knowledgeGraph.buildFullGraph(notes);
    setGraphData(data);
  }, [notes]);

  // Render canvas graph simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    // Filter nodes
    const filteredNodes = graphData.nodes.filter(
      (n) => selectedGroupFilter === 'all' || n.group === selectedGroupFilter || n.type === selectedGroupFilter
    );
    const nodeIds = new Set(filteredNodes.map((n) => n.id));

    // Calculate node positions in circle / layout grid
    const nodePositions = new Map<string, { x: number; y: number }>();
    const total = filteredNodes.length;
    const radius = Math.min(width, height) * 0.35 * zoom;
    const centerX = width / 2;
    const centerY = height / 2;

    filteredNodes.forEach((node, i) => {
      const angle = (i / Math.max(1, total)) * 2 * Math.PI;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      nodePositions.set(node.id, { x, y });
    });

    // Draw Links
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(156, 163, 175, 0.25)';
    graphData.links.forEach((link) => {
      if (nodeIds.has(link.source) && nodeIds.has(link.target)) {
        const p1 = nodePositions.get(link.source);
        const p2 = nodePositions.get(link.target);
        if (p1 && p2) {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    });

    // Draw Nodes
    filteredNodes.forEach((node) => {
      const pos = nodePositions.get(node.id);
      if (!pos) return;

      const size = Math.min(16, Math.max(6, (node.weight || 1) * 3));

      // Node shadow
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, size + 2, 0, 2 * Math.PI);
      ctx.fillStyle = node.color + '33';
      ctx.fill();

      // Core Node Circle
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, size, 0, 2 * Math.PI);
      ctx.fillStyle = node.color || '#8b5cf6';
      ctx.fill();

      // Node Label
      ctx.font = '10px sans-serif';
      ctx.fillStyle = '#6b7280';
      ctx.textAlign = 'center';
      ctx.fillText(node.label.length > 18 ? node.label.slice(0, 16) + '..' : node.label, pos.x, pos.y + size + 12);
    });
  }, [graphData, zoom, selectedGroupFilter]);

  return (
    <div className="relative w-full h-[550px] bg-slate-900 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl flex flex-col">
      {/* Top Floating Controls */}
      <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between pointer-events-none">
        <div className="flex items-center space-x-2 bg-slate-800/80 backdrop-blur-md px-3 py-1.5 rounded-full border border-slate-700 pointer-events-auto">
          <Share2 className="w-4 h-4 text-purple-400" />
          <span className="text-xs font-bold text-slate-200">Knowledge Graph ({graphData.nodes.length} Nodes)</span>
        </div>

        {/* Filters & Zoom */}
        <div className="flex items-center space-x-2 pointer-events-auto">
          <select
            value={selectedGroupFilter}
            onChange={(e) => setSelectedGroupFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-800 text-xs text-slate-200 border border-slate-700 outline-none"
          >
            <option value="all">All Graph Nodes</option>
            <option value="notes">Notes Only</option>
            <option value="task">Tasks</option>
            <option value="project">Projects</option>
            <option value="subject">Subjects</option>
            <option value="exam">Exams</option>
          </select>

          <button
            onClick={() => setZoom((z) => Math.min(2, z + 0.2))}
            className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.2))}
            className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white border border-slate-700"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Canvas Area */}
      <canvas ref={canvasRef} width={800} height={550} className="w-full h-full cursor-grab active:cursor-grabbing" />
    </div>
  );
};
