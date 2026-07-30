import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { ProgressBar } from '../ui/ProgressBar';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { storageService } from '../../services/storage';
import {
  FolderKanban,
  Plus,
  Target,
  Trash2,
  CheckCircle2,
  ListTodo,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export const ProjectsView: React.FC = () => {
  const { projects, goals, tasks } = useApp();
  const { t } = useLanguage();

  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedGoalId, setSelectedGoalId] = useState('');
  const [expandedProjectId, setExpandedProjectId] = useState<string | null>(null);

  const [newTaskTitle, setNewTaskTitle] = useState('');

  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    storageService.createProject({
      name: name.trim(),
      description: description.trim() || undefined,
      goalId: selectedGoalId || undefined,
      color: '#4f46e5',
      status: 'active',
      priority: 'medium',
    });

    setName('');
    setDescription('');
    setSelectedGoalId('');
    setIsOpen(false);
  };

  const handleToggleComplete = (id: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'completed' ? 'active' : 'completed';
    storageService.updateProject(id, { status: nextStatus as any });
  };

  const handleDelete = (id: string) => {
    storageService.deleteProject(id);
  };

  const handleAddTaskToProject = (projectId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    storageService.createTask({
      title: newTaskTitle.trim(),
      projectId,
      status: 'in_progress',
      priority: 'medium',
      subtasks: [],
      tags: ['project'],
    });

    setNewTaskTitle('');
  };

  return (
    <div className="space-y-6 pb-20 md:pb-10 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <FolderKanban className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span>{t.nav.projects}</span>
          </h2>
          <span className="text-xs text-slate-500">
            تجميع المهام والأهداف في مشاريع هيكلية مع احتساب الإنجاز تلقائياً
          </span>
        </div>
        <Button
          variant="primary"
          size="md"
          onClick={() => setIsOpen(true)}
          icon={<Plus className="w-4 h-4" />}
        >
          مشروع جديد
        </Button>
      </div>

      {/* Projects List */}
      {projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="w-6 h-6" />}
          title="لا توجد مشاريع مضافة حتى الآن"
          description="قم بإنشاء مشروعك الأول لتنظيم خطوات الإنجاز والوصول إلى أهدافك."
          actionLabel="إنشاء أول مشروع"
          onAction={() => setIsOpen(true)}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map((p) => {
            const linkedGoal = goals.find((g) => g.id === p.goalId);
            const projectTasks = tasks.filter(
              (t) => t.projectId === p.id && t.status !== 'archived'
            );
            const isDone = p.status === 'completed';
            const isExpanded = expandedProjectId === p.id;

            return (
              <Card
                key={p.id}
                className="p-5 space-y-4 hover:border-indigo-500/40 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3
                        className={`font-bold text-base ${
                          isDone
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {p.name}
                      </h3>
                      {linkedGoal && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-0.5">
                          <Target className="w-3 h-3" />
                          الهدف: {linkedGoal.title}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge variant={isDone ? 'success' : 'indigo'} size="sm">
                        {isDone ? 'مكتمل' : 'نشط'}
                      </Badge>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                        title="حذف المشروع"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {p.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                      {p.description}
                    </p>
                  )}

                  {/* Progress Bar */}
                  <ProgressBar
                    value={p.progressPercent}
                    showPercent
                    label="نسبة الإجاز المشتقة من المهام"
                  />

                  {/* Linked Tasks Toggle */}
                  <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <ListTodo className="w-3.5 h-3.5 text-indigo-500" />
                      المهام المسجلة: {projectTasks.length}
                    </span>
                    <button
                      onClick={() =>
                        setExpandedProjectId(isExpanded ? null : p.id)
                      }
                      className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline flex items-center gap-1"
                    >
                      {isExpanded ? 'إخفاء المهام' : 'عرض المهام والإضافة'}
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {/* Expanded Task Drawer */}
                  {isExpanded && (
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      <span className="text-[11px] font-bold text-slate-500 block">
                        مهام هذا المشروع:
                      </span>

                      {projectTasks.map((t) => (
                        <div
                          key={t.id}
                          className="flex items-center justify-between text-xs p-2 rounded-lg bg-slate-50 dark:bg-slate-900"
                        >
                          <span
                            className={
                              t.status === 'completed'
                                ? 'line-through text-slate-400'
                                : 'text-slate-800 dark:text-slate-200 font-medium'
                            }
                          >
                            {t.title}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {t.status}
                          </span>
                        </div>
                      ))}

                      {/* Add Task Inline */}
                      <form
                        onSubmit={(e) => handleAddTaskToProject(p.id, e)}
                        className="flex items-center gap-2 pt-1"
                      >
                        <input
                          type="text"
                          value={newTaskTitle}
                          onChange={(e) => setNewTaskTitle(e.target.value)}
                          placeholder="أضف مهمة جديدة لهذا المشروع..."
                          className="flex-1 h-8 px-3 text-xs rounded-lg bg-slate-100 dark:bg-slate-800 border-none text-slate-900 dark:text-slate-100"
                        />
                        <Button variant="primary" size="sm" type="submit">
                          إضافة
                        </Button>
                      </form>
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">
                    مكافأة الإكتمال: +100 XP
                  </span>
                  <Button
                    variant={isDone ? 'secondary' : 'primary'}
                    size="sm"
                    onClick={() => handleToggleComplete(p.id, p.status)}
                    icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                  >
                    {isDone ? 'إعادة فتح المشروع' : 'إكمال المشروع'}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="إنشاء مشروع جديد"
      >
        <form onSubmit={handleCreateProject} className="space-y-4">
          <Input
            label="اسم المشروع"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="مثال: إطلاق الموقع الإلكتروني الجديد"
            required
            autoFocus
          />

          <Input
            label="الوصف (اختياري)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="وصف لمخرجات ومعالم المشروع..."
          />

          {goals.length > 0 && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                ربط بهدف إستراتيجي
              </label>
              <select
                value={selectedGoalId}
                onChange={(e) => setSelectedGoalId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100"
              >
                <option value="">-- بدون هدف متصل --</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(false)}
            >
              إلغاء
            </Button>
            <Button variant="primary" size="sm" type="submit">
              حفظ المشروع
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
