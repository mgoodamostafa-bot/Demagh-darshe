import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { storageService } from '../../services/storage';
import {
  RotateCcw,
  CheckCircle2,
  BookOpen,
  Clock,
  Sparkles,
  Flame,
  Check,
} from 'lucide-react';

export const RevisionSection: React.FC = () => {
  const { topics, subjects } = useApp();

  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('all');

  const filteredTopics = topics.filter((t) => {
    if (selectedSubjectFilter !== 'all' && t.subjectId !== selectedSubjectFilter) return false;
    return true;
  });

  // Sort topics by revision need: learning and reviewed topics first, or least recently reviewed
  const sortedTopics = [...filteredTopics].sort((a, b) => {
    if (a.status === 'learning' && b.status !== 'learning') return -1;
    if (a.status !== 'learning' && b.status === 'learning') return 1;
    const aTime = a.lastReviewedAt ? new Date(a.lastReviewedAt).getTime() : 0;
    const bTime = b.lastReviewedAt ? new Date(b.lastReviewedAt).getTime() : 0;
    return aTime - bTime;
  });

  const handleConfirmRevision = (topicId: string, currentCount: number = 0) => {
    storageService.updateTopic(topicId, {
      status: 'reviewed',
      revisionCount: currentCount + 1,
      lastReviewedAt: new Date().toISOString(),
    });
  };

  const handleMarkMastered = (topicId: string) => {
    storageService.updateTopic(topicId, {
      status: 'mastered',
      masteryPercentage: 100,
      lastReviewedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <RotateCcw className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span>المراجعة المتباعدة</span>
          </h2>
          <span className="text-xs text-slate-500">
            تثبيت المفاهيم والموضوعات عن طريق المراجعة المتباعدة لمنع النسيان وتحقيق الإتقان
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs">
        <span className="font-bold text-slate-500">اختر المادة:</span>
        <select
          value={selectedSubjectFilter}
          onChange={(e) => setSelectedSubjectFilter(e.target.value)}
          className="h-8 px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-medium"
        >
          <option value="all">جميع المواد ({topics.length} موضوعاً)</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* Topics List */}
      {sortedTopics.length === 0 ? (
        <EmptyState
          icon={<RotateCcw className="w-8 h-8 text-emerald-500" />}
          title="لا توجد موضوعات مسجلة للمراجعة"
          description="أضف موضوعات جديدة في المواد الدراسية لتظهر هنا في جدول التكرار المتباعد."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sortedTopics.map((topic) => {
            const subject = subjects.find((s) => s.id === topic.subjectId);
            const revisionCount = topic.revisionCount || 0;

            let formattedLastReviewed = 'لم تُراجع بعد';
            if (topic.lastReviewedAt) {
              const d = new Date(topic.lastReviewedAt);
              formattedLastReviewed = `${d.toLocaleDateString('ar-EG')} (${d.toLocaleTimeString('ar-EG', {
                hour: '2-digit',
                minute: '2-digit',
              })})`;
            }

            return (
              <Card
                key={topic.id}
                className="p-5 space-y-4 border-slate-200 dark:border-slate-800 hover:border-emerald-500/30 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: subject?.color || '#10b981' }}
                        />
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                          {subject?.name || 'مادة عامة'}
                        </span>
                      </div>

                      <h4 className="font-extrabold text-base text-slate-900 dark:text-slate-100 mt-1">
                        {topic.title}
                      </h4>
                    </div>

                    <Badge
                      variant={
                        topic.status === 'mastered'
                          ? 'success'
                          : topic.status === 'reviewed'
                          ? 'primary'
                          : 'warning'
                      }
                      size="sm"
                    >
                      {topic.status === 'mastered'
                        ? 'مُتقَن 🎯'
                        : topic.status === 'reviewed'
                        ? 'تمت المراجعة'
                        : 'يحتاج مراجعة'}
                    </Badge>
                  </div>

                  {topic.chapter && (
                    <p className="text-xs text-slate-400 font-medium">الفصل: {topic.chapter}</p>
                  )}

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <span className="flex items-center gap-1">
                      <RotateCcw className="w-3.5 h-3.5 text-emerald-500" />
                      <span>عدد المراجعات: {revisionCount}</span>
                    </span>

                    <span className="text-[11px] text-slate-400">
                      آخر مراجعة: {formattedLastReviewed}
                    </span>
                  </div>
                </div>

                {/* Confirm Revision Action */}
                <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<Check className="w-3.5 h-3.5" />}
                    onClick={() => handleConfirmRevision(topic.id, revisionCount)}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs flex-1"
                  >
                    تأكيد جولة المراجعة (+15 XP)
                  </Button>

                  {topic.status !== 'mastered' && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleMarkMastered(topic.id)}
                      className="text-xs"
                    >
                      متقن 🎯
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
