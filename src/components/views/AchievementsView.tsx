import React from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { ProgressBar } from '../ui/ProgressBar';
import { Trophy, CheckCircle2, Timer, Flame, GraduationCap, Lock, Star } from 'lucide-react';

export const AchievementsView: React.FC = () => {
  const { stats, achievements } = useApp();
  const { t, language } = useLanguage();

  const currentLevelXpTarget = stats.level * 200;
  const currentLevelProgress = stats.xp % 200;

  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'CheckCircle2':
        return <CheckCircle2 className="w-5 h-5" />;
      case 'Timer':
        return <Timer className="w-5 h-5" />;
      case 'Flame':
        return <Flame className="w-5 h-5" />;
      case 'GraduationCap':
        return <GraduationCap className="w-5 h-5" />;
      default:
        return <Star className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-6 pb-20 md:pb-10 animate-fadeIn">
      {/* Level Header Card */}
      <Card className="p-6 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border-amber-500/30 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white font-mono text-xl font-extrabold flex items-center justify-center shadow-md shadow-amber-500/30">
              L{stats.level}
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                المستوى الحالي: {stats.level}
              </h2>
              <span className="text-xs text-slate-500 font-mono">
                {stats.xp} Total XP Earned
              </span>
            </div>
          </div>
          <Badge variant="warning" size="md">
            {stats.streakDays} أيام متتالية 🔥
          </Badge>
        </div>

        <ProgressBar
          value={(currentLevelProgress / 200) * 100}
          showPercent
          color="warning"
          label={`التقدم نحو المستوى ${stats.level + 1} (${currentLevelProgress} / 200 XP)`}
        />
      </Card>

      {/* Achievements List */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-500" />
          <span>الشارات والإنجازات ({achievements.filter((a) => a.unlockedAt).length} / {achievements.length})</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {achievements.map((ach) => {
            const isUnlocked = !!ach.unlockedAt;
            return (
              <Card
                key={ach.id}
                className={`flex items-start gap-4 transition-all ${
                  isUnlocked
                    ? 'border-amber-500/30 bg-white dark:bg-slate-900'
                    : 'opacity-60 bg-slate-50 dark:bg-slate-900/40 border-dashed'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    isUnlocked
                      ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                  }`}
                >
                  {isUnlocked ? getIcon(ach.icon) : <Lock className="w-4 h-4" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate">
                      {language === 'ar' ? ach.titleAr : ach.titleEn}
                    </h4>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold">
                      +{ach.xpReward} XP
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                    {language === 'ar' ? ach.descAr : ach.descEn}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};
