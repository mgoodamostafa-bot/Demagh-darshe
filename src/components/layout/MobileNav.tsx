import React, { useState, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { cn } from '../../lib/utils';
import {
  LayoutDashboard,
  CalendarDays,
  CheckSquare,
  Timer,
  MoreHorizontal,
  FolderKanban,
  BookOpen,
  FileCheck,
  Award,
  Calendar,
  RotateCcw,
  Trophy,
  Settings,
  X,
  Brain,
  Sparkles,
  Shield,
} from 'lucide-react';

export const MobileNav: React.FC = () => {
  const { activeTab, setActiveTab, openCopilot } = useApp();
  const { t, language } = useLanguage();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const lastClickedTabRef = useRef<{ id: string; time: number }>({ id: '', time: 0 });

  const handleNavClick = (id: string) => {
    const now = Date.now();
    const isDoubleTap = lastClickedTabRef.current.id === id && (now - lastClickedTabRef.current.time) < 300;
    
    lastClickedTabRef.current = { id, time: now };

    if (isDoubleTap) {
      // Double tap: scroll smoothly to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
      const event = new CustomEvent('doubleTapTab', { detail: { tab: id } });
      window.dispatchEvent(event);
    }

    setActiveTab(id);
    setIsMoreOpen(false);
  };

  // Exactly 4 items here + 1 more button = 5 items in total bottom bar
  const primaryItems = [
    { id: 'dashboard', label: t.nav.dashboard, icon: <LayoutDashboard className="w-5 h-5" /> },
    { id: 'today', label: t.nav.today, icon: <CalendarDays className="w-5 h-5" /> },
    { id: 'tasks', label: t.nav.tasks, icon: <CheckSquare className="w-5 h-5" /> },
    { id: 'brain', label: language === 'ar' ? 'العقل الثاني' : 'Notes', icon: <Brain className="w-5 h-5 text-purple-500" /> },
  ];

  const secondaryItems = [
    { id: 'focus', label: t.nav.focus, icon: <Timer className="w-4 h-4 text-amber-500" /> },
    { id: 'projects', label: t.nav.projects, icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'subjects', label: t.nav.subjects, icon: <BookOpen className="w-4 h-4" /> },
    { id: 'assignments', label: t.nav.assignments, icon: <FileCheck className="w-4 h-4" /> },
    { id: 'exams', label: t.nav.exams, icon: <Award className="w-4 h-4 text-rose-500" /> },
    { id: 'study_plans', label: t.nav.studyPlans, icon: <Calendar className="w-4 h-4" /> },
    { id: 'revision', label: t.nav.revision, icon: <RotateCcw className="w-4 h-4" /> },
    { id: 'personalization', label: t.nav.personalization, icon: <Shield className="w-4 h-4 text-emerald-500" /> },
    { id: 'achievements', label: t.nav.achievements, icon: <Trophy className="w-4 h-4" /> },
    { id: 'settings', label: t.nav.settings, icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <>
      {/* Floating AI Copilot Trigger Button on Mobile */}
      <div className="md:hidden fixed bottom-20 end-4 z-40">
        <button
          onClick={openCopilot}
          className="w-12 h-12 rounded-full bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/40 border border-indigo-400/30 active:scale-95 transition-all cursor-pointer"
          title="AI Copilot"
        >
          <Sparkles className="w-6 h-6 text-amber-300 animate-pulse-subtle" />
        </button>
      </div>

      {/* Slide-Up Drawer for "More" Menu */}
      {isMoreOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex flex-col justify-end">
          <div
            className="fixed inset-0"
            onClick={() => setIsMoreOpen(false)}
            aria-hidden="true"
          />

          <div className="relative z-50 bg-white dark:bg-slate-900 rounded-t-3xl border-t border-slate-200 dark:border-slate-800/80 p-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] space-y-4 max-h-[80vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200/40 dark:border-slate-800/40">
              <span className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {t.nav.more}
              </span>
              <button
                onClick={() => setIsMoreOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {secondaryItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 hover:bg-indigo-50/50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all text-start cursor-pointer border border-slate-100 dark:border-slate-800/20"
                >
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Bottom Navigation Bar with exactly 5 items & safe area support */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-lg border-t border-slate-200/80 dark:border-slate-800/80 px-2 pt-2.5 pb-[calc(0.5rem+env(safe-area-inset-bottom))] flex justify-around items-center">
        {primaryItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={cn(
                'flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer',
                isActive
                  ? 'text-indigo-600 dark:text-indigo-400 font-black scale-105'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              )}
            >
              {item.icon}
              <span className="text-[10px] font-bold mt-0.5 whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}

        {/* More Button */}
        <button
          onClick={() => setIsMoreOpen((prev) => !prev)}
          className={cn(
            'flex flex-col items-center justify-center py-1 px-2 rounded-xl transition-all cursor-pointer',
            isMoreOpen
              ? 'text-indigo-600 dark:text-indigo-400 font-black scale-105'
              : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
          )}
        >
          <MoreHorizontal className="w-5 h-5" />
          <span className="text-[10px] font-bold mt-0.5 whitespace-nowrap">{t.nav.more}</span>
        </button>
      </nav>
    </>
  );
};
