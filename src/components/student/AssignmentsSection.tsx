import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { storageService } from '../../services/storage';
import { AssignmentStatus, TaskPriority } from '../../types';
import { calculateDaysRemaining } from '../../lib/academic';
import {
  FileCheck,
  Plus,
  Trash2,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Tag,
  ArrowRight,
  ListTodo,
} from 'lucide-react';

export const AssignmentsSection: React.FC = () => {
  const { assignments, subjects, topics, tasks } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterSubject, setFilterSubject] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Form State
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [deadline, setDeadline] = useState(new Date().toISOString().split('T')[0]);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [description, setDescription] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState('60');

  const handleCreateAssignment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subjectId) return;

    const newAsgn = storageService.createAssignment({
      title: title.trim(),
      subjectId,
      deadline,
      priority,
      status: 'not_started',
      description: description.trim() || undefined,
      estimatedMinutes: parseInt(estimatedMinutes) || 60,
      actualMinutes: 0,
    });

    // Optionally auto-create linked task in core Task Engine so it shows up in Inbox/Tasks!
    storageService.createTask({
      title: `واجب: ${title.trim()}`,
      description: description.trim() || undefined,
      status: 'inbox',
      priority,
      dueDate: deadline,
      subjectId,
      assignmentId: newAsgn.id,
      estimatedMinutes: parseInt(estimatedMinutes) || 60,
      tags: ['واجب_دراسي', 'تكليف'],
      subtasks: [],
    });

    setTitle('');
    setDescription('');
    setIsModalOpen(false);
  };

  const handleStatusChange = (assignmentId: string, status: AssignmentStatus) => {
    storageService.updateAssignment(assignmentId, { status });
  };

  const handleDeleteAssignment = (id: string) => {
    if (confirm('هل أنت تأكد من حذف هذا التكليف؟')) {
      storageService.deleteAssignment(id);
    }
  };

  const filteredAssignments = assignments.filter((a) => {
    if (filterSubject !== 'all' && a.subjectId !== filterSubject) return false;
    if (filterStatus !== 'all' && a.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Bar Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <FileCheck className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span>الواجبات والتكليفات</span>
          </h2>
          <span className="text-xs text-slate-500">
            متابعة وتسليم التكليفات والمواعيد النهائية مع الربط التلقائي بالمهام
          </span>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => {
            if (subjects.length > 0) setSubjectId(subjects[0].id);
            setIsModalOpen(true);
          }}
        >
          واجب جديد
        </Button>
      </div>

      {/* Filters Bar */}
      <div className="flex flex-wrap items-center gap-3 p-3 rounded-2xl bg-slate-100/70 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 text-xs">
        <span className="font-bold text-slate-500">تصفية التكليفات:</span>

        {/* Subject Filter */}
        <select
          value={filterSubject}
          onChange={(e) => setFilterSubject(e.target.value)}
          className="h-8 px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-medium"
        >
          <option value="all">جميع المواد ({assignments.length})</option>
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="h-8 px-2.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 font-medium"
        >
          <option value="all">جميع الحالات</option>
          <option value="not_started">لم يبدأ</option>
          <option value="in_progress">قيد الحل</option>
          <option value="submitted">تم التسليم</option>
          <option value="completed">مكتمل ومقيَّم</option>
        </select>
      </div>

      {/* Assignments List */}
      {filteredAssignments.length === 0 ? (
        <EmptyState
          icon={<FileCheck className="w-8 h-8 text-purple-500" />}
          title="لا توجد تكليفات مطابقة للتصفية"
          description="أضف تكليفاتك الأكاديمية والواجبات المنزلية لمتابعة مواعيد تسليمها بكل سهولة."
          actionLabel="إضافة واجب جديد"
          onAction={() => {
            if (subjects.length > 0) setSubjectId(subjects[0].id);
            setIsModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredAssignments.map((asgn) => {
            const daysInfo = calculateDaysRemaining(asgn.deadline);
            const subject = subjects.find((s) => s.id === asgn.subjectId);

            return (
              <Card
                key={asgn.id}
                className="p-5 space-y-4 border-slate-200 dark:border-slate-800 hover:border-purple-500/30 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: subject?.color || '#a855f7' }}
                        />
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                          {subject?.name || 'مادة عامة'}
                        </span>
                      </div>

                      <h4 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
                        {asgn.title}
                      </h4>
                    </div>

                    <Badge
                      variant={
                        daysInfo.days < 0
                          ? 'secondary'
                          : daysInfo.days <= 2
                          ? 'danger'
                          : daysInfo.days <= 5
                          ? 'warning'
                          : 'primary'
                      }
                      size="sm"
                    >
                      {daysInfo.textAr}
                    </Badge>
                  </div>

                  {asgn.description && (
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                      {asgn.description}
                    </p>
                  )}

                  <div className="flex items-center gap-4 text-xs text-slate-500 pt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>تسليم: {asgn.deadline}</span>
                    </span>

                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{asgn.estimatedMinutes || 60} دقيقة مقدرة</span>
                    </span>
                  </div>
                </div>

                {/* Bottom Status Controls & Delete */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 gap-2">
                  <div className="flex items-center gap-1 overflow-x-auto py-0.5">
                    {(
                      [
                        { id: 'not_started', label: 'لم يبدأ' },
                        { id: 'in_progress', label: 'قيد الحل' },
                        { id: 'submitted', label: 'تم التسليم 🚀' },
                        { id: 'completed', label: 'مكتمل ✅' },
                      ] as const
                    ).map((st) => {
                      const isActive = asgn.status === st.id;
                      return (
                        <button
                          key={st.id}
                          onClick={() => handleStatusChange(asgn.id, st.id)}
                          className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${
                            isActive
                              ? 'bg-purple-600 text-white shadow-sm'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                          }`}
                        >
                          {st.label}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handleDeleteAssignment(asgn.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                    title="حذف الواجب"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal: Add Assignment */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="إضافة واجب أو تكليف دراسي"
      >
        <form onSubmit={handleCreateAssignment} className="space-y-4">
          <Input
            label="عنوان الواجب أو التكليف *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: حل شيت رقم 3، التقرير المعملي..."
            required
          />

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              المادة الدراسية *
            </label>
            <select
              value={subjectId}
              onChange={(e) => setSubjectId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-slate-100"
              required
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="تاريخ الاستلام / الموعد النهائي *"
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
            />

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                الأولوية
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-slate-100"
              >
                <option value="high">عالية 🔴</option>
                <option value="medium">متوسطة 🟡</option>
                <option value="low">منخفضة 🟢</option>
              </select>
            </div>
          </div>

          <Input
            label="الوقت المقدر للحل (دقيقة)"
            type="number"
            value={estimatedMinutes}
            onChange={(e) => setEstimatedMinutes(e.target.value)}
          />

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              تفاصيل أو ملاحظات
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="اكتب تفاصيل التكليف أو رابط الملف المطلوب..."
              className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 h-20 resize-none focus:outline-hidden focus:border-amber-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
              إلغاء
            </Button>
            <Button variant="primary" size="sm" type="submit">
              حفظ وتوليد المهمة
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
