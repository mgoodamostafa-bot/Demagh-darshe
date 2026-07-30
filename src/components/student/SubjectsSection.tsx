import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Badge } from '../ui/Badge';
import { EmptyState } from '../ui/EmptyState';
import { storageService } from '../../services/storage';
import { TopicStatus, TopicDifficulty } from '../../types';
import {
  BookOpen,
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  Circle,
  Clock,
  GraduationCap,
  Sparkles,
  Layers,
  Edit2,
  Tag,
  Timer,
} from 'lucide-react';

interface SubjectsSectionProps {
  onStartFocusSession: (subjectId: string, topicId?: string) => void;
}

export const SubjectsSection: React.FC<SubjectsSectionProps> = ({ onStartFocusSession }) => {
  const { subjects, topics, tasks, focusSessions } = useApp();

  // Modal State for New Subject
  const [isSubjectModalOpen, setIsSubjectModalOpen] = useState(false);
  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('');
  const [instructor, setInstructor] = useState('');
  const [credits, setCredits] = useState('');
  const [color, setColor] = useState('#f59e0b');
  const [description, setDescription] = useState('');

  // Expanded Subject Accordion
  const [expandedSubjectId, setExpandedSubjectId] = useState<string | null>(
    subjects.length > 0 ? subjects[0].id : null
  );

  // Modal / Form State for New Topic
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [activeSubjectForTopic, setActiveSubjectForTopic] = useState<string>('');
  const [topicTitle, setTopicTitle] = useState('');
  const [chapter, setChapter] = useState('');
  const [difficulty, setDifficulty] = useState<TopicDifficulty>('medium');
  const [estimatedMinutes, setEstimatedMinutes] = useState('45');

  const handleCreateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subjectName.trim()) return;

    storageService.createSubject({
      name: subjectName.trim(),
      code: subjectCode.trim() || undefined,
      instructor: instructor.trim() || undefined,
      credits: credits ? parseInt(credits) : undefined,
      color,
      description: description.trim() || undefined,
      status: 'active',
    });

    setSubjectName('');
    setSubjectCode('');
    setInstructor('');
    setCredits('');
    setDescription('');
    setIsSubjectModalOpen(false);
  };

  const handleDeleteSubject = (id: string) => {
    if (confirm('هل أنت تأكد من حذف هذه المادة وجميع الموضوعات التابعة لها؟')) {
      storageService.deleteSubject(id);
    }
  };

  const handleOpenAddTopic = (subjectId: string) => {
    setActiveSubjectForTopic(subjectId);
    setIsTopicModalOpen(true);
  };

  const handleCreateTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicTitle.trim() || !activeSubjectForTopic) return;

    storageService.createTopic({
      subjectId: activeSubjectForTopic,
      title: topicTitle.trim(),
      chapter: chapter.trim() || undefined,
      status: 'not_started',
      difficulty,
      estimatedMinutes: parseInt(estimatedMinutes) || 45,
      actualStudyMinutes: 0,
      masteryPercentage: 0,
    });

    setTopicTitle('');
    setChapter('');
    setEstimatedMinutes('45');
    setIsTopicModalOpen(false);
  };

  const handleTopicStatusChange = (topicId: string, status: TopicStatus) => {
    storageService.updateTopic(topicId, { status });
  };

  const handleDeleteTopic = (topicId: string) => {
    storageService.deleteTopic(topicId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <span>المواد والموضوعات</span>
          </h2>
          <span className="text-xs text-slate-500">
            إدارة وتتبع المقررات، الموضوعات، المستويات ومراحل الإتقان
          </span>
        </div>

        <Button
          variant="primary"
          size="md"
          icon={<Plus className="w-4 h-4" />}
          onClick={() => setIsSubjectModalOpen(true)}
        >
          مادة جديدة
        </Button>
      </div>

      {/* Subjects List */}
      {subjects.length === 0 ? (
        <EmptyState
          icon={<GraduationCap className="w-8 h-8 text-amber-500" />}
          title="لم تقم بإضافة أي مواد دراسية بعد"
          description="أضف أسمى المقررات وساعات المعتمدة للبدء في تنظيم الفصول والموضوعات وتحديد إتقانها."
          actionLabel="إضافة أول مادة"
          onAction={() => setIsSubjectModalOpen(true)}
        />
      ) : (
        <div className="space-y-4">
          {subjects.map((subject) => {
            const subjectTopics = topics.filter((t) => t.subjectId === subject.id);
            const isExpanded = expandedSubjectId === subject.id;

            // Mastered topics & progress
            const masteredCount = subjectTopics.filter((t) => t.status === 'mastered').length;
            const progressPercent =
              subjectTopics.length > 0 ? Math.round((masteredCount / subjectTopics.length) * 100) : 0;

            // Total study minutes recorded for subject
            const subjectSessions = focusSessions.filter((fs) => fs.subjectId === subject.id);
            const totalStudyMinutes = subjectSessions.reduce(
              (acc, fs) => acc + (fs.actualMinutes || fs.durationMinutes || 0),
              0
            );

            // Group topics by chapter
            const chaptersMap: { [key: string]: typeof subjectTopics } = {};
            subjectTopics.forEach((t) => {
              const chName = t.chapter || 'الموضوعات الرئيسية';
              if (!chaptersMap[chName]) chaptersMap[chName] = [];
              chaptersMap[chName].push(t);
            });

            return (
              <Card
                key={subject.id}
                className="overflow-hidden border-slate-200 dark:border-slate-800 transition-all"
              >
                {/* Subject Header Accordion */}
                <div
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100/50 dark:hover:bg-slate-800/50 transition-colors"
                  onClick={() => setExpandedSubjectId(isExpanded ? null : subject.id)}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center font-bold text-white shadow-sm"
                      style={{ backgroundColor: subject.color || '#f59e0b' }}
                    >
                      <BookOpen className="w-6 h-6" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-extrabold text-base text-slate-900 dark:text-slate-100">
                          {subject.name}
                        </h4>
                        {subject.code && (
                          <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-[11px] font-mono font-bold text-slate-700 dark:text-slate-300">
                            {subject.code}
                          </span>
                        )}
                        {subject.credits && (
                          <span className="text-[11px] text-slate-400">
                            ({subject.credits} ساعات معتمدة)
                          </span>
                        )}
                      </div>

                      {subject.instructor && (
                        <p className="text-xs text-slate-500 mt-0.5">
                          المحاضر/المدرس: {subject.instructor}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right Header Stats & Trigger */}
                  <div className="flex items-center gap-4 self-end sm:self-auto" onClick={(e) => e.stopPropagation()}>
                    <div className="text-start sm:text-end text-xs">
                      <div className="font-bold text-slate-800 dark:text-slate-200">
                        {masteredCount} من {subjectTopics.length} موضوعات متقنة ({progressPercent}%)
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1 sm:justify-end">
                        <Clock className="w-3 h-3" />
                        <span>إجمالي المذاكرة: {totalStudyMinutes} دقيقة</span>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      icon={<Plus className="w-3.5 h-3.5" />}
                      onClick={() => handleOpenAddTopic(subject.id)}
                      className="text-xs"
                    >
                      موضوع جديد
                    </Button>

                    <button
                      onClick={() => handleDeleteSubject(subject.id)}
                      className="p-2 text-slate-400 hover:text-rose-500 transition-colors"
                      title="حذف المادة"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => setExpandedSubjectId(isExpanded ? null : subject.id)}
                      className="p-1 text-slate-400 hover:text-slate-600"
                    >
                      {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Progress Bar under header */}
                <div className="w-full bg-slate-200 dark:bg-slate-800 h-1">
                  <div
                    className="h-full transition-all duration-500"
                    style={{
                      width: `${progressPercent}%`,
                      backgroundColor: subject.color || '#f59e0b',
                    }}
                  />
                </div>

                {/* Expanded Content: Topics Hierarchy */}
                {isExpanded && (
                  <div className="p-5 space-y-6 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950">
                    {subjectTopics.length === 0 ? (
                      <div className="text-center py-6 text-xs text-slate-400">
                        لا توجد موضوعات مضافة لهذه المادة بعد. اضغط "موضوع جديد" لإضافة أول فصل.
                      </div>
                    ) : (
                      Object.entries(chaptersMap).map(([chapterName, chapterTopics]) => (
                        <div key={chapterName} className="space-y-3">
                          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
                            <Layers className="w-4 h-4 text-amber-500" />
                            <h5 className="font-bold text-xs uppercase tracking-wider text-slate-600 dark:text-slate-400">
                              {chapterName}
                            </h5>
                            <span className="text-[11px] text-slate-400 font-mono">
                              ({chapterTopics.length})
                            </span>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {chapterTopics.map((topic) => (
                              <div
                                key={topic.id}
                                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 hover:border-amber-500/30 transition-all"
                              >
                                <div className="space-y-2 flex-1">
                                  <div className="flex items-center gap-2">
                                    <h6 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                                      {topic.title}
                                    </h6>
                                    {topic.difficulty && (
                                      <span
                                        className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                                          topic.difficulty === 'easy'
                                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                            : topic.difficulty === 'hard'
                                            ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                                            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                                        }`}
                                      >
                                        {topic.difficulty === 'easy'
                                          ? 'سهل'
                                          : topic.difficulty === 'hard'
                                          ? 'صعب'
                                          : 'متوسط'}
                                      </span>
                                    )}
                                  </div>

                                  <div className="flex items-center gap-3 text-xs text-slate-500">
                                    <span className="flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5" />
                                      <span>مقدر: {topic.estimatedMinutes || 45} دقيقة</span>
                                    </span>

                                    {topic.revisionCount ? (
                                      <span className="text-amber-600 dark:text-amber-400 font-semibold">
                                        تمت المراجعة {topic.revisionCount} مرات
                                      </span>
                                    ) : null}
                                  </div>

                                  {/* Status Selector Pills */}
                                  <div className="flex items-center gap-1.5 pt-1">
                                    {(['not_started', 'learning', 'reviewed', 'mastered'] as TopicStatus[]).map(
                                      (st) => {
                                        const isActive = topic.status === st;
                                        return (
                                          <button
                                            key={st}
                                            onClick={() => handleTopicStatusChange(topic.id, st)}
                                            className={`px-2 py-1 rounded-md text-[10px] font-bold transition-all ${
                                              isActive
                                                ? st === 'mastered'
                                                  ? 'bg-emerald-600 text-white shadow-sm'
                                                  : st === 'reviewed'
                                                  ? 'bg-blue-600 text-white shadow-sm'
                                                  : st === 'learning'
                                                  ? 'bg-amber-600 text-white shadow-sm'
                                                  : 'bg-slate-700 text-white shadow-sm'
                                                : 'bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-300'
                                            }`}
                                          >
                                            {st === 'not_started'
                                              ? 'لم يبدأ'
                                              : st === 'learning'
                                              ? 'قيد المذاكرة'
                                              : st === 'reviewed'
                                              ? 'تمت المراجعة'
                                              : 'مُتقَن 🎯'}
                                          </button>
                                        );
                                      }
                                    )}
                                  </div>
                                </div>

                                {/* Right Actions */}
                                <div className="flex flex-col items-end gap-2">
                                  <button
                                    onClick={() => onStartFocusSession(subject.id, topic.id)}
                                    className="p-1.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 text-xs font-bold flex items-center gap-1"
                                    title="بدء جلسة مذاكرة لهذا الموضوع"
                                  >
                                    <Timer className="w-3.5 h-3.5" />
                                    <span className="hidden sm:inline">جلسة</span>
                                  </button>

                                  <button
                                    onClick={() => handleDeleteTopic(topic.id)}
                                    className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                                    title="حذف الموضوع"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Modal: Add Subject */}
      <Modal
        isOpen={isSubjectModalOpen}
        onClose={() => setIsSubjectModalOpen(false)}
        title="إضافة مادة دراسية جديدة"
      >
        <form onSubmit={handleCreateSubject} className="space-y-4">
          <Input
            label="اسم المادة الدراسية *"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            placeholder="مثال: الرياضيات المتقدمة، الفيزياء العامة، البرمجة..."
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="رمز المادة (اخنياري)"
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value)}
              placeholder="مثال: MATH101"
            />
            <Input
              label="الساعات المعتمدة"
              type="number"
              value={credits}
              onChange={(e) => setCredits(e.target.value)}
              placeholder="3"
            />
          </div>

          <Input
            label="اسم المحاضر / المدرس (اختياري)"
            value={instructor}
            onChange={(e) => setInstructor(e.target.value)}
            placeholder="د. أحمد عبد العزيز"
          />

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              لون المادة المُميَّز
            </label>
            <div className="flex items-center gap-3">
              {['#f59e0b', '#3b82f6', '#10b981', '#8b5cf6', '#ec4899', '#ef4444', '#06b6d4'].map(
                (c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`w-7 h-7 rounded-full transition-transform ${
                      color === c ? 'scale-125 ring-2 ring-amber-500 ring-offset-2' : ''
                    }`}
                    style={{ backgroundColor: c }}
                  />
                )
              )}
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" size="sm" type="button" onClick={() => setIsSubjectModalOpen(false)}>
              إلغاء
            </Button>
            <Button variant="primary" size="sm" type="submit">
              حفظ المادة
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add Topic */}
      <Modal
        isOpen={isTopicModalOpen}
        onClose={() => setIsTopicModalOpen(false)}
        title="إضافة موضوع أو فصل دراسي جديد"
      >
        <form onSubmit={handleCreateTopic} className="space-y-4">
          <Input
            label="عنوان الموضوع *"
            value={topicTitle}
            onChange={(e) => setTopicTitle(e.target.value)}
            placeholder="مثال: المعادلات التفاضلية الجزئية، قوانين نيوتن..."
            required
          />

          <Input
            label="اسم الفصل أو الباب (اختياري)"
            value={chapter}
            onChange={(e) => setChapter(e.target.value)}
            placeholder="مثال: الفصل الأول، الوحدة الأولى..."
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                مستوى الصعوبة
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as TopicDifficulty)}
                className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs font-bold text-slate-900 dark:text-slate-100"
              >
                <option value="easy">سهل 🟢</option>
                <option value="medium">متوسط 🟡</option>
                <option value="hard">صعب 🔴</option>
              </select>
            </div>

            <Input
              label="الوقت المقدر للمذاكرة (دقيقة)"
              type="number"
              value={estimatedMinutes}
              onChange={(e) => setEstimatedMinutes(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" size="sm" type="button" onClick={() => setIsTopicModalOpen(false)}>
              إلغاء
            </Button>
            <Button variant="primary" size="sm" type="submit">
              إضافة الموضوع
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
