import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { storageService } from '../../services/storage';
import {
  X,
  Calendar,
  Flag,
  CheckSquare,
  FolderKanban,
  Award,
  BookOpen,
  FileCheck,
  Plus,
  Trash2,
  Sparkles,
  CheckSquare as CheckSquareIcon,
  Timer,
  ChevronRight,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { Task, Project, Goal, Subject, Assignment, Exam, TaskPriority, TaskStatus } from '../../types';
import { cn } from '../../lib/utils';

interface UnifiedDetailPanelProps {
  entityId: string | null;
  entityType: 'task' | 'project' | 'goal' | 'subject' | 'assignment' | 'exam' | null;
  onClose: () => void;
  onNavigate: (id: string, type: 'task' | 'project' | 'goal' | 'subject' | 'assignment' | 'exam') => void;
}

export const UnifiedDetailPanel: React.FC<UnifiedDetailPanelProps> = ({
  entityId,
  entityType,
  onClose,
  onNavigate
}) => {
  const { language } = useLanguage();
  const {
    tasks,
    projects,
    goals,
    subjects,
    assignments,
    exams,
    refreshData
  } = useApp();

  const [panelWidth, setPanelWidth] = useState(480);
  const isResizing = useRef(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const [newSubtaskText, setNewSubtaskText] = useState('');

  // Resize handler
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing.current) return;
      // If we drag from the left, width increases if moving left, which is viewportWidth - e.clientX
      const isRTL = language === 'ar';
      const width = isRTL ? e.clientX : window.innerWidth - e.clientX;
      if (width > 320 && width < window.innerWidth * 0.8) {
        setPanelWidth(width);
      }
    };

    const handleMouseUp = () => {
      isResizing.current = false;
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [language]);

  const startResize = (e: React.MouseEvent) => {
    e.preventDefault();
    isResizing.current = true;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  if (!entityId || !entityType) return null;

  // Find active entity
  const activeTask = tasks.find(t => t.id === entityId);
  const activeProject = projects.find(p => p.id === entityId);
  const activeGoal = goals.find(g => g.id === entityId);
  const activeSubject = subjects.find(s => s.id === entityId);
  const activeAssignment = assignments.find(a => a.id === entityId);
  const activeExam = exams.find(e => e.id === entityId);

  const handleDelete = () => {
    if (!window.confirm(language === 'ar' ? 'هل أنت متأكد من الحذف؟' : 'Are you sure you want to delete this?')) return;
    if (entityType === 'task') storageService.deleteTask(entityId);
    if (entityType === 'project') storageService.deleteProject(entityId);
    if (entityType === 'goal') storageService.deleteGoal(entityId);
    if (entityType === 'subject') storageService.deleteSubject(entityId);
    if (entityType === 'assignment') storageService.deleteAssignment(entityId);
    if (entityType === 'exam') storageService.deleteExam(entityId);
    refreshData();
    onClose();
  };

  const renderTaskDetails = (task: Task) => {
    const linkedProject = projects.find(p => p.id === task.projectId);
    const linkedGoal = goals.find(g => g.id === task.goalId);
    const linkedSubject = subjects.find(s => s.id === task.subjectId);
    const linkedAssignment = assignments.find(a => a.id === task.assignmentId);
    const linkedExam = exams.find(e => e.id === task.examId);

    // AI suggestion text based on task and priority
    const getAiSuggestion = () => {
      if (task.priority === 'urgent' || task.priority === 'high') {
        return language === 'ar'
          ? `🔥 نظرًا لأن هذه المهمة عاجلة، نقترح حجز فترة تركيز مدتها ٥٠ دقيقة في محرك التركيز الآن لإتمام الجزء الأكبر منها.`
          : `🔥 Given this high-priority status, we recommend dedicating a 50-minute Deep Work focus block right now.`;
      }
      return language === 'ar'
        ? `✨ يمكنك ربط هذه المهمة بمشروع أو هدف دراسي محدد لتكسب ٣٠٪ نقاط خبرة (XP) إضافية عند إنجازها.`
        : `✨ Connect this task to a specific Project or Goal to secure a 30% XP multiplier upon completion.`;
    };

    return (
      <div className="space-y-6">
        {/* Status and Priority Controls */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
              {language === 'ar' ? 'الحالة' : 'Status'}
            </label>
            <select
              value={task.status}
              onChange={(e) => {
                storageService.updateTask(task.id, { status: e.target.value as TaskStatus });
                refreshData();
              }}
              className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="inbox">{language === 'ar' ? 'الوارد' : 'Inbox'}</option>
              <option value="planned">{language === 'ar' ? 'مخطط' : 'Planned'}</option>
              <option value="in_progress">{language === 'ar' ? 'قيد الإنجاز' : 'In Progress'}</option>
              <option value="completed">{language === 'ar' ? 'مكتمل' : 'Completed'}</option>
              <option value="cancelled">{language === 'ar' ? 'ملغي' : 'Cancelled'}</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
              {language === 'ar' ? 'الأولوية' : 'Priority'}
            </label>
            <select
              value={task.priority}
              onChange={(e) => {
                storageService.updateTask(task.id, { priority: e.target.value as TaskPriority });
                refreshData();
              }}
              className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="low">{language === 'ar' ? 'منخفضة' : 'Low'}</option>
              <option value="medium">{language === 'ar' ? 'متوسطة' : 'Medium'}</option>
              <option value="high">{language === 'ar' ? 'عالية' : 'High'}</option>
              <option value="urgent">{language === 'ar' ? 'عاجلة 🔥' : 'Urgent 🔥'}</option>
            </select>
          </div>
        </div>

        {/* Due Date */}
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
            {language === 'ar' ? 'تاريخ الاستحقاق' : 'Due Date'}
          </label>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input
              type="date"
              value={task.dueDate || ''}
              onChange={(e) => {
                storageService.updateTask(task.id, { dueDate: e.target.value || undefined });
                refreshData();
              }}
              className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Smart Connections Section */}
        <div className="space-y-3 bg-slate-50/50 dark:bg-indigo-500/3 border border-slate-100 dark:border-indigo-500/10 p-4 rounded-2xl">
          <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block border-b dark:border-indigo-500/5 pb-1.5 mb-2">
            {language === 'ar' ? 'روابط ذكية متصلة' : 'Smart Workspace Relations'}
          </span>

          {/* Project relation */}
          <div className="flex items-center justify-between gap-2 py-1">
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <FolderKanban className="w-3.5 h-3.5" />
              {language === 'ar' ? 'المشروع المرتبط' : 'Linked Project'}
            </span>
            {linkedProject ? (
              <button
                onClick={() => onNavigate(linkedProject.id, 'project')}
                className="text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
              >
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: linkedProject.color }} />
                {linkedProject.name}
              </button>
            ) : (
              <select
                onChange={(e) => {
                  storageService.updateTask(task.id, { projectId: e.target.value || undefined });
                  refreshData();
                }}
                className="bg-transparent text-xs text-slate-500 font-bold max-w-[200px]"
              >
                <option value="">{language === 'ar' ? 'ربط بمشروع...' : 'Link Project...'}</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            )}
          </div>

          {/* Goal relation */}
          <div className="flex items-center justify-between gap-2 py-1">
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              {language === 'ar' ? 'الهدف الأكبر' : 'Master Goal'}
            </span>
            {linkedGoal ? (
              <button
                onClick={() => onNavigate(linkedGoal.id, 'goal')}
                className="text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                🎯 {linkedGoal.title}
              </button>
            ) : (
              <select
                onChange={(e) => {
                  storageService.updateTask(task.id, { goalId: e.target.value || undefined });
                  refreshData();
                }}
                className="bg-transparent text-xs text-slate-500 font-bold max-w-[200px]"
              >
                <option value="">{language === 'ar' ? 'ربط بهدف رئيسي...' : 'Link Goal...'}</option>
                {goals.map(g => (
                  <option key={g.id} value={g.id}>{g.title}</option>
                ))}
              </select>
            )}
          </div>

          {/* Subject relation (Student Mode) */}
          <div className="flex items-center justify-between gap-2 py-1">
            <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5" />
              {language === 'ar' ? 'المادة الدراسية' : 'Subject'}
            </span>
            {linkedSubject ? (
              <button
                onClick={() => onNavigate(linkedSubject.id, 'subject')}
                className="text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                🎓 {linkedSubject.name}
              </button>
            ) : (
              <select
                onChange={(e) => {
                  storageService.updateTask(task.id, { subjectId: e.target.value || undefined });
                  refreshData();
                }}
                className="bg-transparent text-xs text-slate-500 font-bold max-w-[200px]"
              >
                <option value="">{language === 'ar' ? 'ربط بمادة...' : 'Link Subject...'}</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            )}
          </div>

          {/* Assignment & Exam relations */}
          {linkedAssignment && (
            <div className="flex items-center justify-between gap-2 py-1 border-t border-slate-100 dark:border-indigo-500/5 pt-1.5 mt-1.5">
              <span className="text-[11px] font-bold text-slate-400">
                {language === 'ar' ? 'الواجب المرتبط' : 'Linked Assignment'}
              </span>
              <button
                onClick={() => onNavigate(linkedAssignment.id, 'assignment')}
                className="text-xs font-black text-rose-500 dark:text-rose-400 hover:underline"
              >
                📝 {linkedAssignment.title}
              </button>
            </div>
          )}

          {linkedExam && (
            <div className="flex items-center justify-between gap-2 py-1">
              <span className="text-[11px] font-bold text-slate-400">
                {language === 'ar' ? 'الامتحان المرتبط' : 'Linked Exam'}
              </span>
              <button
                onClick={() => onNavigate(linkedExam.id, 'exam')}
                className="text-xs font-black text-amber-500 dark:text-amber-400 hover:underline"
              >
                🏆 {linkedExam.title}
              </button>
            </div>
          )}
        </div>

        {/* Subtasks Section */}
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block border-b border-slate-100 dark:border-indigo-500/10 pb-1">
            {language === 'ar' ? 'المهام الفرعية' : 'Subtasks'}
          </label>
          <div className="space-y-2">
            {task.subtasks.map((st) => (
              <div key={st.id} className="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900/40 px-3 py-2 rounded-xl border border-slate-100 dark:border-indigo-500/5 group">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={st.completed}
                    onChange={() => {
                      storageService.toggleSubtask(task.id, st.id);
                      refreshData();
                    }}
                    className="rounded text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                  <span className={cn("text-xs font-semibold", st.completed && "line-through text-slate-400")}>
                    {st.title}
                  </span>
                </div>
                <button
                  onClick={() => {
                    storageService.deleteSubtask(task.id, st.id);
                    refreshData();
                  }}
                  className="text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Add Subtask Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newSubtaskText.trim()) return;
              storageService.addSubtask(task.id, newSubtaskText.trim());
              setNewSubtaskText('');
              refreshData();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={language === 'ar' ? 'إضافة مهمة فرعية...' : 'Add subtask...'}
              value={newSubtaskText}
              onChange={(e) => setNewSubtaskText(e.target.value)}
              className="flex-1 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="p-1.5 rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 shrink-0"
            >
              <Plus className="w-4 h-4" />
            </button>
          </form>
        </div>

        {/* AI Copilot Suggestion Card */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border border-purple-500/20 text-indigo-950 dark:text-indigo-200 relative overflow-hidden">
          <div className="absolute -top-6 -right-6 w-24 h-24 bg-purple-500/10 rounded-full blur-xl pointer-events-none" />
          <div className="flex items-center gap-2 mb-2 font-black text-xs">
            <Sparkles className="w-4 h-4 text-purple-500 animate-pulse-subtle" />
            <span>{language === 'ar' ? 'توصية دماغ درش الذكية' : 'Demagh Darsh Recommendation'}</span>
          </div>
          <p className="text-xs font-medium leading-relaxed">
            {getAiSuggestion()}
          </p>
        </div>
      </div>
    );
  };

  const renderProjectDetails = (project: Project) => {
    const linkedGoal = goals.find(g => g.id === project.goalId);
    const projectTasks = tasks.filter(t => t.projectId === project.id);
    const completedTasks = projectTasks.filter(t => t.status === 'completed');

    return (
      <div className="space-y-6">
        {/* Status */}
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
            {language === 'ar' ? 'الحالة' : 'Status'}
          </label>
          <select
            value={project.status}
            onChange={(e) => {
              storageService.updateProject(project.id, { status: e.target.value as any });
              refreshData();
            }}
            className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="planning">{language === 'ar' ? 'تخطيط' : 'Planning'}</option>
            <option value="active">{language === 'ar' ? 'نشط' : 'Active'}</option>
            <option value="on_hold">{language === 'ar' ? 'قيد الانتظار' : 'On Hold'}</option>
            <option value="completed">{language === 'ar' ? 'مكتمل' : 'Completed'}</option>
          </select>
        </div>

        {/* Progress bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-bold text-slate-400">{language === 'ar' ? 'نسبة الإنجاز' : 'Progress'}</span>
            <span className="font-black text-indigo-600 dark:text-indigo-400">{project.progressPercent}%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${project.progressPercent}%` }}
            />
          </div>
        </div>

        {/* Linked Goal */}
        <div className="flex items-center justify-between gap-2 p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-indigo-500/5 rounded-xl">
          <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
            <Award className="w-4 h-4 text-amber-500" />
            {language === 'ar' ? 'الهدف الرئيسي' : 'Linked Goal'}
          </span>
          {linkedGoal ? (
            <button
              onClick={() => onNavigate(linkedGoal.id, 'goal')}
              className="text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              🎯 {linkedGoal.title}
            </button>
          ) : (
            <select
              onChange={(e) => {
                storageService.updateProject(project.id, { goalId: e.target.value || undefined });
                refreshData();
              }}
              className="bg-transparent text-xs text-slate-500 font-bold"
            >
              <option value="">{language === 'ar' ? 'ربط بهدف...' : 'Link Goal...'}</option>
              {goals.map(g => (
                <option key={g.id} value={g.id}>{g.title}</option>
              ))}
            </select>
          )}
        </div>

        {/* Project Tasks */}
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block border-b border-slate-100 dark:border-indigo-500/10 pb-1">
            {language === 'ar' ? 'مهام المشروع' : 'Project Tasks'} ({completedTasks.length}/{projectTasks.length})
          </label>
          <div className="space-y-2">
            {projectTasks.map(t => (
              <div
                key={t.id}
                onClick={() => onNavigate(t.id, 'task')}
                className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/40 dark:hover:bg-slate-800/40 border border-slate-100 dark:border-indigo-500/5 rounded-xl cursor-pointer group transition-colors"
              >
                <div className="flex items-center gap-2">
                  <CheckSquareIcon className={cn("w-4 h-4 shrink-0", t.status === 'completed' ? "text-emerald-500" : "text-slate-400")} />
                  <span className={cn("text-xs font-bold", t.status === 'completed' && "line-through text-slate-400")}>
                    {t.title}
                  </span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 duration-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderGoalDetails = (goal: Goal) => {
    const linkedProjects = projects.filter(p => p.goalId === goal.id);

    return (
      <div className="space-y-6">
        {/* Category & Status */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
              {language === 'ar' ? 'التصنيف' : 'Category'}
            </label>
            <span className="text-xs font-extrabold bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 px-3 py-1.5 rounded-xl inline-block">
              🎯 {goal.category}
            </span>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
              {language === 'ar' ? 'الحالة' : 'Status'}
            </label>
            <select
              value={goal.status}
              onChange={(e) => {
                storageService.updateGoal(goal.id, { status: e.target.value as any });
                refreshData();
              }}
              className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            >
              <option value="active">{language === 'ar' ? 'نشط' : 'Active'}</option>
              <option value="completed">{language === 'ar' ? 'مكتمل' : 'Completed'}</option>
              <option value="paused">{language === 'ar' ? 'موقوف مؤقتاً' : 'Paused'}</option>
            </select>
          </div>
        </div>

        {/* Progress bar */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-bold text-slate-400">{language === 'ar' ? 'معدل التقدم العام' : 'Overall Progress'}</span>
            <span className="font-black text-indigo-600 dark:text-indigo-400">{goal.progressPercent}%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-emerald-500 to-indigo-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${goal.progressPercent}%` }}
            />
          </div>
        </div>

        {/* Target Date */}
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
            {language === 'ar' ? 'تاريخ الإنجاز المستهدف' : 'Target Goal Date'}
          </label>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input
              type="date"
              value={goal.targetDate || ''}
              onChange={(e) => {
                storageService.updateGoal(goal.id, { targetDate: e.target.value || undefined });
                refreshData();
              }}
              className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Linked Projects */}
        <div className="space-y-3">
          <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block border-b border-slate-100 dark:border-indigo-500/10 pb-1">
            {language === 'ar' ? 'المشاريع الداعمة للهدف' : 'Supporting Projects'} ({linkedProjects.length})
          </label>
          <div className="space-y-2">
            {linkedProjects.map(p => (
              <div
                key={p.id}
                onClick={() => onNavigate(p.id, 'project')}
                className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/40 dark:hover:bg-slate-800/40 border border-slate-100 dark:border-indigo-500/5 rounded-xl cursor-pointer group transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: p.color }} />
                  <span className="text-xs font-bold">{p.name}</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 duration-200" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const renderSubjectDetails = (subject: Subject) => {
    const subjectExams = exams.filter(e => e.subjectId === subject.id);
    const subjectAssignments = assignments.filter(a => a.subjectId === subject.id);

    return (
      <div className="space-y-6">
        <div className="flex items-center gap-2 p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-indigo-500/5 rounded-2xl">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-extrabold shadow-sm" style={{ backgroundColor: subject.color }}>
            {subject.code || '📚'}
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{subject.instructor || 'No Instructor'}</span>
            <h4 className="text-sm font-black">{subject.name}</h4>
          </div>
        </div>

        {/* Academic Details */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
              {language === 'ar' ? 'الفصل الدراسي' : 'Semester'}
            </span>
            <span className="text-xs font-semibold">{subject.semester || 'N/A'}</span>
          </div>
          <div>
            <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
              {language === 'ar' ? 'الساعات المعتمدة' : 'Credits'}
            </span>
            <span className="text-xs font-bold">{subject.credits || 'N/A'} hrs</span>
          </div>
        </div>

        {/* Academic Items List */}
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block border-b border-slate-100 dark:border-indigo-500/10 pb-1 mb-2">
              {language === 'ar' ? 'الواجبات والتكاليف' : 'Linked Assignments'} ({subjectAssignments.length})
            </label>
            <div className="space-y-2">
              {subjectAssignments.map(a => (
                <div
                  key={a.id}
                  onClick={() => onNavigate(a.id, 'assignment')}
                  className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/40 dark:hover:bg-slate-800/40 rounded-xl cursor-pointer border border-slate-100 dark:border-indigo-500/5 group"
                >
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-indigo-500" />
                    {a.title}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 duration-200" />
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block border-b border-slate-100 dark:border-indigo-500/10 pb-1 mb-2">
              {language === 'ar' ? 'الامتحانات' : 'Subject Exams'} ({subjectExams.length})
            </label>
            <div className="space-y-2">
              {subjectExams.map(e => (
                <div
                  key={e.id}
                  onClick={() => onNavigate(e.id, 'exam')}
                  className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/40 dark:hover:bg-slate-800/40 rounded-xl cursor-pointer border border-slate-100 dark:border-indigo-500/5 group"
                >
                  <span className="text-xs font-bold flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-rose-500" />
                    {e.title}
                  </span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-1 duration-200" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAssignmentDetails = (assignment: Assignment) => {
    const linkedSubject = subjects.find(s => s.id === assignment.subjectId);

    return (
      <div className="space-y-6">
        {/* Status */}
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
            {language === 'ar' ? 'الحالة' : 'Status'}
          </label>
          <select
            value={assignment.status}
            onChange={(e) => {
              storageService.updateAssignment(assignment.id, { status: e.target.value as any });
              refreshData();
            }}
            className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            <option value="not_started">{language === 'ar' ? 'غير بادئ' : 'Not Started'}</option>
            <option value="in_progress">{language === 'ar' ? 'قيد العمل' : 'In Progress'}</option>
            <option value="completed">{language === 'ar' ? 'مكتمل ومسلم' : 'Completed'}</option>
          </select>
        </div>

        {/* Due Date */}
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
            {language === 'ar' ? 'الموعد النهائي للتسليم' : 'Deadline'}
          </label>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input
              type="date"
              value={assignment.deadline}
              onChange={(e) => {
                storageService.updateAssignment(assignment.id, { deadline: e.target.value });
                refreshData();
              }}
              className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Linked Subject */}
        {linkedSubject && (
          <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-indigo-500/5 rounded-xl">
            <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              {language === 'ar' ? 'المادة الدراسية' : 'Linked Subject'}
            </span>
            <button
              onClick={() => onNavigate(linkedSubject.id, 'subject')}
              className="text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              📚 {linkedSubject.name}
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderExamDetails = (exam: Exam) => {
    const linkedSubject = subjects.find(s => s.id === exam.subjectId);

    return (
      <div className="space-y-6">
        {/* Date */}
        <div>
          <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
            {language === 'ar' ? 'تاريخ الامتحان' : 'Exam Date'}
          </label>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <input
              type="date"
              value={exam.examDate}
              onChange={(e) => {
                storageService.updateExam(exam.id, { examDate: e.target.value });
                refreshData();
              }}
              className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        {/* Linked Subject */}
        {linkedSubject && (
          <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-indigo-500/5 rounded-xl">
            <span className="text-xs font-bold text-slate-400 flex items-center gap-1">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              {language === 'ar' ? 'المادة الدراسية' : 'Linked Subject'}
            </span>
            <button
              onClick={() => onNavigate(linkedSubject.id, 'subject')}
              className="text-xs font-black text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              📚 {linkedSubject.name}
            </button>
          </div>
        )}

        {/* Readiness progress */}
        <div>
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-bold text-slate-400">{language === 'ar' ? 'جاهزية التحضير للامتحان' : 'Preparation Readiness'}</span>
            <span className="font-black text-amber-500">{exam.preparationPercent || 0}%</span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-slate-900 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-red-500 via-amber-500 to-emerald-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${exam.preparationPercent || 0}%` }}
            />
          </div>
        </div>
      </div>
    );
  };

  const getEntityTitle = () => {
    if (activeTask) return activeTask.title;
    if (activeProject) return activeProject.name;
    if (activeGoal) return activeGoal.title;
    if (activeSubject) return activeSubject.name;
    if (activeAssignment) return activeAssignment.title;
    if (activeExam) return activeExam.title;
    return 'Entity Details';
  };

  const getEntityDescription = () => {
    if (activeTask) return activeTask.description;
    if (activeProject) return activeProject.description;
    if (activeGoal) return activeGoal.description;
    if (activeSubject) return activeSubject.description;
    if (activeAssignment) return activeAssignment.description;
    if (activeExam) return examDetailsString();
    return '';
  };

  const examDetailsString = () => {
    if (!activeExam) return '';
    return activeExam.description || (language === 'ar' ? 'امتحان دراسي هام' : 'Important academic exam');
  };

  const updateEntityDescription = (newDesc: string) => {
    if (entityType === 'task') storageService.updateTask(entityId, { description: newDesc });
    if (entityType === 'project') storageService.updateProject(entityId, { description: newDesc });
    if (entityType === 'goal') storageService.updateGoal(entityId, { description: newDesc });
    if (entityType === 'subject') storageService.updateSubject(entityId, { description: newDesc });
    if (entityType === 'assignment') storageService.updateAssignment(entityId, { description: newDesc });
    if (entityType === 'exam') storageService.updateExam(entityId, { description: newDesc });
    refreshData();
  };

  const updateEntityTitle = (newTitle: string) => {
    if (!newTitle.trim()) return;
    if (entityType === 'task') storageService.updateTask(entityId, { title: newTitle });
    if (entityType === 'project') storageService.updateProject(entityId, { name: newTitle });
    if (entityType === 'goal') storageService.updateGoal(entityId, { title: newTitle });
    if (entityType === 'subject') storageService.updateSubject(entityId, { name: newTitle });
    if (entityType === 'assignment') storageService.updateAssignment(entityId, { title: newTitle });
    if (entityType === 'exam') storageService.updateExam(entityId, { title: newTitle });
    refreshData();
  };

  const getBadgeColor = () => {
    switch (entityType) {
      case 'task': return 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20';
      case 'project': return 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20';
      case 'goal': return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      case 'subject': return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
      case 'assignment': return 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
      case 'exam': return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      default: return 'bg-slate-500/10 text-slate-600 border-slate-500/20';
    }
  };

  const getTypeNameArEn = () => {
    const mapper: Record<string, { ar: string, en: string }> = {
      task: { ar: 'مهمة عمل', en: 'Task Item' },
      project: { ar: 'مشروع نشط', en: 'Project' },
      goal: { ar: 'هدف استراتيجي', en: 'Master Goal' },
      subject: { ar: 'مادة دراسية', en: 'Subject' },
      assignment: { ar: 'واجب تسليم', en: 'Assignment' },
      exam: { ar: 'امتحان مقرر', en: 'Exam Block' },
    };
    return mapper[entityType || ''] || { ar: 'عنصر', en: 'Item' };
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden flex justify-end pointer-events-none">
        {/* Backdrop for click out */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-950/20 dark:bg-black/40 backdrop-blur-xs pointer-events-auto"
        />

        {/* Panel wrapper */}
        <motion.div
          ref={panelRef}
          initial={{ x: language === 'ar' ? '-100%' : '100%' }}
          animate={{ x: 0 }}
          exit={{ x: language === 'ar' ? '-100%' : '100%' }}
          transition={{ type: 'spring', damping: 24, stiffness: 220 }}
          style={{ width: `${panelWidth}px` }}
          className={cn(
            "h-full bg-white/95 dark:bg-[#030214]/90 backdrop-blur-xl border-l border-slate-200/50 dark:border-indigo-500/15 shadow-2xl relative flex flex-col pointer-events-auto overflow-hidden",
            language === 'ar' ? 'left-0 border-r border-l-0' : 'right-0'
          )}
        >
          {/* Resize Handle left/right edge */}
          <div
            onMouseDown={startResize}
            className={cn(
              "absolute top-0 bottom-0 w-1.5 cursor-col-resize hover:bg-indigo-500/40 active:bg-indigo-500/70 z-50 transition-colors",
              language === 'ar' ? 'right-0' : 'left-0'
            )}
          />

          {/* Header */}
          <div className="p-6 border-b border-slate-100 dark:border-indigo-500/10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={cn("text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border", getBadgeColor())}>
                {language === 'ar' ? getTypeNameArEn().ar : getTypeNameArEn().en}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={handleDelete}
                className="p-1.5 text-slate-400 hover:text-rose-500 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-all"
                title={language === 'ar' ? 'حذف العنصر' : 'Delete Item'}
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900/60 transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Content Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
            {/* Inline Editable Title */}
            <input
              type="text"
              value={getEntityTitle()}
              onChange={(e) => updateEntityTitle(e.target.value)}
              className="text-xl md:text-2xl font-black text-slate-900 dark:text-slate-100 bg-transparent border-b border-transparent hover:border-slate-200 dark:hover:border-indigo-500/15 focus:border-indigo-500 focus:outline-none w-full py-1 leading-snug transition-colors"
            />

            {/* Description Editor */}
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                {language === 'ar' ? 'الوصف والتفاصيل' : 'Description & Details'}
              </label>
              <textarea
                placeholder={language === 'ar' ? 'لا يوجد وصف حالياً. اكتب هنا لتضيف تفاصيل...' : 'No description. Click here to document details...'}
                value={getEntityDescription()}
                onChange={(e) => updateEntityDescription(e.target.value)}
                className="w-full h-24 bg-slate-50/50 dark:bg-slate-900/30 hover:bg-slate-100/40 dark:hover:bg-slate-900/50 focus:bg-white dark:focus:bg-[#030214] border border-slate-200/50 dark:border-indigo-500/10 focus:border-indigo-500 rounded-2xl p-3 text-xs font-semibold leading-relaxed text-slate-700 dark:text-slate-300 focus:outline-none resize-none transition-colors"
              />
            </div>

            {/* Render Specific Entity Form Elements */}
            {entityType === 'task' && activeTask && renderTaskDetails(activeTask)}
            {entityType === 'project' && activeProject && renderProjectDetails(activeProject)}
            {entityType === 'goal' && activeGoal && renderGoalDetails(activeGoal)}
            {entityType === 'subject' && activeSubject && renderSubjectDetails(subjectIdOrBackup(activeSubject))}
            {entityType === 'assignment' && activeAssignment && renderAssignmentDetails(activeAssignment)}
            {entityType === 'exam' && activeExam && renderExamDetails(activeExam)}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  function subjectIdOrBackup(sub: Subject): Subject {
    return sub;
  }
};
