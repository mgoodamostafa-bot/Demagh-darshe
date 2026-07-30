import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { DemaghDarshLogo } from '../../design/components/DemaghDarshLogo';
import { cn } from '../../lib/utils';
import { useLanguage } from '../../context/LanguageContext';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { WelcomeFlow } from './WelcomeFlow';
import { AlertTriangle, RotateCcw, LogOut, ChevronDown, ChevronUp, Bug } from 'lucide-react';

interface AuthWrapperProps {
  children: React.ReactNode;
}

export const AuthWrapper: React.FC<AuthWrapperProps> = ({ children }) => {
  const { language } = useLanguage();
  const { profile: appProfile, refreshData } = useApp();
  const {
    isAuthenticated,
    bootstrapState,
    authError,
    profile: authProfile,
    retryBootstrap,
    signOut,
  } = useAuth();

  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [showErrorDetails, setShowErrorDetails] = useState<boolean>(false);

  useEffect(() => {
    // Show splash screen for 2.6 seconds for premium load feeling
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2600);
    return () => clearTimeout(timer);
  }, []);

  // Pre-configured particles for splash screen background
  const particles = [
    { id: 1, top: '20%', left: '15%', delay: 0.2, duration: 4 },
    { id: 2, top: '15%', left: '80%', delay: 0.5, duration: 5 },
    { id: 3, top: '75%', left: '25%', delay: 0.8, duration: 4.5 },
    { id: 4, top: '65%', left: '75%', delay: 0.1, duration: 6 },
    { id: 5, top: '40%', left: '85%', delay: 0.4, duration: 3.5 },
    { id: 6, top: '80%', left: '60%', delay: 0.7, duration: 5.5 },
  ];

  const effectiveProfile = authProfile || appProfile;
  const isProfileOnboarded = Boolean(effectiveProfile && (effectiveProfile.onboarded !== false));

  return (
    <AnimatePresence mode="wait">
      {showSplash ? (
        <motion.div
          key="splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 overflow-hidden"
          dir={language === 'ar' ? 'rtl' : 'ltr'}
        >
          {/* Beautiful glowing background layers */}
          <div className="absolute inset-0 bg-radial-[circle_at_center,rgba(99,102,241,0.06)_0%,transparent_70%]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/5 dark:bg-purple-500/5 rounded-full filter blur-3xl" />

          {/* Glowing particles */}
          {particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute w-1.5 h-1.5 bg-purple-500/25 rounded-full"
              style={{ top: p.top, left: p.left }}
              animate={{
                y: [0, -15, 0],
                opacity: [0.3, 0.7, 0.3],
              }}
              transition={{
                duration: p.duration,
                repeat: Infinity,
                delay: p.delay,
                ease: 'easeInOut',
              }}
            />
          ))}

          {/* Center logo and details with smooth animations */}
          <div className="flex flex-col items-center max-w-sm px-6 text-center relative z-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1.05 }}
              transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative group mb-8"
            >
              <div className="absolute inset-0 bg-purple-500/10 rounded-full filter blur-xl animate-pulse" />
              <DemaghDarshLogo className="w-28 h-28 drop-shadow-[0_0_15px_rgba(168,85,247,0.4)]" />
            </motion.div>

            {/* App name elegant fade-in */}
            <motion.h1
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.8, ease: 'easeOut' }}
              className="text-2xl font-black text-slate-100 tracking-tight mb-2 font-sans"
            >
              {language === 'ar' ? 'دماغ درش' : 'DEMAGH DARSH'}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.6 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              className="text-xs font-black text-indigo-400 tracking-widest uppercase"
            >
              {language === 'ar' ? 'نظام التشغيل الذكي للإنتاجية' : 'Personal Productivity AI OS'}
            </motion.p>
          </div>
        </motion.div>
      ) : bootstrapState === 'initializing' ? (
        <div key="auth-loading" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 overflow-hidden text-center p-4" dir={language === 'ar' ? 'rtl' : 'ltr'}>
          <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin mb-4" />
          <p className="text-slate-200 text-sm font-bold">
            {language === 'ar' ? 'جاري تهيئة بيئة العمل الذكية...' : 'Initializing your workspace...'}
          </p>
          <p className="text-slate-500 text-xs mt-1">
            {language === 'ar' ? 'يرجى الانتظار لحظة أثناء مزامنة البيانات السحابية' : 'Please wait while cloud data syncs'}
          </p>
        </div>
      ) : bootstrapState === 'error' ? (
        <div key="auth-error" className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950 p-6 overflow-y-auto" dir={language === 'ar' ? 'rtl' : 'ltr'}>
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 shadow-2xl text-center relative z-10">
            <div className="w-16 h-16 bg-red-500/10 text-red-400 rounded-2xl flex items-center justify-center mx-auto mb-5 border border-red-500/20">
              <AlertTriangle className="w-8 h-8" />
            </div>

            <h2 className="text-xl font-black text-slate-100 mb-2">
              {language === 'ar' ? 'تعذر تهيئة مساحة العمل' : 'Could Not Initialize Workspace'}
            </h2>

            <p className="text-xs text-slate-400 font-semibold leading-relaxed mb-6">
              {language === 'ar'
                ? 'حدثت مشكلة أثناء تحميل بيانات حسابك. لم يتم تسجيل خروجك.'
                : 'There was a problem loading your account data. You have not been signed out.'}
            </p>

            <div className="flex flex-col gap-3 mb-6">
              <button
                onClick={() => retryBootstrap()}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/20"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{language === 'ar' ? 'إعادة المحاولة' : 'Retry'}</span>
              </button>

              <button
                onClick={() => signOut()}
                className="w-full py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>{language === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
              </button>
            </div>

            {/* Dev Mode Error Details Toggle */}
            <div className="border-t border-slate-800/80 pt-4 text-start">
              <button
                onClick={() => setShowErrorDetails((prev) => !prev)}
                className="flex items-center justify-between w-full text-[11px] text-slate-500 hover:text-slate-400 font-bold transition-all cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <Bug className="w-3.5 h-3.5 text-slate-500" />
                  <span>{language === 'ar' ? 'عرض تفاصيل الخطأ (للمطورين)' : 'Show error details'}</span>
                </div>
                {showErrorDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {showErrorDetails && authError && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-3 p-3 bg-slate-950 border border-slate-800 rounded-xl text-[10px] font-mono text-red-400 overflow-x-auto text-start space-y-1"
                >
                  <p className="font-bold">{authError.message}</p>
                  {authError.code && <p className="text-slate-500">Code: {authError.code}</p>}
                  {authError.details && <pre className="text-slate-500 whitespace-pre-wrap mt-1 text-[9px]">{authError.details}</pre>}
                </motion.div>
              )}
            </div>
          </div>
        </div>
      ) : (!isAuthenticated) ? (
        <WelcomeFlow onComplete={() => refreshData()} />
      ) : (!isProfileOnboarded) ? (
        <WelcomeFlow initialMode="profile_setup" onComplete={() => refreshData()} />
      ) : (
        <motion.div
          key="workspace-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="w-full"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
