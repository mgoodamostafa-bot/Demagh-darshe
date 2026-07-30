import React, { useState } from 'react';
import { Sparkles, BookOpen, ListChecks, Search, HelpCircle, Save, Clock, ArrowRight, X, Copy, Check } from 'lucide-react';
import { aiOrchestrator } from '../../ai/orchestrator/AIOrchestrator';
import { storageService } from '../../services/storage';
import { useLanguage } from '../../context/LanguageContext';
import { useApp } from '../../context/AppContext';

export interface ContextualAiItem {
  id?: string;
  title?: string;
  name?: string;
  description?: string;
  details?: string;
  subjectName?: string;
  dueDate?: string;
  status?: string;
  priority?: string;
  [key: string]: any;
}

export type ContextualType = 'task' | 'project' | 'subject' | 'exam' | 'assignment' | 'goal' | 'note' | 'focus';

interface ContextualAiButtonProps {
  item?: ContextualAiItem;
  type?: ContextualType;
  contextData?: ContextualAiItem;
  contextType?: ContextualType;
  variant?: 'icon' | 'button' | 'badge';
  compact?: boolean;
  className?: string;
}

export const ContextualAiButton: React.FC<ContextualAiButtonProps> = ({
  item: propItem,
  type: propType,
  contextData,
  contextType,
  variant = 'icon',
  compact = false,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [savedToNote, setSavedToNote] = useState(false);

  const { t, language } = useLanguage();
  const { refreshData } = useApp();

  const item = propItem || contextData || {};
  const type = propType || contextType || 'task';
  const displayVariant = compact ? 'icon' : variant;

  const title = item.title || item.name || 'عنصر النظام';

  const actions = [
    {
      id: 'explain',
      label: language === 'ar' ? 'شرح مفهوم العنصر (Explain)' : 'Explain Concept',
      icon: <BookOpen className="w-4 h-4 text-indigo-500" />,
      prompt: `اشرح لي بالتفصيل ووضوح مفهوم "${title}" بشكل ذكي ومبسط مع النقاط الرئيسية المباشرة.`,
    },
    {
      id: 'plan',
      label: language === 'ar' ? 'تقسيم إلى خطوات (Break Down)' : 'Break Down into Tasks',
      icon: <ListChecks className="w-4 h-4 text-emerald-500" />,
      prompt: `قم بتقسيم "${title}" إلى خطوات عمل أو مذاكرة عملية محددة وقابلة للتنفيذ المباشر.`,
    },
    {
      id: 'resources',
      label: language === 'ar' ? 'البحث عن مصادر وفيديوهات (Find Resources)' : 'Find YouTube & Docs',
      icon: <Search className="w-4 h-4 text-blue-500" />,
      prompt: `اقترح لي أفضل 3 فيديوهات على يوتيوب، ووثائق رسمية، ومقالات/كتب للتعمق في موضوع "${title}".`,
    },
    {
      id: 'quiz',
      label: language === 'ar' ? 'توليد أسئلة واختبار (Generate Quiz)' : 'Generate Flashcards & Quiz',
      icon: <HelpCircle className="w-4 h-4 text-amber-500" />,
      prompt: `قم بتوليد 5 أسئلة واختبار سريع مع الإجابات النموذجية لاختبار فهمي لموضوع "${title}".`,
    },
    {
      id: 'time',
      label: language === 'ar' ? 'تقدير الوقت والجهد (Estimate Time)' : 'Estimate Time & Effort',
      icon: <Clock className="w-4 h-4 text-purple-500" />,
      prompt: `قدر الوقت المطلوب والجهد الذهني لإنجاز أو استيعاب "${title}"، مع اقتراح أفضل استراتيجية لإدارته.`,
    },
  ];

  const handleExecuteAction = async (actionId: string, promptText: string) => {
    setActiveAction(actionId);
    setLoading(true);
    setOutput('');
    setSavedToNote(false);

    try {
      const fullPrompt = `أنت المساعد الذكي الذاتي لنظام دماغ درش (Demagh Darsh OS).
نوع العنصر: ${type}
اسم العنصر: ${title}
تفاصيل إضافية: ${item.description || item.details || ''}

المطلوب:
${promptText}

يرجى تقديم إجابة منسقة ومنظمة بنقاط واضحة.`;

      await aiOrchestrator.execute({
        prompt: fullPrompt,
        extraMeta: { activeModule: type, activeItem: item, activeEntityId: item.id, activeEntityTitle: title },
        onChunk: (chunk) => {
          setOutput((prev) => prev + chunk);
        },
      });
    } catch (err) {
      setOutput(
        language === 'ar'
          ? 'حدث خطأ أثناء التواصل مع الذكاء الاصطناعي. يرجى المحاولة مرة أخرى.'
          : 'An error occurred while calling AI. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToNote = () => {
    if (!output) return;
    storageService.addBrainNode({
      title: `${language === 'ar' ? 'تحليل ذكاء اصطناعي:' : 'AI Note:'} ${title}`,
      content: output,
      category: type === 'subject' || type === 'exam' ? 'study' : 'personal',
      tags: ['ai-generated', type, title.toLowerCase().replace(/\s+/g, '-')],
    });
    setSavedToNote(true);
    refreshData();
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      {/* Trigger Button Variants */}
      {displayVariant === 'icon' && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(true);
          }}
          className={`p-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200/50 dark:border-indigo-800/50 transition-all ${className}`}
          title={language === 'ar' ? 'إجراءات الذكاء الاصطناعي (AI Context)' : 'AI Actions'}
        >
          <Sparkles className="w-3.5 h-3.5 animate-pulse-subtle" />
        </button>
      )}

      {displayVariant === 'button' && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(true);
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-xs shadow-xs transition-all ${className}`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'مساعد الذكاء' : 'AI Action'}</span>
        </button>
      )}

      {displayVariant === 'badge' && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen(true);
          }}
          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-extrabold text-[10px] border border-indigo-500/20 hover:bg-indigo-500/20 transition-all ${className}`}
        >
          <Sparkles className="w-3 h-3 text-indigo-500" />
          <span>AI</span>
        </button>
      )}

      {/* AI Context Modal */}
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fadeIn">
          <div
            className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] animate-scaleUp"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/30">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-sm">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                    <span>{language === 'ar' ? 'مساعد الذكاء الاصطناعي:' : 'AI Context Assist:'}</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-bold">{title}</span>
                  </h3>
                  <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">
                    {type}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setIsOpen(false)}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 flex-1 overflow-y-auto space-y-5">
              {/* Quick Context Action Buttons */}
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  {language === 'ar' ? 'اختر إجراء الذكاء الاصطناعي:' : 'Select AI Action:'}
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {actions.map((act) => (
                    <button
                      key={act.id}
                      onClick={() => handleExecuteAction(act.id, act.prompt)}
                      disabled={loading}
                      className={`flex items-center gap-2.5 p-3 rounded-2xl text-xs font-bold transition-all text-start border ${
                        activeAction === act.id
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200/80 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50/50 dark:hover:bg-slate-800 hover:border-indigo-300 dark:hover:border-indigo-700'
                      }`}
                    >
                      {act.icon}
                      <span>{act.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* AI Output Area */}
              {(output || loading) && (
                <div className="space-y-3 pt-2 border-t border-slate-200/60 dark:border-slate-800/60">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{language === 'ar' ? 'النتيجة من الذكاء الاصطناعي:' : 'AI Output:'}</span>
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleCopy}
                        disabled={!output}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-xs font-semibold transition-all disabled:opacity-50"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? (language === 'ar' ? 'تم النسخ' : 'Copied') : (language === 'ar' ? 'نسخ' : 'Copy')}</span>
                      </button>

                      <button
                        onClick={handleSaveToNote}
                        disabled={!output || savedToNote}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold transition-all ${
                          savedToNote
                            ? 'bg-emerald-500/20 text-emerald-600 border border-emerald-500/30'
                            : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                        }`}
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>
                          {savedToNote
                            ? language === 'ar'
                              ? 'تم الحفظ في العقل الثاني'
                              : 'Saved to Second Brain'
                            : language === 'ar'
                            ? 'حفظ كملاحظة'
                            : 'Save to Notes'}
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs leading-relaxed whitespace-pre-wrap font-sans min-h-[120px]">
                    {output}
                    {loading && (
                      <span className="inline-block w-2 h-4 ms-1 bg-indigo-500 animate-pulse" />
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
