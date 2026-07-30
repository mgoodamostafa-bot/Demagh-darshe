import React from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { motion } from 'motion/react';
import {
  Sparkles,
  Calendar,
  Zap,
  TrendingUp,
  Award,
  Plus,
  BookOpen,
  ArrowRight,
  BookMarked
} from 'lucide-react';
import { cn } from '../../lib/utils';

interface WorkspaceContextPanelProps {
  onOpenQuickCreate: (type: 'task' | 'project' | 'goal' | 'subject' | 'assignment' | 'exam' | 'note') => void;
  onNavigateEntity: (id: string, type: 'task' | 'project' | 'goal' | 'subject' | 'assignment' | 'exam') => void;
  isOpen: boolean;
  onToggle: () => void;
}

export const WorkspaceContextPanel: React.FC<WorkspaceContextPanelProps> = ({
  onOpenQuickCreate,
  onNavigateEntity,
  isOpen,
  onToggle
}) => {
  const { language } = useLanguage();
  const {
    tasks,
    projects,
    goals,
    exams,
    assignments,
    setActiveTab,
    stats
  } = useApp();

  // Find critical items
  const highPriorityTasks = tasks.filter(t => (t.priority === 'urgent' || t.priority === 'high') && t.status !== 'completed').slice(0, 3);
  const activeProjects = projects.filter(p => p.status === 'active').slice(0, 2);
  const urgentExams = exams.filter(e => e.status !== 'completed').slice(0, 2);
  const pendingAssignments = assignments.filter(a => a.status !== 'completed').slice(0, 2);

  // Dynamic AI advice
  const getWorkspaceOverviewAdvice = () => {
    const urgentTaskCount = tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed').length;
    const activeExamCount = exams.filter(e => e.status !== 'completed').length;

    if (urgentTaskCount > 0) {
      return language === 'ar'
        ? `🚨 تنبيه الذكاء الاصطناعي: لديك ${urgentTaskCount} مهام عاجلة جداً اليوم. نوصي بجدولة المهام في الرزنامة فوراً للبدء بأقصى تركيز.`
        : `🚨 AI Action Alert: You have ${urgentTaskCount} urgent tasks pending. We recommend blocking out time in your calendar for them immediately.`;
    }
    if (activeExamCount > 0) {
      return language === 'ar'
        ? `🎓 دراسة ذكية: متبقي لك امتحانات دراسية نشطة. ننصح بالانتقال للسبورة البيضاء لرسم خريطة ذهنية سريعة للمقرر وتثبيت المفاهيم.`
        : `🎓 Smart Prep: Active exams detected. Try spawning an AI Mind Map on the Whiteboard to visually map out difficult chapters.`;
    }
    return language === 'ar'
      ? `✨ يوم ممتاز! مؤشر تركيزك الحالي مستقر عند ${stats.productivityScore}%. يمكنك كتابة ملاحظة معرفية جديدة لزيادة مستواك الدراسي.`
      : `✨ Looking strong! Your current focus rating is stable at ${stats.productivityScore}%. Consider writing a new second brain note to level up.`;
  };

  return (
    <div className="relative shrink-0 flex h-full">
      {/* Toggle button */}
      <button
        onClick={onToggle}
        className={cn(
          "absolute top-1/2 -translate-y-1/2 z-30 w-5 h-16 bg-white dark:bg-[#0a082b] border border-slate-200 dark:border-indigo-500/15 rounded-lg flex items-center justify-center cursor-pointer shadow-xs pointer-events-auto hover:bg-slate-50 dark:hover:bg-indigo-500/5 transition-all text-slate-400 hover:text-slate-600 dark:hover:text-indigo-400",
          language === 'ar' ? "-right-2.5" : "-left-2.5"
        )}
      >
        <span className="text-[10px] font-black tracking-tighter leading-none select-none">
          {isOpen ? (language === 'ar' ? '▶' : '▶') : (language === 'ar' ? '◀' : '◀')}
        </span>
      </button>

      {/* Main Panel Content */}
      <motion.div
        animate={{ width: isOpen ? 320 : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ type: 'spring', damping: 20, stiffness: 220 }}
        className="h-full bg-white/40 dark:bg-[#0a082b]/10 backdrop-blur-md border-l border-slate-200/40 dark:border-indigo-500/10 flex flex-col overflow-hidden pointer-events-auto"
      >
        <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-thin w-[320px]">
          {/* Header */}
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 dark:border-indigo-500/5">
            <Zap className="w-4 h-4 text-indigo-500" />
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
              {language === 'ar' ? 'الذكاء السياقي' : 'Context Intelligence'}
            </h3>
          </div>

          {/* AI Advisor widget */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-indigo-950/60 via-[#0a082b] to-purple-950/50 border border-purple-500/20 text-white relative overflow-hidden shadow-xs">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl pointer-events-none" />
            <div className="flex items-center gap-1.5 text-[11px] font-black text-purple-300 uppercase tracking-wider mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse-subtle" />
              <span>{language === 'ar' ? 'مستشار درش' : 'Darsh AI Advisor'}</span>
            </div>
            <p className="text-[11px] font-bold leading-relaxed text-slate-200">
              {getWorkspaceOverviewAdvice()}
            </p>
          </div>

          {/* Fast Capture Shortcuts */}
          <div className="space-y-2">
            <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
              {language === 'ar' ? 'إنشاء فوري سريع' : 'Instant Quick Create'}
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                onClick={() => onOpenQuickCreate('task')}
                className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/40 dark:hover:bg-slate-800/40 border border-slate-100 dark:border-indigo-500/5 text-left text-[11px] font-extrabold transition-all hover:scale-[1.02]"
              >
                <Plus className="w-3.5 h-3.5 text-indigo-500" />
                <span>{language === 'ar' ? '+ مهمة جديدة' : '+ New Task'}</span>
              </button>
              <button
                onClick={() => onOpenQuickCreate('project')}
                className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/40 dark:hover:bg-slate-800/40 border border-slate-100 dark:border-indigo-500/5 text-left text-[11px] font-extrabold transition-all hover:scale-[1.02]"
              >
                <Plus className="w-3.5 h-3.5 text-purple-500" />
                <span>{language === 'ar' ? '+ مشروع جديد' : '+ Project'}</span>
              </button>
              <button
                onClick={() => onOpenQuickCreate('goal')}
                className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/40 dark:hover:bg-slate-800/40 border border-slate-100 dark:border-indigo-500/5 text-left text-[11px] font-extrabold transition-all hover:scale-[1.02]"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-500" />
                <span>{language === 'ar' ? '+ هدف جديد' : '+ Goal'}</span>
              </button>
              <button
                onClick={() => onOpenQuickCreate('note')}
                className="flex items-center gap-1.5 p-2 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/40 dark:hover:bg-slate-800/40 border border-slate-100 dark:border-indigo-500/5 text-left text-[11px] font-extrabold transition-all hover:scale-[1.02]"
              >
                <Plus className="w-3.5 h-3.5 text-teal-500" />
                <span>{language === 'ar' ? '+ ملاحظة سريعة' : '+ Note'}</span>
              </button>
            </div>
          </div>

          {/* Critical Deadlines list */}
          <div className="space-y-3">
            <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block border-b border-slate-100 dark:border-indigo-500/5 pb-1">
              {language === 'ar' ? 'الاستحقاقات القريبة الهامة' : 'Critical Deadlines'}
            </span>

            {/* Assignments */}
            {pendingAssignments.map(a => (
              <div
                key={a.id}
                onClick={() => onNavigateEntity(a.id, 'assignment')}
                className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/10 cursor-pointer hover:bg-rose-500/10 transition-all flex items-center justify-between group"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-black text-rose-500 block">
                    {language === 'ar' ? 'واجب للتسليم' : 'Assignment'}
                  </span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block truncate">
                    {a.title}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 block">
                    {a.deadline}
                  </span>
                </div>
              </div>
            ))}

            {/* Exams */}
            {urgentExams.map(e => (
              <div
                key={e.id}
                onClick={() => onNavigateEntity(e.id, 'exam')}
                className="p-3 rounded-xl bg-amber-500/5 border border-amber-500/10 cursor-pointer hover:bg-amber-500/10 transition-all flex items-center justify-between group"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-black text-amber-500 block">
                    {language === 'ar' ? 'امتحان مقرر' : 'Exam Block'}
                  </span>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200 block truncate">
                    {e.title}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] font-black text-slate-400 dark:text-slate-500 block">
                    {e.examDate}
                  </span>
                </div>
              </div>
            ))}

            {pendingAssignments.length === 0 && urgentExams.length === 0 && (
              <p className="text-[10px] font-bold text-slate-400 text-center py-2">
                {language === 'ar' ? '👍 لا توجد استحقاقات قريبة معلقة' : '👍 No pending critical deadlines'}
              </p>
            )}
          </div>

          {/* Active Projects Quick Navigation */}
          <div className="space-y-2">
            <span className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest block">
              {language === 'ar' ? 'المشاريع الجارية' : 'Running Projects'}
            </span>
            <div className="space-y-1.5">
              {activeProjects.map(p => (
                <div
                  key={p.id}
                  onClick={() => onNavigateEntity(p.id, 'project')}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/40 dark:hover:bg-slate-800/40 border border-slate-100 dark:border-indigo-500/5 cursor-pointer transition-all group"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">{p.name}</span>
                  </div>
                  <span className="text-[10px] font-black text-indigo-500">{p.progressPercent}%</span>
                </div>
              ))}
              {activeProjects.length === 0 && (
                <p className="text-[10px] font-bold text-slate-400 text-center py-2">
                  {language === 'ar' ? 'لا توجد مشاريع نشطة حالياً' : 'No active projects currently'}
                </p>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
