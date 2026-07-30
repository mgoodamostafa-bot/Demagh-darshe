import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { EmptyState } from '../ui/EmptyState';
import { storageService } from '../../services/storage';
import { GoalCategory } from '../../types';
import {
  Target,
  Plus,
  Trash2,
  CheckCircle2,
  FolderKanban,
  CheckSquare,
  Calendar,
  Sparkles,
} from 'lucide-react';

export const GoalsView: React.FC = () => {
  const { goals, projects, tasks, openQuickCapture } = useApp();
  const { t } = useLanguage();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GoalCategory>('personal');
  const [targetDate, setTargetDate] = useState('');

  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const filteredGoals = goals.filter((g) => {
    if (categoryFilter === 'all') return true;
    return g.category === categoryFilter;
  });

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    storageService.createGoal({
      title: title.trim(),
      description: description.trim() || undefined,
      category,
      targetDate: targetDate || undefined,
      status: 'active',
    });

    setTitle('');
    setDescription('');
    setTargetDate('');
    setIsModalOpen(false);
  };

  const handleToggleComplete = (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'completed' ? 'active' : 'completed';
    storageService.updateGoal(id, { status: nextStatus });
  };

  const handleDelete = (id: string) => {
    storageService.deleteGoal(id);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-10 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Target className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span>الأهداف والمرامي الإستراتيجية</span>
          </h2>
          <span className="text-xs text-slate-500">
            ربط الرؤى الكبرى بالمشاريع والمهام اليومية مع احتساب نسبة الإنجاز تلقائياً
          </span>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => setIsModalOpen(true)}
          icon={<Plus className="w-4 h-4" />}
        >
          هدف جديد
        </Button>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 dark:border-slate-800/80 pb-3 overflow-x-auto">
        {(
          [
            { id: 'all', label: 'الكل' },
            { id: 'personal', label: 'شخصي' },
            { id: 'academic', label: 'أكاديمي' },
            { id: 'career', label: 'مهني' },
            { id: 'health', label: 'صحي' },
            { id: 'financial', label: 'مالي' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setCategoryFilter(tab.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              categoryFilter === tab.id
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Goals Grid */}
      {filteredGoals.length === 0 ? (
        <EmptyState
          icon={<Target className="w-6 h-6" />}
          title="لا توجد أهداف معرفة حالياً"
          description="أضف أهدافك الإستراتيجية واربط بها المشاريع والمهام لمتابعة التطور"
          actionLabel="إنشاء هدف جديد"
          onAction={() => setIsModalOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGoals.map((goal) => {
            const isCompleted = goal.status === 'completed';
            const linkedProjects = projects.filter((p) => p.goalId === goal.id);
            const linkedTasks = tasks.filter(
              (t) => t.goalId === goal.id && t.status !== 'archived'
            );

            return (
              <Card
                key={goal.id}
                className="p-5 space-y-4 hover:border-indigo-500/40 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-slate-800 text-indigo-600 flex items-center justify-center">
                        <Target className="w-4 h-4" />
                      </div>
                      <div>
                        <h3
                          className={`font-bold text-sm ${
                            isCompleted
                              ? 'line-through text-slate-400'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {goal.title}
                        </h3>
                        <span className="text-[10px] text-slate-400 capitalize">
                          الفئة: {goal.category}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge
                        variant={isCompleted ? 'success' : 'indigo'}
                        size="sm"
                      >
                        {isCompleted ? 'مكتمل' : 'نشط'}
                      </Badge>
                      <button
                        onClick={() => handleDelete(goal.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        title="حذف الهدف"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {goal.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {goal.description}
                    </p>
                  )}

                  {/* Progress Bar */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-500">نسبة الإنجاز المحسوبة</span>
                      <span className="text-indigo-600 dark:text-indigo-400">
                        {goal.progressPercent}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 transition-all duration-500 rounded-full"
                        style={{ width: `${goal.progressPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* Linked Elements Summary */}
                  <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 border-t border-slate-100 dark:border-slate-800">
                    <span className="flex items-center gap-1">
                      <FolderKanban className="w-3.5 h-3.5 text-indigo-500" />
                      المشاريع المرتبطة: {linkedProjects.length}
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />
                      المهام المرتبطة: {linkedTasks.length}
                    </span>
                    {goal.targetDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-amber-500" />
                        الهدف: {goal.targetDate}
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">
                    مكافأة الإنجاز: +150 XP
                  </span>
                  <Button
                    variant={isCompleted ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => handleToggleComplete(goal.id, goal.status)}
                    icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                  >
                    {isCompleted ? 'إعادة فتح الهدف' : 'تحديد كمكتمل'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Goal Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="إضافة هدف إستراتيجي جديد"
      >
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <Input
            label="عنوان الهدف"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: إنهاء كتابة كتاب الأطروحة الأكاديمية"
            required
            autoFocus
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              الوصف بالتفصيل
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="اكتب المعايير والمخرجات المتوقعة من هذا الهدف..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                الفئة
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as GoalCategory)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="personal">شخصي</option>
                <option value="academic">أكاديمي</option>
                <option value="career">مهني</option>
                <option value="health">صحي</option>
                <option value="financial">مالي</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                تاريخ الاستهداف
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => setIsModalOpen(false)}
            >
              إلغاء
            </Button>
            <Button variant="primary" size="sm" type="submit">
              حفظ الهدف
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
