import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DemaghDarshLogo } from '../../design/components/DemaghDarshLogo';
import { cn } from '../../lib/utils';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { storageService } from '../../services/storage';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { getSupabaseClient } from '../../lib/supabase/client';
import {
  Sparkles,
  BookOpen,
  Briefcase,
  Sun,
  Moon,
  Check,
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  ChevronLeft,
  Mail,
  Lock,
  User as UserIcon,
  Smile,
  AlertCircle,
  Clock,
  ShieldAlert
} from 'lucide-react';

interface WelcomeFlowProps {
  onComplete: () => void;
  initialMode?: 'welcome' | 'login' | 'signup' | 'confirmation' | 'profile_setup';
}

const AVATAR_PRESETS = [
  { emoji: '🧠', bg: 'from-pink-500 to-rose-500' },
  { emoji: '🚀', bg: 'from-amber-500 to-orange-500' },
  { emoji: '🎓', bg: 'from-blue-500 to-indigo-500' },
  { emoji: '💼', bg: 'from-emerald-500 to-teal-500' },
  { emoji: '🎨', bg: 'from-purple-500 to-indigo-500' },
  { emoji: '✨', bg: 'from-cyan-500 to-blue-500' },
];

export const WelcomeFlow: React.FC<WelcomeFlowProps> = ({ onComplete, initialMode }) => {
  const { language, setLanguage } = useLanguage();
  const { effectiveTheme, setTheme } = useTheme();
  const { refreshData } = useApp();
  const { signIn: authSignIn, signUp: authSignUp, resendConfirmationEmail, updateProfile: updateAuthProfile, profile: currentAuthProfile, isAuthenticated, startGuestSession } = useAuth();

  const isSupabaseAvailable = getSupabaseClient() !== null;

  // Flow State
  // Mode can be: 'welcome' | 'login' | 'signup' | 'confirmation' | 'profile_setup'
  const [flowMode, setFlowMode] = useState<'welcome' | 'login' | 'signup' | 'confirmation' | 'profile_setup'>(initialMode || 'welcome');

  // Form State
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [nickname, setNickname] = useState<string>('');
  const [avatarIndex, setAvatarIndex] = useState<number>(0);
  const [customEmoji, setCustomEmoji] = useState<string>('');
  const [preference, setPreference] = useState<'study' | 'work'>('study');
  const [error, setError] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  useEffect(() => {
    if (initialMode) {
      setFlowMode(initialMode);
    }
  }, [initialMode]);

  useEffect(() => {
    if (currentAuthProfile?.fullName && !fullName) {
      setFullName(currentAuthProfile.fullName);
    }
    if (currentAuthProfile?.nickname && !nickname) {
      setNickname(currentAuthProfile.nickname);
    }
  }, [currentAuthProfile]);

  // Cooldown states for resending verification email
  const [resendCooldown, setResendCooldown] = useState<number>(0);
  const [resendStatus, setResendStatus] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const [resendError, setResendError] = useState<string>('');

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const interval = setInterval(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [resendCooldown]);

  const handleResend = async () => {
    if (resendCooldown > 0 || !email) return;
    setResendStatus('sending');
    setResendError('');
    try {
      await resendConfirmationEmail(email);
      setResendStatus('success');
      setResendCooldown(60); // 60 seconds cooldown
    } catch (err: any) {
      setResendStatus('error');
      const rawMsg = err.message || '';
      if (/rate limit/i.test(rawMsg) || /over_email_send_rate_limit/i.test(rawMsg)) {
        setResendError(language === 'ar'
          ? 'تم تجاوز حد إرسال البريد الإلكتروني (Supabase Rate Limit). يرجى الانتظار بضع دقائق قبل محاولة طلب كود جديد.'
          : 'Email send rate limit exceeded (Supabase Rate Limit). Please wait a few minutes before requesting another confirmation email.');
      } else if (/load failed|failed to fetch|network error|fetch failed/i.test(rawMsg)) {
        setResendError(language === 'ar'
          ? 'تعذر الاتصال بخادم البريد الإلكتروني (خطأ في الاتصال / Load failed). يرجى التحقق من الاتصال بالإنترنت والمحاولة مجدداً.'
          : 'Unable to connect to email server (Network error / Load failed). Please check your internet connection and try again.');
      } else {
        setResendError(language === 'ar' ? `فشل إعادة الإرسال: ${rawMsg}` : `Failed to resend: ${rawMsg}`);
      }
    }
  };

  // If already authenticated and profile is already onboarded, auto-complete
  useEffect(() => {
    if (isAuthenticated && currentAuthProfile) {
      const onboarded = (currentAuthProfile as any).onboarded;
      if (onboarded) {
        onComplete();
      } else {
        // Logged in but needs profile setup
        setFlowMode('profile_setup');
      }
    }
  }, [isAuthenticated, currentAuthProfile, onComplete]);

  const handleStartLocal = () => {
    // Falls back to local profile setup
    setFlowMode('profile_setup');
  };

  const handleDirectLaunch = async () => {
    setIsSubmitting(true);
    setError('');
    try {
      if (startGuestSession) {
        await startGuestSession('مستخدم دماغ درش', undefined, '🧠|from-pink-500 to-rose-500', preference);
      }
      refreshData();
      onComplete();
    } catch (err: any) {
      console.error('[WELCOME_FLOW] Direct launch error:', err);
      setError(err?.message || (language === 'ar' ? 'تعذر تشغيل المنصة' : 'Failed to launch platform'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (flowMode === 'login') {
        if (!email.trim() || !password.trim()) {
          throw new Error(language === 'ar' ? 'الرجاء ملء جميع الحقول المطلوبة' : 'Please fill in all required fields');
        }
        await authSignIn(email.trim(), password);
        // Authentication state observer will dynamically update and route
      } else if (flowMode === 'signup') {
        if (!email.trim() || !password.trim() || !fullName.trim()) {
          throw new Error(language === 'ar' ? 'الرجاء ملء الحقول الأساسية: البريد والاسم وكلمة المرور' : 'Please fill in all core fields: Email, Name, and Password');
        }
        if (password.length < 6) {
          throw new Error(language === 'ar' ? 'يجب أن تحتوي كلمة المرور على 6 أحرف على الأقل' : 'Password must be at least 6 characters long');
        }

        const res = await authSignUp(email.trim(), password, fullName.trim(), nickname.trim() || undefined);
        if (res.confirmationRequired) {
          setFlowMode('confirmation');
        } else {
          setFlowMode('profile_setup');
        }
      }
    } catch (err: any) {
      const rawMsg = err.message || '';
      console.warn('[AUTH] Form submit error:', rawMsg);

      if (/email not confirmed/i.test(rawMsg) || /email_not_confirmed/i.test(rawMsg)) {
        const localized = language === 'ar'
          ? 'بريدك الإلكتروني غير مفعّل بعد. يرجى تأكيد بريدك الإلكتروني أو طلب إعادة إرسال رابط التفعيل.'
          : 'Your email address is not confirmed yet. Please verify your email or resend the activation link.';
        setError(localized);
        setFlowMode('confirmation');
      } else if (/rate limit/i.test(rawMsg) || /over_email_send_rate_limit/i.test(rawMsg)) {
        const localized = language === 'ar'
          ? 'تم تجاوز حد إرسال البريد الإلكتروني. يرجى الانتظار بضع دقائق ثم المحاولة مجدداً، أو يمكنك البدء فوراً بالنمط المحلي.'
          : 'Email send rate limit exceeded. Please wait a few minutes, or continue immediately in Local Mode.';
        setError(localized);
      } else if (/invalid login credentials/i.test(rawMsg) || /invalid_credentials/i.test(rawMsg)) {
        setError(language === 'ar' ? 'بيانات الدخول غير صحيحة (البريد أو كلمة المرور)' : 'Invalid login credentials (email or password)');
      } else if (/user already registered/i.test(rawMsg) || /already exists/i.test(rawMsg)) {
        setError(language === 'ar' ? 'هذا البريد الإلكتروني مسجل بالفعل. يمكنك تسجيل الدخول بدلاً من التسجيل.' : 'This email is already registered. Please sign in instead.');
      } else if (/load failed|failed to fetch|network error|fetch failed/i.test(rawMsg)) {
        const localized = language === 'ar'
          ? 'تعذر الاتصال بخادم المصادقة (خطأ في الاتصال / Load failed). يرجى التحقق من اتصال الإنترنت، أو يمكنك الاستمرار بالنمط المحلي.'
          : 'Unable to connect to auth server (Network error / Load failed). Please check your internet connection or continue in Local Mode.';
        setError(localized);
      } else {
        setError(rawMsg || (language === 'ar' ? 'حدث خطأ أثناء الاتصال بالخادم' : 'An error occurred during authentication'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete = async () => {
    if (!fullName.trim() && flowMode === 'profile_setup') {
      setError(language === 'ar' ? 'الرجاء إدخال اسمك الكريم لتخصيص التجربة' : 'Please enter your full name to customize your experience');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const avatarEmoji = customEmoji.trim() || AVATAR_PRESETS[avatarIndex].emoji;
      const avatarBg = AVATAR_PRESETS[avatarIndex].bg;
      const avatarFull = `${avatarEmoji}|${avatarBg}`;

      const nameToUse = fullName.trim() || (currentAuthProfile?.fullName) || 'مستخدم دماغ درش';
      const nicknameToUse = nickname.trim() || currentAuthProfile?.nickname;

      if (!isAuthenticated && startGuestSession) {
        await startGuestSession(nameToUse, nicknameToUse, avatarFull, preference);
      } else if (updateAuthProfile) {
        await updateAuthProfile({
          fullName: nameToUse,
          nickname: nicknameToUse,
          avatarUrl: avatarFull,
          onboarded: true,
        });
      }

      storageService.updateProfile({
        name: nameToUse,
        nickname: nicknameToUse,
        avatarUrl: avatarFull,
        onboarded: true,
      });

      storageService.updateSettings({
        language: language,
        theme: effectiveTheme === 'dark' ? 'dark' : 'light',
        activeMode: preference === 'study' ? 'student' : 'personal',
        studyOrWorkPreference: preference,
        workingHoursStart: '09:00',
        workingHoursEnd: '17:00',
        studyHoursStart: '18:00',
        studyHoursEnd: '22:00',
      });

      try {
        localStorage.setItem('demagh_darsh_logged_in', 'true');
        localStorage.setItem('demagh_darsh_username', nicknameToUse || nameToUse);
      } catch (_) {}

      refreshData();
      onComplete();
    } catch (err: any) {
      console.error('[WELCOME_FLOW] Error during handleComplete:', err);
      setError(err?.message || (language === 'ar' ? 'تعذر إكمال التخصيص' : 'Failed to complete setup'));
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeAvatarEmoji = customEmoji.trim() || AVATAR_PRESETS[avatarIndex].emoji;
  const activeAvatarBg = AVATAR_PRESETS[avatarIndex].bg;

  return (
    <div
      className={cn(
        "min-h-screen w-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 md:p-8 relative overflow-hidden select-none transition-colors duration-300",
        effectiveTheme === 'dark' ? 'dark' : ''
      )}
      dir={language === 'ar' ? 'rtl' : 'ltr'}
    >
      {/* Premium subtle backdrop blur circles */}
      <div className="absolute top-1/4 left-1/4 w-[300px] md:w-[500px] h-[300px] md:h-[500px] bg-indigo-500/5 dark:bg-indigo-500/2 rounded-full filter blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[280px] md:w-[480px] h-[280px] md:h-[480px] bg-purple-500/5 dark:bg-purple-500/2 rounded-full filter blur-[100px] pointer-events-none" />

      <AnimatePresence mode="wait">
        {flowMode === 'welcome' && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xl flex flex-col items-center text-center px-4"
          >
            {/* Step 1: Big Logo with Soft Glow */}
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.8, ease: 'easeOut' }}
              className="relative group mb-8"
            >
              <div className="absolute inset-0 bg-purple-500/10 dark:bg-purple-500/15 rounded-full filter blur-2xl animate-pulse" />
              <DemaghDarshLogo className="w-28 h-28 drop-shadow-[0_0_15px_rgba(168,85,247,0.35)] transition-all duration-500 group-hover:scale-105" />
            </motion.div>

            {/* Apple-quality Typography */}
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="text-3xl md:text-5xl font-black text-slate-900 dark:text-slate-100 tracking-tight leading-tight mb-4 font-sans"
            >
              {language === 'ar' ? 'مرحباً بك في دماغ درش' : 'Welcome to Demagh Darsh'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="text-sm md:text-base text-slate-500 dark:text-slate-400 font-semibold max-w-md mb-8 leading-relaxed"
            >
              {language === 'ar'
                ? 'مساحة العمل الذكية المصممة خصيصاً لتنظيم المعرفة، جدولة المهام، ومحاكاة المذاكرة بالذكاء الاصطناعي.'
                : 'Your premium Personal AI Operating System to capture knowledge, organize life, study, and focus.'}
            </motion.p>

            <div className="flex flex-col gap-3 w-full max-w-sm">
              {isSupabaseAvailable ? (
                <>
                  <button
                    onClick={() => setFlowMode('signup')}
                    className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-600/10 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <span>{language === 'ar' ? 'إنشاء حساب سحابي جديد' : 'Create Cloud Account'}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>
                  
                  <button
                    onClick={() => setFlowMode('login')}
                    className="w-full py-3.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-black transition-all cursor-pointer"
                  >
                    {language === 'ar' ? 'تسجيل الدخول إلى حسابك' : 'Sign In to Account'}
                  </button>

                  <button
                    onClick={handleStartLocal}
                    className="w-full py-3 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-2 mt-1"
                  >
                    <span>{language === 'ar' ? 'التسجيل بدون حساب (النمط المحلي)' : 'Continue without account (Guest Mode)'}</span>
                  </button>

                  <button
                    onClick={handleDirectLaunch}
                    disabled={isSubmitting}
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-extrabold transition-all mt-1 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                    <span>{language === 'ar' ? 'تشغيل منصة درش الإنتاجية فوراً' : 'Launch Productivity Platform Directly'}</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={handleDirectLaunch}
                    disabled={isSubmitting}
                    className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-600/10 transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                    <span>{language === 'ar' ? 'تشغيل منصة درش الإنتاجية' : 'Launch Productivity Platform'}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>

                  <button
                    onClick={handleStartLocal}
                    className="w-full py-3 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-black transition-all cursor-pointer"
                  >
                    <span>{language === 'ar' ? 'التسجيل بدون حساب وتخصيص الخيارات' : 'Customize Profile & Launch'}</span>
                  </button>
                </>
              )}
            </div>
          </motion.div>
        )}

        {(flowMode === 'login' || flowMode === 'signup') && (
          <motion.div
            key="authForm"
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-100 dark:shadow-none"
          >
            <div className="flex flex-col items-center text-center mb-6">
              <DemaghDarshLogo className="w-14 h-14 mb-4" />
              <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-slate-50">
                {flowMode === 'login' 
                  ? (language === 'ar' ? 'تسجيل الدخول السحابي' : 'Cloud Sign In')
                  : (language === 'ar' ? 'إنشاء حساب جديد' : 'Create Cloud Account')}
              </h2>
              <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold mt-1 max-w-xs">
                {flowMode === 'login'
                  ? (language === 'ar' ? 'ادخل بيانات حسابك لمزامنة مساحة عملك' : 'Enter your email to restore your cloud workspace')
                  : (language === 'ar' ? 'احصل على مساحة سحابية كاملة ومزامنة تلقائية للمعرفات والمهام' : 'Get standard cloud synchronization for all your notes, tasks, and data')}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl text-red-600 dark:text-red-400 text-xs font-bold flex flex-col gap-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-500" />
                    <span className="leading-relaxed">{error}</span>
                  </div>
                  {(error.includes('حد إرسال') || error.includes('rate limit')) && (
                    <button
                      type="button"
                      onClick={handleStartLocal}
                      className="mt-1 py-1.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-[11px] font-black transition-all flex items-center justify-center gap-1.5 w-full cursor-pointer"
                    >
                      <span>{language === 'ar' ? 'الاستمرار بالنمط المحلي فوراً (تخطي الانتظار)' : 'Continue in Local Mode (Skip Waiting)'}</span>
                    </button>
                  )}
                  {(error.includes('مفعّل') || error.includes('confirmed')) && (
                    <button
                      type="button"
                      onClick={() => {
                        setError('');
                        setFlowMode('confirmation');
                      }}
                      className="mt-1 py-1.5 px-3 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-[11px] font-black transition-all flex items-center justify-center gap-1.5 w-full cursor-pointer"
                    >
                      <span>{language === 'ar' ? 'انتقال لصفحة إعادة إرسال رابط التفعيل' : 'Go to Resend Activation Page'}</span>
                    </button>
                  )}
                </div>
              )}

              {flowMode === 'signup' && (
                <>
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                      {language === 'ar' ? 'الاسم الكامل' : 'Full Name'}
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 start-3 flex items-center text-slate-400">
                        <UserIcon className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={language === 'ar' ? 'مصطفى أحمد' : 'Mostafa Ahmed'}
                        className="w-full ps-10 pe-4 py-3 text-xs font-semibold bg-slate-50/50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all text-slate-800 dark:text-slate-100 placeholder-slate-400"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                      {language === 'ar' ? 'الاسم المستعار (اختياري)' : 'Nickname (Optional)'}
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 start-3 flex items-center text-slate-400">
                        <Smile className="w-4 h-4" />
                      </span>
                      <input
                        type="text"
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder={language === 'ar' ? 'درش' : 'Darsh'}
                        className="w-full ps-10 pe-4 py-3 text-xs font-semibold bg-slate-50/50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all text-slate-800 dark:text-slate-100 placeholder-slate-400"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-1.5">
                <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                  {language === 'ar' ? 'البريد الإلكتروني' : 'Email Address'}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 start-3 flex items-center text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full ps-10 pe-4 py-3 text-xs font-semibold bg-slate-50/50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all text-slate-800 dark:text-slate-100 placeholder-slate-400"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                  {language === 'ar' ? 'كلمة المرور' : 'Password'}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 start-3 flex items-center text-slate-400">
                    <Lock className="w-4 h-4" />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full ps-10 pe-4 py-3 text-xs font-semibold bg-slate-50/50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all text-slate-800 dark:text-slate-100 placeholder-slate-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-600/10 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                {isSubmitting ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <span>
                      {flowMode === 'login'
                        ? (language === 'ar' ? 'تسجيل الدخول' : 'Sign In')
                        : (language === 'ar' ? 'إنشاء حساب جديد' : 'Create Account')}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex justify-between items-center text-xs mt-4">
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setFlowMode(flowMode === 'login' ? 'signup' : 'login');
                  }}
                  className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline"
                >
                  {flowMode === 'login'
                    ? (language === 'ar' ? 'ليس لديك حساب؟ سجل الآن' : "Don't have an account? Sign Up")
                    : (language === 'ar' ? 'لديك حساب بالفعل؟ سجل دخولك' : 'Already have an account? Sign In')}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setFlowMode('welcome');
                  }}
                  className="text-slate-400 dark:text-slate-500 font-semibold hover:text-slate-600 dark:hover:text-slate-300"
                >
                  {language === 'ar' ? 'إلغاء والعودة' : 'Cancel'}
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {flowMode === 'confirmation' && (
          <motion.div
            key="confirmation"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-8 text-center shadow-xl shadow-slate-100 dark:shadow-none"
          >
            <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6 relative">
              <div className="absolute inset-0 bg-amber-500/5 rounded-full animate-ping pointer-events-none" />
              <Clock className="w-8 h-8 relative z-10" />
            </div>

            <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-slate-50 mb-3">
              {language === 'ar' ? 'تأكيد الحساب معلق' : 'Confirmation Pending'}
            </h2>

            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed mb-4">
              {language === 'ar'
                ? 'لقد تم إرسال رابط تأكيد الحساب سحابياً. يرجى مراجعة بريدك لتفعيله والاستفادة الكاملة من ميزات المزامنة السحابية والنسخ الاحتياطي.'
                : 'A cloud verification link has been dispatched to your email address. Please open it to verify your account and unlock fully synchronized cloud workspaces.'}
            </p>

            {/* Email display and editing */}
            <div className="mb-6 p-3 bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/50 rounded-xl flex items-center justify-between gap-2 max-w-sm mx-auto">
              <div className="flex items-center gap-2 truncate">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-xs font-bold text-slate-700 dark:text-slate-300 truncate">{email}</span>
              </div>
              <button
                onClick={() => setFlowMode('signup')}
                className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline shrink-0"
              >
                {language === 'ar' ? 'تغيير البريد' : 'Change Email'}
              </button>
            </div>

            {resendStatus === 'success' && (
              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/40 rounded-xl text-emerald-600 dark:text-emerald-400 text-xs font-bold mb-4">
                {language === 'ar' ? 'تم إعادة إرسال بريد التفعيل بنجاح!' : 'Verification link has been resent successfully!'}
              </div>
            )}
            {resendStatus === 'error' && (
              <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl text-red-600 dark:text-red-400 text-xs font-bold mb-4">
                {resendError}
              </div>
            )}

            {/* Actions list */}
            <div className="space-y-3 w-full">
              <button
                onClick={handleResend}
                disabled={resendCooldown > 0 || resendStatus === 'sending'}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed"
              >
                {resendStatus === 'sending' ? (
                  <div className="w-4 h-4 border-2 border-slate-400 border-t-indigo-600 rounded-full animate-spin" />
                ) : resendCooldown > 0 ? (
                  <span>
                    {language === 'ar' 
                      ? `إعادة الإرسال بعد ${resendCooldown} ث` 
                      : `Resend in ${resendCooldown}s`}
                  </span>
                ) : (
                  <span>{language === 'ar' ? 'إعادة إرسال البريد' : 'Resend Verification Email'}</span>
                )}
              </button>

              <button
                onClick={() => {
                  setError('');
                  setFlowMode('login');
                }}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-600/10 transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>{language === 'ar' ? 'تسجيل الدخول بعد التفعيل' : 'Proceed to Login'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>

            <button
              onClick={() => {
                setError('');
                setFlowMode('welcome');
              }}
              className="text-xs text-slate-400 dark:text-slate-500 font-semibold hover:text-slate-600 dark:hover:text-slate-300 transition-all mt-6 inline-block hover:underline"
            >
              {language === 'ar' ? 'العودة إلى شاشة الترحيب' : 'Back to Welcome Screen'}
            </button>
          </motion.div>
        )}

        {flowMode === 'profile_setup' && (
          <motion.div
            key="profile_setup"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 md:p-8 shadow-xl shadow-slate-100 dark:shadow-none"
          >
            {/* Step Header */}
            <div className="flex justify-between items-center mb-6">
              <div>
                <span className="text-[10px] font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">
                  {language === 'ar' ? 'الخطوة الأخيرة وتكتمل مساحتك' : 'The Finishing Touches'}
                </span>
                <h2 className="text-lg md:text-xl font-black text-slate-800 dark:text-slate-100">
                  {language === 'ar' ? 'إضفاء الطابع الشخصي والافتراضي' : 'Personalize Your Space'}
                </h2>
              </div>

              {/* Minimal Dark/Light Switch */}
              <button
                type="button"
                onClick={() => setTheme(effectiveTheme === 'dark' ? 'light' : 'dark')}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800/40 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-all cursor-pointer shrink-0"
              >
                {effectiveTheme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/40 rounded-xl text-red-600 dark:text-red-400 text-xs font-bold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-6">
              {/* Row 1: Name and Nickname */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                    {language === 'ar' ? 'اسمك بالكامل' : 'Your Full Name'}
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={language === 'ar' ? 'مصطفى محمد' : 'Mostafa Mohamed'}
                    className="w-full px-4 py-3 text-xs font-semibold bg-slate-50/50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all text-slate-800 dark:text-slate-100 placeholder-slate-400"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">
                    {language === 'ar' ? 'ماذا تفضل أن نناديك؟ (اللقب)' : 'Your Nickname'}
                  </label>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder={language === 'ar' ? 'أبو صطيف / صاصا' : 'Darsh'}
                    className="w-full px-4 py-3 text-xs font-semibold bg-slate-50/50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all text-slate-800 dark:text-slate-100 placeholder-slate-400"
                  />
                </div>
              </div>

              {/* Row 2: Avatar Preset Selection */}
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider mb-2.5">
                  {language === 'ar' ? 'اختر أيقونة هويتك الرقمية ومظهرها' : 'Pick Your Digital Avatar Identity'}
                </label>
                
                <div className="grid grid-cols-6 gap-2.5">
                  {AVATAR_PRESETS.map((av, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setAvatarIndex(idx);
                        setCustomEmoji('');
                      }}
                      className={cn(
                        "aspect-square rounded-2xl flex items-center justify-center text-xl transition-all relative cursor-pointer bg-gradient-to-br shadow-xs border",
                        av.bg,
                        avatarIndex === idx && !customEmoji
                          ? "ring-2 ring-indigo-500 scale-[1.04] border-transparent"
                          : "opacity-60 hover:opacity-90 border-slate-100 dark:border-slate-800"
                      )}
                    >
                      <span>{av.emoji}</span>
                      {avatarIndex === idx && !customEmoji && (
                        <span className="absolute -top-1 -end-1 w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center text-white text-[8px] border border-white">
                          <Check className="w-2.5 h-2.5 stroke-[3px]" />
                        </span>
                      )}
                    </button>
                  ))}
                </div>

                {/* Custom Emoji field */}
                <div className="mt-3 flex gap-2 items-center">
                  <input
                    type="text"
                    maxLength={2}
                    value={customEmoji}
                    onChange={(e) => {
                      setCustomEmoji(e.target.value);
                    }}
                    placeholder={language === 'ar' ? 'أو ضع تعبير خاص بك (مثال: ⚡️)' : 'Or type a custom emoji (e.g., ⚡️)'}
                    className="flex-1 px-3 py-2 text-xs font-semibold bg-slate-50/50 dark:bg-slate-950/30 border border-slate-200 dark:border-slate-800 rounded-xl outline-none text-slate-800 dark:text-slate-100"
                  />
                  {customEmoji && (
                    <div className={cn("w-9 h-9 rounded-xl flex items-center justify-center text-xl bg-gradient-to-br shadow-xs shrink-0", AVATAR_PRESETS[avatarIndex].bg)}>
                      {customEmoji}
                    </div>
                  )}
                </div>
              </div>

              <div className="h-[1px] bg-slate-200/50 dark:bg-slate-800/40" />

              {/* Row 3: Study or Work focus preference */}
              <div>
                <label className="block text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider mb-2.5">
                  {language === 'ar' ? 'ما هو نمط التركيز الأساسي لك حالياً؟' : 'What is your current primary workspace focus?'}
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {/* Option 1: Study */}
                  <button
                    type="button"
                    onClick={() => setPreference('study')}
                    className={cn(
                      "p-4 rounded-2xl border text-start transition-all cursor-pointer flex items-start gap-3.5 relative",
                      preference === 'study'
                        ? "bg-indigo-50/30 dark:bg-indigo-950/10 border-indigo-500 text-indigo-600 dark:text-indigo-400"
                        : "bg-slate-50/30 dark:bg-slate-950/10 border-slate-200 dark:border-slate-800 text-slate-500"
                    )}
                  >
                    <span className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5">
                      <BookOpen className="w-5 h-5" />
                    </span>
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider mb-0.5 text-slate-800 dark:text-slate-200 font-sans">
                        {language === 'ar' ? 'التحصيل الأكاديمي والمذاكرة' : 'Academic & Study Track'}
                      </h4>
                      <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 leading-normal">
                        {language === 'ar' 
                          ? 'تفعيل كتل المواد والامتحانات وجدول الحصص الذكي.' 
                          : 'Activate tools tailored for student lives and curriculums.'}
                      </p>
                    </div>
                    {preference === 'study' && (
                      <span className="absolute top-3 end-3 w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 stroke-[3px]" />
                      </span>
                    )}
                  </button>

                  {/* Option 2: Work */}
                  <button
                    type="button"
                    onClick={() => setPreference('work')}
                    className={cn(
                      "p-4 rounded-2xl border text-start transition-all cursor-pointer flex items-start gap-3.5 relative",
                      preference === 'work'
                        ? "bg-indigo-50/30 dark:bg-indigo-950/10 border-indigo-500 text-indigo-600 dark:text-indigo-400"
                        : "bg-slate-50/30 dark:bg-slate-950/10 border-slate-200 dark:border-slate-800 text-slate-500"
                    )}
                  >
                    <span className="p-2.5 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5">
                      <Briefcase className="w-5 h-5" />
                    </span>
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider mb-0.5 text-slate-800 dark:text-slate-200 font-sans">
                        {language === 'ar' ? 'الإنتاجية والأعمال الحرة' : 'Productivity & Work Track'}
                      </h4>
                      <p className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 leading-normal">
                        {language === 'ar' 
                          ? 'تفعيل لوحة إدارة المهام اليومية، المخططات والمشاريع الكبيرة.' 
                          : 'Focus on daily deliverables, schedules, and active pipelines.'}
                      </p>
                    </div>
                    {preference === 'work' && (
                      <span className="absolute top-3 end-3 w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center">
                        <Check className="w-2.5 h-2.5 stroke-[3px]" />
                      </span>
                    )}
                  </button>
                </div>
              </div>

              {/* Complete Setup Trigger */}
              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                onClick={handleComplete}
                className="w-full py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl text-xs font-black shadow-lg shadow-indigo-600/15 transition-all flex items-center justify-center gap-2 group cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                <span>{language === 'ar' ? 'تشغيل منصة درش المخصصة' : 'Launch My Customized Workspace'}</span>
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
