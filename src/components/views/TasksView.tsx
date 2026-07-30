import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { storageService } from '../../services/storage';
import { TaskStatus, TaskPriority } from '../../types';
import {
  CheckSquare,
  Plus,
  Trash2,
  CheckCircle2,
  Circle,
  Clock,
  ChevronDown,
  ChevronUp,
  FolderKanban,
  Target,
  ListTodo,
} from 'lucide-react';

export const TasksView: React.FC = () => {
  const { tasks, projects, goals, openQuickCapture } = useApp();
  const { t } = useLanguage();
  const [filter, setFilter] = useState<TaskStatus | 'all'>('all');
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'all') return true;
    return task.status === filter;
  });

  const handleToggle = (id: string, currentStatus: TaskStatus) => {
    const nextStatus = currentStatus === 'completed' ? 'in_progress' : 'completed';
    storageService.updateTask(id, { status: nextStatus });
  };

  const handleDelete = (id: string) => {
    storageService.deleteTask(id);
  };

  const handleAddSubtask = (taskId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    storageService.addSubtask(taskId, newSubtaskTitle.trim());
    setNewSubtaskTitle('');
  };

  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    storageService.toggleSubtask(taskId, subtaskId);
  };

  const handleDeleteSubtask = (taskId: string, subtaskId: string) => {
    storageService.deleteSubtask(taskId, subtaskId);
  };

  return (
    <div className="space-y-6 pb-20 md:pb-10 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <CheckSquare className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span>{t.nav.tasks}</span>
          </h2>
          <span className="text-xs text-slate-500">
            إدارة كافة المهام، الأولويات، المهام الفرعية، والتقدير الزمني
          </span>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={openQuickCapture}
          icon={<Plus className="w-4 h-4" />}
        >
          {t.dashboard.addTaskBtn}
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200/80 dark:border-slate-800/80 pb-3 overflow-x-auto">
        {(['all', 'inbox', 'in_progress', 'completed', 'cancelled'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold capitalize transition-all ${
              filter === tab
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {tab === 'all'
              ? 'الكل'
              : tab === 'inbox'
              ? 'البريد الوارد'
              : tab === 'in_progress'
              ? t.common.inProgress
              : tab === 'completed'
              ? t.common.completed
              : 'ملغاة'}
          </button>
        ))}
      </div>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="w-6 h-6" />}
          title={t.dashboard.emptyTasksTitle}
          description={t.dashboard.emptyTasksDesc}
          actionLabel={t.dashboard.addTaskBtn}
          onAction={openQuickCapture}
        />
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => {
            const isDone = task.status === 'completed';
            const isExpanded = expandedTaskId === task.id;
            const project = projects.find((p) => p.id === task.projectId);
            const goal = goals.find((g) => g.id === task.goalId);
            const completedSubtasks = task.subtasks.filter((s) => s.completed).length;

            return (
              <Card
                key={task.id}
                className="p-4 space-y-3 hover:border-indigo-500/30 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <button
                      onClick={() => handleToggle(task.id, task.status)}
                      className={`w-5 h-5 mt-0.5 rounded-lg border flex items-center justify-center transition-colors ${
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
                        className={`text-sm font-semibold block ${
                          isDone
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {task.title}
                      </span>

                      {/* Associated Badges */}
                      <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px]">
                        {task.dueDate && (
                          <span className="text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            استحقاق: {task.dueDate}
                          </span>
                        )}

                        {project && (
                          <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-medium">
                            <FolderKanban className="w-3 h-3" />
                            {project.name}
                          </span>
                        )}

                        {goal && (
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                            <Target className="w-3 h-3" />
                            {goal.title}
                          </span>
                        )}

                        {(task.estimatedMinutes || task.actualMinutes > 0) && (
                          <span className="text-slate-500 dark:text-slate-400 font-mono">
                            ⏳ {task.actualMinutes || 0} / {task.estimatedMinutes || '?'} دقيقة
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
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

                    <button
                      onClick={() =>
                        setExpandedTaskId(isExpanded ? null : task.id)
                      }
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                      title="عرض المهام الفرعية والتفاصيل"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    <button
                      onClick={() => handleDelete(task.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="حذف"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Subtask Summary & Expand Panel */}
                {task.subtasks.length > 0 && !isExpanded && (
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-2 ps-8">
                    <ListTodo className="w-3.5 h-3.5 text-indigo-500" />
                    <span>
                      المهام الفرعية: {completedSubtasks} / {task.subtasks.length}
                    </span>
                  </div>
                )}

                {isExpanded && (
                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 ps-8 space-y-2">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block">
                      المهام الفرعية ({completedSubtasks}/{task.subtasks.length}):
                    </span>

                    {task.subtasks.map((st) => (
                      <div
                        key={st.id}
                        className="flex items-center justify-between text-xs p-1.5 rounded-lg bg-slate-50 dark:bg-slate-900"
                      >
                        <div
                          className="flex items-center gap-2 cursor-pointer"
                          onClick={() => handleToggleSubtask(task.id, st.id)}
                        >
                          <input
                            type="checkbox"
                            checked={st.completed}
                            onChange={() => {}}
                            className="rounded-sm border-slate-300 text-indigo-600 focus:ring-indigo-500"
                          />
                          <span
                            className={
                              st.completed
                                ? 'line-through text-slate-400'
                                : 'text-slate-800 dark:text-slate-200'
                            }
                          >
                            {st.title}
                          </span>
                        </div>
                        <button
                          onClick={() => handleDeleteSubtask(task.id, st.id)}
                          className="text-slate-400 hover:text-rose-500"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}

                    {/* Add Subtask Inline Form */}
                    <form
                      onSubmit={(e) => handleAddSubtask(task.id, e)}
                      className="flex items-center gap-2 pt-1"
                    >
                      <input
                        type="text"
                        value={newSubtaskTitle}
                        onChange={(e) => setNewSubtaskTitle(e.target.value)}
                        placeholder="أضف مهمة فرعية جديدة..."
                        className="flex-1 h-8 px-3 text-xs rounded-lg bg-slate-100 dark:bg-slate-800 border-none text-slate-900 dark:text-slate-100"
                      />
                      <Button variant="primary" size="sm" type="submit">
                        إضافة
                      </Button>
                    </form>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
