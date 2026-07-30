import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { storageService } from '../../services/storage';
import {
  X,
  Plus,
  CheckSquare,
  FolderKanban,
  Award,
  BookOpen,
  FileCheck,
  Flag,
  Calendar,
  BookMarked
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { TaskPriority, TaskStatus, GoalCategory, GoalStatus, SubjectStatus, AssignmentStatus, ExamStatus } from '../../types';

interface WorkspaceQuickCreateProps {
  isOpen: boolean;
  onClose: () => void;
  defaultType?: 'task' | 'project' | 'goal' | 'subject' | 'assignment' | 'exam' | 'note';
}

export const WorkspaceQuickCreate: React.FC<WorkspaceQuickCreateProps> = ({
  isOpen,
  onClose,
  defaultType = 'task'
}) => {
  const { language } = useLanguage();
  const {
    projects,
    goals,
    subjects,
    refreshData
  } = useApp();

  const [activeType, setActiveType] = useState<'task' | 'project' | 'goal' | 'subject' | 'assignment' | 'exam' | 'note'>(defaultType);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<string>('');
  const [dueDate, setDueDate] = useState('');
  const [color, setColor] = useState('#4f46e5');
  const [code, setCode] = useState('');
  const [instructor, setInstructor] = useState('');
  const [semester, setSemester] = useState('');
  const [credits, setCredits] = useState('3');
  const [goalId, setGoalId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [category, setCategory] = useState<GoalCategory>('personal');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (activeType === 'task') {
      storageService.createTask({
        title: title.trim(),
        description: description.trim() || undefined,
        status: (status as TaskStatus) || 'planned',
        priority,
        dueDate: dueDate || undefined,
        projectId: projectId || undefined,
        goalId: goalId || undefined,
        subjectId: subjectId || undefined,
        tags: [],
        subtasks: []
      });
    } else if (activeType === 'project') {
      storageService.createProject({
        name: title.trim(),
        description: description.trim() || undefined,
        color,
        priority,
        status: 'active',
        goalId: goalId || undefined,
        dueDate: dueDate || undefined
      });
    } else if (activeType === 'goal') {
      storageService.createGoal({
        title: title.trim(),
        description: description.trim() || undefined,
        category,
        status: 'active',
        targetDate: dueDate || undefined
      });
    } else if (activeType === 'subject') {
      storageService.createSubject({
        name: title.trim(),
        code: code.trim() || undefined,
        instructor: instructor.trim() || undefined,
        color,
        semester: semester.trim() || undefined,
        credits: parseInt(credits) || undefined,
        description: description.trim() || undefined,
        notes: '',
        status: 'active'
      });
    } else if (activeType === 'assignment') {
      storageService.createAssignment({
        title: title.trim(),
        description: description.trim() || undefined,
        subjectId,
        deadline: dueDate || new Date().toISOString().split('T')[0],
        priority,
        status: 'not_started',
        topicIds: []
      });
    } else if (activeType === 'exam') {
      storageService.createExam({
        title: title.trim(),
        description: description.trim() || undefined,
        subjectId,
        examDate: dueDate || new Date().toISOString().split('T')[0],
        topicIds: [],
        status: 'upcoming',
        preparationPercent: 0
      });
    } else if (activeType === 'note') {
      // Save dynamic second brain note
      const currentNotes = JSON.parse(localStorage.getItem('demagh_darsh_brain_notes') || '[]');
      const newNote = {
        id: `note_${Date.now()}`,
        title: title.trim(),
        content: description.trim(),
        subjectId: subjectId || undefined,
        createdAt: new Date().toISOString()
      };
      localStorage.setItem('demagh_darsh_brain_notes', JSON.stringify([newNote, ...currentNotes]));
    }

    refreshData();
    // Reset fields
    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
    setGoalId('');
    setProjectId('');
    setSubjectId('');
    onClose();
  };

  const types = [
    { id: 'task', label: language === 'ar' ? 'مهمة' : 'Task', icon: <CheckSquare className="w-4 h-4" /> },
    { id: 'project', label: language === 'ar' ? 'مشروع' : 'Project', icon: <FolderKanban className="w-4 h-4" /> },
    { id: 'goal', label: language === 'ar' ? 'هدف' : 'Goal', icon: <Award className="w-4 h-4" /> },
    { id: 'subject', label: language === 'ar' ? 'مادة' : 'Subject', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'assignment', label: language === 'ar' ? 'واجب' : 'Assignment', icon: <FileCheck className="w-4 h-4" /> },
    { id: 'exam', label: language === 'ar' ? 'امتحان' : 'Exam', icon: <Calendar className="w-4 h-4" /> },
    { id: 'note', label: language === 'ar' ? 'ملاحظة' : 'Note', icon: <BookMarked className="w-4 h-4" /> },
  ] as const;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden flex items-center justify-center p-4">
      {/* Backdrop */}
      <div onClick={onClose} className="absolute inset-0 bg-slate-950/30 dark:bg-black/60 backdrop-blur-sm" />

      {/* Modal Container */}
      <div className="bg-white/95 dark:bg-[#030214]/90 backdrop-blur-xl border border-slate-200 dark:border-indigo-500/15 rounded-3xl w-full max-w-xl shadow-2xl relative z-10 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-100 dark:border-indigo-500/10 flex items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-800 dark:text-slate-100">
            {language === 'ar' ? 'إضافة ذكية متكاملة' : 'Universal Quick Create'}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="px-5 py-3 bg-slate-50/50 dark:bg-indigo-500/3 border-b border-slate-100 dark:border-indigo-500/5 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
          {types.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveType(t.id)}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all whitespace-nowrap shrink-0",
                activeType === t.id
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-900"
              )}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 flex-1 overflow-y-auto max-h-[70vh]">
          {/* Main Title Field */}
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
              {language === 'ar' ? 'العنوان / الاسم' : 'Title / Name'}
            </label>
            <input
              type="text"
              required
              placeholder={
                activeType === 'task' ? (language === 'ar' ? 'أحل واجب الفيزياء...' : 'Finish physics homework...') :
                activeType === 'project' ? (language === 'ar' ? 'تطوير موقع التخرج...' : 'Develop graduation website...') :
                language === 'ar' ? 'اكتب هنا...' : 'Type details...'
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 focus:border-indigo-500 rounded-xl px-4 py-3 text-sm font-bold focus:outline-none"
            />
          </div>

          {/* Description Block */}
          <div>
            <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
              {language === 'ar' ? 'الوصف والتفاصيل' : 'Description / Details'}
            </label>
            <textarea
              placeholder={language === 'ar' ? 'أضف هنا أية تفاصيل أخرى...' : 'Add any additional details or notes here...'}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 focus:border-indigo-500 rounded-xl p-3 text-xs font-semibold focus:outline-none resize-none h-20"
            />
          </div>

          {/* Type-Specific Fields */}
          {activeType === 'task' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'الأولوية' : 'Priority'}
                </label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as TaskPriority)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none"
                >
                  <option value="low">{language === 'ar' ? 'منخفضة' : 'Low'}</option>
                  <option value="medium">{language === 'ar' ? 'متوسطة' : 'Medium'}</option>
                  <option value="high">{language === 'ar' ? 'عالية' : 'High'}</option>
                  <option value="urgent">{language === 'ar' ? 'عاجلة 🔥' : 'Urgent 🔥'}</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'تاريخ الاستحقاق' : 'Due Date'}
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'المشروع المرتبط' : 'Link Project'}
                </label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                >
                  <option value="">{language === 'ar' ? 'لا يوجد' : 'None'}</option>
                  {projects.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'الهدف المرتبط' : 'Link Goal'}
                </label>
                <select
                  value={goalId}
                  onChange={(e) => setGoalId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                >
                  <option value="">{language === 'ar' ? 'لا يوجد' : 'None'}</option>
                  {goals.map(g => (
                    <option key={g.id} value={g.id}>{g.title}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {activeType === 'project' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'لون المشروع' : 'Project Color'}
                </label>
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-full h-9 bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-2 py-1 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'تاريخ الانتهاء' : 'Due Date'}
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                />
              </div>
            </div>
          )}

          {activeType === 'goal' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'تصنيف الهدف' : 'Category'}
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as GoalCategory)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                >
                  <option value="personal">{language === 'ar' ? 'شخصي' : 'Personal'}</option>
                  <option value="academic">{language === 'ar' ? 'أكاديمي/دراسي' : 'Academic'}</option>
                  <option value="career">{language === 'ar' ? 'مهني' : 'Career'}</option>
                  <option value="learning">{language === 'ar' ? 'تعلم وتطوير' : 'Learning'}</option>
                  <option value="health">{language === 'ar' ? 'صحة ورياضة' : 'Health'}</option>
                  <option value="other">{language === 'ar' ? 'أخرى' : 'Other'}</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'التاريخ المستهدف' : 'Target Date'}
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                />
              </div>
            </div>
          )}

          {activeType === 'subject' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'رمز المادة' : 'Subject Code'}
                </label>
                <input
                  type="text"
                  placeholder="CS101"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'المدرس/الدكتور' : 'Instructor'}
                </label>
                <input
                  type="text"
                  placeholder="Dr. Ahmed"
                  value={instructor}
                  onChange={(e) => setInstructor(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'الفصل الدراسي' : 'Semester'}
                </label>
                <input
                  type="text"
                  placeholder="Fall 2026"
                  value={semester}
                  onChange={(e) => setSemester(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'الساعات المعتمدة' : 'Credits'}
                </label>
                <input
                  type="number"
                  value={credits}
                  onChange={(e) => setCredits(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                />
              </div>
            </div>
          )}

          {activeType === 'assignment' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'المادة الدراسية' : 'Link Subject'}
                </label>
                <select
                  required
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                >
                  <option value="">{language === 'ar' ? 'اختر مادة مقرر...' : 'Select Subject...'}</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'الموعد النهائي' : 'Deadline'}
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                />
              </div>
            </div>
          )}

          {activeType === 'exam' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'المادة الدراسية' : 'Link Subject'}
                </label>
                <select
                  required
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                >
                  <option value="">{language === 'ar' ? 'اختر مادة مقرر...' : 'Select Subject...'}</option>
                  {subjects.map(s => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                  {language === 'ar' ? 'تاريخ الامتحان' : 'Exam Date'}
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none"
                />
              </div>
            </div>
          )}

          {activeType === 'note' && (
            <div>
              <label className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 block mb-1">
                {language === 'ar' ? 'المادة المرتبطة بالتعلم (اختياري)' : 'Linked Subject (Optional)'}
              </label>
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-indigo-500/10 rounded-xl px-3 py-2 text-xs font-bold focus:outline-none animate-fadeIn"
              >
                <option value="">{language === 'ar' ? 'غير مرتبط' : 'Not Linked'}</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          )}

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 dark:border-indigo-500/10 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold rounded-xl hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-500 dark:text-slate-400"
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-black rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-md flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'ar' ? 'إضافة الآن' : 'Create Now'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
