import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../../lib/utils';
import { DemaghDarshLogo } from '../../design/components/DemaghDarshLogo';
import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  FolderKanban,
  BookOpen,
  FileCheck,
  Award,
  Calendar,
  RotateCcw,
  Timer,
  Trophy,
  Settings,
  Sparkles,
  Sun,
  Moon,
  Globe,
  Plus,
  Brain,
  Shield,
  Search,
  ChevronLeft,
  ChevronRight,
  Terminal,
  X,
  Menu
} from 'lucide-react';

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

export const Sidebar: React.FC = () => {
  const { activeTab, setActiveTab, stats, openQuickCapture, openSearch, openCopilot, isMobileSidebarOpen, setIsMobileSidebarOpen } = useApp();
  const { t, language, setLanguage } = useLanguage();
  const { effectiveTheme, setTheme } = useTheme();

  const [isCollapsed, setIsCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('demagh_darsh_sidebar_collapsed') === 'true';
    } catch (e) {
      return false;
    }
  });

  const toggleCollapse = () => {
    setIsCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('demagh_darsh_sidebar_collapsed', String(next));
      } catch (e) {}
      return next;
    });
  };

  const mainNav: SidebarItem[] = [
    { id: 'dashboard', label: t.nav.dashboard, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'today', label: t.nav.today, icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'tasks', label: t.nav.tasks, icon: <CheckSquare className="w-4 h-4" /> },
    { id: 'projects', label: t.nav.projects, icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'brain', label: language === 'ar' ? 'العقل الثاني (Notes)' : 'Second Brain Notes', icon: <Brain className="w-4 h-4 text-purple-400" /> },
  ];

  const academicNav: SidebarItem[] = [
    { id: 'subjects', label: t.nav.subjects, icon: <BookOpen className="w-4 h-4" /> },
    { id: 'assignments', label: t.nav.assignments, icon: <FileCheck className="w-4 h-4" /> },
    { id: 'exams', label: t.nav.exams, icon: <Award className="w-4 h-4 text-rose-400" /> },
    { id: 'study_plans', label: t.nav.studyPlans, icon: <Calendar className="w-4 h-4" /> },
    { id: 'revision', label: t.nav.revision, icon: <RotateCcw className="w-4 h-4" /> },
  ];

  const systemNav: SidebarItem[] = [
    { id: 'focus', label: t.nav.focus, icon: <Timer className="w-4 h-4 text-amber-400" /> },
    { id: 'achievements', label: t.nav.achievements, icon: <Trophy className="w-4 h-4" /> },
    { id: 'personalization', label: t.nav.personalization, icon: <Shield className="w-4 h-4 text-emerald-400" /> },
    { id: 'settings', label: t.nav.settings, icon: <Settings className="w-4 h-4" /> },
  ];

  const renderNavGroup = (title: string, items: SidebarItem[], forceExpanded?: boolean) => {
    const collapsed = isCollapsed && !forceExpanded;
    return (
      <div className="space-y-1.5">
        {collapsed ? (
          <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/40 my-3 mx-2" />
        ) : (
          <span className="text-[10px] font-black text-slate-400/80 dark:text-slate-500 block px-3 uppercase tracking-wider select-none">
            {title}
          </span>
        )}
        <div className="space-y-1">
          {items.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsMobileSidebarOpen(false);
                }}
                className={cn(
                  'rounded-2xl text-xs font-bold transition-all relative group flex items-center',
                  collapsed ? 'w-10 h-10 justify-center mx-auto' : 'w-full justify-between px-3.5 py-2.5',
                  isActive
                    ? 'text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100/50 dark:hover:bg-slate-800/40'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId={forceExpanded ? "mobileSidebarActiveBackground" : "sidebarActiveBackground"}
                    className="absolute inset-0 bg-indigo-600 dark:bg-indigo-500 rounded-2xl -z-10 shadow-sm shadow-indigo-600/15"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                  />
                )}
                <div className={cn("flex items-center gap-3 relative z-10", collapsed ? "justify-center" : "")}>
                  <span className={cn('shrink-0 transition-colors duration-200', isActive ? 'text-white' : 'text-slate-400 dark:text-slate-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400')}>
                    {item.icon}
                  </span>
                  {!collapsed && <span>{item.label}</span>}
                </div>
  
                {/* Tooltip on hover when collapsed */}
                {collapsed && (
                  <span className={cn(
                    "absolute px-2.5 py-1.5 bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap pointer-events-none shadow-lg z-50",
                    language === 'ar' ? 'right-full mr-3' : 'left-full ml-3'
                  )}>
                    {item.label}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const isRtl = language === 'ar';
  const slideInitial = isRtl ? { x: '100%' } : { x: '-100%' };
  const slideAnimate = { x: 0 };
  const slideExit = isRtl ? { x: '100%' } : { x: '-100%' };

  return (
    <>
      {/* Desktop & Tablet Sidebar */}
      <aside className={cn(
        "hidden md:flex flex-col border-e border-slate-200/50 dark:border-slate-800/50 bg-white/70 dark:bg-slate-950/40 backdrop-blur-md h-screen sticky top-0 shrink-0 select-none z-30 transition-all duration-300",
        isCollapsed ? "w-20" : "w-64"
      )}>
        {/* OS Branding Section */}
        {isCollapsed ? (
          <div className="py-5 flex flex-col items-center justify-center border-b border-slate-200/40 dark:border-slate-800/30 gap-2">
            <motion.div
              initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="relative group cursor-pointer flex items-center justify-center"
              onClick={toggleCollapse}
            >
              <div className="absolute inset-0 bg-purple-500/15 dark:bg-purple-500/20 rounded-full filter blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />
              <DemaghDarshLogo className="w-[52px] h-[52px] group-hover:scale-105 group-hover:drop-shadow-[0_0_12px_rgba(168,85,247,0.5)] transition-all duration-300" />
              <span className={cn(
                "absolute px-2.5 py-1.5 bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap pointer-events-none shadow-lg z-50",
                language === 'ar' ? 'right-full mr-3' : 'left-full ml-3'
              )}>
                {t.appName} - {language === 'ar' ? 'توسيع الشريط الجانبي' : 'Expand Sidebar'}
              </span>
            </motion.div>
          </div>
        ) : (
          <div className="p-5 flex items-center justify-between border-b border-slate-200/40 dark:border-slate-800/30">
            <div className="flex items-center gap-3">
              <motion.div
                initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
                className="relative group cursor-pointer flex items-center justify-center"
                onClick={toggleCollapse}
              >
                <div className="absolute inset-0 bg-purple-500/15 dark:bg-purple-500/20 rounded-full filter blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />
                <DemaghDarshLogo className="w-[52px] h-[52px] group-hover:scale-105 group-hover:drop-shadow-[0_0_12px_rgba(168,85,247,0.5)] transition-all duration-300" />
              </motion.div>
              <div>
                <h1 className="text-sm font-black text-slate-900 dark:text-slate-100 tracking-tight leading-tight uppercase">
                  {t.appName}
                </h1>
                <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 block -mt-0.5">
                  Personal AI OS
                </span>
              </div>
            </div>
            <button
              onClick={toggleCollapse}
              className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors"
              title={language === 'ar' ? 'طي الشريط الجانبي' : 'Collapse Sidebar'}
            >
              {language === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>
        )}

        {/* Global AI Action & Fast Search commands */}
        <div className="p-3.5 flex flex-col gap-2.5">
          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={openCopilot}
            className={cn(
              "bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 text-white font-black transition-all shadow-md shadow-indigo-600/15 relative overflow-hidden group flex items-center rounded-2xl",
              isCollapsed ? "w-10 h-10 p-0 justify-center mx-auto" : "w-full py-3 px-3.5 justify-between text-xs"
            )}
          >
            <span className="absolute inset-0 w-full h-full bg-linear-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer pointer-events-none" />
            <div className="flex items-center gap-2 relative z-10 shrink-0">
              <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              {!isCollapsed && <span>{language === 'ar' ? 'المساعد الشامل AI' : 'Global AI Copilot'}</span>}
            </div>
            {!isCollapsed && (
              <kbd className="text-[9px] font-mono bg-white/20 px-1.5 py-0.5 rounded text-white relative z-10">
                Ctrl+J
              </kbd>
            )}
            {isCollapsed && (
              <span className={cn(
                "absolute px-2.5 py-1.5 bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap pointer-events-none shadow-lg z-50",
                language === 'ar' ? 'right-full mr-3' : 'left-full ml-3'
              )}>
                {language === 'ar' ? 'المساعد الشامل AI (Ctrl+J)' : 'Global AI Copilot (Ctrl+J)'}
              </span>
            )}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            onClick={openSearch}
            className={cn(
              "bg-slate-50 dark:bg-slate-900/60 border border-slate-200/50 dark:border-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold transition-all flex items-center rounded-2xl",
              isCollapsed ? "w-10 h-10 p-0 justify-center mx-auto" : "w-full py-2.5 px-3.5 justify-between text-xs"
            )}
          >
            <div className="flex items-center gap-2 shrink-0">
              <Search className="w-4 h-4 text-slate-400" />
              {!isCollapsed && <span>{language === 'ar' ? 'مركز العمليات' : 'Command Center'}</span>}
            </div>
            {!isCollapsed && (
              <kbd className="text-[9px] font-mono bg-slate-200/60 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-500 dark:text-slate-400">
                Ctrl+K
              </kbd>
            )}
            {isCollapsed && (
              <span className={cn(
                "absolute px-2.5 py-1.5 bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap pointer-events-none shadow-lg z-50",
                language === 'ar' ? 'right-full mr-3' : 'left-full ml-3'
              )}>
                {language === 'ar' ? 'مركز العمليات (Ctrl+K)' : 'Command Center (Ctrl+K)'}
              </span>
            )}
          </motion.button>
        </div>

        {/* Navigation Groups Container */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-2.5 space-y-6">
          {renderNavGroup(language === 'ar' ? 'الرئيسية' : 'Core OS', mainNav)}
          {renderNavGroup(language === 'ar' ? 'الدراسة والأكاديميات' : 'Academics', academicNav)}
          {renderNavGroup(language === 'ar' ? 'الأداء والإعدادات' : 'System', systemNav)}
        </nav>

        {/* Luxury Sidebar Footer */}
        <div className="p-3.5 border-t border-slate-200/40 dark:border-slate-800/30 flex flex-col items-center gap-3 bg-slate-50/30 dark:bg-slate-950/10">
          {isCollapsed ? (
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono text-xs border border-amber-500/10 group relative cursor-pointer">
              L{stats.level}
              <span className={cn(
                "absolute px-2.5 py-1.5 bg-slate-900 dark:bg-slate-800 text-white text-[11px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 whitespace-nowrap pointer-events-none shadow-lg z-50",
                language === 'ar' ? 'right-full mr-3' : 'left-full ml-3'
              )}>
                {stats.xp} {t.common.xpShort} (Level {stats.level})
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 text-xs font-extrabold text-slate-700 dark:text-slate-300 w-full">
              <div className="w-7 h-7 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono text-xs border border-amber-500/10">
                L{stats.level}
              </div>
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 block -mb-0.5">Stamina Level</span>
                <span>{stats.xp} {t.common.xpShort}</span>
              </div>
            </div>
          )}

          {/* Quick Toggles */}
          <div className={cn("flex items-center gap-1", isCollapsed ? "flex-col" : "justify-between w-full")}>
            <button
              onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-xs font-bold uppercase"
              title={t.settings.languageLabel}
            >
              <Globe className="w-4 h-4" />
            </button>
            <button
              onClick={() => setTheme(effectiveTheme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              title={t.settings.themeLabel}
            >
              {effectiveTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Slide Drawer Sidebar */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex justify-start select-none">
            {/* Backdrop Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileSidebarOpen(false)}
              className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            />

            {/* Sliding Panel */}
            <motion.div
              initial={slideInitial}
              animate={slideAnimate}
              exit={slideExit}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={cn(
                "relative w-72 h-full bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800/60 flex flex-col pt-[calc(1rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] z-50 shadow-2xl",
                language === 'ar' ? 'right-0 border-l' : 'left-0 border-r'
              )}
            >
              {/* Drawer Header */}
              <div className="p-4 flex items-center justify-between border-b border-slate-200/40 dark:border-slate-800/30">
                <div className="flex items-center gap-3">
                  <DemaghDarshLogo className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
                  <div>
                    <h1 className="text-sm font-black text-slate-900 dark:text-slate-100 tracking-tight leading-none uppercase">
                      {t.appName}
                    </h1>
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 block mt-1">
                      Personal AI OS
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Content */}
              <nav className="flex-1 overflow-y-auto p-4 space-y-6">
                {renderNavGroup(language === 'ar' ? 'الرئيسية' : 'Core OS', mainNav, true)}
                {renderNavGroup(language === 'ar' ? 'الدراسة والأكاديميات' : 'Academics', academicNav, true)}
                {renderNavGroup(language === 'ar' ? 'الأداء والإعدادات' : 'System', systemNav, true)}
              </nav>

              {/* Drawer Footer */}
              <div className="p-4 border-t border-slate-200/40 dark:border-slate-800/30 flex items-center justify-between bg-slate-50/30 dark:bg-slate-950/10">
                <div className="flex items-center gap-2.5 text-xs font-extrabold text-slate-700 dark:text-slate-300">
                  <div className="w-7 h-7 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-mono text-xs border border-amber-500/10">
                    L{stats.level}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 block -mb-0.5">Stamina Level</span>
                    <span>{stats.xp} {t.common.xpShort}</span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setLanguage(language === 'ar' ? 'en' : 'ar');
                      setIsMobileSidebarOpen(false);
                    }}
                    className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-xs font-bold uppercase cursor-pointer"
                  >
                    <Globe className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => {
                      setTheme(effectiveTheme === 'dark' ? 'light' : 'dark');
                      setIsMobileSidebarOpen(false);
                    }}
                    className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    {effectiveTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
