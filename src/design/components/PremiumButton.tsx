import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { Sparkles, Loader2, ChevronDown } from 'lucide-react';

export type PremiumButtonVariant =
  | 'primary'
  | 'secondary'
  | 'outline'
  | 'ghost'
  | 'danger'
  | 'success'
  | 'link'
  | 'ai';

export interface PremiumButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: PremiumButtonVariant;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  isFloating?: boolean;
  isSplit?: boolean;
  splitAction?: () => void;
}

export const PremiumButton = React.forwardRef<HTMLButtonElement, PremiumButtonProps>(
  (
    {
      children,
      className,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      disabled,
      icon,
      iconPosition = 'left',
      isFloating = false,
      isSplit = false,
      splitAction,
      ...props
    },
    ref
  ) => {
    const baseStyles = cn(
      'inline-flex items-center justify-center gap-2 font-bold tracking-tight transition-all duration-150',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/70 focus-visible:ring-offset-2',
      'disabled:opacity-40 disabled:pointer-events-none select-none',
      isFloating ? 'rounded-full shadow-lg fixed bottom-6 end-6 z-40' : 'rounded-2xl'
    );

    const variantStyles = {
      primary: cn(
        'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/15',
        'dark:bg-indigo-500 dark:hover:bg-indigo-400 border border-indigo-500/10'
      ),
      secondary: cn(
        'bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-900/80 dark:hover:bg-slate-800 dark:text-slate-100',
        'border border-slate-200/50 dark:border-slate-800/60'
      ),
      outline: cn(
        'border border-slate-200/80 hover:bg-slate-50 text-slate-700 dark:border-slate-800 dark:hover:bg-slate-800 dark:text-slate-200'
      ),
      ghost: cn(
        'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
      ),
      danger: cn(
        'bg-rose-600 hover:bg-rose-500 text-white shadow-md shadow-rose-600/15 border border-rose-500/10'
      ),
      success: cn(
        'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/15 border border-emerald-500/10'
      ),
      link: cn(
        'p-0 bg-transparent text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300 hover:underline inline-flex items-center'
      ),
      ai: cn(
        'bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-600 hover:from-indigo-500 hover:to-purple-500 text-white',
        'shadow-md shadow-indigo-500/20 border border-indigo-500/20 relative overflow-hidden group'
      )
    };

    const sizeStyles = {
      xs: 'text-[10px] px-2.5 py-1.5 h-7',
      sm: 'text-xs px-3 py-2 h-9',
      md: 'text-xs md:text-sm px-4.5 py-2.5 h-11',
      lg: 'text-sm md:text-base px-6 py-3 h-13',
    };

    const renderContent = () => (
      <>
        {variant === 'ai' && (
          <span className="absolute inset-0 w-full h-full bg-linear-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-shimmer pointer-events-none" />
        )}
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin text-current shrink-0" />
        ) : (
          icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>
        )}
        {variant === 'ai' && !isLoading && <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
        <span>{children}</span>
        {!isLoading && icon && iconPosition === 'right' && <span className="shrink-0">{icon}</span>}
      </>
    );

    if (isSplit) {
      return (
        <div className="inline-flex items-center rounded-2xl overflow-hidden shadow-xs border border-slate-200 dark:border-slate-800">
          <button
            ref={ref}
            disabled={disabled || isLoading}
            className={cn(baseStyles, 'rounded-none border-0', variantStyles[variant], sizeStyles[size], 'pe-2', className)}
            {...props}
          >
            {renderContent()}
          </button>
          <div className="w-px h-full bg-slate-200 dark:bg-slate-800 self-stretch" />
          <button
            type="button"
            onClick={splitAction}
            className={cn(
              'flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-slate-700 h-full',
              'dark:bg-slate-900 dark:hover:bg-slate-800 dark:text-slate-300 px-2 transition-colors'
            )}
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      );
    }

    return (
      <motion.button
        ref={ref}
        type="button"
        disabled={disabled || isLoading}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.98 }}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {renderContent()}
      </motion.button>
    );
  }
);

PremiumButton.displayName = 'PremiumButton';
