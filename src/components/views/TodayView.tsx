import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { PremiumCard } from '../../design/components/PremiumCard';
import { PremiumButton } from '../../design/components/PremiumButton';
import { PremiumEmptyState } from '../../design/components/PremiumEmptyState';
import { ProgressBar } from '../ui/ProgressBar';
import { Badge } from '../ui/Badge';
import { storageService } from '../../services/storage';
import { Task } from '../../types';
import {
  CalendarDays,
  CheckCircle2,
  Circle,
  Timer,
  Plus,
  Award,
  Sun,
  Moon,
  Sparkles,
  RotateCcw,
  PlusCircle,
  ArrowUp,
  ArrowDown,
  Trash2,
  FileText,
  Lightbulb
} from 'lucide-react';

export const TodayView: React.FC = () => {
  const { tasks, assignments, exams, stats, openQuickCapture, setActiveTab } = useApp();
  const { t, language } = useLanguage();

  // Three refined workspaces within Today: Planning, Focus, and Review
  const [activeTabSub, setActiveTabSub] = useState<'planning' | 'focus_blocks' | 'review'>('planning');

  const todayStr = new Date().toISOString().split('T')[0];
  const formattedDate = new Date().toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  // Local state for Quick Notes capture inside Today
  const [quickNote, setQuickNote] = useState('');
  const [capturedNotes, setCapturedNotes] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('demagh_darsh_today_notes');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const handleSaveNote = () => {
    if (!quickNote.trim()) return;
    const updated = [quickNote, ...capturedNotes];
    setCapturedNotes(updated);
    localStorage.setItem('demagh_darsh_today_notes', JSON.stringify(updated));
    setQuickNote('');
  };

  const handleClearNote = (index: number) => {
    const updated = capturedNotes.filter((_, idx) => idx !== index);
    setCapturedNotes(updated);
    localStorage.setItem('demagh_darsh_today_notes', JSON.stringify(updated));
  };

  // Filter tasks for Today
  const [todayTasks, setTodayTasks] = useState<Task[]>([]);

  useEffect(() => {
    const filtered = tasks.filter((task) => !task.dueDate || task.dueDate.startsWith(todayStr));
    // Sort tasks primarily by priority (urgent -> high -> medium -> low)
    const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
    const sorted = [...filtered].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    setTodayTasks(sorted);
  }, [tasks, todayStr]);

  const handleToggleTaskStatus = (taskId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'completed' ? 'in_progress' : 'completed';
    storageService.updateTask(taskId, { status: nextStatus });
  };

  // Allow custom priority reordering / upgrading inside Today Workspace
  const handleElevatePriority = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const priorityMap: Record<string, 'urgent' | 'high' | 'medium' | 'low'> = {
      low: 'medium',
      medium: 'high',
      high: 'urgent',
      urgent: 'urgent'
    };
    const nextPriority = priorityMap[task.priority] || 'urgent';
    storageService.updateTask(taskId, { priority: nextPriority });
  };

  const handleDemotePriority = (taskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const priorityMap: Record<string, 'urgent' | 'high' | 'medium' | 'low'> = {
      urgent: 'high',
      high: 'medium',
      medium: 'low',
      low: 'low'
    };
    const nextPriority = priorityMap[task.priority] || 'low';
    storageService.updateTask(taskId, { priority: nextPriority });
  };

  const handleCarryOverTasks = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const remaining = todayTasks.filter((t) => t.status !== 'completed');
    remaining.forEach((task) => {
      storageService.updateTask(task.id, { dueDate: tomorrowStr });
    });
  };

  const todayAssignments = assignments.filter((a) => a.dueDate && a.dueDate.startsWith(todayStr));
  const todayExams = exams.filter((e) => e.date && e.date.startsWith(todayStr));

  const totalCount = todayTasks.length + todayAssignments.length + todayExams.length;
  const completedCount = todayTasks.filter((t) => t.status === 'completed').length + 
    todayAssignments.filter((a) => a.status === 'submitted').length;

  const completionPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <div className="space-y-6 pb-20 md:pb-10 animate-fadeIn max-w-7xl mx-auto">
      {/* Premium Hub Header */}
      <div className="p-6 md:p-8 rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 text-white border border-indigo-500/20 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 end-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <span className="px-2.5 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-black tracking-widest uppercase border border-indigo-500/30">
              {formattedDate}
            </span>
            <h1 className="text-2xl md:text-3xl font-black text-white flex items-center gap-3">
              <CalendarDays className="w-8 h-8 text-indigo-400" />
              <span>{language === 'ar' ? 'مساحة عمل اليوم الكاملة' : 'Today Workspace Portal'}</span>
            </h1>
            <p className="text-xs md:text-sm text-indigo-200/80 max-w-2xl">
              {language === 'ar'
                ? 'خطط ليومك، وسجل الملاحظات الفورية، وركز مع جلسات العمل العميق، وحلق بإنتاجيتك.'
                : 'Structure your morning plan, initiate focus block triggers, and review evening accomplishments.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <PremiumButton
              variant="primary"
              size="sm"
              onClick={openQuickCapture}
              icon={<Plus className="w-4 h-4" />}
            >
              {t.dashboard.quickCapture}
            </PremiumButton>
          </div>
        </div>
      </div>

      {/* Completion Indicator */}
      <PremiumCard variant="default" className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <span className="text-xs font-black text-slate-700 dark:text-slate-300 flex items-center gap-2 uppercase tracking-wide">
            <Sparkles className="w-4 h-4 text-amber-500" />
            {language === 'ar' ? 'مؤشر إنجاز وتقدم اليوم' : 'Daily Progress Completeness'}
          </span>
          <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
            {completedCount} / {totalCount} {language === 'ar' ? 'مكتمل' : 'completed'} ({completionPercent}%)
          </span>
        </div>
        <ProgressBar value={completionPercent} color="primary" />
      </PremiumCard>

      {/* Internal Today Workspace Tab Switcher */}
      <div className="flex items-center border-b border-slate-200 dark:border-slate-800 pb-px">
        <button
          onClick={() => setActiveTabSub('planning')}
          className={`pb-3 text-xs font-black px-4 border-b-2 transition-all flex items-center gap-1.5 ${
            activeTabSub === 'planning'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Sun className="w-4 h-4" />
          <span>{language === 'ar' ? 'خطة الصباح والأولويات' : '1. Morning Planning'}</span>
        </button>

        <button
          onClick={() => setActiveTabSub('focus_blocks')}
          className={`pb-3 text-xs font-black px-4 border-b-2 transition-all flex items-center gap-1.5 ${
            activeTabSub === 'focus_blocks'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Timer className="w-4 h-4" />
          <span>{language === 'ar' ? 'التركيز والتدوين السريع' : '2. Capture & Focus Blocks'}</span>
        </button>

        <button
          onClick={() => setActiveTabSub('review')}
          className={`pb-3 text-xs font-black px-4 border-b-2 transition-all flex items-center gap-1.5 ${
            activeTabSub === 'review'
              ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400'
              : 'border-transparent text-slate-400 hover:text-slate-600'
          }`}
        >
          <Moon className="w-4 h-4" />
          <span>{language === 'ar' ? 'حصاد المساء والمستقبل' : '3. Evening Review'}</span>
        </button>
      </div>

      {/* Sub-workspace contents */}
      {activeTabSub === 'planning' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Priorities List with Drag-like elevation controls */}
          <div className="lg:col-span-2 space-y-4">
            <PremiumCard variant="default">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
                <h3 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-500" />
                  <span>{language === 'ar' ? 'أولويات اليوم المرتبة' : 'Today’s Custom Prioritization'}</span>
                </h3>
                <span className="text-xs text-slate-400 font-bold">
                  {todayTasks.length} {language === 'ar' ? 'مهام مفلترة' : 'tasks'}
                </span>
              </div>

              {todayTasks.length === 0 ? (
                <PremiumEmptyState
                  type="tasks"
                  onAction={openQuickCapture}
                  actionLabel={language === 'ar' ? 'إضافة مهمة أولى' : 'Create First Task'}
                />
              ) : (
                <div className="space-y-3">
                  {todayTasks.map((t) => {
                    const isDone = t.status === 'completed';
                    return (
                      <div
                        key={t.id}
                        className="p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800/60 bg-slate-50/40 dark:bg-slate-900/40 flex items-center justify-between gap-4 transition-all hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <button
                            onClick={() => handleToggleTaskStatus(t.id, t.status)}
                            className={`w-5.5 h-5.5 rounded-lg border flex items-center justify-center shrink-0 transition-all ${
                              isDone ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-slate-300 dark:border-slate-700 hover:border-indigo-500'
                            }`}
                          >
                            {isDone && <CheckCircle2 className="w-4 h-4" />}
                          </button>

                          <div className="truncate">
                            <span className={`text-xs md:text-sm font-bold block truncate ${isDone ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                              {t.title}
                            </span>
                            {t.description && (
                              <span className="text-[10px] text-slate-400 truncate block mt-0.5">{t.description}</span>
                            )}
                          </div>
                        </div>

                        {/* Priority elevation and actions controls */}
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant={t.priority === 'urgent' ? 'danger' : t.priority === 'high' ? 'warning' : 'default'} size="sm">
                            {t.priority}
                          </Badge>

                          <div className="flex items-center border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden bg-white dark:bg-slate-900">
                            <button
                              onClick={() => handleElevatePriority(t.id)}
                              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-indigo-600 transition-colors"
                              title="Elevate Priority"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDemotePriority(t.id)}
                              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-indigo-600 transition-colors"
                              title="Demote Priority"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </PremiumCard>
          </div>

          {/* Planning suggestions side panel */}
          <div className="space-y-4">
            <PremiumCard variant="ai" className="p-5">
              <span className="text-xs font-black uppercase text-indigo-700 dark:text-indigo-400 tracking-wider flex items-center gap-1.5 mb-2">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                {language === 'ar' ? 'إرشاد التخطيط الذكي' : 'Serene Planning Guide'}
              </span>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-semibold">
                {language === 'ar'
                  ? 'رتب مهامك العاجلة في الأعلى بالضغط على الأسهم المخصصة. تجنب وضع أكثر من 3 مهام عاجلة في يوم واحد لحماية طاقتك الذهنية.'
                  : 'Limit yourself to 3 core priorities per day. Use the elevate arrows next to any task to push it to high/urgent focus list.'}
              </p>
            </PremiumCard>

            <PremiumCard variant="default" className="p-5 space-y-4">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider border-b border-slate-100 dark:border-slate-800 pb-2">
                {language === 'ar' ? 'المستوى ومكافآت اليوم' : 'Today’s Streak Status'}
              </h4>
              <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <span className="text-2xl">🔥</span>
                  <div>
                    <span className="text-xs font-black block text-slate-800 dark:text-slate-200">{stats.streakDays} {language === 'ar' ? 'أيام' : 'days streak'}</span>
                    <span className="text-[10px] font-bold text-slate-400">{language === 'ar' ? 'حافظ على استمرارك' : 'Keep up the momentum'}</span>
                  </div>
                </div>
                <Badge variant="success" size="sm">Level {stats.level}</Badge>
              </div>
            </PremiumCard>
          </div>
        </div>
      )}

      {/* Focus & Quick Capture Notes side-by-side view */}
      {activeTabSub === 'focus_blocks' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Focused timers, assignments, and exams */}
          <div className="lg:col-span-7 space-y-6">
            <PremiumCard variant="ai" className="p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-indigo-100 dark:border-indigo-900/40 pb-3">
                <Badge variant="primary" size="sm">Pomodoro Mode</Badge>
                <Timer className="w-5 h-5 text-indigo-500" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-black text-slate-900 dark:text-slate-100">{language === 'ar' ? 'بومودورو درش الذكي' : 'Serene Workspace Timer'}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                  {language === 'ar' ? 'جلسة دراسة متواصلة لمدة 25 دقيقة لحصد نقاط XP.' : 'Stay fully offline-focused for 25 minutes to lock in cognitive rewards.'}
                </p>
              </div>
              <PremiumButton
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => setActiveTab('focus')}
              >
                {language === 'ar' ? 'الانتقال إلى محرك التركيز الكامل' : 'Open Focus Engine'}
              </PremiumButton>
            </PremiumCard>

            {/* Assignments & Exams card */}
            {(todayAssignments.length > 0 || todayExams.length > 0) && (
              <PremiumCard variant="default" className="space-y-4 p-5">
                <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <Award className="w-4 h-4 text-indigo-500" />
                  <span>{language === 'ar' ? 'الالتزامات المطلوبة اليوم' : 'Active Deadlines & Exams Today'}</span>
                </h4>
                <div className="space-y-3">
                  {todayAssignments.map(a => (
                    <div key={a.id} className="p-3.5 bg-slate-50 dark:bg-slate-900 border border-slate-200/60 rounded-xl flex items-center justify-between">
                      <span className="text-xs font-black text-slate-800 dark:text-slate-200">{a.title}</span>
                      <Badge variant="warning" size="sm">{language === 'ar' ? 'واجب اليوم' : 'Due Today'}</Badge>
                    </div>
                  ))}
                  {todayExams.map(e => (
                    <div key={e.id} className="p-3.5 bg-rose-500/5 border border-rose-500/10 rounded-xl flex items-center justify-between">
                      <span className="text-xs font-black text-rose-600 dark:text-rose-400">{e.title}</span>
                      <Badge variant="danger" size="sm">{language === 'ar' ? 'امتحان اليوم' : 'Exam Today'}</Badge>
                    </div>
                  ))}
                </div>
              </PremiumCard>
            )}
          </div>

          {/* Right Column: Quick Notes scratchpad for fast thinking */}
          <div className="lg:col-span-5 space-y-4">
            <PremiumCard variant="default" className="p-5 space-y-4">
              <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
                <FileText className="w-4 h-4 text-indigo-500" />
                <span>{language === 'ar' ? 'مذكرة الكتابة السريعة لليوم' : 'Today’s Quick Captures'}</span>
              </h4>

              <div className="space-y-3">
                <textarea
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                  placeholder={language === 'ar' ? 'اكتب ملاحظة أو خاطرة سريعة تخشى نسيانها...' : 'Capture a thought, formula, or fast idea here...'}
                  className="w-full h-24 p-3 border border-slate-200 dark:border-slate-800 rounded-2xl text-xs bg-slate-50/50 dark:bg-slate-950/20 focus:outline-hidden focus:border-indigo-500 font-semibold text-slate-800 dark:text-slate-100"
                />
                <PremiumButton
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={handleSaveNote}
                  icon={<PlusCircle className="w-4 h-4 text-indigo-500" />}
                >
                  {language === 'ar' ? 'حفظ الملاحظة' : 'Save Captured Note'}
                </PremiumButton>
              </div>

              {capturedNotes.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {capturedNotes.map((note, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2.5">
                      <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed font-semibold flex-1">
                        {note}
                      </p>
                      <button
                        onClick={() => handleClearNote(idx)}
                        className="p-1 rounded-md text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </PremiumCard>
          </div>
        </div>
      )}

      {/* Evening Review, Accomplishments and Preview */}
      {activeTabSub === 'review' && (
        <div className="space-y-6">
          <PremiumCard variant="default" className="p-6 bg-linear-to-r from-slate-900 to-indigo-950 text-white border border-indigo-800/40 rounded-3xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-black flex items-center gap-2">
                  <Moon className="w-5 h-5 text-indigo-400" />
                  <span>{language === 'ar' ? 'حصاد اليوم والمراجعة الهادئة' : 'Evening Harvest Review'}</span>
                </h3>
                <p className="text-xs text-indigo-200/80 mt-1">
                  {language === 'ar'
                    ? 'أغلق يومك بسلام. انقل المهام غير المنجزة إلى يوم غد لتبدأ الغد بصفاء تام.'
                    : 'Unload your mind. Push unfinished tasks to tomorrow so you can switch off completely.'}
                </p>
              </div>

              {todayTasks.filter(t => t.status !== 'completed').length > 0 && (
                <PremiumButton
                  variant="secondary"
                  size="sm"
                  onClick={handleCarryOverTasks}
                  icon={<RotateCcw className="w-4 h-4" />}
                  className="bg-white/10 text-white hover:bg-white/20 border-white/10"
                >
                  {language === 'ar' ? 'ترحيل غير المنجز للغد' : 'Postpone Remainder'}
                </PremiumButton>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Completed items lists */}
              <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-slate-100 space-y-3">
                <span className="text-xs font-black text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  {language === 'ar' ? 'الحصاد المكتمل اليوم' : 'Daily Harvest'}
                </span>
                <div className="space-y-2">
                  {todayTasks.filter(t => t.status === 'completed').length === 0 ? (
                    <span className="text-xs text-slate-400 block">{language === 'ar' ? 'لم تنجز مهام بعد اليوم.' : 'No tasks accomplished today.'}</span>
                  ) : (
                    todayTasks.filter(t => t.status === 'completed').map(t => (
                      <div key={t.id} className="text-xs text-slate-200 flex items-center gap-2 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                        <span className="line-through truncate">{t.title}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Remainder list */}
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-slate-100 space-y-3">
                <span className="text-xs font-black text-amber-400 flex items-center gap-2">
                  <Circle className="w-4 h-4" />
                  {language === 'ar' ? 'المهام المعلقة' : 'Pending Items'}
                </span>
                <div className="space-y-2">
                  {todayTasks.filter(t => t.status !== 'completed').length === 0 ? (
                    <span className="text-xs text-emerald-300 font-black block">🎉 {language === 'ar' ? 'رائع! أنجزت كافة مهام اليوم!' : 'Outstanding! You completed everything!'}</span>
                  ) : (
                    todayTasks.filter(t => t.status !== 'completed').map(t => (
                      <div key={t.id} className="text-xs text-slate-200 flex items-center gap-2 font-semibold">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" />
                        <span className="truncate">{t.title}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </PremiumCard>

          {/* Tomorrow preview card */}
          <PremiumCard variant="default" className="p-5 space-y-3">
            <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-2">
              <CalendarDays className="w-4 h-4 text-indigo-500" />
              <span>{language === 'ar' ? 'معاينة الغد المقترحة' : 'Tomorrow Preview Blueprint'}</span>
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-semibold">
              {language === 'ar'
                ? 'استناداً إلى نظامك، لديك غداً 4 مهام مجدولة وتكليف دراسي واحد قادم. نوصي بتخصيص الصباح للمراجعة المبكرة.'
                : 'Based on active items, tomorrow you will inherit carried-over items and have 1 assignment countdown. Good sleep is recommended.'}
            </p>
          </PremiumCard>
        </div>
      )}
    </div>
  );
};
