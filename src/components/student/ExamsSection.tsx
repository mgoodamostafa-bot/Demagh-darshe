import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { storageService } from '../../services/storage';
import { calculateExamReadiness, calculateDaysRemaining } from '../../lib/academic';
import { Exam } from '../../types';
import {
  Award,
  Plus,
  Trash2,
  Calendar,
  MapPin,
  CheckSquare,
  Square,
  Timer,
  AlertCircle,
  TrendingUp,
  BookOpen,
} from 'lucide-react';

interface ExamsSectionProps {
  onStartFocusSession: (subjectId: string, topicId?: string, examId?: string) => void;
  onCreateStudyPlanForExam: (exam: Exam) => void;
}

export const ExamsSection: React.FC<ExamsSectionProps> = ({
  onStartFocusSession,
  onCreateStudyPlanForExam,
}) => {
  const { exams, subjects, topics, studyPlans, studyPlanItems, assignments, tasks } = useApp();

  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [examDate, setExamDate] = useState(new Date().toISOString().split('T')[0]);
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>([]);

  // Active exam selected for detailed readiness breakdown modal
  const [activeExamDetail, setActiveExamDetail] = useState<Exam | null>(null);

  const handleCreateExam = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !subjectId) return;

    storageService.createExam({
      title: title.trim(),
      subjectId,
      examDate,
      location: location.trim() || undefined,
      description: description.trim() || undefined,
      topicIds: selectedTopicIds,
      status: 'upcoming',
      preparationPercent: 0,
    });

    setTitle('');
    setLocation('');
    setDescription('');
    setSelectedTopicIds([]);
    setIsModalOpen(false);
  };

  const handleDeleteExam = (id: string) => {
    if (confirm('هل أنت تأكد من حذف هذا الامتحان؟')) {
      storageService.deleteExam(id);
    }
  };

  const toggleTopicSelection = (topicId: string) => {
    setSelectedTopicIds((prev) =>
      prev.includes(topicId) ? prev.filter((id) => id !== topicId) : [...prev, topicId]
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Award className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span>الامتحانات ومؤشر الجاهزية</span>
          </h2>
          <span className="text-xs text-slate-500">
            جدولة الامتحانات ومراقبة الجاهزية بناءً على نسبة إتقان المفاهيم وخطط المذاكرة
          </span>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => {
            if (subjects.length > 0) {
              setSubjectId(subjects[0].id);
              const subjTopics = topics.filter((t) => t.subjectId === subjects[0].id);
              setSelectedTopicIds(subjTopics.map((t) => t.id));
            }
            setIsModalOpen(true);
          }}
        >
          امتحان جديد
        </Button>
      </div>

      {/* Exams Grid */}
      {exams.length === 0 ? (
        <EmptyState
          icon={<Award className="w-8 h-8 text-rose-500" />}
          title="لم تقم بجدولة أي امتحانات بعد"
          description="أضف امتحانات النصف الفصلي والنهائي لتشغيل خوارزمية حساب الجاهزية الأكاديمية وتوليد خطط المذاكرة."
          actionLabel="جدولة أول امتحان"
          onAction={() => {
            if (subjects.length > 0) setSubjectId(subjects[0].id);
            setIsModalOpen(true);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {exams.map((exam) => {
            const daysInfo = calculateDaysRemaining(exam.examDate);
            const subject = subjects.find((s) => s.id === exam.subjectId);
            const readiness = calculateExamReadiness(
              exam,
              topics,
              studyPlans,
              studyPlanItems,
              assignments,
              tasks
            );

            return (
              <Card
                key={exam.id}
                className="p-5 space-y-4 border-slate-200 dark:border-slate-800 hover:border-rose-500/30 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: subject?.color || '#f43f5e' }}
                        />
                        <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                          {subject?.name || 'مادة عامة'}
                        </span>
                      </div>

                      <h4 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
                        {exam.title}
                      </h4>
                    </div>

                    <Badge
                      variant={daysInfo.days <= 3 ? 'danger' : daysInfo.days <= 7 ? 'warning' : 'primary'}
                      size="sm"
                    >
                      {daysInfo.textAr}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{exam.examDate}</span>
                    </span>

                    {exam.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{exam.location}</span>
                      </span>
                    )}
                  </div>

                  {/* Readiness Progress Bar Card */}
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        درجة الجاهزية للأمتحان:
                      </span>
                      <span className="font-black text-rose-600 dark:text-rose-400 text-sm">
                        {readiness.readinessScore}%
                      </span>
                    </div>

                    <div className="w-full bg-slate-200 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700 bg-gradient-to-r from-rose-500 to-emerald-500"
                        style={{ width: `${readiness.readinessScore}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400">
                      <span>{exam.topicIds?.length || 0} موضوعاً مطلوباً</span>
                      <button
                        onClick={() => setActiveExamDetail(exam)}
                        className="text-amber-600 font-bold hover:underline"
                      >
                        تفاصيل الحساب 📊
                      </button>
                    </div>
                  </div>
                </div>

                {/* Bottom Action Triggers */}
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 gap-2">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      icon={<Timer className="w-3.5 h-3.5" />}
                      onClick={() => onStartFocusSession(exam.subjectId, undefined, exam.id)}
                      className="bg-rose-600 hover:bg-rose-700 text-white text-xs"
                    >
                      مذاكرة للامتحان
                    </Button>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onCreateStudyPlanForExam(exam)}
                      className="text-xs"
                    >
                      إنشاء خطة مذاكرة
                    </Button>
                  </div>

                  <button
                    onClick={() => handleDeleteExam(exam.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                    title="حذف الامتحان"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal: Schedule Exam */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="جدولة امتحان أكاديمي جديد"
      >
        <form onSubmit={handleCreateExam} className="space-y-4">
          <Input
            label="اسم / عنوان الامتحان *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="مثال: امتحان منتصف الفصل - الفيزياء 1"
            required
          />

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              المادة الدراسية *
            </label>
            <select
              value={subjectId}
              onChange={(e) => {
                const sId = e.target.value;
                setSubjectId(sId);
                const subjTopics = topics.filter((t) => t.subjectId === sId);
                setSelectedTopicIds(subjTopics.map((t) => t.id));
              }}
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
              label="تاريخ الامتحان *"
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              required
            />
            <Input
              label="القاعة / المكان (اختياري)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="مدرج ب3"
            />
          </div>

          {/* Topics selection checklist */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
              الموضوعات والمفاهيم المطلوبة في الامتحان:
            </label>
            <div className="max-h-36 overflow-y-auto space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {topics.filter((t) => t.subjectId === subjectId).length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-2">
                  لا توجد موضوعات مضافة لهذه المادة حتى الآن.
                </p>
              ) : (
                topics
                  .filter((t) => t.subjectId === subjectId)
                  .map((t) => {
                    const isChecked = selectedTopicIds.includes(t.id);
                    return (
                      <div
                        key={t.id}
                        onClick={() => toggleTopicSelection(t.id)}
                        className="flex items-center gap-2 cursor-pointer text-xs p-1.5 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-rose-500" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400" />
                        )}
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {t.title}
                        </span>
                      </div>
                    );
                  })
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" size="sm" type="button" onClick={() => setIsModalOpen(false)}>
              إلغاء
            </Button>
            <Button variant="primary" size="sm" type="submit">
              حفظ وتأكيد الجدول
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Readiness Breakdown Detail */}
      {activeExamDetail && (
        <Modal
          isOpen={Boolean(activeExamDetail)}
          onClose={() => setActiveExamDetail(null)}
          title={`تفاصيل جاهزية: ${activeExamDetail.title}`}
        >
          {(() => {
            const r = calculateExamReadiness(
              activeExamDetail,
              topics,
              studyPlans,
              studyPlanItems,
              assignments,
              tasks
            );
            return (
              <div className="space-y-4">
                <div className="text-center p-4 rounded-2xl bg-gradient-to-br from-rose-500/10 to-amber-500/10 border border-rose-500/20">
                  <span className="text-xs text-slate-500 font-bold">الدرجة الكلية للجاهزية</span>
                  <div className="text-4xl font-black text-rose-600 dark:text-rose-400 my-1">
                    {r.readinessScore}%
                  </div>
                  <span className="text-xs text-slate-600 dark:text-slate-400">
                    متبقي {r.daysRemainingText} على موعد الامتحان
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="font-bold block text-slate-800 dark:text-slate-200">
                        1. درجة إتقان الموضوعات (الوزن 40%)
                      </span>
                      <span className="text-slate-400">
                        محسوبة من الحالات المتقنة وتحديد الصعوبة للفصول.
                      </span>
                    </div>
                    <span className="text-base font-black text-amber-500">{r.topicMasteryScore}%</span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="font-bold block text-slate-800 dark:text-slate-200">
                        2. التزام خطة المذاكرة (الوزن 25%)
                      </span>
                      <span className="text-slate-400">نسبة المهام والوقت المنجز من الخطة.</span>
                    </div>
                    <span className="text-base font-black text-blue-500">{r.studyPlanScore}%</span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="font-bold block text-slate-800 dark:text-slate-200">
                        3. المراجعة والتكرار المتباعد (الوزن 20%)
                      </span>
                      <span className="text-slate-400">تكرار جولات المراجعة وتثبيت المعلومة.</span>
                    </div>
                    <span className="text-base font-black text-purple-500">{r.revisionScore}%</span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="font-bold block text-slate-800 dark:text-slate-200">
                        4. إنجاز الواجبات والتكليفات (الوزن 15%)
                      </span>
                      <span className="text-slate-400">معدل التكليفات المسلّمة للمادة.</span>
                    </div>
                    <span className="text-base font-black text-emerald-500">{r.assignmentScore}%</span>
                  </div>
                </div>

                <div className="flex justify-end pt-3">
                  <Button variant="primary" size="sm" onClick={() => setActiveExamDetail(null)}>
                    إغلاق
                  </Button>
                </div>
              </div>
            );
          })()}
        </Modal>
      )}
    </div>
  );
};
