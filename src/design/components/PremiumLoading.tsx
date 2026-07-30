import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { Sparkles } from 'lucide-react';
import { DemaghDarshLogo } from './DemaghDarshLogo';

export interface SkeletonProps {
  className?: string;
  variant?: 'rect' | 'circle' | 'text';
}

export const Skeleton: React.FC<SkeletonProps> = ({ className, variant = 'rect' }) => {
  return (
    <div
      className={cn(
        'animate-pulse bg-slate-200/80 dark:bg-slate-800/80',
        variant === 'circle' && 'rounded-full',
        variant === 'text' && 'h-4 rounded-sm w-3/4',
        variant === 'rect' && 'rounded-2xl',
        className
      )}
    />
  );
};

export interface PremiumLoadingProps {
  type?: 'skeleton-list' | 'skeleton-grid' | 'ai-thinking' | 'bar' | 'logo-pulse';
  className?: string;
}

export const PremiumLoading: React.FC<PremiumLoadingProps> = ({ type = 'skeleton-list', className }) => {
  if (type === 'logo-pulse') {
    return (
      <div className={cn('flex flex-col items-center justify-center p-8 gap-4', className)}>
        <motion.div
          animate={{
            scale: [1, 1.05, 1],
            opacity: [0.8, 1, 0.8],
          }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="relative group flex items-center justify-center"
        >
          <div className="absolute w-24 h-24 bg-purple-500/10 dark:bg-purple-500/15 rounded-full filter blur-xl" />
          <DemaghDarshLogo className="w-16 h-16 drop-shadow-[0_0_8px_rgba(168,85,247,0.3)]" />
        </motion.div>
        <span className="text-[10px] font-black tracking-widest text-indigo-600/80 dark:text-indigo-400/80 uppercase animate-pulse">
          جاري التحميل | Loading System
        </span>
      </div>
    );
  }

  if (type === 'ai-thinking') {
    return (
      <div className={cn('flex flex-col items-center justify-center p-6 gap-3', className)}>
        <motion.div
          animate={{
            scale: [1, 1.15, 1],
            opacity: [0.6, 1, 0.6],
          }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="w-12 h-12 rounded-full bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-500 dark:text-indigo-400"
        >
          <Sparkles className="w-5 h-5 fill-indigo-500/10" />
        </motion.div>
        <span className="text-xs font-black tracking-widest text-indigo-600/80 dark:text-indigo-400/80 uppercase animate-pulse">
          AI Assistant Formulating...
        </span>
      </div>
    );
  }

  if (type === 'skeleton-grid') {
    return (
      <div className={cn('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6', className)}>
        {[1, 2, 3].map((i) => (
          <div key={i} className="p-5 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl bg-white dark:bg-slate-900 space-y-4 shadow-xs">
            <div className="flex items-center gap-3">
              <Skeleton variant="circle" className="w-10 h-10" />
              <div className="flex-1 space-y-1.5">
                <Skeleton variant="text" className="w-1/2" />
                <Skeleton variant="text" className="w-1/3" />
              </div>
            </div>
            <Skeleton className="h-20 w-full" />
            <div className="flex gap-2">
              <Skeleton className="h-8 w-16" />
              <Skeleton className="h-8 w-16" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'bar') {
    return (
      <div className={cn('w-full h-1 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden relative', className)}>
        <motion.div
          initial={{ left: '-50%', width: '50%' }}
          animate={{ left: '100%' }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="absolute h-full bg-linear-to-r from-indigo-500 via-purple-500 to-indigo-500 rounded-full"
        />
      </div>
    );
  }

  // Default skeleton-list loader
  return (
    <div className={cn('space-y-3.5', className)}>
      {[1, 2, 3].map((i) => (
        <div key={i} className="p-4 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl bg-white dark:bg-slate-900 flex items-center justify-between gap-4 shadow-xs">
          <div className="flex items-center gap-3.5 flex-1 min-w-0">
            <Skeleton variant="circle" className="w-6 h-6 shrink-0" />
            <div className="space-y-1.5 flex-1 min-w-0">
              <Skeleton variant="text" className="w-2/3" />
              <Skeleton variant="text" className="w-1/2" />
            </div>
          </div>
          <Skeleton className="w-16 h-6 shrink-0" />
        </div>
      ))}
    </div>
  );
};
export default PremiumLoading;
