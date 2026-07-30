import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { CalendarEngine } from './CalendarEngine';
import { KanbanEngine } from './KanbanEngine';
import { TimelineEngine } from './TimelineEngine';
import { WhiteboardEngine } from './WhiteboardEngine';
import { WorkspaceContextPanel } from './WorkspaceContextPanel';
import { UnifiedDetailPanel } from './UnifiedDetailPanel';
import { WorkspaceQuickCreate } from './WorkspaceQuickCreate';
import {
  LayoutDashboard,
  CalendarDays,
  FolderKanban,
  Award,
  Sparkles,
  BookOpen,
  MousePointerClick,
  GitPullRequest
} from 'lucide-react';
import { cn } from '../../lib/utils';

export const WorkspaceView: React.FC = () => {
  const { language } = useLanguage();
  const [activeEngine, setActiveEngine] = useState<'calendar' | 'kanban' | 'timeline' | 'whiteboard'>('calendar');

  // Side and overlay drawer states
  const [detailEntityId, setDetailEntityId] = useState<string | null>(null);
  const [detailEntityType, setDetailEntityType] = useState<'task' | 'project' | 'goal' | 'subject' | 'assignment' | 'exam' | null>(null);

  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false);
  const [quickCreateDefaultType, setQuickCreateDefaultType] = useState<'task' | 'project' | 'goal' | 'subject' | 'assignment' | 'exam' | 'note'>('task');

  const [isContextPanelOpen, setIsContextPanelOpen] = useState(true);

  const handleOpenDetail = (id: string, type: 'task' | 'project' | 'goal' | 'subject' | 'assignment' | 'exam') => {
    setDetailEntityId(id);
    setDetailEntityType(type);
  };

  const handleCloseDetail = () => {
    setDetailEntityId(null);
    setDetailEntityType(null);
  };

  const handleNavigateDetail = (id: string, type: 'task' | 'project' | 'goal' | 'subject' | 'assignment' | 'exam') => {
    // Interconnected jump: close current and open next instantly
    setDetailEntityId(id);
    setDetailEntityType(type);
  };

  const handleTriggerQuickCreate = (type: 'task' | 'project' | 'goal' | 'subject' | 'assignment' | 'exam' | 'note') => {
    setQuickCreateDefaultType(type);
    setIsQuickCreateOpen(true);
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-130px)] gap-4 overflow-hidden relative">
      {/* Main Workspace Frame */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Workspace Ribbon Deck Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-4 border-b border-slate-100 dark:border-indigo-500/10 mb-4 shrink-0">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse" />
              <h1 className="text-xl md:text-2xl font-black tracking-tight text-slate-900 dark:text-slate-100">
                {language === 'ar' ? 'المنصة المتكاملة (Enterprise OS)' : 'Unified Workspace Deck'}
              </h1>
            </div>
            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500">
              {language === 'ar'
                ? 'محيط العمل المترابط: تنقل بمرونة بين لوحة كانبان والرزنامة ومخططات الزمن والسبورة التفاعلية دون مغادرة الصفحة.'
                : 'Your organic productivity space: coordinate Calendar, Kanban columns, Roadmap timelines, and Whiteboards instantly.'}
            </p>
          </div>

          {/* Core Master Toggles */}
          <div className="flex items-center gap-1.5 bg-slate-100/50 dark:bg-indigo-500/3 border border-slate-200/50 dark:border-indigo-500/10 rounded-2xl p-1 mt-3 md:mt-0 shrink-0">
            <button
              onClick={() => setActiveEngine('calendar')}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer",
                activeEngine === 'calendar'
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-slate-500 hover:text-slate-700 dark:text-slate-400"
              )}
            >
              <CalendarDays className="w-4 h-4" />
              <span>{language === 'ar' ? 'الرزنامة وجدولة الوقت' : 'Calendar Deck'}</span>
            </button>

            <button
              onClick={() => setActiveEngine('kanban')}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer",
                activeEngine === 'kanban'
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-slate-500 hover:text-slate-700 dark:text-slate-400"
              )}
            >
              <FolderKanban className="w-4 h-4" />
              <span>{language === 'ar' ? 'لوحة المهام كانبان' : 'Kanban Board'}</span>
            </button>

            <button
              onClick={() => setActiveEngine('timeline')}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer",
                activeEngine === 'timeline'
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-slate-500 hover:text-slate-700 dark:text-slate-400"
              )}
            >
              <GitPullRequest className="w-4 h-4" />
              <span>{language === 'ar' ? 'خريطة غانت الزمنية' : 'Gantt Timeline'}</span>
            </button>

            <button
              onClick={() => setActiveEngine('whiteboard')}
              className={cn(
                "flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-black transition-all cursor-pointer",
                activeEngine === 'whiteboard'
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-slate-500 hover:text-slate-700 dark:text-slate-400"
              )}
            >
              <Sparkles className="w-4 h-4" />
              <span>{language === 'ar' ? 'السبورة اللانهائية' : 'Infinite Board'}</span>
            </button>
          </div>
        </div>

        {/* Dynamic Engine Active Box */}
        <div className="flex-1 overflow-y-auto pr-1">
          {activeEngine === 'calendar' && (
            <CalendarEngine
              onOpenEntityDetail={(id, type) => handleOpenDetail(id, type)}
              onQuickCreate={() => handleTriggerQuickCreate('task')}
            />
          )}

          {activeEngine === 'kanban' && (
            <KanbanEngine
              onOpenTaskDetail={(id) => handleOpenDetail(id, 'task')}
              onQuickCreate={() => handleTriggerQuickCreate('task')}
            />
          )}

          {activeEngine === 'timeline' && (
            <TimelineEngine
              onOpenEntityDetail={(id, type) => handleOpenDetail(id, type)}
            />
          )}

          {activeEngine === 'whiteboard' && (
            <WhiteboardEngine />
          )}
        </div>
      </div>

      {/* Persistent Collapsible Intelligence Sidebar Deck */}
      <WorkspaceContextPanel
        isOpen={isContextPanelOpen}
        onToggle={() => setIsContextPanelOpen(!isContextPanelOpen)}
        onOpenQuickCreate={handleTriggerQuickCreate}
        onNavigateEntity={handleOpenDetail}
      />

      {/* Sliding Apple-style blur backdrop Resizable Details drawer */}
      <UnifiedDetailPanel
        entityId={detailEntityId}
        entityType={detailEntityType}
        onClose={handleCloseDetail}
        onNavigate={handleNavigateDetail}
      />

      {/* Universal quick creation Overlay */}
      <WorkspaceQuickCreate
        isOpen={isQuickCreateOpen}
        defaultType={quickCreateDefaultType}
        onClose={() => setIsQuickCreateOpen(false)}
      />
    </div>
  );
};
