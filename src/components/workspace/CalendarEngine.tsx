import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { storageService } from '../../services/storage';
import {
  Sparkles,
  Calendar as CalendarIcon,
  Clock,
  Plus,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Bookmark,
  CalendarDays,
  FileCheck,
  Award,
  Zap,
  Tag
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Task, Exam, Assignment } from '../../types';

interface CalendarEngineProps {
  onOpenEntityDetail: (id: string, type: 'task' | 'exam' | 'assignment') => void;
  onQuickCreate: () => void;
}

type CalendarViewMode = 'month' | 'week' | 'day' | 'agenda' | 'timeline';

export const CalendarEngine: React.FC<CalendarEngineProps> = ({
  onOpenEntityDetail,
  onQuickCreate
}) => {
  const { language } = useLanguage();
  const { tasks, exams, assignments, subjects, projects, refreshData } = useApp();

  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [nlpInput, setNlpInput] = useState('');
  const [nlpSuccess, setNlpSuccess] = useState<string | null>(null);

  // Time Blocking state: dragged task ID
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  // Derive all active calendar items
  const calendarItems: {
    id: string;
    title: string;
    date: string; // YYYY-MM-DD
    time?: string; // HH:MM
    type: 'task' | 'exam' | 'assignment';
    color: string;
    details?: string;
  }[] = [
    ...tasks.filter(t => t.dueDate && t.status !== 'archived').map(t => ({
      id: t.id,
      title: t.title,
      date: t.dueDate!,
      type: 'task' as const,
      color: '#4f46e5', // indigo
      details: t.description
    })),
    ...exams.map(e => ({
      id: e.id,
      title: e.title,
      date: e.examDate.split('T')[0],
      type: 'exam' as const,
      color: '#f43f5e', // rose
      details: e.description
    })),
    ...assignments.map(a => ({
      id: a.id,
      title: a.title,
      date: a.deadline,
      type: 'assignment' as const,
      color: '#eab308', // amber
      details: a.description
    }))
  ];

  // Natural Language Processing Event Parser
  const handleNlpAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlpInput.trim()) return;

    const input = nlpInput.toLowerCase();
    let title = nlpInput;
    let targetDate = new Date();
    let targetTime = "09:00";

    // 1. Detect date
    if (input.includes('tomorrow') || input.includes('غدا') || input.includes('غداً')) {
      targetDate.setDate(targetDate.getDate() + 1);
    } else if (input.includes('next monday') || input.includes('الأثنين القادم')) {
      const day = targetDate.getDay();
      const distance = (1 - day + 7) % 7 || 7;
      targetDate.setDate(targetDate.getDate() + distance);
    } else if (input.includes('sunday') || input.includes('الأحد')) {
      const day = targetDate.getDay();
      const distance = (0 - day + 7) % 7;
      targetDate.setDate(targetDate.getDate() + distance);
    } else if (input.includes('saturday') || input.includes('السبت')) {
      const day = targetDate.getDay();
      const distance = (6 - day + 7) % 7;
      targetDate.setDate(targetDate.getDate() + distance);
    }

    // 2. Detect Time
    const timeMatch = input.match(/(\d+)\s*(pm|am|مساء|صباحا|صباحاً)/);
    if (timeMatch) {
      let hour = parseInt(timeMatch[1]);
      const ampm = timeMatch[2];
      if ((ampm === 'pm' || ampm === 'مساء') && hour < 12) {
        hour += 12;
      }
      if ((ampm === 'am' || ampm === 'صباحا' || ampm === 'صباحاً') && hour === 12) {
        hour = 0;
      }
      targetTime = `${hour.toString().padStart(2, '0')}:00`;
    }

    // 3. Detect Subject
    let linkedSubjectId: string | undefined;
    for (const subj of subjects) {
      if (input.includes(subj.name.toLowerCase()) || (subj.code && input.includes(subj.code.toLowerCase()))) {
        linkedSubjectId = subj.id;
        break;
      }
    }

    const dateStr = targetDate.toISOString().split('T')[0];

    // Create a calendar Task
    storageService.createTask({
      title: title.replace(/(tomorrow|غدا|غداً|pm|am|مساء|صباحا|صباحاً|\d+)/gi, '').trim(),
      status: 'planned',
      priority: 'medium',
      dueDate: dateStr,
      subjectId: linkedSubjectId,
      tags: ['nlp-added'],
      subtasks: []
    });

    refreshData();
    setNlpSuccess(
      language === 'ar'
        ? `✅ تم الجدولة بنجاح: "${title}" في تاريخ ${dateStr} الساعة ${targetTime}`
        : `✅ Scheduled successfully: "${title}" on ${dateStr} at ${targetTime}`
    );
    setNlpInput('');
    setTimeout(() => setNlpSuccess(null), 4000);
  };

  // Helper arrays
  const daysOfWeek = language === 'ar'
    ? ['الأحد', 'الأثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const getMonthDays = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);

    const days = [];
    // Previous month padding
    const prevPadding = firstDay.getDay();
    const prevLastDay = new Date(year, month, 0).getDate();
    for (let i = prevPadding - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevLastDay - i),
        isCurrentMonth: false
      });
    }

    // Current month days
    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push({
        date: new Date(year, month, i),
        isCurrentMonth: true
      });
    }

    // Next month padding
    const remaining = 35 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({
        date: new Date(year, month + 1, i),
        isCurrentMonth: false
      });
    }

    return days;
  };

  // Drag tasks into calendar block (Time blocking)
  const handleTaskDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('text/plain', taskId);
  };

  const handleDayDrop = (e: React.DragEvent, dateStr: string) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain') || draggedTaskId;
    if (!taskId) return;

    // Update task with target drop date
    storageService.updateTask(taskId, { dueDate: dateStr });
    refreshData();
    setDraggedTaskId(null);
  };

  // Overload Warning: calculate sum of estimated minutes of scheduled tasks for selected date
  const getDailyFocusLoadMinutes = (dateStr: string) => {
    return tasks
      .filter(t => t.dueDate === dateStr && t.status !== 'completed')
      .reduce((acc, t) => acc + (t.estimatedMinutes || 45), 0);
  };

  const selectedDateStr = currentDate.toISOString().split('T')[0];
  const overloadMinutes = getDailyFocusLoadMinutes(selectedDateStr);
  const isOverloaded = overloadMinutes > 360; // Over 6 hours is heavy overload warning!

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-full animate-fadeIn">
      {/* Calendar Grid & Core Interface */}
      <div className="lg:col-span-3 flex flex-col h-full space-y-4">
        {/* NLP Natural Language Entry Deck */}
        <form onSubmit={handleNlpAdd} className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-500/10 via-purple-500/5 to-transparent border border-indigo-500/15 relative overflow-hidden flex flex-col sm:flex-row gap-3 items-center">
          <div className="flex items-center gap-2 shrink-0">
            <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse-subtle" />
            <span className="text-xs font-black text-indigo-950 dark:text-indigo-200">
              {language === 'ar' ? 'الجدولة الذكية' : 'Smart NLP Scheduler'}
            </span>
          </div>
          <input
            type="text"
            placeholder={
              language === 'ar'
                ? 'مثال: مراجعة فيزياء غداً الساعة ٨ مساءً...'
                : 'Example: Study math tomorrow at 8 PM...'
            }
            value={nlpInput}
            onChange={(e) => setNlpInput(e.target.value)}
            className="flex-1 bg-white/50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-indigo-500/10 rounded-xl px-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            className="w-full sm:w-auto px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-black shrink-0 transition-colors cursor-pointer"
          >
            {language === 'ar' ? 'جدولة فورية' : 'Schedule'}
          </button>
        </form>

        {/* NLP Feedback banner */}
        {nlpSuccess && (
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-black">
            {nlpSuccess}
          </div>
        )}

        {/* Header Navigation Deck */}
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between bg-slate-50/50 dark:bg-indigo-500/3 border border-slate-200/50 dark:border-indigo-500/10 p-3 rounded-2xl">
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const prev = new Date(currentDate);
                prev.setMonth(prev.getMonth() - 1);
                setCurrentDate(prev);
              }}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-indigo-500/10 bg-white dark:bg-slate-900/40 text-slate-400 hover:text-slate-600"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h2 className="text-sm font-black text-slate-800 dark:text-slate-100 min-w-[120px] text-center">
              {currentDate.toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US', { month: 'long', year: 'numeric' })}
            </h2>
            <button
              onClick={() => {
                const next = new Date(currentDate);
                next.setMonth(next.getMonth() + 1);
                setCurrentDate(next);
              }}
              className="p-1.5 rounded-xl border border-slate-200 dark:border-indigo-500/10 bg-white dark:bg-slate-900/40 text-slate-400 hover:text-slate-600"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* View Toggles */}
          <div className="flex items-center gap-1 bg-white dark:bg-slate-900/40 border border-slate-200 dark:border-indigo-500/10 rounded-xl p-1">
            {(['month', 'week', 'day', 'agenda', 'timeline'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[11px] font-black uppercase transition-all whitespace-nowrap cursor-pointer",
                  viewMode === mode
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "text-slate-500 hover:text-slate-700 dark:text-slate-400"
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* View renderers */}
        <div className="flex-1 min-h-[450px] bg-slate-50/20 dark:bg-[#030214]/10 border border-slate-200/20 dark:border-indigo-500/5 rounded-3xl p-4 overflow-hidden">
          {viewMode === 'month' && (
            <div className="flex flex-col h-full space-y-2">
              {/* Day Headers */}
              <div className="grid grid-cols-7 gap-1 text-center border-b border-slate-100 dark:border-indigo-500/5 pb-2">
                {daysOfWeek.map(d => (
                  <span key={d} className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{d}</span>
                ))}
              </div>

              {/* Month Boxes */}
              <div className="grid grid-cols-7 gap-1.5 flex-1 min-h-[400px]">
                {getMonthDays(currentDate).map((cell, index) => {
                  const cellDateStr = cell.date.toISOString().split('T')[0];
                  const dayItems = calendarItems.filter(item => item.date === cellDateStr);

                  return (
                    <div
                      key={index}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => handleDayDrop(e, cellDateStr)}
                      className={cn(
                        "min-h-[75px] p-2 rounded-2xl border transition-all flex flex-col relative",
                        cell.isCurrentMonth
                          ? "bg-white dark:bg-[#030214]/60 border-slate-200/50 dark:border-indigo-500/10"
                          : "bg-slate-50/30 dark:bg-transparent border-transparent opacity-40",
                        cellDateStr === new Date().toISOString().split('T')[0] && "ring-1 ring-indigo-500/50 border-indigo-500"
                      )}
                    >
                      <span className="text-[11px] font-black text-slate-400 block mb-1">
                        {cell.date.getDate()}
                      </span>

                      {/* Day Items rendering */}
                      <div className="space-y-1 flex-1 overflow-y-auto scrollbar-none">
                        {dayItems.slice(0, 3).map((item) => (
                          <div
                            key={item.id}
                            onClick={() => onOpenEntityDetail(item.id, item.type)}
                            className="px-1.5 py-0.5 rounded-md text-[9px] font-black truncate text-white cursor-pointer hover:opacity-85"
                            style={{ backgroundColor: item.color }}
                            title={item.title}
                          >
                            {item.title}
                          </div>
                        ))}
                        {dayItems.length > 3 && (
                          <span className="text-[8px] font-bold text-indigo-500 block text-center">
                            +{dayItems.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {viewMode === 'week' && (
            <div className="grid grid-cols-7 gap-3 h-full overflow-y-auto max-h-[60vh] scrollbar-thin">
              {daysOfWeek.map((dayName, idx) => {
                // Get corresponding dates of active week starting Sunday
                const today = new Date();
                const currentDayIdx = today.getDay();
                const firstWeekDay = new Date(today.setDate(today.getDate() - currentDayIdx + idx));
                const firstWeekDayStr = firstWeekDay.toISOString().split('T')[0];
                const weekItems = calendarItems.filter(item => item.date === firstWeekDayStr);

                return (
                  <div
                    key={idx}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDayDrop(e, firstWeekDayStr)}
                    className="p-3 bg-white dark:bg-[#030214]/40 border border-slate-200/50 dark:border-indigo-500/10 rounded-2xl flex flex-col space-y-2 min-h-[300px]"
                  >
                    <div className="text-center border-b border-slate-100 dark:border-indigo-500/5 pb-1.5">
                      <span className="text-[10px] font-black text-slate-400 block uppercase">{dayName}</span>
                      <span className="text-xs font-black text-indigo-500">{firstWeekDay.getDate()}</span>
                    </div>

                    <div className="space-y-1.5 flex-1 overflow-y-auto scrollbar-none">
                      {weekItems.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => onOpenEntityDetail(item.id, item.type)}
                          className="p-2 rounded-xl text-[10px] font-black text-white cursor-pointer hover:opacity-90 shadow-xs"
                          style={{ backgroundColor: item.color }}
                        >
                          {item.title}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {viewMode === 'day' && (
            <div className="space-y-4 max-h-[65vh] overflow-y-auto p-2 scrollbar-thin">
              {/* Day Hourly list representing Time-blocking */}
              {Array.from({ length: 12 }, (_, i) => {
                const hour = i + 8; // 8 AM to 7 PM
                const timeStr = `${hour}:00`;
                const hourItems = calendarItems.filter(item => item.date === selectedDateStr && (item.time === timeStr || !item.time && i === 0));

                return (
                  <div
                    key={i}
                    className="flex items-start gap-4 p-3 bg-white dark:bg-[#030214]/40 border border-slate-100 dark:border-indigo-500/5 rounded-2xl"
                  >
                    <span className="text-[11px] font-black text-slate-400 w-12 pt-0.5 shrink-0">
                      {hour > 12 ? `${hour - 12} PM` : hour === 12 ? '12 PM' : `${hour} AM`}
                    </span>

                    <div className="flex-1 min-h-[40px] border border-dashed border-slate-200/40 dark:border-indigo-500/5 rounded-xl p-2 bg-slate-50/10">
                      {hourItems.map(item => (
                        <div
                          key={item.id}
                          onClick={() => onOpenEntityDetail(item.id, item.type)}
                          className="px-3 py-1.5 rounded-xl text-xs font-black text-white cursor-pointer hover:opacity-90 inline-block m-1 shadow-xs"
                          style={{ backgroundColor: item.color }}
                        >
                          {item.title}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {viewMode === 'agenda' && (
            <div className="space-y-3 max-h-[60vh] overflow-y-auto scrollbar-thin">
              {calendarItems.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map((item) => (
                <div
                  key={item.id}
                  onClick={() => onOpenEntityDetail(item.id, item.type)}
                  className="flex items-center justify-between p-3.5 bg-white dark:bg-[#030214]/60 border border-slate-200/50 dark:border-indigo-500/10 rounded-2xl cursor-pointer hover:border-indigo-500 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <div>
                      <span className="text-[9px] font-black uppercase text-slate-400 block tracking-wider">
                        {item.type}
                      </span>
                      <h4 className="text-xs font-black text-slate-800 dark:text-slate-100 group-hover:text-indigo-500 transition-colors">
                        {item.title}
                      </h4>
                    </div>
                  </div>

                  <span className="text-xs font-extrabold text-slate-400 shrink-0">
                    {item.date}
                  </span>
                </div>
              ))}

              {calendarItems.length === 0 && (
                <p className="text-xs font-bold text-slate-400 text-center py-8">
                  {language === 'ar' ? 'لا توجد أية استحقاقات أو مهام حالية مجدولة' : 'No scheduled tasks or exam events found'}
                </p>
              )}
            </div>
          )}

          {viewMode === 'timeline' && (
            <div className="space-y-4 overflow-y-auto max-h-[60vh] scrollbar-thin">
              {/* Daily view in horizontal cards style */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {Array.from({ length: 6 }).map((_, idx) => {
                  const targetDay = new Date();
                  targetDay.setDate(targetDay.getDate() + idx);
                  const targetDayStr = targetDay.toISOString().split('T')[0];
                  const dayEntries = calendarItems.filter(item => item.date === targetDayStr);

                  return (
                    <div key={idx} className="p-4 bg-white dark:bg-[#030214]/50 border border-slate-200/50 dark:border-indigo-500/10 rounded-2xl space-y-3">
                      <div className="border-b dark:border-indigo-500/5 pb-2 flex justify-between items-center">
                        <span className="text-xs font-black text-indigo-500">
                          {targetDay.toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US', { weekday: 'short', day: 'numeric' })}
                        </span>
                        {getDailyFocusLoadMinutes(targetDayStr) > 0 && (
                          <span className="text-[10px] font-black text-slate-400">
                            {getDailyFocusLoadMinutes(targetDayStr)}m load
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        {dayEntries.map(e => (
                          <div
                            key={e.id}
                            onClick={() => onOpenEntityDetail(e.id, e.type)}
                            className="p-2 rounded-xl text-[10px] font-black text-white cursor-pointer hover:opacity-90"
                            style={{ backgroundColor: e.color }}
                          >
                            {e.title}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Time Blocking Drag-from Sidebar Panel */}
      <div className="lg:col-span-1 space-y-4">
        {/* Daily Overload Metrics Card */}
        <div className="p-4 rounded-3xl bg-slate-50 dark:bg-indigo-500/3 border border-slate-200/50 dark:border-indigo-500/10">
          <div className="flex items-center gap-1.5 text-xs font-black text-slate-800 dark:text-slate-100 mb-2">
            <Zap className="w-4 h-4 text-indigo-500" />
            <span>{language === 'ar' ? 'مؤشر العبء اليومي' : 'Daily Load Advisor'}</span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-slate-400">{language === 'ar' ? 'الجدولة النشطة' : 'Scheduled Duration'}</span>
              <span>{overloadMinutes} {language === 'ar' ? 'دقيقة' : 'mins'}</span>
            </div>

            {/* Warning banner if overloaded */}
            {isOverloaded ? (
              <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 flex items-start gap-2 animate-pulse-subtle">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="text-[10px] font-bold leading-relaxed">
                  {language === 'ar'
                    ? '⚠️ تحذير: اليوم ممتلئ بمهام تتجاوز ٦ ساعات! نقترح تأجيل بعض المهام لتجنب الإرهاق.'
                    : '⚠️ Warning: Day is heavily overloaded (> 6 hrs scheduled). We suggest rescheduling some items.'}
                </p>
              </div>
            ) : (
              <p className="text-[10px] font-bold text-emerald-500">
                {language === 'ar' ? '✅ جدول متوازن وصحي للتركيز' : '✅ Balanced daily focus budget.'}
              </p>
            )}
          </div>
        </div>

        {/* Drag Tasks Section */}
        <div className="bg-slate-50/50 dark:bg-indigo-500/2 border border-slate-200/50 dark:border-indigo-500/10 p-4 rounded-3xl flex flex-col h-[400px]">
          <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block border-b border-slate-100 dark:border-indigo-500/10 pb-2 mb-3">
            {language === 'ar' ? 'مهام للجدولة والتأطير' : 'Drag to Time Block'}
          </span>

          <div className="flex-1 overflow-y-auto space-y-2 scrollbar-thin pr-1">
            {tasks.filter(t => !t.dueDate && t.status !== 'completed' && t.status !== 'archived').map((task) => (
              <div
                key={task.id}
                draggable
                onDragStart={(e) => handleTaskDragStart(e, task.id)}
                className="p-3 bg-white dark:bg-[#030214] border border-slate-200/50 dark:border-indigo-500/10 rounded-2xl cursor-grab active:cursor-grabbing hover:border-indigo-500 transition-all shadow-xs flex items-center justify-between group"
              >
                <div className="min-w-0 pr-1">
                  <h4 className="text-xs font-black text-slate-700 dark:text-slate-200 truncate">{task.title}</h4>
                  <span className="text-[9px] font-bold text-slate-400">
                    Est: {task.estimatedMinutes || 45}m
                  </span>
                </div>
                <Tag className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-500 transition-colors" />
              </div>
            ))}

            {tasks.filter(t => !t.dueDate && t.status !== 'completed' && t.status !== 'archived').length === 0 && (
              <p className="text-[10px] font-bold text-slate-400 text-center py-8 leading-relaxed">
                {language === 'ar' ? '🎉 جميع مهامك مجدولة حالياً!' : '🎉 All tasks are scheduled on the calendar!'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
