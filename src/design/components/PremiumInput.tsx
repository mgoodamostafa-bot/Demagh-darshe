import React, { useState } from 'react';
import { cn } from '../../lib/utils';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';

export interface PremiumInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: string;
  icon?: React.ReactNode;
  suffixIcon?: React.ReactNode;
  isTextarea?: boolean;
  rows?: number;
}

export const PremiumInput = React.forwardRef<HTMLInputElement | HTMLTextAreaElement, PremiumInputProps>(
  ({ className, label, error, success, icon, suffixIcon, isTextarea = false, rows = 3, type = 'text', ...props }, ref) => {
    const [showPassword, setShowPassword] = useState(false);
    const isPassword = type === 'password';
    const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

    const wrapperClass = 'w-full flex flex-col gap-1.5';
    const labelClass = 'text-xs font-black tracking-tight text-slate-500 dark:text-slate-400 uppercase select-none';
    const baseInputClass = cn(
      'w-full text-xs md:text-sm rounded-2xl bg-slate-50/50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/80 disabled:opacity-50 font-semibold',
      error && 'border-rose-500 focus:ring-rose-500/20 focus:border-rose-500',
      success && 'border-emerald-500 focus:ring-emerald-500/20 focus:border-emerald-500',
      icon && 'ps-10',
      (suffixIcon || isPassword) && 'pe-10'
    );

    return (
      <div className={wrapperClass}>
        {label && <label className={labelClass}>{label}</label>}
        <div className="relative flex items-center">
          {icon && (
            <div className="absolute start-3.5 pointer-events-none text-slate-400 dark:text-slate-500 shrink-0">
              {icon}
            </div>
          )}

          {isTextarea ? (
            <textarea
              ref={ref as React.Ref<HTMLTextAreaElement>}
              rows={rows}
              className={cn(baseInputClass, 'py-3 px-3.5 h-auto resize-none', className)}
              {...(props as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
            />
          ) : (
            <input
              ref={ref as React.Ref<HTMLInputElement>}
              type={inputType}
              className={cn(baseInputClass, 'h-11 px-3.5', className)}
              {...(props as React.InputHTMLAttributes<HTMLInputElement>)}
            />
          )}

          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute end-3.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          )}

          {!isPassword && suffixIcon && (
            <div className="absolute end-3.5 text-slate-400 shrink-0">
              {suffixIcon}
            </div>
          )}
        </div>

        {error && (
          <span className="text-[11px] text-rose-500 font-bold flex items-center gap-1 mt-0.5">
            <AlertCircle className="w-3.5 h-3.5" />
            {error}
          </span>
        )}

        {success && (
          <span className="text-[11px] text-emerald-500 font-bold flex items-center gap-1 mt-0.5">
            {success}
          </span>
        )}
      </div>
    );
  }
);

PremiumInput.displayName = 'PremiumInput';
