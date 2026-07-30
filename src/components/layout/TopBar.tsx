import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { motion } from 'motion/react';
import { Plus, Sun, Moon, Globe, Sparkles, Search, Menu, Bell } from 'lucide-react';
import { ProfileDrawer } from '../profile/ProfileDrawer';
import { cn } from '../../lib/utils';
import { DemaghDarshLogo } from '../../design/components/DemaghDarshLogo';

export const TopBar: React.FC = () => {
  const { 
    stats, 
    profile, 
    openQuickCapture, 
    openSearch, 
    openCopilot, 
    setIsMobileSidebarOpen 
  } = useApp();
  const { t, language, setLanguage } = useLanguage();
  const { effectiveTheme, setTheme } = useTheme();
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);

  // Parse avatar
  const [avatarEmoji, avatarBg] = profile.avatarUrl?.includes('|') 
    ? profile.avatarUrl.split('|') 
    : ['🧠', 'from-pink-500 to-rose-500'];

  const displayName = profile.nickname || profile.name || (language === 'ar' ? 'مصطفى' : 'Mustafa');

  return (
    <header className="sticky top-0 z-40 w-full bg-white/70 dark:bg-slate-950/40 backdrop-blur-md border-b border-slate-200/40 dark:border-slate-800/40 px-4 sm:px-6 flex items-center justify-between transition-all duration-300 pt-[env(safe-area-inset-top)] h-[calc(56px+env(safe-area-inset-top))] md:h-[calc(64px+env(safe-area-inset-top))]">
      {/* Left section: Hamburger (Mobile) + Brand Logo */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Mobile Hamburger menu */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsMobileSidebarOpen(true)}
          className="md:hidden w-11 h-11 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/40 dark:border-slate-800/40 transition-colors cursor-pointer"
          title={language === 'ar' ? 'القائمة' : 'Menu'}
        >
          <Menu className="w-5 h-5" />
        </motion.button>

        {/* Brand Logo - Desktop: Large, Mobile: Slightly smaller */}
        <div className="flex items-center justify-center select-none">
          <DemaghDarshLogo className="w-9 h-9 md:w-11 md:h-11 hover:scale-105 transition-transform" />
        </div>
      </div>

      {/* Right Section: Core Action Buttons with perfect touch targets */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {/* Global Spotlight Search */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={openSearch}
          className="w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/40 dark:border-slate-800/40 transition-colors cursor-pointer"
          title={language === 'ar' ? 'مركز الأوامر (Ctrl+K)' : 'Command Center (Ctrl+K)'}
        >
          <Search className="w-5 h-5" />
        </motion.button>

        {/* Global Copilot Action (AI) */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={openCopilot}
          className="w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/15 transition-colors cursor-pointer"
          title={language === 'ar' ? 'مساعد الذكاء الاصطناعي (Ctrl+J)' : 'Ask AI (Ctrl+J)'}
        >
          <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
        </motion.button>

        {/* Quick Capture floating trigger */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={openQuickCapture}
          className="w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-700 hover:border-indigo-600 transition-colors cursor-pointer"
          title={t.dashboard.quickCapture}
        >
          <Plus className="w-5 h-5" />
        </motion.button>

        {/* Notifications */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/40 dark:border-slate-800/40 transition-colors cursor-pointer relative"
          title={language === 'ar' ? 'الإشعارات' : 'Notifications'}
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-3 right-3 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
        </motion.button>

        {/* Language Switch */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
          className="w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/40 dark:border-slate-800/40 transition-colors cursor-pointer hidden sm:flex"
          title={t.settings.languageLabel}
        >
          <Globe className="w-5 h-5" />
        </motion.button>

        {/* Theme Toggler */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setTheme(effectiveTheme === 'dark' ? 'light' : 'dark')}
          className="w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-900/40 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 border border-slate-200/40 dark:border-slate-800/40 transition-colors cursor-pointer hidden sm:flex"
          title={t.settings.themeLabel}
        >
          {effectiveTheme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </motion.button>

        {/* Profile Pill Trigger */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsProfileDrawerOpen(true)}
          className="w-11 h-11 md:w-12 md:h-12 flex items-center justify-center rounded-full bg-slate-50 dark:bg-slate-900/60 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/40 dark:border-slate-800/40 transition-all cursor-pointer ml-1 mr-1"
          title={displayName}
        >
          <div className={cn("w-8 h-8 rounded-full bg-gradient-to-tr flex items-center justify-center text-sm shadow-xs", avatarBg)}>
            {avatarEmoji}
          </div>
        </motion.button>
      </div>

      {/* Render Profile Drawer */}
      <ProfileDrawer isOpen={isProfileDrawerOpen} onClose={() => setIsProfileDrawerOpen(false)} />
    </header>
  );
};
