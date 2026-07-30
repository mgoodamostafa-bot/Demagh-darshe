import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { storageService } from '../../services/storage';
import { Exam, StudyPlan } from '../../types';
import {
  Calendar,
  Plus,
  Trash2,
  CheckSquare,
  Square,
  Clock,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Sparkles,
} from 'lucide-react';

interface StudyPlansSectionProps {
  initialExamFilter?: Exam | null;
}

export const StudyPlansSection: React.FC<StudyPlansSectionProps> = ({ initialExamFilter }) => {
  const { studyPlans, studyPlanItems, subjects, exams, topics } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Expanded Study Plan
  const [expandedPlanId, setExpandedPlanId] = useState<string | null>(
    studyPlans.length > 0 ? studyPlans[0].id : null
  );

  // Plan Creator Form State
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [examId, setExamId] = useState<string>(initialExamFilter?.id || '');
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [dailyTargetMinutes, setDailyTargetMinutes] = useState('60');

  // New Item State inside an expanded plan
  const [newItemTitle, setNewItemTitle] = useState('');
  const [newItemTopicId, setNewItemTopicId] = useState('');
  const [newItemTargetMinutes, setNewItemTargetMinutes] = useState('30');

  const handleCreateStudyPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subjectId) return;

    const newPlan = storageService.createStudyPlan({
      title: title.trim(),
      subjectId,
      examId: examId || undefined,
      startDate,
      endDate,
      dailyTargetMinutes: parseInt(dailyTargetMinutes) || 60,
      status: 'active',
    });

    // Auto-populate initial plan items from subject topics
    const subjTopics = topics.filter((t) => t.subjectId === subjectId);
    if (subjTopics.length > 0) {
      subjTopics.slice(0, 5).forEach((t, index) => {
        const itemDate = new Date(new Date(startDate).getTime() + index * 24 * 60 * 60 * 1000)
          .toISOString()
          .split('T')[0];
        storageService.createStudyPlanItem({
          studyPlanId: newPlan.id,
          date: itemDate,
          title: `مذاكرة موضوع: ${t.title}`,
          topicId: t.id,
          targetMinutes: Math.min(parseInt(dailyTargetMinutes) || 60, t.estimatedMinutes || 45),
          completed: false,
        });
      });
    }

    setTitle('');
    setIsModalOpen(false);
  };

  const handleDeletePlan = (id: string) => {
    if (confirm('هل أنت تأكد من حذف خطة المذاكرة هذه؟')) {
      storageService.deleteStudyPlan(id);
    }
  };

  const handleToggleItem = (itemId: string, currentCompleted: boolean) => {
    storageService.updateStudyPlanItem(itemId, { completed: !currentCompleted });
  };

  const handleAddPlanItem = (planId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemTitle.trim()) return;

    storageService.createStudyPlanItem({
      studyPlanId: planId,
      date: new Date().toISOString().split('T')[0],
      title: newItemTitle.trim(),
      topicId: newItemTopicId || undefined,
      targetMinutes: parseInt(newItemTargetMinutes) || 30,
      completed: false,
    });

    setNewItemTitle('');
    setNewItemTopicId('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Calendar className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span>خطط المذاكرة</span>
          </h2>
          <span className="text-xs text-slate-500">
            تخطيط المذاكرة اليومية وتوزيع الأهداف الزمنية لضمان التغطية الشاملة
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
          خطة جديدة
        </Button>
      </div>

      {/* Plans List */}
      {studyPlans.length === 0 ? (
        <EmptyState
          icon={<Calendar className="w-8 h-8 text-blue-500" />}
          title="لا توجد خطط مذاكرة جارية"
          description="قم بإنشاء خطة مذاكرة محددة زمنيًا للمادة أو الامتحان للحصول على جدول إنجاز فرعي يومي."
          actionLabel="إنشاء خطة مذاكرة"
          onAction={() => {
            if (subjects.length > 0) setSubjectId(subjects[0].id);
            setIsModalOpen(true);
          }}
        />
      ) : (
        <div className="space-y-4">
          {studyPlans.map((plan) => {
            const subject = subjects.find((s) => s.id === plan.subjectId);
            const exam = exams.find((e) => e.id === plan.examId);
            const items = studyPlanItems.filter((i) => i.studyPlanId === plan.id);

            const completedCount = items.filter((i) => i.completed).length;
            const progressPercent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

            const isExpanded = expandedPlanId === plan.id;

            return (
              <Card
                key={plan.id}
                className="overflow-hidden border-slate-200 dark:border-slate-800 transition-all"
              >
                {/* Accordion Header */}
                <div
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 transition-colors"
                  onClick={() => setExpandedPlanId(isExpanded ? null : plan.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                      <Calendar className="w-5 h-5" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
                          {plan.title}
                        </h4>
                        <Badge variant="secondary" size="sm">
                          {subject?.name || 'مادة عامة'}
                        </Badge>
                      </div>

                      <p className="text-xs text-slate-500 mt-0.5">
                        الفترة: من {plan.startDate} إلى {plan.endDate} • الهدف اليومي: {plan.dailyTargetMinutes} دقيقة
                      </p>
                    </div>
                  </div>

                  {/* Right Header Controls */}
                  <div className="flex items-center gap-4 self-end sm:self-auto" onClick={(e) => e.stopPropagation()}>
                    <div className="text-start sm:text-end text-xs">
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {completedCount} من {items.length} مهام مكتملة ({progressPercent}%)
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeletePlan(plan.id)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                      title="حذف الخطة"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setExpandedPlanId(isExpanded ? null : plan.id)}
                      className="p-1 text-slate-400"
                    >
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-1">
                  <div
                    className="bg-blue-600 h-full transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                {/* Items Checklist */}
                {isExpanded && (
                  <div className="p-5 space-y-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950">
                    <h5 className="font-bold text-xs uppercase tracking-wider text-slate-500">
                      جدول المذاكرة الفرعي والمهام اليومية:
                    </h5>

                    {/* Inline Form to add Item */}
                    <form onSubmit={(e) => handleAddPlanItem(plan.id, e)} className="flex items-center gap-2">
                      <Input
                        value={newItemTitle}
                        onChange={(e) => setNewItemTitle(e.target.value)}
                        placeholder="إضافة عنصر مذاكرة جديد لهذه الخطة..."
                        className="h-9 text-xs"
                      />
                      <Button type="submit" size="sm" variant="outline" className="text-xs whitespace-nowrap">
                        إضافة
                      </Button>
                    </form>

                    {items.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-4">
                        لا توجد عناصر مضافة الخطة بعد.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {items.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => handleToggleItem(item.id, item.completed)}
                            className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between text-xs ${
                              item.completed
                                ? 'bg-emerald-500/5 border-emerald-500/20 text-slate-400 line-through'
                                : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              {item.completed ? (
                                <CheckSquare className="w-4 h-4 text-emerald-500" />
                              ) : (
                                <Square className="w-4 h-4 text-slate-400" />
                              )}
                              <span className="font-bold">{item.title || 'عنصر مذاكرة'}</span>
                            </div>

                            <div className="flex items-center gap-3 text-slate-400 text-[11px]">
                              <span>التاريخ: {item.date}</span>
                              <span>{item.targetMinutes} دقيقة</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal: Create Plan */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="إنشاء خطة مذاكرة دراسية"
      >
        <form onSubmit={handleCreateStudyPlan} className="space-y-4">
          <Input
            label="اسم خطة المذاكرة *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: خطة المراجعة النهائية للفيزياء"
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

          {exams.length > 0 && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                ربط بامتحان محدد (اختياري)
              </label>
              <select
                value={examId}
                onChange={(e) => setExamId(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-slate-100"
              >
                <option value="">بدون امتحان محدد</option>
                {exams.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.title} ({e.examDate})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="تاريخ البداية *"
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              required
            />
            <Input
              label="تاريخ النهاية *"
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              required
            />
          </div>

          <Input
            label="الهدف اليومي للمذاكرة (دقيقة)"
            type="number"
            value={dailyTargetMinutes}
            onChange={(e) => setDailyTargetMinutes(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
              إلغاء
            </Button>
            <Button variant="primary" size="sm" type="submit">
              توليد الخطة والجدول
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
