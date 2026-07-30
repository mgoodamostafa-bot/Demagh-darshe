import React from 'react';
import { FocusTheme } from '../../types';
import { FOCUS_THEMES_META, FocusThemeRenderer } from './FocusThemeRenderer';
import { useLanguage } from '../../context/LanguageContext';
import { Check } from 'lucide-react';

interface FocusThemeSelectorProps {
  selectedTheme: FocusTheme;
  onSelectTheme: (theme: FocusTheme) => void;
}

export const FocusThemeSelector: React.FC<FocusThemeSelectorProps> = ({
  selectedTheme,
  onSelectTheme,
}) => {
  const { language } = useLanguage();

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FOCUS_THEMES_META.map((meta) => {
          const isSelected = selectedTheme === meta.id;
          return (
            <div
              key={meta.id}
              onClick={() => onSelectTheme(meta.id)}
              className={`p-4 rounded-3xl cursor-pointer transition-all border flex flex-col items-center justify-between gap-3 text-center ${
                isSelected
                  ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-500 shadow-xl shadow-indigo-500/10 ring-2 ring-indigo-500/30'
                  : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="w-full flex items-center justify-between">
                <span className="text-xs font-black text-slate-900 dark:text-slate-100 truncate">
                  {language === 'ar' ? meta.nameAr : meta.nameEn}
                </span>
                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 stroke-[3]" />
                  </span>
                )}
              </div>

              {/* Theme Live Mini-Preview */}
              <div className="py-2 flex items-center justify-center pointer-events-none transform scale-90">
                <FocusThemeRenderer
                  timeFormatted="25:00"
                  progress={65}
                  mode="work"
                  isRunning={false}
                  theme={meta.id}
                  size="sm"
                />
              </div>

              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
                {language === 'ar' ? meta.descriptionAr : meta.descriptionEn}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
