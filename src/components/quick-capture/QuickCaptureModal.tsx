import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { TaskPriority } from '../../types';
import { storageService } from '../../services/storage';
import { CheckSquare, Lightbulb, FileText, GraduationCap, Tag, Calendar, Sparkles } from 'lucide-react';

export const QuickCaptureModal: React.FC = () => {
  const { isQuickCaptureOpen, closeQuickCapture, projects, goals, subjects, activeMode } = useApp();
  const { t } = useLanguage();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<'task' | 'idea' | 'note' | 'study_topic'>('task');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [selectedGoalId, setSelectedGoalId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    storageService.handleQuickCapture({
      title: title.trim(),
      category: category === 'study_topic' ? 'task' : category,
      priority,
      dueDate: dueDate || undefined,
      projectId: selectedProjectId || undefined,
      goalId: selectedGoalId || undefined,
      subjectId: selectedSubjectId || undefined,
    });

    // Reset Form
    setTitle('');
    setDueDate('');
    closeQuickCapture();
  };

  return (
    <Modal
      isOpen={isQuickCaptureOpen}
      onClose={closeQuickCapture}
      title={t.quickCapture.title}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategory('task')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              category === 'task'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            <span>{t.quickCapture.categoryTask}</span>
          </button>

          <button
            type="button"
            onClick={() => setCategory('idea')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              category === 'idea'
                ? 'bg-amber-500 text-white border-amber-500'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>{t.quickCapture.categoryIdea}</span>
          </button>

          <button
            type="button"
            onClick={() => setCategory('note')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              category === 'note'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{t.quickCapture.categoryNote}</span>
          </button>

          <button
            type="button"
            onClick={() => setCategory('study_topic')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              category === 'study_topic'
                ? 'bg-purple-600 text-white border-purple-600'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>{t.quickCapture.categoryStudy}</span>
          </button>
        </div>

        {/* Input Field */}
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={t.quickCapture.placeholder}
          autoFocus
          required
        />

        {/* Form Options Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {/* Priority */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              {t.quickCapture.priorityLabel}
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
            >
              <option value="low">{t.common.low}</option>
              <option value="medium">{t.common.medium}</option>
              <option value="high">{t.common.high}</option>
              <option value="urgent">{t.common.urgent}</option>
            </select>
          </div>

          {/* Due Date */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
              {t.quickCapture.dueDateLabel}
            </label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Project Association */}
          {projects.length > 0 && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                {t.quickCapture.projectLabel}
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="">-- بدون --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Goal Association */}
          {goals.length > 0 && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                الهدف والمرمى
              </label>
              <select
                value={selectedGoalId}
                onChange={(e) => setSelectedGoalId(e.target.value)}
                className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="">-- بدون --</option>
                {goals.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Subject Association */}
          {subjects.length > 0 && (
            <div>
              <label className="block text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                {t.quickCapture.subjectLabel}
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="">-- بدون --</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-200/80 dark:border-slate-800/80">
          <span className="text-[10px] text-slate-400 font-mono">
            {t.quickCapture.shortcutHint}
          </span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={closeQuickCapture}>
              {t.quickCapture.cancelBtn}
            </Button>
            <Button variant="primary" size="sm" type="submit">
              {t.quickCapture.saveBtn}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  );
};
