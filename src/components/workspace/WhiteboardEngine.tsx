import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { storageService } from '../../services/storage';
import {
  ZoomIn,
  ZoomOut,
  Sparkles,
  Move,
  Type,
  Link,
  Trash2,
  CheckCircle,
  Plus,
  HelpCircle,
  Brush
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface WhiteboardNode {
  id: string;
  type: 'sticky' | 'task_card' | 'project_card' | 'goal_card';
  x: number;
  y: number;
  text: string;
  color?: string;
  entityId?: string; // links to tasks, goals, projects
}

interface WhiteboardConnector {
  id: string;
  fromId: string;
  toId: string;
}

interface DrawStroke {
  points: { x: number; y: number }[];
  color: string;
}

export const WhiteboardEngine: React.FC = () => {
  const { language } = useLanguage();
  const { tasks, projects, goals, refreshData } = useApp();

  const [nodes, setNodes] = useState<WhiteboardNode[]>([]);
  const [connectors, setConnectors] = useState<WhiteboardConnector[]>([]);
  const [strokes, setStrokes] = useState<DrawStroke[]>([]);

  // Canvas Viewport Pan & Zoom
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [toolMode, setToolMode] = useState<'pan' | 'sticky' | 'connect' | 'brush'>('pan');

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);

  const canvasRef = useRef<HTMLDivElement>(null);
  const isDraggingCanvas = useRef(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const activeStroke = useRef<DrawStroke | null>(null);
  const isDrawing = useRef(false);

  // Load state on mount
  useEffect(() => {
    const saved = localStorage.getItem('demagh_darsh_whiteboard');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.nodes) setNodes(parsed.nodes);
        if (parsed.connectors) setConnectors(parsed.connectors);
        if (parsed.strokes) setStrokes(parsed.strokes);
      } catch (e) {
        console.error("Failed loading whiteboard:", e);
      }
    } else {
      // Seed initial welcoming whiteboard notes
      setNodes([
        { id: 'seed_1', type: 'sticky', x: 200, y: 150, text: language === 'ar' ? '🧠 سبورة دماغ درش اللانهائية!\n\nاسحب اللوحة للتحريك، واستخدم العجلة للتكبير.' : '🧠 Demagh Darsh Whiteboard!\n\nDrag to pan, use scroll to zoom.', color: '#fef08a' },
        { id: 'seed_2', type: 'sticky', x: 480, y: 150, text: language === 'ar' ? '⚡ جرب ميزة توليد الخريطة الذهنية بالذكاء الاصطناعي من شريط الأدوات!' : '⚡ Try spawning an AI Mind Map instantly from the tools bar!', color: '#c084fc' }
      ]);
      setConnectors([
        { id: 'seed_conn', fromId: 'seed_1', toId: 'seed_2' }
      ]);
    }
  }, [language]);

  // Save changes helper
  const saveWhiteboard = (newNodes: WhiteboardNode[], newConns: WhiteboardConnector[], newStrokes: DrawStroke[]) => {
    localStorage.setItem('demagh_darsh_whiteboard', JSON.stringify({
      nodes: newNodes,
      connectors: newConns,
      strokes: newStrokes
    }));
  };

  // Drag node handling
  const handleNodeMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    if (toolMode === 'connect') {
      if (!connectFromId) {
        setConnectFromId(nodeId);
      } else if (connectFromId !== nodeId) {
        // Create connector
        const newConns = [...connectors, { id: `conn_${Date.now()}`, fromId: connectFromId, toId: nodeId }];
        setConnectors(newConns);
        saveWhiteboard(nodes, newConns, strokes);
        setConnectFromId(null);
        setToolMode('pan');
      }
      return;
    }

    setSelectedNodeId(nodeId);
    isDraggingCanvas.current = false;
    dragStart.current = { x: e.clientX, y: e.clientY };
  };

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    if (toolMode === 'brush') {
      isDrawing.current = true;
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      // Calculate coordinates relative to canvas center including zoom/pan
      const x = (e.clientX - rect.left - pan.x) / zoom;
      const y = (e.clientY - rect.top - pan.y) / zoom;
      activeStroke.current = { points: [{ x, y }], color: '#4f46e5' };
      return;
    }

    isDraggingCanvas.current = true;
    dragStart.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleCanvasMouseMove = (e: React.MouseEvent) => {
    if (isDrawing.current && activeStroke.current) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (!rect) return;
      const x = (e.clientX - rect.left - pan.x) / zoom;
      const y = (e.clientY - rect.top - pan.y) / zoom;
      activeStroke.current.points.push({ x, y });
      // Trigger temporary state update to visualize stroke live
      setStrokes([...strokes, activeStroke.current]);
      return;
    }

    if (selectedNodeId && !isDraggingCanvas.current) {
      // Dragging a specific node
      const dx = (e.clientX - dragStart.current.x) / zoom;
      const dy = (e.clientY - dragStart.current.y) / zoom;
      const updated = nodes.map(n => {
        if (n.id === selectedNodeId) {
          return { ...n, x: n.x + dx, y: n.y + dy };
        }
        return n;
      });
      setNodes(updated);
      dragStart.current = { x: e.clientX, y: e.clientY };
    } else if (isDraggingCanvas.current) {
      // Panning canvas
      setPan({
        x: e.clientX - dragStart.current.x,
        y: e.clientY - dragStart.current.y
      });
    }
  };

  const handleCanvasMouseUp = () => {
    if (isDrawing.current && activeStroke.current) {
      isDrawing.current = false;
      const finalStrokes = [...strokes, activeStroke.current];
      setStrokes(finalStrokes);
      saveWhiteboard(nodes, connectors, finalStrokes);
      activeStroke.current = null;
    }
    if (selectedNodeId) {
      saveWhiteboard(nodes, connectors, strokes);
      setSelectedNodeId(null);
    }
    isDraggingCanvas.current = false;
  };

  const handleZoom = (factor: number) => {
    setZoom(prev => Math.max(0.2, Math.min(3, prev * factor)));
  };

  // Spawn new elements
  const addStickyNode = () => {
    const newNode: WhiteboardNode = {
      id: `node_${Date.now()}`,
      type: 'sticky',
      x: 300 - pan.x,
      y: 200 - pan.y,
      text: language === 'ar' ? 'انقر نقراً مزدوجاً للكتابة...' : 'Double click to edit...',
      color: '#fef08a' // default yellow sticky
    };
    const updated = [...nodes, newNode];
    setNodes(updated);
    saveWhiteboard(updated, connectors, strokes);
  };

  const addEntityNode = (id: string, type: 'task' | 'project' | 'goal') => {
    let text = '';
    let color = '#ef4444';
    if (type === 'task') {
      const t = tasks.find(x => x.id === id);
      text = t ? t.title : 'Task';
      color = '#e0e7ff';
    } else if (type === 'project') {
      const p = projects.find(x => x.id === id);
      text = p ? p.name : 'Project';
      color = '#f3e8ff';
    } else {
      const g = goals.find(x => x.id === id);
      text = g ? g.title : 'Goal';
      color = '#d1fae5';
    }

    const newNode: WhiteboardNode = {
      id: `node_${Date.now()}`,
      type: `${type}_card` as any,
      x: 350 - pan.x,
      y: 250 - pan.y,
      text,
      color,
      entityId: id
    };

    const updated = [...nodes, newNode];
    setNodes(updated);
    saveWhiteboard(updated, connectors, strokes);
  };

  // AI Generated Subject Mind Map Spawner
  const handleSpawnAiMindmap = () => {
    const topic = window.prompt(
      language === 'ar'
        ? 'اكتب عنوان الخريطة الذهنية التي تريد توليدها (مثال: محاور الكيمياء العضوية):'
        : 'Enter the topic for your AI Mind Map (e.g., Organic Chemistry Chapters):'
    );
    if (!topic) return;

    // Local procedural AI generator for mindmap tree structure
    const rootId = `ai_root_${Date.now()}`;
    const subTopics = language === 'ar'
      ? ['١. المقدمة والمفاهيم الأساسية', '٢. التطبيقات العملية والتمارين', '٣. مراجعة الامتحانات والـ XP']
      : ['1. Intro & Key Concepts', '2. Practice & Real-world Uses', '3. Exam Prep & XP multiplier'];

    const newNodes: WhiteboardNode[] = [
      {
        id: rootId,
        type: 'sticky',
        x: 400 - pan.x,
        y: 200 - pan.y,
        text: `🧠 ${topic.toUpperCase()}\n\n[AI Root Plan]`,
        color: '#c084fc' // purple premium AI
      }
    ];

    const newConns: WhiteboardConnector[] = [];

    subTopics.forEach((sub, idx) => {
      const childId = `ai_child_${idx}_${Date.now()}`;
      newNodes.push({
        id: childId,
        type: 'sticky',
        x: (200 + idx * 220) - pan.x,
        y: 380 - pan.y,
        text: sub,
        color: '#93c5fd' // blue child notes
      });

      newConns.push({
        id: `conn_ai_${idx}_${Date.now()}`,
        fromId: rootId,
        toId: childId
      });
    });

    const finalNodes = [...nodes, ...newNodes];
    const finalConns = [...connectors, ...newConns];

    setNodes(finalNodes);
    setConnectors(finalConns);
    saveWhiteboard(finalNodes, finalConns, strokes);
  };

  const deleteSelectedNode = (nodeId: string) => {
    const filteredNodes = nodes.filter(n => n.id !== nodeId);
    const filteredConns = connectors.filter(c => c.fromId !== nodeId && c.toId !== nodeId);
    setNodes(filteredNodes);
    setConnectors(filteredConns);
    saveWhiteboard(filteredNodes, filteredConns, strokes);
  };

  const handleNodeTextChange = (id: string, text: string) => {
    const updated = nodes.map(n => {
      if (n.id === id) {
        return { ...n, text };
      }
      return n;
    });
    setNodes(updated);
    saveWhiteboard(updated, connectors, strokes);
  };

  return (
    <div className="flex flex-col h-full space-y-4 animate-fadeIn">
      {/* Whiteboard Controls Ribbon */}
      <div className="flex flex-wrap gap-2.5 items-center justify-between bg-slate-50/50 dark:bg-indigo-500/3 border border-slate-200/50 dark:border-indigo-500/10 p-3 rounded-2xl shrink-0">
        <div className="flex items-center gap-1.5">
          {/* Tool switches */}
          <button
            onClick={() => setToolMode('pan')}
            className={cn("p-2 rounded-xl transition-all border", toolMode === 'pan' ? "bg-indigo-600 text-white border-indigo-500" : "bg-white dark:bg-slate-900/40 text-slate-500 border-slate-200 dark:border-indigo-500/10")}
            title="Pan Tool"
          >
            <Move className="w-4 h-4" />
          </button>
          <button
            onClick={() => setToolMode('sticky')}
            className={cn("p-2 rounded-xl transition-all border", toolMode === 'sticky' ? "bg-indigo-600 text-white border-indigo-500" : "bg-white dark:bg-slate-900/40 text-slate-500 border-slate-200 dark:border-indigo-500/10")}
            title="Sticky Note Mode"
          >
            <Type className="w-4 h-4" />
          </button>
          <button
            onClick={() => setToolMode('connect')}
            className={cn("p-2 rounded-xl transition-all border", toolMode === 'connect' ? "bg-indigo-600 text-white border-indigo-500" : "bg-white dark:bg-slate-900/40 text-slate-500 border-slate-200 dark:border-indigo-500/10")}
            title="Arrow Connector Mode"
          >
            <Link className="w-4 h-4" />
          </button>
          <button
            onClick={() => setToolMode('brush')}
            className={cn("p-2 rounded-xl transition-all border", toolMode === 'brush' ? "bg-indigo-600 text-white border-indigo-500" : "bg-white dark:bg-slate-900/40 text-slate-500 border-slate-200 dark:border-indigo-500/10")}
            title="Free Sketch Mode"
          >
            <Brush className="w-4 h-4" />
          </button>

          <span className="w-px h-6 bg-slate-200 dark:bg-indigo-500/10 mx-1" />

          {/* Creation triggers */}
          <button
            onClick={addStickyNode}
            className="px-3 py-1.5 text-xs font-black bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 shadow-xs flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'أضف بطاقة صفراء' : '+ Sticky'}</span>
          </button>

          {/* AI Mindmap builder */}
          <button
            onClick={handleSpawnAiMindmap}
            className="px-3 py-1.5 text-xs font-black bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:opacity-90 shadow-md flex items-center gap-1.5 cursor-pointer animate-pulse-subtle"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>{language === 'ar' ? 'توليد خريطة ذهنية (AI)' : 'Spawn AI Mindmap'}</span>
          </button>
        </div>

        {/* Viewport Zoom & Entity Inject Deck */}
        <div className="flex items-center gap-2">
          {/* Zoom buttons */}
          <div className="flex items-center gap-1 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-indigo-500/10 rounded-xl p-1 shrink-0">
            <button onClick={() => handleZoom(0.85)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-[10px] font-black text-slate-500 px-1.5 select-none">{Math.round(zoom * 100)}%</span>
            <button onClick={() => handleZoom(1.15)} className="p-1 rounded-lg text-slate-400 hover:text-slate-600">
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Tasks Injector dropdown */}
          <select
            onChange={(e) => {
              if (e.target.value) {
                addEntityNode(e.target.value, 'task');
                e.target.value = ''; // reset
              }
            }}
            className="bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-1.5 text-xs font-bold focus:outline-none max-w-[130px]"
          >
            <option value="">{language === 'ar' ? 'استيراد مهمة...' : 'Inject Task...'}</option>
            {tasks.slice(0, 10).map(t => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Interactive Infinite Canvas Arena */}
      <div
        ref={canvasRef}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleCanvasMouseMove}
        onMouseUp={handleCanvasMouseUp}
        className="flex-1 min-h-[500px] border border-slate-200/50 dark:border-indigo-500/10 rounded-3xl relative overflow-hidden bg-slate-50/50 dark:bg-[#030214]/20 select-none cursor-all-scroll"
        style={{
          cursor: toolMode === 'brush' ? 'crosshair' : toolMode === 'connect' ? 'cell' : 'grab'
        }}
      >
        {/* Infinite Grid Background dots */}
        <div
          className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1.5px,transparent_1.5px)] dark:bg-[radial-gradient(#1e1b4b_1.5px,transparent_1.5px)] [background-size:24px_24px] pointer-events-none"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0'
          }}
        />

        {/* Content Transform Group wrapper */}
        <div
          className="absolute inset-0 origin-top-left pointer-events-none"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`
          }}
        >
          {/* SVG Connector arrows group */}
          <svg className="absolute inset-0 w-[5000px] h-[5000px] pointer-events-none overflow-visible">
            <defs>
              <marker
                id="arrow"
                viewBox="0 0 10 10"
                refX="6"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 1 L 10 5 L 0 9 z" fill="#4f46e5" />
              </marker>
            </defs>

            {connectors.map((c) => {
              const fromNode = nodes.find(n => n.id === c.fromId);
              const toNode = nodes.find(n => n.id === c.toId);
              if (!fromNode || !toNode) return null;

              // Simple bounding midpoints
              const x1 = fromNode.x + 90;
              const y1 = fromNode.y + 40;
              const x2 = toNode.x + 90;
              const y2 = toNode.y + 40;

              return (
                <g key={c.id}>
                  <line
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke="#4f46e5"
                    strokeWidth="2"
                    markerEnd="url(#arrow)"
                    strokeDasharray="4"
                  />
                </g>
              );
            })}
          </svg>

          {/* Render Drawn Strokes */}
          {strokes.map((stroke, sIdx) => {
            if (stroke.points.length < 2) return null;
            let pathD = `M ${stroke.points[0].x} ${stroke.points[0].y}`;
            for (let i = 1; i < stroke.points.length; i++) {
              pathD += ` L ${stroke.points[i].x} ${stroke.points[i].y}`;
            }

            return (
              <svg key={sIdx} className="absolute inset-0 overflow-visible pointer-events-none">
                <path
                  d={pathD}
                  fill="none"
                  stroke={stroke.color}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            );
          })}

          {/* Render Interactive Whiteboard Node Cards */}
          {nodes.map((node) => {
            const isSelected = selectedNodeId === node.id || connectFromId === node.id;

            return (
              <div
                key={node.id}
                onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                className={cn(
                  "absolute w-48 p-4 rounded-2xl shadow-md border cursor-grab active:cursor-grabbing pointer-events-auto transition-all group",
                  isSelected ? "ring-2 ring-indigo-500 border-indigo-400" : "border-slate-200/60 dark:border-indigo-500/10"
                )}
                style={{
                  left: node.x,
                  top: node.y,
                  transform: 'translate(0, 0)',
                  backgroundColor: node.color || '#fff'
                }}
              >
                {/* Trash delete button top corner */}
                <button
                  onMouseDown={(e) => { e.stopPropagation(); deleteSelectedNode(node.id); }}
                  className="absolute top-2 right-2 p-1 bg-white/70 hover:bg-rose-100 rounded-lg text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>

                {/* Inline Text Area editor */}
                <textarea
                  value={node.text}
                  onChange={(e) => handleNodeTextChange(node.id, e.target.value)}
                  onMouseDown={(e) => e.stopPropagation()}
                  className="w-full bg-transparent resize-none text-[11px] font-extrabold focus:outline-none border-none text-slate-800 h-16 leading-relaxed select-text"
                />

                {/* Connection helper handle */}
                {toolMode === 'connect' && (
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-indigo-600 border-2 border-white animate-pulse" />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
