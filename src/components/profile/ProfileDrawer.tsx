import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { storageService } from '../../services/storage';
import { cn } from '../../lib/utils';
import {
  X,
  User,
  Shield,
  Save,
  Clock,
  Settings,
  Languages,
  Sparkles,
  BookOpen,
  Briefcase,
  Flame,
  Award,
  BookOpenCheck
} from 'lucide-react';

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

const AVATAR_PRESETS = [
  { emoji: '🧠', bg: 'from-pink-500 to-rose-500' },
  { emoji: '🚀', bg: 'from-amber-500 to-orange-500' },
  { emoji: '🎓', bg: 'from-blue-500 to-indigo-500' },
  { emoji: '💼', bg: 'from-emerald-500 to-teal-500' },
  { emoji: '🎨', bg: 'from-purple-500 to-indigo-500' },
  { emoji: '✨', bg: 'from-cyan-500 to-blue-500' },
  { emoji: '🌸', bg: 'from-pink-500 to-purple-500' },
  { emoji: '🐱', bg: 'from-teal-500 to-emerald-500' },
  { emoji: '🔥', bg: 'from-red-500 to-orange-500' },
];

export const ProfileDrawer: React.FC<ProfileDrawerProps> = ({ isOpen, onClose }) => {
  const { profile, settings, stats, refreshData } = useApp();
  const { language, setLanguage } = useLanguage();
  const { effectiveTheme, setTheme } = useTheme();
  const { refreshProfile } = useAuth();

  // Local Form States
  const [fullName, setFullName] = useState('');
  const [nickname, setNickname] = useState('');
  const [avatarIndex, setAvatarIndex] = useState(0);
  const [customEmoji, setCustomEmoji] = useState('');
  const [pref, setPref] = useState<'study' | 'work'>('study');
  
  // Study/Work timings
  const [studyStart, setStudyStart] = useState('18:00');
  const [studyEnd, setStudyEnd] = useState('22:00');
  const [workingStart, setWorkingStart] = useState('09:00');
  const [workingEnd, setWorkingEnd] = useState('17:00');
  
  // Focus timers
  const [focusDuration, setFocusDuration] = useState(25);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [successMsg, setSuccessMsg] = useState('');

  // Sync state with App state when drawer opens or updates
  useEffect(() => {
    if (isOpen) {
      setFullName(profile.name || '');
      setNickname(profile.nickname || '');
      
      // Parse avatar
      const parsedAvatar = profile.avatarUrl || '🧠|from-pink-500 to-rose-500';
      const [emoji, bg] = parsedAvatar.split('|');
      const foundIdx = AVATAR_PRESETS.findIndex(av => av.emoji === emoji && av.bg === bg);
      if (foundIdx !== -1) {
        setAvatarIndex(foundIdx);
        setCustomEmoji('');
      } else {
        setCustomEmoji(emoji || '');
      }

      setPref(settings.studyOrWorkPreference || 'study');
      setStudyStart(settings.studyHoursStart || '18:00');
      setStudyEnd(settings.studyHoursEnd || '22:00');
      setWorkingStart(settings.workingHoursStart || '09:00');
      setWorkingEnd(settings.workingHoursEnd || '17:00');
      setFocusDuration(settings.defaultFocusDurationMinutes || 25);
      setErrors({});
      setSuccessMsg('');
    }
  }, [isOpen, profile, settings]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!fullName.trim()) {
      newErrors.name = language === 'ar' ? 'الاسم الكامل مطلوب' : 'Full Name is required';
    }

    // Time validation helper
    const timeToMin = (t: string) => {
      const [h, m] = t.split(':').map(Number);
      return h * 60 + m;
    };

    if (timeToMin(studyStart) >= timeToMin(studyEnd)) {
      newErrors.studyTime = language === 'ar' 
        ? 'وقت نهاية المذاكرة يجب أن يكون بعد وقت البدء' 
        : 'Study end time must be after start time';
    }

    if (timeToMin(workingStart) >= timeToMin(workingEnd)) {
      newErrors.workingTime = language === 'ar' 
        ? 'وقت نهاية العمل يجب أن يكون بعد وقت البدء' 
        : 'Working end time must be after start time';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;

    // Get Avatar format
    const finalEmoji = customEmoji.trim() || AVATAR_PRESETS[avatarIndex].emoji;
    const finalBg = AVATAR_PRESETS[avatarIndex].bg;

    storageService.updateProfile({
      name: fullName.trim(),
      nickname: nickname.trim() || undefined,
      avatarUrl: `${finalEmoji}|${finalBg}`,
    });

    try {
      refreshProfile();
    } catch (e) {
      console.error('Error refreshing auth profile:', e);
    }

    storageService.updateSettings({
      language: language,
      theme: effectiveTheme === 'dark' ? 'dark' : 'light',
      studyOrWorkPreference: pref,
      studyHoursStart: studyStart,
      studyHoursEnd: studyEnd,
      workingHoursStart: workingStart,
      workingHoursEnd: workingEnd,
      defaultFocusDurationMinutes: Number(focusDuration),
    });

    try {
      localStorage.setItem('demagh_darsh_username', nickname.trim() || fullName.trim());
    } catch {}

    refreshData();
    setSuccessMsg(language === 'ar' ? 'تم الحفظ والتطبيق فورا! ✨' : 'Profile updated successfully! ✨');
    
    // Clear message after 3 seconds
    setTimeout(() => {
      setSuccessMsg('');
    }, 3000);
  };

  const activeAvatarEmoji = customEmoji.trim() || AVATAR_PRESETS[avatarIndex].emoji;
  const activeAvatarBg = AVATAR_PRESETS[avatarIndex].bg;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 cursor-pointer"
          />

          {/* Drawer Sidebar */}
          <motion.div
            initial={{ x: language === 'ar' ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: language === 'ar' ? '-100%' : '100%' }}
            transition={{ type: 'spring', damping: 24, stiffness: 220 }}
            className={cn(
              "fixed top-0 bottom-0 w-full max-w-md bg-white dark:bg-slate-900 border-slate-200/50 dark:border-slate-800/60 shadow-2xl z-50 flex flex-col overflow-hidden select-none",
              language === 'ar' ? "left-0 border-r" : "right-0 border-l"
            )}
            dir={language === 'ar' ? 'rtl' : 'ltr'}
          >
            {/* Header */}
            <div className="p-5 border-b border-slate-200/50 dark:border-slate-800/40 flex items-center justify-between bg-slate-50 dark:bg-slate-950/20">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-indigo-500 animate-spin-slow" />
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                  {language === 'ar' ? 'ملف التشغيل المخصص' : 'Personalization Hub'}
                </h3>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Content Container (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              
              {/* Profile XP Badge */}
              <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/10 rounded-2xl p-4 flex items-center gap-4">
                <div className={cn("w-14 h-14 rounded-full bg-gradient-to-tr flex items-center justify-center text-2.5xl shrink-0 shadow-sm", activeAvatarBg)}>
                  {activeAvatarEmoji}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black text-slate-800 dark:text-slate-200 truncate">
                      {nickname || fullName || (language === 'ar' ? 'مستخدم درش' : 'Darsh User')}
                    </span>
                    <span className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 shrink-0">
                      {language === 'ar' ? `المستوى ${stats.level}` : `Lvl ${stats.level}`}
                    </span>
                  </div>
                  
                  {/* XP Progress Bar */}
                  <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className="bg-indigo-600 dark:bg-indigo-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(100, (stats.xp / stats.nextLevelXp) * 100)}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[9px] font-mono font-bold text-slate-400 mt-1">
                    <span>{stats.xp} XP</span>
                    <span>{stats.nextLevelXp} XP</span>
                  </div>
                </div>
              </div>

              {/* Edit Details Section */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                  {language === 'ar' ? 'الهوية والملف الشخصي' : 'Identity & Avatar'}
                </h4>

                {/* Avatar Presets Selection */}
                <div className="space-y-2">
                  <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500">
                    {language === 'ar' ? 'اختر رمزك المفضل:' : 'Select Preset Avatar:'}
                  </span>
                  <div className="grid grid-cols-5 gap-2">
                    {AVATAR_PRESETS.map((av, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setAvatarIndex(idx);
                          setCustomEmoji('');
                        }}
                        className={cn(
                          "w-10 h-10 rounded-xl text-lg flex items-center justify-center transition-all bg-slate-50 dark:bg-slate-950/40 border hover:scale-105",
                          avatarIndex === idx && !customEmoji
                            ? "border-indigo-500 ring-2 ring-indigo-500/20 bg-indigo-50/50 dark:bg-indigo-950/25"
                            : "border-slate-200 dark:border-slate-800/60"
                        )}
                      >
                        {av.emoji}
                      </button>
                    ))}
                    {/* Custom input box */}
                    <input
                      type="text"
                      maxLength={2}
                      value={customEmoji}
                      onChange={(e) => setCustomEmoji(e.target.value)}
                      placeholder="Custom"
                      className={cn(
                        "w-full text-center py-2 text-xs font-bold bg-slate-50 dark:bg-slate-950/40 border rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 dark:text-slate-200 transition-all",
                        customEmoji ? "border-indigo-500 ring-1 ring-indigo-500" : "border-slate-200 dark:border-slate-800/60"
                      )}
                    />
                  </div>
                </div>

                {/* Inputs */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider mb-1">
                      {language === 'ar' ? 'الاسم الكامل *' : 'Full Name *'}
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={language === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                      className="w-full px-4 py-2.5 text-xs font-bold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-slate-800 dark:text-slate-200 transition-all"
                    />
                    {errors.name && (
                      <span className="text-[10px] text-rose-500 font-bold mt-1 block">{errors.name}</span>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider mb-1">
                      {language === 'ar' ? 'الاسم المستعار' : 'Nickname'}
                    </label>
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder={language === 'ar' ? 'اسم الدلع' : 'Nickname'}
                      className="w-full px-4 py-2.5 text-xs font-bold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500 text-slate-800 dark:text-slate-200 transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/40" />

              {/* Preferences section */}
              <div className="space-y-4">
                <h4 className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                  {language === 'ar' ? 'تفضيلات التشغيل ومواعيد اليوم' : 'Operation Settings'}
                </h4>

                {/* Preference buttons */}
                <div>
                  <span className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500 mb-1.5">
                    {language === 'ar' ? 'نمط عمل مساحة اليوم الافتراضية' : 'Default Daily Mode Track'}
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPref('study')}
                      className={cn(
                        "py-2 px-3 rounded-xl text-xs font-extrabold border transition-all cursor-pointer flex items-center justify-center gap-1.5",
                        pref === 'study'
                          ? "bg-indigo-50/50 dark:bg-indigo-950/15 border-indigo-500 text-indigo-600 dark:text-indigo-400"
                          : "bg-slate-50/50 dark:bg-slate-950/20 border-slate-200 dark:border-slate-800 text-slate-500"
                      )}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'دراسي' : 'Academic'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPref('work')}
                      className={cn(
                        "py-2 px-3 rounded-xl text-xs font-extrabold border transition-all cursor-pointer flex items-center justify-center gap-1.5",
                        pref === 'work'
                          ? "bg-indigo-50/50 dark:bg-indigo-950/15 border-indigo-500 text-indigo-600 dark:text-indigo-400"
                          : "bg-slate-50/50 dark:bg-slate-950/20 border-slate-200 dark:border-slate-800 text-slate-500"
                      )}
                    >
                      <Briefcase className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'عملي / مهني' : 'Productivity'}</span>
                    </button>
                  </div>
                </div>

                {/* Study hours block */}
                <div className="space-y-3 bg-slate-50 dark:bg-slate-950/20 border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-3">
                  <div className="flex items-center gap-1 text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">
                    <BookOpen className="w-3 h-3" />
                    <span>{language === 'ar' ? 'مواعيد تحصيل المذاكرة' : 'Study Focus Schedule'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 mb-1">
                        {language === 'ar' ? 'وقت البدء' : 'Start Time'}
                      </label>
                      <input
                        type="time"
                        value={studyStart}
                        onChange={(e) => setStudyStart(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 mb-1">
                        {language === 'ar' ? 'وقت النهاية' : 'End Time'}
                      </label>
                      <input
                        type="time"
                        value={studyEnd}
                        onChange={(e) => setStudyEnd(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
                      />
                    </div>
                  </div>
                  {errors.studyTime && (
                    <span className="text-[9px] text-rose-500 font-bold block">{errors.studyTime}</span>
                  )}
                </div>

                {/* Working hours block */}
                <div className="space-y-3 bg-slate-50 dark:bg-slate-950/20 border border-slate-200/50 dark:border-slate-800/40 rounded-2xl p-3">
                  <div className="flex items-center gap-1 text-[10px] font-black uppercase text-purple-600 dark:text-purple-400 tracking-wider">
                    <Briefcase className="w-3 h-3" />
                    <span>{language === 'ar' ? 'مواعيد ساعات العمل' : 'Professional Work Schedule'}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 mb-1">
                        {language === 'ar' ? 'وقت البدء' : 'Start Time'}
                      </label>
                      <input
                        type="time"
                        value={workingStart}
                        onChange={(e) => setWorkingStart(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 dark:text-slate-500 mb-1">
                        {language === 'ar' ? 'وقت النهاية' : 'End Time'}
                      </label>
                      <input
                        type="time"
                        value={workingEnd}
                        onChange={(e) => setWorkingEnd(e.target.value)}
                        className="w-full px-2.5 py-1.5 text-xs font-bold bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-800 dark:text-slate-200"
                      />
                    </div>
                  </div>
                  {errors.workingTime && (
                    <span className="text-[9px] text-rose-500 font-bold block">{errors.workingTime}</span>
                  )}
                </div>

                {/* Focus duration option */}
                <div className="space-y-2">
                  <span className="block text-[10px] font-extrabold text-slate-400 dark:text-slate-500">
                    {language === 'ar' ? 'مدة جلسة التركيز الافتراضية (بومودورو)' : 'Default Pomodoro Session block'}
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {[25, 45, 60, 90].map((dur) => (
                      <button
                        key={dur}
                        type="button"
                        onClick={() => setFocusDuration(dur)}
                        className={cn(
                          "py-1.5 text-[11px] font-bold rounded-lg border transition-all cursor-pointer text-center",
                          focusDuration === dur
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                            : "bg-slate-50/50 dark:bg-slate-950/20 border-slate-200 dark:border-slate-800 text-slate-600 hover:bg-slate-100"
                        )}
                      >
                        {language === 'ar' ? `${dur} د` : `${dur}m`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lang & Theme Quick Toggles inside Drawer */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <span className="block text-[9px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider mb-1">
                      {language === 'ar' ? 'اللغة' : 'Language'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')}
                      className="w-full py-2 bg-slate-50 dark:bg-slate-950/25 border border-slate-200 dark:border-slate-800/60 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5"
                    >
                      <Languages className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'English' : 'العربية'}</span>
                    </button>
                  </div>

                  <div>
                    <span className="block text-[9px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider mb-1">
                      {language === 'ar' ? 'المظهر' : 'UI Appearance'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setTheme(effectiveTheme === 'dark' ? 'light' : 'dark')}
                      className="w-full py-2 bg-slate-50 dark:bg-slate-950/25 border border-slate-200 dark:border-slate-800/60 rounded-xl text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition-all text-slate-700 dark:text-slate-300 flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                      <span>{effectiveTheme === 'dark' ? (language === 'ar' ? 'الوضع الفاتح' : 'Light Mode') : (language === 'ar' ? 'الوضع الداكن' : 'Dark Mode')}</span>
                    </button>
                  </div>
                </div>

              </div>

            </div>

            {/* Sticky Action Footer */}
            <div className="p-4 border-t border-slate-200/50 dark:border-slate-800/40 bg-slate-50 dark:bg-slate-950/20 flex flex-col gap-2">
              <AnimatePresence>
                {successMsg && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-center text-xs font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 dark:bg-emerald-500/5 py-2 rounded-xl border border-emerald-500/20"
                  >
                    {successMsg}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="button"
                onClick={handleSave}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-600/10 transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{language === 'ar' ? 'تطبيق وحفظ التعديلات' : 'Save & Update Realtime'}</span>
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
