import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { storageService } from '../../services/storage';
import { Calendar, Clock, CheckCircle2, Circle, AlertCircle, Plus } from 'lucide-react';

export const PlannerView: React.FC = () => {
  const { tasks, openQuickCapture } = useApp();
  const { t } = useLanguage();
  const [plannerMode, setPlannerMode] = useState<'daily' | 'weekly'>('daily');

  const todayStr = new Date().toISOString().split('T')[0];

  // Daily Tasks
  const todayTasks = tasks.filter((t) => t.dueDate === todayStr && t.status !== 'archived');
  const overdueTasks = tasks.filter(
    (t) => t.dueDate && t.dueDate < todayStr && t.status !== 'completed' && t.status !== 'cancelled' && t.status !== 'archived'
  );

  // Time totals
  const totalEstMinutes = todayTasks.reduce((acc, t) => acc + (t.estimatedMinutes || 0), 0);
  const totalActMinutes = todayTasks.reduce((acc, t) => acc + (t.actualMinutes || 0), 0);

  const handleToggle = (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'completed' ? 'in_progress' : 'completed';
    storageService.updateTask(id, { status: nextStatus as any });
  };

  const handleRescheduleToToday = (taskId: string) => {
    storageService.updateTask(taskId, { dueDate: todayStr });
  };

  return (
    <div className="space-y-6 pb-20 md:pb-10 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span>المخطط اليومي والأسبوعي</span>
          </h2>
          <span className="text-xs text-slate-500">
            توزيع المهام زمانياً ومتابعة الإنجاز اليومي والترحيل التلقائي
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-slate-100 dark:bg-slate-800 p-1 rounded-xl text-xs font-bold">
            <button
              onClick={() => setPlannerMode('daily')}
              className={`px-3 py-1 rounded-lg transition-all ${
                plannerMode === 'daily'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              مخطط اليوم
            </button>
            <button
              onClick={() => setPlannerMode('weekly')}
              className={`px-3 py-1 rounded-lg transition-all ${
                plannerMode === 'weekly'
                  ? 'bg-white dark:bg-slate-700 text-indigo-600 shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              مخطط الأسبوع
            </button>
          </div>

          <Button variant="primary" size="sm" onClick={openQuickCapture} icon={<Plus className="w-4 h-4" />}>
            مهمة
          </Button>
        </div>
      </div>

      {/* Daily Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 flex items-center justify-center font-bold">
            {todayTasks.filter((t) => t.status === 'completed').length} / {todayTasks.length}
          </div>
          <div>
            <span className="text-xs font-bold block text-slate-900 dark:text-slate-100">
              مهام اليوم المكتملة
            </span>
            <span className="text-[11px] text-slate-500">متابعة الأهداف اليومية</span>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <span className="text-xs font-bold block text-slate-900 dark:text-slate-100">
              الزمان المقدر / المنقضي
            </span>
            <span className="text-[11px] text-slate-500 font-mono">
              {totalActMinutes} دقيقة / {totalEstMinutes} دقيقة
            </span>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center font-bold">
            {overdueTasks.length}
          </div>
          <div>
            <span className="text-xs font-bold block text-slate-900 dark:text-slate-100">
              مهام غير منجزة سابقة
            </span>
            <span className="text-[11px] text-slate-500">جاهزة للترحيل إلى اليوم</span>
          </div>
        </Card>
      </div>

      {/* Overdue Banner if exists */}
      {overdueTasks.length > 0 && (
        <Card className="p-4 bg-amber-500/10 border-amber-500/30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
            <div>
              <span className="text-xs font-bold text-amber-900 dark:text-amber-200 block">
                تنبيه: لديك {overdueTasks.length} مهمة غير منجزة من أيام سابقة
              </span>
              <span className="text-[11px] text-amber-700 dark:text-amber-300">
                يمكنك ترحيلها إلى مخطط اليوم بنقرة واحدة
              </span>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => overdueTasks.forEach((t) => handleRescheduleToToday(t.id))}
          >
            ترحيل الكل لليوم
          </Button>
        </Card>
      )}

      {/* Main Today Tasks List */}
      <div className="space-y-3">
        <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-200 flex items-center justify-between">
          <span>مهام اليوم المجدولة ({todayStr})</span>
          <span className="text-xs font-normal text-slate-500">
            {todayTasks.filter((t) => t.status === 'completed').length} من أصل {todayTasks.length} مكتمل
          </span>
        </h3>

        {todayTasks.length === 0 ? (
          <EmptyState
            icon={<Calendar className="w-6 h-6" />}
            title="لا توجد مهام مجدولة لليوم"
            description="خطط ليومك بإضافة مهام جديدة أو ترحيل مهام الأمس"
            actionLabel="إضافة مهمة لليوم"
            onAction={openQuickCapture}
          />
        ) : (
          <div className="space-y-2">
            {todayTasks.map((task) => {
              const isDone = task.status === 'completed';
              return (
                <Card
                  key={task.id}
                  className="p-3.5 flex items-center justify-between hover:border-indigo-500/30 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleToggle(task.id, task.status)}
                      className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-colors ${
                        isDone
                          ? 'bg-emerald-500 border-emerald-500 text-white'
                          : 'border-slate-300 dark:border-slate-700 hover:border-indigo-500'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-transparent" />
                      )}
                    </button>
                    <div>
                      <span
                        className={`text-xs font-semibold block ${
                          isDone
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </span>
                      {task.estimatedMinutes && (
                        <span className="text-[10px] text-slate-400 font-mono">
                          الزمان المقدر: {task.estimatedMinutes} دقيقة
                        </span>
                      )}
                    </div>
                  </div>

                  <Badge
                    variant={
                      task.priority === 'urgent'
                        ? 'danger'
                        : task.priority === 'high'
                        ? 'warning'
                        : 'default'
                    }
                    size="sm"
                  >
                    {t.common[task.priority]}
                  </Badge>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
