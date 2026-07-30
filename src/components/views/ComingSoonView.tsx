import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Card } from '../ui/Card';
import { Sparkles, Clock } from 'lucide-react';

interface ComingSoonViewProps {
  moduleName: string;
}

export const ComingSoonView: React.FC<ComingSoonViewProps> = ({ moduleName }) => {
  const { t } = useLanguage();

  return (
    <div className="max-w-2xl mx-auto py-12 px-4 text-center animate-fadeIn">
      <Card className="p-10 space-y-4 border-dashed border-slate-300 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/30">
        <div className="w-16 h-16 rounded-3xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
          <Sparkles className="w-8 h-8" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            {moduleName}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto">
            {t.common.comingSoonDesc}
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-200/60 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-xs font-mono">
          <Clock className="w-3.5 h-3.5" />
          <span>{t.common.comingSoon}</span>
        </div>
      </Card>
    </div>
  );
};
