import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { storageService } from '../../services/storage';
import { 
  Sparkles, 
  Clock, 
  Timer, 
  Plus, 
  BookOpen, 
  FileCheck, 
  Award, 
  CheckSquare, 
  CheckCircle,
  Play, 
  Compass, 
  ShieldAlert, 
  Flame, 
  HelpCircle,
  FileText,
  Bookmark,
  Share2,
  Calendar,
  Zap,
  Activity,
  ArrowRight,
  TrendingUp,
  Brain,
  Star
} from 'lucide-react';

// Widget Controls bar
export const WidgetControls: React.FC<{
  widgetId: string;
  isPinned: boolean;
  isCollapsed: boolean;
  onTogglePin: () => void;
  onToggleCollapse: () => void;
  onToggleHide: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}> = ({ widgetId, isPinned, isCollapsed, onTogglePin, onToggleCollapse, onToggleHide, onMoveUp, onMoveDown }) => {
  const { language } = useLanguage();
  return (
    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity absolute top-3 end-3 z-10 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs p-1 rounded-xl border border-slate-200/80 dark:border-slate-800/80 shadow-xs">
      {onMoveUp && (
        <button onClick={onMoveUp} className="p-1 rounded-md text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px]" title="Move Up">
          ▲
        </button>
      )}
      {onMoveDown && (
        <button onClick={onMoveDown} className="p-1 rounded-md text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-[10px]" title="Move Down">
          ▼
        </button>
      )}
      <button 
        onClick={onTogglePin} 
        className={`p-1 rounded-md text-[10px] ${isPinned ? 'text-indigo-600 font-black' : 'text-slate-400 hover:text-slate-700'}`} 
        title={language === 'ar' ? 'تثبيت' : 'Pin'}
      >
        📌
      </button>
      <button 
        onClick={onToggleCollapse} 
        className="p-1 rounded-md text-slate-400 hover:text-slate-800 text-[10px]" 
        title={language === 'ar' ? 'طيّ' : 'Collapse'}
      >
        {isCollapsed ? '＋' : '－'}
      </button>
      <button 
        onClick={onToggleHide} 
        className="p-1 rounded-md text-rose-500 hover:bg-rose-50 text-[10px]" 
        title={language === 'ar' ? 'إخفاء' : 'Hide'}
      >
        ✕
      </button>
    </div>
  );
};

