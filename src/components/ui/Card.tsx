import React from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'outline' | 'interactive';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ children, className, variant = 'default', ...props }, ref) => {
    const variantStyles = {
      default:
        'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 shadow-xs',
      elevated:
        'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-md shadow-slate-200/50 dark:shadow-none',
      outline:
        'bg-transparent border border-slate-200 dark:border-slate-800',
      interactive:
        'bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-500/50 dark:hover:border-indigo-500/50 transition-all duration-200 cursor-pointer hover:shadow-md',
    };

    return (
      <div
        ref={ref}
        className={cn('rounded-2xl p-5', variantStyles[variant], className)}
        {...props}
      >
        {children}
      </div>
    );
  }
);

Card.displayName = 'Card';
