import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { ConnectionStatus, AIProviderId } from '../types/ai';
import { Cpu, Zap, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';

interface AIStatusProps {
  status: ConnectionStatus;
  provider: AIProviderId;
  modelName: string;
  latencyMs?: number | null;
  onRunTest?: () => void;
  isTesting?: boolean;
}

export const AIStatus: React.FC<AIStatusProps> = ({
  status,
  provider,
  modelName,
  latencyMs,
  onRunTest,
  isTesting,
}) => {
  const { language } = useLanguage();

  const statusColorMap = {
    disconnected: 'bg-slate-400 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    testing: 'bg-amber-500/10 text-amber-600 border-amber-500/30 animate-pulse',
    green: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
    yellow: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30',
    red: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/30',
  };

  const statusDotMap = {
    disconnected: 'bg-slate-400',
    testing: 'bg-amber-500 animate-ping',
    green: 'bg-emerald-500',
    yellow: 'bg-amber-500',
    red: 'bg-rose-500',
  };

  return (
    <div
      className={`p-3 rounded-2xl border flex items-center justify-between gap-3 transition-all ${statusColorMap[status]}`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="relative shrink-0 flex items-center justify-center">
          <span className={`w-3 h-3 rounded-full ${statusDotMap[status]}`} />
        </div>

        <div className="min-w-0 flex flex-col">
          <div className="flex items-center gap-1.5">
            <Cpu className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
            <span className="text-xs font-black uppercase tracking-wider truncate">
              {provider} • {modelName}
            </span>
          </div>
          {latencyMs !== undefined && latencyMs !== null && status !== 'disconnected' && (
            <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Zap className="w-2.5 h-2.5 text-amber-500" />
              <span>{latencyMs}ms latency</span>
            </span>
          )}
        </div>
      </div>

      {onRunTest && (
        <button
          onClick={onRunTest}
          disabled={isTesting}
          className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-[11px] font-bold text-slate-800 dark:text-slate-200 hover:border-indigo-500 hover:text-indigo-600 transition-all shrink-0 flex items-center gap-1.5 shadow-sm disabled:opacity-50"
        >
          <RefreshCw className={`w-3 h-3 ${isTesting ? 'animate-spin' : ''}`} />
          <span>{language === 'ar' ? 'اختبار الاتصال' : 'Test Ping'}</span>
        </button>
      )}
    </div>
  );
};