// 1. AI BRIEFING WIDGET (Executive Briefing)
export const AiBriefingWidget: React.FC = () => {
  const { language } = useLanguage();
  const { tasks, exams, setActiveTab } = useApp();

  const urgentTasks = tasks.filter(t => t.priority === 'urgent' && t.status !== 'completed');
  const upcomingExams = exams.filter(e => e.status !== 'completed').length;

  return (
    <Card 
      onClick={() => setActiveTab('focus')}
      className="p-5 bg-gradient-to-r from-indigo-950/40 via-[#0a082b]/90 to-purple-950/40 border border-purple-500/20 text-white relative overflow-hidden rounded-3xl shadow-xl hover:border-purple-500/40 transition-all duration-300 cursor-pointer group flex items-center justify-between"
    >
      {/* Sparkle background elements */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex items-center gap-4 relative z-10 w-full">
        {/* Robot avatar container */}
        <div className="w-16 h-16 shrink-0 rounded-2xl bg-gradient-to-tr from-purple-600/30 to-indigo-600/30 flex items-center justify-center border border-purple-400/20 relative group-hover:scale-105 transition-transform duration-300">
          <div className="absolute inset-0 bg-purple-500/10 rounded-2xl animate-pulse" />
          {/* Neon Robot Face SVG */}
          <svg className="w-10 h-10 text-indigo-400 relative z-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="10" rx="2" />
            <circle cx="12" cy="5" r="2" />
            <path d="M12 7v4" />
            <line x1="8" y1="16" x2="8" y2="16" />
            <line x1="16" y1="16" x2="16" y2="16" />
          </svg>
          {/* Sparkles */}
          <span className="absolute -top-1 -right-1 text-amber-300 text-xs">✨</span>
        </div>

        {/* Content area */}
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center gap-1.5 text-purple-300 font-extrabold text-xs">
            <span>✨</span>
            <span>{language === 'ar' ? 'توصية دماغ درش' : 'Demagh Darsh Recommendation'}</span>
          </div>
          <p className="text-xs text-slate-200 font-semibold leading-relaxed">
            {language === 'ar'
              ? 'ابدأ اليوم بجلسة تركيز في المادة الأصعب لتحقيق انطلاقة قوية!'
              : 'Start today with a high-cognitive focus session on your hardest subject for maximum productivity!'}
          </p>
        </div>

        {/* Interactive chevron right */}
        <div className="w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 group-hover:text-white group-hover:bg-white/10 transition-colors">
          <ArrowRight className="w-4 h-4 mirror-rtl" />
        </div>
      </div>
    </Card>
  );
};

// 2. TODAY’S AGENDA TIMELINE (Cron Calendar styled)
export const TodayAgendaWidget: React.FC = () => {
  const { language, t } = useLanguage();
  const { tasks, assignments, exams, focusSessions } = useApp();

  const todayStr = new Date().toISOString().split('T')[0];

  const todayTasks = tasks.filter(t => !t.dueDate || t.dueDate.startsWith(todayStr));
  const todayAssignments = assignments.filter(a => a.dueDate && a.dueDate.startsWith(todayStr));
  const todayExams = exams.filter(e => e.date && e.date.startsWith(todayStr));

  // Merge timeline items
  const agendaItems = [
    ...todayTasks.map((t, idx) => ({
      time: `${String(8 + (idx % 8)).padStart(2, '0')}:00`,
      title: t.title,
      type: 'task',
      priority: t.priority,
      completed: t.status === 'completed',
    })),
    ...todayAssignments.map((a, idx) => ({
      time: `${String(10 + (idx % 5)).padStart(2, '0')}:30`,
      title: `${language === 'ar' ? 'واجب دراسي: ' : 'Assignment: '} ${a.title}`,
      type: 'assignment',
      priority: 'high',
      completed: a.status === 'submitted',
    })),
    ...todayExams.map((e, idx) => ({
      time: `${String(14 + (idx % 3)).padStart(2, '0')}:00`,
      title: `${language === 'ar' ? 'اختبار مادة: ' : 'Exam: '} ${e.title}`,
      type: 'exam',
      priority: 'urgent',
      completed: false,
    }))
  ].sort((a, b) => a.time.localeCompare(b.time));

  return (
    <Card className="p-5 space-y-4 rounded-3xl">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-3">
        <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
          <Clock className="w-4 h-4 text-indigo-500" />
          <span>{language === 'ar' ? 'الجدول الزمني المدمج — Today Timeline' : 'Executive Time Agenda'}</span>
        </h4>
        <span className="text-[10px] text-slate-400 font-mono font-bold">
          {agendaItems.length} {language === 'ar' ? 'عناصر اليوم' : 'items scheduled'}
        </span>
      </div>

      {agendaItems.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400">
          {language === 'ar' ? 'لا يوجد مواعيد أو مهام مدرجة في جدول اليوم.' : 'No agenda items scheduled for today.'}
        </div>
      ) : (
        <div className="relative ps-6 space-y-5 before:absolute before:top-2 before:bottom-2 before:start-2.5 before:w-[1.5px] before:bg-slate-200 dark:before:bg-slate-800">
          {agendaItems.map((item, idx) => (
            <div key={idx} className="relative flex items-center justify-between group">
              <div className={`absolute -start-6 w-3 h-3 rounded-full border-2 border-white dark:border-slate-900 ${
                item.completed ? 'bg-emerald-500' : 'bg-indigo-600'
              }`} />
              
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-xs font-mono font-extrabold text-slate-400 w-12 shrink-0">
                  {item.time}
                </span>
                <span className={`text-xs font-bold truncate ${item.completed ? 'line-through text-slate-400' : 'text-slate-800 dark:text-slate-200'}`}>
                  {item.title}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0 ps-2">
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                  item.type === 'exam' ? 'bg-rose-500/10 text-rose-500' :
                  item.type === 'assignment' ? 'bg-amber-500/10 text-amber-500' :
                  'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}>
                  {item.type}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

// 3. QUICK ACTIONS WIDGET
export const QuickActionsWidget: React.FC = () => {
  const { language } = useLanguage();
  const { openQuickCapture, setActiveTab } = useApp();

  const actionList = [
    {
      labelAr: 'مساحة عمل اليوم',
      labelEn: 'Today Workspace',
      icon: (
        <div className="w-12 h-12 rounded-full bg-blue-500/15 border border-blue-500/20 flex items-center justify-center text-blue-400 shrink-0">
          <Calendar className="w-5 h-5" />
        </div>
      ),
      action: () => setActiveTab('today'),
    },
    {
      labelAr: 'تخصيص اللوحة',
      labelEn: 'Customize Board',
      icon: (
        <div className="w-12 h-12 rounded-full bg-teal-500/15 border border-teal-500/20 flex items-center justify-center text-teal-400 shrink-0">
          <Sparkles className="w-5 h-5" />
        </div>
      ),
      action: () => setActiveTab('personalization'),
    },
    {
      labelAr: 'محرك التركيز',
      labelEn: 'Focus Engine',
      icon: (
        <div className="w-12 h-12 rounded-full bg-amber-500/15 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0">
          <Timer className="w-5 h-5" />
        </div>
      ),
      action: () => setActiveTab('focus'),
    },
    {
      labelAr: 'إضافة مهمة',
      labelEn: 'Add Task',
      icon: (
        <div className="w-12 h-12 rounded-full bg-purple-500/15 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
          <Plus className="w-5 h-5" />
        </div>
      ),
      action: openQuickCapture,
    },
  ];

  return (
    <Card className="p-5 space-y-4 rounded-3xl dark:bg-[#0a082b]/30">
      <h4 className="text-xs font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-indigo-500/10 pb-3">
        <Zap className="w-4 h-4 text-indigo-500" />
        <span>{language === 'ar' ? 'إجراءات سريعة' : 'Quick Actions'}</span>
      </h4>
      <div className="grid grid-cols-4 gap-2">
        {actionList.map((act, idx) => (
          <button
            key={idx}
            onClick={act.action}
            className="flex flex-col items-center justify-center py-2.5 px-1 rounded-2xl hover:bg-indigo-50/50 dark:hover:bg-indigo-500/5 text-center transition-all group shrink-0"
          >
            <div className="mb-2 group-hover:scale-105 transition-transform duration-200">
              {act.icon}
            </div>
            <span className="text-[10px] font-extrabold text-slate-700 dark:text-slate-300 leading-tight">
              {language === 'ar' ? act.labelAr : act.labelEn}
            </span>
          </button>
        ))}
      </div>
    </Card>
  );
};

// 4. ACTIVE PROJECTS WIDGET
export const ActiveProjectsWidget: React.FC = () => {
  const { language } = useLanguage();
  const { projects, tasks, setActiveTab } = useApp();

  const activeProjects = projects.slice(0, 3);

  return (
    <Card className="p-5 space-y-4 rounded-3xl">
      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800/80 pb-2">
        <CheckSquare className="w-4 h-4 text-indigo-500" />
        <span>{language === 'ar' ? 'المشاريع والخطوات النشطة' : 'Active Workspace Projects'}</span>
      </h4>

      {activeProjects.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400 space-y-3">
          <p>{language === 'ar' ? 'لا توجد مشاريع نشطة حالياً.' : 'No active projects found.'}</p>
          <Button variant="outline" size="sm" onClick={() => setActiveTab('projects')}>
            {language === 'ar' ? 'إنشاء مشروع' : 'Create Project'}
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          {activeProjects.map((p) => {
            const projectTasks = tasks.filter(t => t.projectId === p.id);
            const completedCount = projectTasks.filter(t => t.status === 'completed').length;
            const progress = projectTasks.length > 0 ? Math.round((completedCount / projectTasks.length) * 100) : p.progressPercent || 25;
            
            return (
              <div key={p.id} className="space-y-2 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/60">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black text-slate-900 dark:text-slate-100 truncate">
                    {p.name}
                  </span>
                  <Badge variant={progress < 40 ? 'warning' : 'success'} size="sm">
                    {progress}%
                  </Badge>
                </div>
                
                <div className="space-y-1">
                  <ProgressBar value={progress} color="primary" size="sm" />
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-bold">
                    <span>{projectTasks.length - completedCount} {language === 'ar' ? 'مهام متبقية' : 'tasks remaining'}</span>
                    <span className="text-indigo-500 flex items-center gap-0.5">
                      <Sparkles className="w-3 h-3" />
                      {language === 'ar' ? 'توصية AI: ركز على المهام' : 'AI Rec: Unblock subtasks'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};

// 5. KNOWLEDGE SNAPSHOT WIDGET
export const KnowledgeSnapshotWidget: React.FC = () => {
  const { language } = useLanguage();
  const { setActiveTab } = useApp();
  const [notes] = useState<any[]>(() => {
    try {
      const raw = localStorage.getItem('demagh_darsh_notes');
      return raw ? JSON.parse(raw).slice(0, 3) : [];
    } catch {
      return [];
    }
  });

  return (
    <Card className="p-5 space-y-4 rounded-3xl">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-2">
        <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5">
          <Brain className="w-4 h-4 text-purple-500" />
          <span>{language === 'ar' ? 'مقتطفات العقل الثاني' : 'Knowledge Snapshot'}</span>
        </h4>
        <button onClick={() => setActiveTab('brain')} className="text-[10px] font-bold text-indigo-500 hover:underline">
          {language === 'ar' ? 'عرض الكل' : 'View All'}
        </button>
      </div>

      {notes.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400">
          {language === 'ar' ? 'لا توجد ملاحظات أو مستندات حديثة.' : 'No recent notes found.'}
        </div>
      ) : (
        <div className="space-y-2">
          {notes.map((n, idx) => (
            <div key={n.id || idx} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/50 flex items-center justify-between">
              <div className="flex items-center gap-2 truncate">
                <FileText className="w-3.5 h-3.5 text-purple-500 shrink-0" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">{n.title || 'Untitled Note'}</span>
              </div>
              <span className="text-[9px] text-slate-400 font-mono">
                {n.tags && n.tags.length > 0 ? `#${n.tags[0]}` : 'note'}
              </span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

// 6. DAILY PROGRESS STATS WIDGET
export const DailyProgressStatsWidget: React.FC = () => {
  const { language } = useLanguage();
  const { stats, tasks } = useApp();

  const completedToday = tasks.filter(t => t.status === 'completed').length;
  const productivityScore = Math.min(100, (completedToday * 15) + (stats.streakDays * 5) + 30);

  return (
    <Card className="p-5 space-y-4 rounded-3xl">
      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800/80 pb-2">
        <Activity className="w-4 h-4 text-indigo-500" />
        <span>{language === 'ar' ? 'مؤشرات الأداء والإنتاجية' : 'Circular Progress & Metrics'}</span>
      </h4>

      <div className="flex flex-col sm:flex-row items-center justify-around gap-6 py-2">
        {/* Circular indicator */}
        <div className="relative w-28 h-28 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90">
            <circle cx="56" cy="56" r="48" stroke="currentColor" strokeWidth="8" className="text-slate-100 dark:text-slate-800" fill="transparent" />
            <circle cx="56" cy="56" r="48" stroke="currentColor" strokeWidth="8" className="text-indigo-600 dark:text-indigo-400" fill="transparent" 
              strokeDasharray={2 * Math.PI * 48}
              strokeDashoffset={2 * Math.PI * 48 * (1 - productivityScore / 100)}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute text-center">
            <span className="text-2xl font-black block tracking-tight text-slate-900 dark:text-slate-100">{productivityScore}</span>
            <span className="text-[9px] text-slate-400 uppercase font-bold tracking-wide">{language === 'ar' ? 'مؤشر الأداء' : 'Perf Index'}</span>
          </div>
        </div>

        {/* Detailed Stats Block */}
        <div className="space-y-2.5 flex-1 w-full sm:w-auto">
          <div className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/50">
            <span className="text-slate-500 font-medium">{language === 'ar' ? 'وقت التركيز اليومي' : 'Focus Session Time'}</span>
            <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">45 {language === 'ar' ? 'دقيقة' : 'mins'}</span>
          </div>
          <div className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/50">
            <span className="text-slate-500 font-medium">{language === 'ar' ? 'مكافآت XP المكتسبة' : 'Total XP Earned Today'}</span>
            <span className="font-mono font-bold text-amber-500">+{completedToday * 20 + 40} XP</span>
          </div>
          <div className="flex items-center justify-between text-xs p-2 rounded-xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/50">
            <span className="text-slate-500 font-medium">{language === 'ar' ? 'مستوى الاستمرارية' : 'Current Streak'}</span>
            <span className="font-bold text-emerald-500 flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {stats.streakDays} {language === 'ar' ? 'أيام' : 'days'}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};

// 7. UPCOMING DEADLINES WIDGET
export const UpcomingDeadlinesWidget: React.FC = () => {
  const { language } = useLanguage();
  const { exams, assignments, setActiveTab } = useApp();

  const activeExams = exams.filter(e => e.status !== 'completed').slice(0, 2);
  const activeAssignments = assignments.filter(a => a.status !== 'submitted').slice(0, 2);

  return (
    <Card className="p-5 space-y-4 rounded-3xl">
      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800/80 pb-2">
        <Award className="w-4 h-4 text-indigo-500" />
        <span>{language === 'ar' ? 'الامتحانات والواجبات الوشيكة' : 'Upcoming Academic Deadlines'}</span>
      </h4>

      {activeExams.length === 0 && activeAssignments.length === 0 ? (
        <div className="py-6 text-center text-xs text-slate-400">
          {language === 'ar' ? 'ممتاز! لا توجد اختبارات أو واجبات متأخرة قادمة.' : 'No upcoming deadlines detected.'}
        </div>
      ) : (
        <div className="space-y-3">
          {activeExams.map((e) => (
            <div key={e.id} className="p-3 rounded-2xl bg-rose-500/5 border border-rose-500/20 flex items-center justify-between">
              <div className="flex items-center gap-2 truncate">
                <Award className="w-4 h-4 text-rose-500" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{e.title}</span>
              </div>
              <Badge variant="danger" size="sm">{e.examDate || 'exam'}</Badge>
            </div>
          ))}

          {activeAssignments.map((a) => (
            <div key={a.id} className="p-3 rounded-2xl bg-amber-500/5 border border-amber-500/20 flex items-center justify-between">
              <div className="flex items-center gap-2 truncate">
                <FileCheck className="w-4 h-4 text-amber-500" />
                <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">{a.title}</span>
              </div>
              <Badge variant="warning" size="sm">{a.dueDate || 'due'}</Badge>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
};

// 8. FOCUS TIMER COMPACT WIDGET
export const FocusTimerCompactWidget: React.FC = () => {
  const { language } = useLanguage();
  const { setActiveTab } = useApp();

  const [isRunning, setIsRunning] = useState(false);
  const [seconds, setSeconds] = useState(1500); // 25 mins

  const handleToggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSeconds(1500);
  };

  const formattedTime = `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;

  return (
    <Card className="p-5 space-y-4 rounded-3xl">
      <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider flex items-center gap-1.5 border-b border-slate-100 dark:border-slate-800/80 pb-2">
        <Timer className="w-4 h-4 text-indigo-500" />
        <span>{language === 'ar' ? 'محرك التركيز السريع' : 'Compact Focus Engine'}</span>
      </h4>

      <div className="flex items-center justify-between gap-4 py-1">
        <div className="space-y-1">
          <span className="text-3xl font-mono font-extrabold text-slate-800 dark:text-slate-100">{formattedTime}</span>
          <p className="text-[10px] text-slate-400 font-bold">{language === 'ar' ? 'جلسة بومودورو سريعة' : 'Standard Pomodoro block'}</p>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            variant={isRunning ? 'secondary' : 'primary'}
            size="sm"
            onClick={handleToggleTimer}
            className="rounded-xl font-bold"
          >
            {isRunning ? (language === 'ar' ? 'إيقاف' : 'Pause') : (language === 'ar' ? 'ابدأ' : 'Start')}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleReset}
            className="rounded-xl font-bold"
          >
            {language === 'ar' ? 'إعادة' : 'Reset'}
          </Button>
        </div>
      </div>
    </Card>
  );
};
