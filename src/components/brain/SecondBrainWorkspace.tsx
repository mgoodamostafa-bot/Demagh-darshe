import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { storageService } from '../../services/storage';
import { aiEngine } from '../../ai/core/AIEngine';
import { ContextualAiButton } from '../ui/ContextualAiButton';
import {
  Brain,
  Plus,
  Search,
  Sparkles,
  Tag,
  BookOpen,
  FolderKanban,
  CheckSquare,
  Award,
  FileCheck,
  Timer,
  Trash2,
  Edit3,
  Bot,
  Lightbulb,
  Share2,
  Bookmark,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

export const SecondBrainWorkspace: React.FC = () => {
  const {
    tasks,
    projects,
    goals,
    subjects,
    assignments,
    exams,
    focusSessions,
    openCopilot,
  } = useApp();
  const { t, language } = useLanguage();

  const notes = storageService.getNotes();

  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(
    notes.length > 0 ? notes[0].id : null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  // Editor State
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [linkedTaskId, setLinkedTaskId] = useState<string>('');
  const [linkedProjectId, setLinkedProjectId] = useState<string>('');
  const [linkedSubjectId, setLinkedSubjectId] = useState<string>('');
  const [linkedAssignmentId, setLinkedAssignmentId] = useState<string>('');
  const [linkedExamId, setLinkedExamId] = useState<string>('');

  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [aiSummary, setAiSummary] = useState('');

  const selectedNote = notes.find((n) => n.id === selectedNoteId);

  // Sync editor when note is selected
  React.useEffect(() => {
    if (selectedNote) {
      setTitle(selectedNote.title || '');
      setContent(selectedNote.content || '');
      setTagsInput(selectedNote.tags ? selectedNote.tags.join(', ') : '');
      setLinkedTaskId(selectedNote.linkedTaskId || '');
      setLinkedProjectId(selectedNote.linkedProjectId || '');
      setLinkedSubjectId(selectedNote.linkedSubjectId || '');
      setLinkedAssignmentId(selectedNote.linkedAssignmentId || '');
      setLinkedExamId(selectedNote.linkedExamId || '');
      setAiSummary('');
    }
  }, [selectedNoteId]);

  // Create new note
  const handleCreateNote = () => {
    const newNote = storageService.saveNote({
      title: language === 'ar' ? 'ملاحظة جديدة بدون عنوان' : 'Untitled New Note',
      content: '',
      tags: ['SecondBrain'],
    });
    setSelectedNoteId(newNote.id);
  };

  // Save current note
  const handleSaveNote = () => {
    if (!selectedNoteId) return;
    const tagsArray = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    storageService.saveNote({
      id: selectedNoteId,
      title: title || (language === 'ar' ? 'ملاحظة بدون عنوان' : 'Untitled Note'),
      content,
      tags: tagsArray,
      linkedTaskId: linkedTaskId || undefined,
      linkedProjectId: linkedProjectId || undefined,
      linkedSubjectId: linkedSubjectId || undefined,
      linkedAssignmentId: linkedAssignmentId || undefined,
      linkedExamId: linkedExamId || undefined,
    });
  };

  // Delete note
  const handleDeleteNote = (id: string) => {
    storageService.deleteNote(id);
    const remaining = notes.filter((n) => n.id !== id);
    setSelectedNoteId(remaining.length > 0 ? remaining[0].id : null);
  };

  // AI Summarize / Auto-Organize
  const handleAiOrganize = async () => {
    if (!content.trim() || isAiProcessing) return;
    setIsAiProcessing(true);
    setAiSummary('');

    try {
      await aiEngine.executeStream(
        `أنت مساعد العقل الثاني الفائق.\nقم بتلخيص الملاحظة التالية واستخراج المفاهيم والروابط الأساسية منها بشكل ممتاز وجميل:\n\n${content}`,
        (chunk) => {
          setAiSummary((prev) => prev + chunk);
        }
      );
    } catch (e) {
      setAiSummary(language === 'ar' ? 'عذراً، تعذر معالجة الملاحظة بواسطة الذكاء الاصطناعي.' : 'Error processing note with AI.');
    } finally {
      setIsAiProcessing(false);
    }
  };

  // Filter notes
  const filteredNotes = notes.filter((n) => {
    const matchesQuery =
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTag = !selectedTag || (n.tags && n.tags.includes(selectedTag));
    return matchesQuery && matchesTag;
  });

  // Extract all unique tags
  const allTags = Array.from(new Set(notes.flatMap((n) => n.tags || [])));

  return (
    <div className="space-y-6 pb-20 md:pb-10 animate-fadeIn">
      {/* Top OS Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-gradient-to-br from-purple-950 via-slate-900 to-slate-950 text-white border border-purple-800/40 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 end-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-[11px] font-extrabold uppercase tracking-wider border border-purple-500/30 flex items-center gap-1.5">
              <Brain className="w-3.5 h-3.5 text-purple-400" />
              <span>{language === 'ar' ? 'العقل الثاني الشامل' : 'Integrated Second Brain'}</span>
            </span>
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
            {language === 'ar' ? 'شبكة المعرفة والملاحظات المترابطة' : 'Connected Second Brain OS'}
          </h1>
          <p className="text-xs md:text-sm text-purple-200/80 max-w-2xl">
            {language === 'ar'
              ? 'ملاحظاتك ليست معزولة. تربط كل فكرة بمهامك، مشاريعك، موادك الدراسية، والذكاء الاصطناعي.'
              : 'Notes connected across tasks, projects, subjects, exams, and AI.'}
          </p>
        </div>

        <div className="flex items-center gap-2 z-10 shrink-0">
          <button
            onClick={openCopilot}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-lg shadow-purple-600/30 transition-all active:scale-95"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>{language === 'ar' ? 'استشارة الذكاء الاصطناعي' : 'Ask Copilot'}</span>
          </button>

          <button
            onClick={handleCreateNote}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white text-slate-900 hover:bg-slate-100 font-extrabold text-xs transition-all shadow-md active:scale-95"
          >
            <Plus className="w-4 h-4 text-purple-600" />
            <span>{language === 'ar' ? 'ملاحظة جديدة' : 'New Note'}</span>
          </button>
        </div>
      </div>

      {/* Main Workspace Split (Sidebar Notes List + Active Note Editor) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px]">
        {/* Left Column: Note Navigation & Tags */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 space-y-3 shadow-xs">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute start-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'ar' ? 'البحث في الملاحظات والمعرفة...' : 'Search notes & knowledge...'}
                className="w-full ps-9 pe-3 py-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-hidden focus:border-purple-500"
              />
            </div>

            {/* Tag Pills */}
            {allTags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                <button
                  onClick={() => setSelectedTag(null)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all ${
                    !selectedTag
                      ? 'bg-purple-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }`}
                >
                  {language === 'ar' ? 'الكل' : 'All'}
                </button>
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-bold transition-all ${
                      selectedTag === tag
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Notes List */}
          <div className="space-y-2 max-h-[500px] overflow-y-auto pe-1">
            {filteredNotes.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 space-y-2">
                <Brain className="w-8 h-8 text-purple-400 mx-auto" />
                <p className="text-xs text-slate-500">
                  {language === 'ar' ? 'لا توجد ملاحظات مطابقة.' : 'No notes found.'}
                </p>
                <button
                  onClick={handleCreateNote}
                  className="text-xs font-bold text-purple-600 dark:text-purple-400 underline"
                >
                  {language === 'ar' ? 'أنشئ أول ملاحظة لك الآن' : 'Create your first note'}
                </button>
              </div>
            ) : (
              filteredNotes.map((note) => {
                const isSelected = note.id === selectedNoteId;
                return (
                  <div
                    key={note.id}
                    onClick={() => setSelectedNoteId(note.id)}
                    className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                      isSelected
                        ? 'bg-purple-500/10 border-purple-500/50 shadow-sm'
                        : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800/80 hover:border-purple-300 dark:hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-black text-slate-900 dark:text-slate-100 truncate">
                        {note.title || (language === 'ar' ? 'بدون عنوان' : 'Untitled')}
                      </h3>
                      <span className="text-[10px] font-mono text-slate-400">
                        {new Date(note.updatedAt).toLocaleDateString()}
                      </span>
                    </div>

                    {note.content && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {note.content}
                      </p>
                    )}

                    {/* Meta Badges */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      {note.linkedSubjectId && (
                        <span className="px-2 py-0.5 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[10px] font-bold flex items-center gap-1">
                          <BookOpen className="w-3 h-3" />
                          <span>مادة دراسية</span>
                        </span>
                      )}
                      {note.linkedTaskId && (
                        <span className="px-2 py-0.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold flex items-center gap-1">
                          <CheckSquare className="w-3 h-3" />
                          <span>مهمة</span>
                        </span>
                      )}
                      {note.linkedExamId && (
                        <span className="px-2 py-0.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[10px] font-bold flex items-center gap-1">
                          <Award className="w-3 h-3" />
                          <span>امتحان</span>
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Active Note Editor & Interconnections */}
        <div className="lg:col-span-8 space-y-4">
          {selectedNoteId ? (
            <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 space-y-5 shadow-xs">
              {/* Note Header Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 dark:border-slate-800/80 pb-4">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onBlur={handleSaveNote}
                  placeholder={language === 'ar' ? 'عنوان الملاحظة...' : 'Note Title...'}
                  className="text-lg md:text-xl font-extrabold bg-transparent border-0 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden"
                />

                <div className="flex items-center gap-2 shrink-0">
                  <ContextualAiButton
                    contextType="note"
                    contextData={{ title, content, tags: tagsInput }}
                  />

                  <button
                    onClick={handleAiOrganize}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs transition-all shadow-xs"
                    title="تلخيص وتنظيم بالذكاء الاصطناعي"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>{language === 'ar' ? 'تلخيص AI' : 'AI Summary'}</span>
                  </button>

                  <button
                    onClick={() => handleDeleteNote(selectedNoteId)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="حذف الملاحظة"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Interconnection Mapping Controls */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/60 space-y-3">
                <span className="text-[11px] font-extrabold text-slate-500 uppercase tracking-wider block">
                  {language === 'ar' ? 'ربط الملاحظة بالمنظومة (Interconnections)' : 'OS Interconnections'}
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  {/* Link Task */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">
                      {language === 'ar' ? 'ربط بمهمة:' : 'Link Task:'}
                    </label>
                    <select
                      value={linkedTaskId}
                      onChange={(e) => {
                        setLinkedTaskId(e.target.value);
                        handleSaveNote();
                      }}
                      className="w-full p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                    >
                      <option value="">{language === 'ar' ? '— بدون مهمة —' : '— No Task —'}</option>
                      {tasks.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Link Project */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">
                      {language === 'ar' ? 'ربط بمشروع:' : 'Link Project:'}
                    </label>
                    <select
                      value={linkedProjectId}
                      onChange={(e) => {
                        setLinkedProjectId(e.target.value);
                        handleSaveNote();
                      }}
                      className="w-full p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                    >
                      <option value="">{language === 'ar' ? '— بدون مشروع —' : '— No Project —'}</option>
                      {projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Link Subject */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 block mb-1">
                      {language === 'ar' ? 'ربط بمادة دراسية:' : 'Link Subject:'}
                    </label>
                    <select
                      value={linkedSubjectId}
                      onChange={(e) => {
                        setLinkedSubjectId(e.target.value);
                        handleSaveNote();
                      }}
                      className="w-full p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-semibold"
                    >
                      <option value="">{language === 'ar' ? '— بدون مادة —' : '— No Subject —'}</option>
                      {subjects.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Tags Input */}
              <div className="flex items-center gap-2">
                <Tag className="w-4 h-4 text-purple-500 shrink-0" />
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  onBlur={handleSaveNote}
                  placeholder={language === 'ar' ? 'الوسوم (مفصولة بفاصلة مثل: دراسة, مراجعة, فكرة)...' : 'Tags (comma separated)...'}
                  className="w-full bg-transparent border-0 text-xs font-semibold text-purple-600 dark:text-purple-400 placeholder-slate-400 focus:outline-hidden"
                />
              </div>

              {/* AI Summary Block if generated */}
              {aiSummary && (
                <div className="p-4 rounded-2xl bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/80 space-y-2">
                  <div className="flex items-center justify-between text-xs font-extrabold text-purple-600 dark:text-purple-400">
                    <span className="flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>{language === 'ar' ? 'ملخص وتفكيك الذكاء الاصطناعي:' : 'AI Summary & Breakdown:'}</span>
                    </span>
                    {isAiProcessing && <span className="animate-pulse">{language === 'ar' ? 'جاري التحليل...' : 'Analyzing...'}</span>}
                  </div>
                  <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                    {aiSummary}
                  </p>
                </div>
              )}

              {/* Main Note Content Textarea */}
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onBlur={handleSaveNote}
                placeholder={
                  language === 'ar'
                    ? 'اكتب ملاحظتك، أفكارك، تلخيصك للأشياء هنا بحرية كاملة...'
                    : 'Write your thoughts, study notes, or AI explanations freely here...'
                }
                rows={16}
                className="w-full bg-transparent border-0 text-sm md:text-base leading-relaxed text-slate-800 dark:text-slate-200 placeholder-slate-400 focus:outline-hidden resize-y font-sans"
              />
            </div>
          ) : (
            <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 space-y-4">
              <Brain className="w-12 h-12 text-purple-400 mx-auto" />
              <h2 className="text-base font-extrabold text-slate-800 dark:text-slate-200">
                {language === 'ar' ? 'اختر ملاحظة أو أنشئ ملاحظة جديدة' : 'Select or Create a Note'}
              </h2>
              <button
                onClick={handleCreateNote}
                className="px-6 py-2.5 rounded-2xl bg-purple-600 text-white font-bold text-xs shadow-md shadow-purple-600/30 hover:bg-purple-500 transition-all"
              >
                {language === 'ar' ? 'إنشاء ملاحظة جديدة الآن' : 'Create New Note'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
