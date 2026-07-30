import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  Calendar,
  ZoomIn,
  ZoomOut,
  Flag,
  Award,
  BookOpen,
  FolderKanban,
  GitCommit,
  CheckCircle,
  HelpCircle,
  Clock
} from 'lucide-react';
import { cn } from '../../lib/utils';

type TimelineZoom = 'day' | 'week' | 'month' | 'quarter' | 'year';

interface TimelineEngineProps {
  onOpenEntityDetail: (id: string, type: 'project' | 'goal' | 'exam' | 'assignment') => void;
}

export const TimelineEngine: React.FC<TimelineEngineProps> = ({
  onOpenEntityDetail
}) => {
  const { language } = useLanguage();
  const { projects, goals, exams, assignments } = useApp();
  const [zoom, setZoom] = useState<TimelineZoom>('month');

  // Generate date ranges for timeline headers
  const getHeaderColumns = () => {
    const cols = [];
    const today = new Date();

    if (zoom === 'day') {
      for (let i = -3; i <= 10; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        cols.push({
          label: d.toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', { day: 'numeric', month: 'numeric' }),
          dateStr: d.toISOString().split('T')[0],
          isToday: i === 0
        });
      }
    } else if (zoom === 'week') {
      for (let i = -1; i <= 5; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i * 7);
        cols.push({
          label: `W${getWeekNumber(d)}`,
          dateStr: d.toISOString().split('T')[0],
          isToday: i === 0
        });
      }
    } else if (zoom === 'month') {
      for (let i = -1; i <= 5; i++) {
        const d = new Date(today);
        d.setMonth(today.getMonth() + i);
        cols.push({
          label: d.toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', { month: 'short' }),
          dateStr: d.toISOString().split('T')[0],
          isToday: i === 0
        });
      }
    } else if (zoom === 'quarter') {
      for (let i = 0; i < 4; i++) {
        cols.push({
          label: `Q${Math.floor(today.getMonth() / 3) + 1 + i}`,
          dateStr: '',
          isToday: i === 0
        });
      }
    } else {
      // Year zoom
      for (let i = -1; i <= 2; i++) {
        cols.push({
          label: `${today.getFullYear() + i}`,
          dateStr: '',
          isToday: i === 0
        });
      }
    }

    return cols;
  };

  const getWeekNumber = (d: Date): number => {
    const firstDayOfYear = new Date(d.getFullYear(), 0, 1);
    const pastDaysOfYear = (d.getTime() - firstDayOfYear.getTime()) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  };

  // Timeline objects
  const timelineRows = [
    ...goals.map(g => ({
      id: g.id,
      title: g.title,
      type: 'goal' as const,
      color: '#10b981', // emerald
      startOffset: 2, // simulated for grid layout
      span: 4,
      progress: g.progressPercent,
      targetDate: g.targetDate,
      dependencies: []
    })),
    ...projects.map(p => ({
      id: p.id,
      title: p.name,
      type: 'project' as const,
      color: p.color || '#4f46e5',
      startOffset: 1,
      span: 3,
      progress: p.progressPercent,
      targetDate: p.dueDate,
      dependencies: p.goalId ? [p.goalId] : []
    })),
    ...exams.map(e => ({
      id: e.id,
      title: e.title,
      type: 'exam' as const,
      color: '#f43f5e', // rose
      startOffset: 3,
      span: 1,
      progress: e.preparationPercent || 0,
      targetDate: e.examDate,
      dependencies: [e.subjectId]
    }))
  ];

  const headers = getHeaderColumns();

  return (
    <div className="flex flex-col h-full space-y-4 animate-fadeIn">
      {/* Zoom Control Bar */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between bg-slate-50/50 dark:bg-indigo-500/3 border border-slate-200/50 dark:border-indigo-500/10 p-3 rounded-2xl">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-indigo-500" />
          <span className="text-xs font-black text-slate-800 dark:text-slate-100">
            {language === 'ar' ? 'المخطط الزمني للمشروع' : 'Timeline Roadmap Engine'}
          </span>
        </div>

        {/* Zoom triggers */}
        <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-indigo-500/10 rounded-xl p-1">
          {(['day', 'week', 'month', 'quarter', 'year'] as const).map((z) => (
            <button
              key={z}
              onClick={() => setZoom(z)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all whitespace-nowrap cursor-pointer",
                zoom === z
                  ? "bg-indigo-600 text-white"
                  : "text-slate-500 hover:text-slate-700 dark:text-slate-400"
              )}
            >
              {z}
            </button>
          ))}
        </div>
      </div>

      {/* Gantt Interactive Layout */}
      <div className="flex-1 bg-white dark:bg-[#030214]/40 border border-slate-200/50 dark:border-indigo-500/10 rounded-3xl overflow-hidden flex flex-col min-h-[400px]">
        {/* Gantt Header Columns */}
        <div className="flex border-b border-slate-100 dark:border-indigo-500/5 bg-slate-50/20 dark:bg-indigo-500/2 py-3">
          {/* Left Title Label Padding */}
          <div className="w-64 shrink-0 px-5 text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 border-r dark:border-indigo-500/5">
            {language === 'ar' ? 'الهدف / المشروع / الامتحان' : 'Strategic Entities'}
          </div>

          {/* Timeline columns */}
          <div className="flex-1 grid grid-cols-7 gap-1 text-center px-4">
            {headers.map((h, i) => (
              <span
                key={i}
                className={cn(
                  "text-[10px] font-black uppercase tracking-wider",
                  h.isToday ? "text-indigo-500" : "text-slate-400 dark:text-slate-500"
                )}
              >
                {h.label} {h.isToday && '📍'}
              </span>
            ))}
          </div>
        </div>

        {/* Gantt Rows */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-indigo-500/5 divide-solid">
          {timelineRows.map((row) => {
            const isMilestone = row.type === 'exam';

            return (
              <div
                key={row.id}
                className="flex items-center py-4.5 hover:bg-slate-50/50 dark:hover:bg-indigo-500/2 transition-colors cursor-pointer group"
                onClick={() => onOpenEntityDetail(row.id, row.type)}
              >
                {/* Left side Entity Label block */}
                <div className="w-64 shrink-0 px-5 border-r dark:border-indigo-500/5 flex items-center gap-2.5">
                  <span className="shrink-0">
                    {row.type === 'goal' ? <Award className="w-4.5 h-4.5 text-emerald-500" /> :
                     row.type === 'project' ? <FolderKanban className="w-4.5 h-4.5 text-indigo-500" /> :
                     <Flag className="w-4.5 h-4.5 text-rose-500" />}
                  </span>

                  <div className="min-w-0">
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 truncate group-hover:text-indigo-500 transition-colors">
                      {row.title}
                    </h4>
                    {row.dependencies.length > 0 && (
                      <span className="text-[9px] font-bold text-indigo-400 flex items-center gap-0.5">
                        <GitCommit className="w-2.5 h-2.5" />
                        {language === 'ar' ? 'تابع لكيان مرتبط' : 'Has Dependencies'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right side Gantt Bar Plotting */}
                <div className="flex-1 grid grid-cols-7 gap-1 px-4 relative h-7 items-center">
                  {/* Gantt Block */}
                  <div
                    className="relative h-5.5 rounded-full overflow-hidden shadow-xs border transition-all hover:scale-[1.01]"
                    style={{
                      gridColumnStart: row.startOffset + 1,
                      gridColumnEnd: row.startOffset + 1 + row.span,
                      borderColor: `${row.color}30`,
                      backgroundColor: `${row.color}15`
                    }}
                  >
                    {/* Progress Fill inside Gantt Bar */}
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${row.progress}%`,
                        backgroundColor: row.color
                      }}
                    />

                    {/* Progress percentage overlay text */}
                    <span className="absolute inset-0 flex items-center justify-center text-[9px] font-black text-slate-700 dark:text-slate-200 mix-blend-difference">
                      {row.progress}% {isMilestone && '◆'}
                    </span>
                  </div>

                  {/* Milestone Marker flag */}
                  {isMilestone && row.targetDate && (
                    <div
                      className="absolute w-3.5 h-3.5 bg-rose-500 rounded-xs rotate-45 border-2 border-white dark:border-[#030214] shadow-md animate-pulse-subtle"
                      style={{
                        left: `${(row.startOffset + row.span) * 14.28}%`,
                        zIndex: 20
                      }}
                      title={`Milestone: ${row.targetDate}`}
                    />
                  )}
                </div>
              </div>
            );
          })}

          {timelineRows.length === 0 && (
            <p className="text-xs font-bold text-slate-400 text-center py-12">
              {language === 'ar' ? 'لا توجد أهداف أو مشاريع جارية لرسم المخطط' : 'No active projects or goals to draw on roadmap'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
