import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { PremiumButton } from '../../design/components/PremiumButton';
import { PremiumCard } from '../../design/components/PremiumCard';
import { Badge } from '../ui/Badge';
import { motion } from 'motion/react';
import { widgetService, WidgetConfig } from '../../services/widgetService';
import {
  AiBriefingWidget,
  TodayAgendaWidget,
  QuickActionsWidget,
  ActiveProjectsWidget,
  KnowledgeSnapshotWidget,
  DailyProgressStatsWidget,
  UpcomingDeadlinesWidget,
  FocusTimerCompactWidget,
  WidgetControls
} from './WorkspaceWidgets';
import {
  Sparkles,
  Flame,
  Activity,
  Award,
  BookOpen,
  CalendarDays,
  Plus,
  LayoutGrid,
  CheckCircle,
  Clock,
  Layout,
  RefreshCw,
  Play
} from 'lucide-react';

export const DashboardView: React.FC = () => {
  const {
    profile,
    tasks,
    stats,
    openQuickCapture,
    setActiveTab
  } = useApp();

  const { t, language } = useLanguage();
  const [widgets, setWidgets] = useState<WidgetConfig[]>([]);
  const [showConfigMode, setShowConfigMode] = useState(false);

  // Load widgets layout state
  useEffect(() => {
    setWidgets(widgetService.getWidgets());
  }, []);

  const handleTogglePin = (id: string) => {
    const updated = widgetService.togglePin(id);
    setWidgets(updated);
  };

  const handleToggleCollapse = (id: string) => {
    const updated = widgetService.toggleCollapse(id);
    setWidgets(updated);
  };

  const handleToggleVisibility = (id: string) => {
    const updated = widgetService.toggleVisibility(id);
    setWidgets(updated);
  };

  const handleMoveUp = (id: string) => {
    const updated = widgetService.moveUp(id);
    setWidgets(updated);
  };

  const handleMoveDown = (id: string) => {
    const updated = widgetService.moveDown(id);
    setWidgets(updated);
  };

  // Determine greeting based on time
  const hour = new Date().getHours();
  let greetingSymbol = '☀️';
  let greetingText = '';

  if (hour >= 5 && hour < 12) {
    greetingSymbol = '☀️';
    greetingText = language === 'ar' ? 'صباح الخير' : 'Good Morning';
  } else if (hour >= 12 && hour < 17) {
    greetingSymbol = '🌤';
    greetingText = language === 'ar' ? 'مساء الخير' : 'Good Afternoon';
  } else if (hour >= 17 && hour < 23) {
    greetingSymbol = '🌙';
    greetingText = language === 'ar' ? 'مساء هادئ' : 'Peaceful Night';
  } else {
    greetingSymbol = '✨';
    greetingText = language === 'ar' ? 'أهلاً بعودتك' : 'Welcome Back';
  }

  const displayName = profile.nickname || profile.name || (language === 'ar' ? 'مصطفى' : 'Mustafa');

  // Format current date beautifully
  const formattedDate = new Date().toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  // Motivational sentences selection
  const motivationalSentencesAr = [
    "التركيز الكامل على هذه اللحظة يصنع الفارق الحقيقي في نتائج الغد. ✨",
    "ابدأ بما هو ضروري، ثم افعل ما هو ممكن، وفجأة ستصنع المستحيل! 🚀",
    "كل إنجاز عظيم بدأ بخطوة صغيرة واحدة مستمرة. حافظ على شعلتك متقدة. 🔥",
    "الاستمرارية والانضباط الشخصي هما الجسر الذهبي الذي يربط بين أهدافك وإنجازاتك. 🎯"
  ];
  const motivationalSentencesEn = [
    "Complete focus in this very moment builds the majestic success of tomorrow. ✨",
    "Start by doing what's necessary, then what's possible, and suddenly you are doing the impossible! 🚀",
    "Every extraordinary milestone was once a series of small, persistent efforts. Keep your fire burning! 🔥",
    "Consistency and personal discipline are the ultimate bridge connecting your deep aspirations to true success. 🎯"
  ];
  const motivationIndex = new Date().getDate() % motivationalSentencesAr.length;
  const motivationText = language === 'ar' 
    ? motivationalSentencesAr[motivationIndex] 
    : motivationalSentencesEn[motivationIndex];

  // Calculate dynamic stats
  const completedToday = tasks.filter((t) => t.status === 'completed').length;
  const totalTasksCount = tasks.length;
  const productivityScore = Math.min(100, (completedToday * 12) + (stats.streakDays * 6) + 30);
  const focusScore = Math.min(100, 40 + (stats.level * 8) + completedToday);

  // Render proper widget content based on id
  const renderWidgetContent = (id: string) => {
    switch (id) {
      case 'ai_briefing':
        return <AiBriefingWidget />;
      case 'today_agenda':
        return <TodayAgendaWidget />;
      case 'quick_actions':
        return <QuickActionsWidget />;
      case 'active_projects':
        return <ActiveProjectsWidget />;
      case 'knowledge_snapshot':
        return <KnowledgeSnapshotWidget />;
      case 'daily_progress':
        return <DailyProgressStatsWidget />;
      case 'upcoming_deadlines':
        return <UpcomingDeadlinesWidget />;
      case 'focus_timer_compact':
        return <FocusTimerCompactWidget />;
      default:
        return null;
    }
  };

  const pinnedWidgets = widgets.filter((w) => w.isVisible && w.isPinned);
  const regularWidgets = widgets.filter((w) => w.isVisible && !w.isPinned);

  return (
    <div className="space-y-8 pb-20 md:pb-10 animate-fadeIn max-w-7xl mx-auto">
      {/* Morning Greeting & Executive Header */}
      <div className="flex flex-col gap-6 border-b border-slate-200/50 dark:border-slate-800/50 pb-6">
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto space-y-2 mt-4">
          {/* Glass capsule time greeting */}
          <div className="bg-indigo-500/10 dark:bg-indigo-500/8 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20 px-5 py-1.5 rounded-full text-xs font-black tracking-wide inline-flex items-center gap-1.5 backdrop-blur-md shadow-xs">
            <span>{greetingSymbol}</span>
            <span>
              {language === 'ar' 
                ? `${greetingText} يا ${displayName} 👋` 
                : `${greetingText}, ${displayName} 👋`}
            </span>
          </div>

          {/* Current beautifully formatted Date */}
          <div className="text-[10px] font-black uppercase text-indigo-500 dark:text-indigo-400 tracking-wider">
            {formattedDate}
          </div>
          
          <h1 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-slate-100 tracking-tight leading-tight">
            {language === 'ar' ? 'جاهز نصنع يومًا أفضل؟' : 'Ready to shape a superior day?'}
          </h1>
          
          <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 font-semibold max-w-lg leading-relaxed">
            {motivationText}
          </p>
        </div>

        {/* Executive Stats Badges block */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full">
          {/* Streak Card */}
          <PremiumCard variant="default" className="p-5 flex items-center justify-between min-h-[120px] dark:bg-[#0a082b]/30">
            <div className="flex flex-col justify-between h-full min-w-0">
              <span className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase truncate">
                {language === 'ar' ? 'الاستمرارية' : 'Streak'}
              </span>
              <div className="mt-2">
                <span className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight block">
                  {stats.streakDays}
                </span>
                <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 block truncate">
                  {language === 'ar' ? 'أيام متتالية' : 'consecutive days'}
                </span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20 shrink-0">
              <Flame className="w-6 h-6 fill-amber-500 text-amber-500 animate-pulse-subtle" />
            </div>
          </PremiumCard>

          {/* Productivity Card */}
          <PremiumCard variant="default" className="p-5 flex items-center justify-between min-h-[120px] dark:bg-[#0a082b]/30">
            <div className="flex flex-col justify-between h-full min-w-0">
              <span className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase truncate">
                {language === 'ar' ? 'الإنتاجية' : 'Productivity'}
              </span>
              <div className="mt-2">
                <span className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight block">
                  {productivityScore}%
                </span>
                <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                  <span className="text-[9px] font-black bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded-lg whitespace-nowrap">
                    ↑ +12%
                  </span>
                  <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 truncate">
                    {language === 'ar' ? 'أفضل من الأمس' : 'vs yesterday'}
                  </span>
                </div>
              </div>
            </div>
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20 shrink-0">
              <Activity className="w-6 h-6 text-emerald-400" />
            </div>
          </PremiumCard>

          {/* Focus Score Card */}
          <PremiumCard variant="default" className="p-5 flex items-center justify-between min-h-[120px] dark:bg-[#0a082b]/30">
            <div className="flex flex-col justify-between h-full min-w-0">
              <span className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase truncate">
                {language === 'ar' ? 'مؤشر التركيز' : 'Focus Score'}
              </span>
              <div className="mt-2">
                <span className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight block">
                  {focusScore}%
                </span>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                  <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 truncate">
                    {language === 'ar' ? 'تركيز جيد' : 'Optimal focus'}
                  </span>
                </div>
              </div>
            </div>
            <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20 shrink-0">
              <Sparkles className="w-6 h-6 text-indigo-400" />
            </div>
          </PremiumCard>

          {/* Level Card */}
          <PremiumCard variant="default" className="p-5 flex items-center justify-between min-h-[120px] dark:bg-[#0a082b]/30">
            <div className="flex flex-col justify-between h-full w-full min-w-0">
              <span className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase truncate">
                {language === 'ar' ? 'المستوى / XP' : 'Level / XP'}
              </span>
              <div className="mt-2 space-y-1.5">
                <span className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight block">
                  L{stats.level}
                </span>
                <div className="w-full bg-slate-100 dark:bg-slate-800/80 rounded-full h-1 overflow-hidden shrink-0">
                  <div className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full" style={{ width: `${Math.min(100, stats.xp % 100)}%` }} />
                </div>
                <span className="text-[9px] font-bold text-slate-400 dark:text-slate-500 block truncate">
                  (XP total {stats.xp})
                </span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-full bg-amber-400/10 flex items-center justify-center text-amber-500 border border-amber-400/20 shrink-0 ml-2">
              <Award className="w-6 h-6 text-amber-400" />
            </div>
          </PremiumCard>
        </div>
      </div>

      {/* Control Actions & Customizer Trigger */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <PremiumButton
            variant="secondary"
            size="sm"
            onClick={() => setActiveTab('today')}
            icon={<CalendarDays className="w-4 h-4 text-indigo-500" />}
          >
            {language === 'ar' ? 'مساحة عمل اليوم' : 'Today Workspace'}
          </PremiumButton>

          <PremiumButton
            variant="outline"
            size="sm"
            onClick={() => setShowConfigMode(!showConfigMode)}
            icon={<Layout className="w-4 h-4" />}
            className={showConfigMode ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : ''}
          >
            {language === 'ar' ? 'تخصيص اللوحة' : 'Customize Widgets'}
          </PremiumButton>
        </div>

        <PremiumButton
          variant="primary"
          size="sm"
          onClick={openQuickCapture}
          icon={<Plus className="w-4 h-4" />}
        >
          {t.dashboard.quickCapture}
        </PremiumButton>
      </div>

      {/* Widget Customizer Shelf */}
      {showConfigMode && (
        <div className="p-5 bg-indigo-50/50 dark:bg-indigo-950/15 border border-indigo-100 dark:border-indigo-900/50 rounded-3xl space-y-3 animate-scaleUp">
          <div className="flex items-center justify-between border-b border-indigo-100 dark:border-indigo-900/40 pb-2">
            <span className="text-xs font-black uppercase text-indigo-700 dark:text-indigo-400 tracking-wider flex items-center gap-2">
              <LayoutGrid className="w-4 h-4" />
              {language === 'ar' ? 'تخصيص وترتيب كتل مساحة العمل' : 'Configure Personal Workspaces'}
            </span>
            <PremiumButton variant="ghost" size="xs" onClick={() => {
              localStorage.removeItem('demagh_darsh_widgets_v1');
              setWidgets(widgetService.getWidgets());
            }} className="text-slate-500 hover:text-indigo-600">
              <RefreshCw className="w-3 h-3 me-1" />
              {language === 'ar' ? 'إعادة تعيين الافتراضي' : 'Reset defaults'}
            </PremiumButton>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {widgets.map((w) => (
              <div
                key={w.id}
                className={`p-3 rounded-2xl border flex items-center justify-between gap-2 transition-all ${
                  w.isVisible
                    ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                    : 'bg-slate-100/50 dark:bg-slate-950/20 border-slate-200/40 dark:border-slate-800/40 opacity-60'
                }`}
              >
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">
                  {language === 'ar' ? w.titleAr : w.titleEn}
                </span>
                <button
                  onClick={() => handleToggleVisibility(w.id)}
                  className={`text-xs px-2 py-1 rounded-lg font-black ${
                    w.isVisible ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'
                  }`}
                >
                  {w.isVisible ? (language === 'ar' ? 'مرئي' : 'Visible') : (language === 'ar' ? 'مخفي' : 'Hidden')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Giant Primary Focus CTA Block */}
      <motion.div
        whileHover={{ scale: 1.008 }}
        whileTap={{ scale: 0.992 }}
        onClick={() => setActiveTab('focus')}
        className="p-6 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 dark:from-[#2e2692] dark:via-[#521dc4] dark:to-[#2e2692] text-white rounded-3xl shadow-lg shadow-indigo-500/10 dark:shadow-none border border-indigo-400/15 dark:border-purple-500/25 cursor-pointer relative overflow-hidden flex items-center justify-between group"
      >
        {/* Shimmer light effect on hover */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-center gap-4 relative z-10">
          <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center shrink-0">
            <span className="text-xl">⚡</span>
          </div>
          <div>
            <h3 className="text-lg md:text-xl font-black text-white leading-tight">
              {language === 'ar' ? 'ابدأ جلسة تركيز الآن' : 'Start Focus Session Now'}
            </h3>
            <p className="text-xs text-indigo-100 font-bold mt-1 opacity-90">
              {language === 'ar' ? '• ٢٥ دقيقة • لنصنع فرقاً اليوم' : '• 25 minutes • Let\'s make an impact today'}
            </p>
          </div>
        </div>

        {/* Play button icon */}
        <div className="w-12 h-12 rounded-full bg-white text-indigo-600 dark:text-indigo-950 flex items-center justify-center shadow-md relative z-10 shrink-0 group-hover:scale-105 transition-transform duration-300">
          <Play className="w-5 h-5 fill-indigo-600 dark:fill-indigo-950 ml-0.5" />
        </div>
      </motion.div>

      {/* Grid Workspace System Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Pinned Widgets Sidebar Left/Right (Apple/Notion structure) */}
        <div className="lg:col-span-8 space-y-6">
          {pinnedWidgets.length > 0 && (
            <div className="space-y-6">
              {pinnedWidgets.map((w, index) => (
                <div key={w.id} className="relative group transition-all">
                  <WidgetControls
                    widgetId={w.id}
                    isPinned={w.isPinned}
                    isCollapsed={w.isCollapsed}
                    onTogglePin={() => handleTogglePin(w.id)}
                    onToggleCollapse={() => handleToggleCollapse(w.id)}
                    onToggleHide={() => handleToggleVisibility(w.id)}
                    onMoveUp={index > 0 ? () => handleMoveUp(w.id) : undefined}
                    onMoveDown={index < pinnedWidgets.length - 1 ? () => handleMoveDown(w.id) : undefined}
                  />
                  {!w.isCollapsed ? (
                    renderWidgetContent(w.id)
                  ) : (
                    <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between">
                      <span className="text-xs font-black text-slate-700 dark:text-slate-300">
                        {language === 'ar' ? w.titleAr : w.titleEn}
                      </span>
                      <Badge variant="default" size="sm">Collapsed</Badge>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Regular Flexible Widget Panels */}
        <div className="lg:col-span-4 space-y-6">
          {regularWidgets.length > 0 ? (
            regularWidgets.map((w, index) => (
              <div key={w.id} className="relative group transition-all">
                <WidgetControls
                  widgetId={w.id}
                  isPinned={w.isPinned}
                  isCollapsed={w.isCollapsed}
                  onTogglePin={() => handleTogglePin(w.id)}
                  onToggleCollapse={() => handleToggleCollapse(w.id)}
                  onToggleHide={() => handleToggleVisibility(w.id)}
                  onMoveUp={index > 0 ? () => handleMoveUp(w.id) : undefined}
                  onMoveDown={index < regularWidgets.length - 1 ? () => handleMoveDown(w.id) : undefined}
                />
                {!w.isCollapsed ? (
                  renderWidgetContent(w.id)
                ) : (
                  <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl flex items-center justify-between">
                    <span className="text-xs font-black text-slate-700 dark:text-slate-300">
                      {language === 'ar' ? w.titleAr : w.titleEn}
                    </span>
                    <Badge variant="default" size="sm">Collapsed</Badge>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="p-6 text-center text-xs text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
              {language === 'ar' ? 'لا توجد كتل إضافية نشطة.' : 'No secondary widget panels selected.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
