import React, { useState } from 'react';
import { KnowledgeEngine } from '../../ai/knowledge/KnowledgeEngine';
import { MindMap } from '../../ai/knowledge/types';
import {
  ListTree,
  ChevronRight,
  ChevronDown,
  CheckCircle2,
  Clock,
  Circle,
  Sparkles,
} from 'lucide-react';

interface MindMapTabProps {
  engine: KnowledgeEngine;
  initialTopic?: string;
  onNavigateTab: (tab: string, topic?: string) => void;
}

export const MindMapTab: React.FC<MindMapTabProps> = ({
  engine,
  initialTopic = 'React App Router',
  onNavigateTab,
}) => {
  const [topic, setTopic] = useState(initialTopic);
  const [mindMap, setMindMap] = useState<MindMap>(() =>
    engine.createMindMap(initialTopic)
  );

  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});

  const handleGenerateMindMap = () => {
    if (!topic.trim()) return;
    setMindMap(engine.createMindMap(topic));
  };

  const toggleExpand = (nodeId: string) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [nodeId]: !prev[nodeId],
    }));
  };

  const handleStatusChange = (
    nodeId: string,
    status: 'unlearned' | 'learning' | 'mastered'
  ) => {
    setMindMap((prev) => engine['service'].mindMapEngine.updateNodeStatus(prev, nodeId, status));
  };

  const renderNode = (nodeId: string) => {
    const node = mindMap.nodes[nodeId];
    if (!node) return null;

    const hasChildren = node.childrenIds && node.childrenIds.length > 0;
    const isExpanded = expandedNodes[nodeId] ?? true;

    return (
      <div key={nodeId} className="space-y-2 border-s-2 border-slate-200 dark:border-slate-800 ps-4 ms-2 my-2">
        <div className="flex items-center gap-2 p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs hover:border-indigo-300 dark:hover:border-indigo-700 transition-all">
          {hasChildren && (
            <button
              onClick={() => toggleExpand(nodeId)}
              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4" />
              ) : (
                <ChevronRight className="w-4 h-4" />
              )}
            </button>
          )}

          <div className="flex-1">
            <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
              {node.title}
            </h4>
            <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
              {node.description}
            </p>
          </div>

          {/* Status Badge Switcher */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => handleStatusChange(nodeId, 'mastered')}
              className={`p-1 rounded-md text-[10px] font-bold transition-all ${
                node.status === 'mastered'
                  ? 'bg-emerald-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
              }`}
              title="Mark as Mastered"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => handleStatusChange(nodeId, 'learning')}
              className={`p-1 rounded-md text-[10px] font-bold transition-all ${
                node.status === 'learning'
                  ? 'bg-amber-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
              }`}
              title="Mark as Learning"
            >
              <Clock className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => onNavigateTab('teach', node.title)}
            className="px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold hover:bg-indigo-100"
          >
            Teach
          </button>
        </div>

        {hasChildren && isExpanded && (
          <div className="space-y-1">
            {node.childrenIds.map((childId) => renderNode(childId))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Search & Generator Bar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleGenerateMindMap()}
            placeholder="Concept topic to build Mind Map hierarchy..."
            className="flex-1 px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold"
          />
          <button
            onClick={handleGenerateMindMap}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate Mind Map</span>
          </button>
        </div>
      </div>

      {/* Mind Map Hierarchy Explorer */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <ListTree className="w-5 h-5 text-indigo-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Concept Hierarchy: {mindMap.topic}
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            {Object.keys(mindMap.nodes).length} Concept Nodes
          </span>
        </div>

        {/* Tree Root */}
        <div>{renderNode(mindMap.rootNodeId)}</div>
      </div>
    </div>
  );
};
