import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { Sparkles, ArrowUpRight } from 'lucide-react';

export type PremiumCardVariant =
  | 'default'
  | 'elevated'
  | 'outline'
  | 'interactive'
  | 'glass'
  | 'ai'
  | 'metric';

export interface PremiumCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: PremiumCardVariant;
  glowOnHover?: boolean;
  metricLabel?: string;
  metricValue?: string | number;
  metricTrend?: string;
  metricTrendUp?: boolean;
}

export const PremiumCard = React.forwardRef<HTMLDivElement, PremiumCardProps>(
  (
    {
      children,
      className,
      variant = 'default',
      glowOnHover = false,
      metricLabel,
      metricValue,
      metricTrend,
      metricTrendUp = true,
      ...props
    },
    ref
  ) => {
    const baseStyles = 'rounded-3xl p-5 border transition-all duration-300 relative overflow-hidden';

    const variantStyles = {
      default: cn(
        'bg-white dark:bg-slate-900/30 backdrop-blur-md',
        'border-slate-200/60 dark:border-indigo-500/15 shadow-xs'
      ),
      elevated: cn(
        'bg-white dark:bg-slate-900/40 backdrop-blur-md',
        'border-slate-200/80 dark:border-indigo-500/20 shadow-md shadow-slate-100 dark:shadow-none'
      ),
      outline: cn(
        'bg-transparent border-slate-200 dark:border-indigo-500/15'
      ),
      interactive: cn(
        'bg-white dark:bg-slate-900/30 backdrop-blur-md cursor-pointer',
        'border-slate-200/80 dark:border-indigo-500/15 hover:border-indigo-500/40 dark:hover:border-indigo-500/40',
        'hover:shadow-lg hover:shadow-indigo-500/[0.04] active:scale-[0.99]'
      ),
      glass: cn(
        'bg-white/70 dark:bg-slate-950/40 backdrop-blur-md',
        'border-white/40 dark:border-indigo-500/15 shadow-xs'
      ),
      ai: cn(
        'bg-linear-to-br from-indigo-50/20 via-white to-purple-50/10',
        'dark:from-indigo-950/10 dark:via-slate-900/30 dark:to-purple-950/10 backdrop-blur-md',
        'border-indigo-100 dark:border-indigo-500/25 shadow-md shadow-indigo-600/[0.03]'
      ),
      metric: cn(
        'bg-white dark:bg-slate-900/30 backdrop-blur-md p-6',
        'border-slate-200/60 dark:border-indigo-500/15 shadow-xs'
      )
    };

    const renderContent = () => {
      if (variant === 'metric') {
        return (
          <div className="flex flex-col justify-between h-full gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black tracking-widest text-slate-400 dark:text-slate-500 uppercase">
                {metricLabel}
              </span>
              {metricTrend && (
                <span
                  className={cn(
                    'text-[10px] font-black px-2 py-0.5 rounded-lg flex items-center gap-0.5',
                    metricTrendUp
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  )}
                >
                  {metricTrendUp ? '↑' : '↓'} {metricTrend}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl md:text-3xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                {metricValue}
              </span>
            </div>
            {children}
          </div>
        );
      }

      return (
        <>
          {variant === 'ai' && (
            <div className="absolute top-4 right-4 text-indigo-500 dark:text-indigo-400 opacity-80 animate-pulse-subtle">
              <Sparkles className="w-4 h-4 fill-indigo-500/10" />
            </div>
          )}
          {children}
        </>
      );
    };

    const motionProps = variant === 'interactive' ? {
      whileHover: { y: -2, scale: 1.005 },
      whileTap: { scale: 0.99 }
    } : {};

    return (
      <motion.div
        ref={ref}
        className={cn(baseStyles, variantStyles[variant], className)}
        {...motionProps}
        {...props}
      >
        {glowOnHover && (
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 opacity-0 hover:opacity-100 transition-opacity pointer-events-none duration-500" />
        )}
        {renderContent()}
      </motion.div>
    );
  }
);

PremiumCard.displayName = 'PremiumCard';
