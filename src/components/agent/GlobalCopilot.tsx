import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Send, X, Bot, Save, Plus, ArrowRight, Minimize2, Maximize2, Layers, RefreshCw, Check, Copy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { aiOrchestrator } from '../../ai/orchestrator/AIOrchestrator';
import { storageService } from '../../services/storage';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

export const GlobalCopilot: React.FC = () => {
  const { isCopilotOpen, closeCopilot, activeTab, tasks, projects, subjects, exams, refreshData } = useApp();
  const { t, language } = useLanguage();

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savedNoteId, setSavedNoteId] = useState<string | null>(null);
  const [isDocked, setIsDocked] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  if (!isCopilotOpen) return null;

  // Context-aware title & prompt suggestions
  let contextName = language === 'ar' ? 'عام — General' : 'General OS';
  let quickPrompts: string[] = [];

  if (activeTab === 'today' || activeTab === 'dashboard') {
    contextName = language === 'ar' ? 'الجدول اليومي — Today' : 'Today & Priorities';
    quickPrompts = [
      language === 'ar' ? 'ما هي أفضل 3 أولويات يجب أن أبدأ بها الآن؟' : 'What are my top 3 priorities right now?',
      language === 'ar' ? 'حلل جدول اليوم واقترح أفضل توزيع للوقت.' : 'Analyze my today schedule and optimize focus.',
    ];
  } else if (activeTab === 'tasks') {
    contextName = language === 'ar' ? 'إدارة المهام — Tasks' : 'Tasks Management';
    quickPrompts = [
      language === 'ar' ? 'ساعدني في تنظيم المهام العاجلة وإلغاء المشتتات.' : 'Help organize urgent tasks.',
      language === 'ar' ? 'قسم المهمة المعقدة التالية إلى خطوات بسيطة.' : 'Break down complex tasks into subtasks.',
    ];
  } else if (activeTab === 'projects') {
    contextName = language === 'ar' ? 'المشاريع — Projects' : 'Projects Workspace';
    quickPrompts = [
      language === 'ar' ? 'قيم التقدم الحالي في مشروعي الرئيسي.' : 'Evaluate progress on my main project.',
      language === 'ar' ? 'اكتب خطة عمل أسبوعية للمشروع.' : 'Generate a weekly project roadmap.',
    ];
  } else if (activeTab === 'subjects' || activeTab === 'exams' || activeTab === 'study_plans') {
    contextName = language === 'ar' ? 'المجال الأكاديمي — Academics' : 'Academics & Study';
    quickPrompts = [
      language === 'ar' ? 'صمم جدول مذاكرة سريع للامتحان القادم.' : 'Design a quick study schedule for upcoming exam.',
      language === 'ar' ? 'كيف أراجع مادة صعبة بأقل جهد ذهني؟' : 'Best revision strategy for hard subjects.',
    ];
  } else if (activeTab === 'focus') {
    contextName = language === 'ar' ? 'محرك التركيز — Focus Engine' : 'Focus Engine';
    quickPrompts = [
      language === 'ar' ? 'اقترح لي مدة الجلسة المثالية ونوع الصوت البيئي.' : 'Suggest optimal focus duration & ambient music.',
      language === 'ar' ? 'أشعر بالتشتت، قدم لي نصيحة ذهنية سريعة.' : 'I feel distracted, give a quick mindset tip.',
    ];
  } else if (activeTab === 'brain') {
    contextName = language === 'ar' ? 'العقل الثاني — Second Brain' : 'Second Brain Notes';
    quickPrompts = [
      language === 'ar' ? 'تلخيص ملاحظاتي الأخيرة واستخراج أهم الأفكار.' : 'Summarize recent notes and extract key ideas.',
      language === 'ar' ? 'ربط المفاهيم السابقة بموضوع جديد.' : 'Connect previous notes to new concepts.',
    ];
  }

  const handleSend = async (textToSend?: string) => {
    const promptText = textToSend || input;
    if (!promptText.trim() || loading) return;

    const userMsg: Message = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: promptText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    const assistantMsgId = `asst_${Date.now()}`;
    const assistantMsg: Message = {
      id: assistantMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, assistantMsg]);

    try {
      await aiOrchestrator.execute({
        prompt: promptText,
        extraMeta: { activeModule: activeTab },
        onChunk: (chunk) => {
          setMessages((prev) =>
            prev.map((m) => (m.id === assistantMsgId ? { ...m, content: m.content + chunk } : m))
          );
        },
      });
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantMsgId
            ? { ...m, content: language === 'ar' ? 'عذراً، حدث خطأ في معالجة طلبك.' : 'Sorry, error processing request.' }
            : m
        )
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToNotes = (msgId: string, text: string) => {
    storageService.addBrainNode({
      title: `${language === 'ar' ? 'ملاحظة مساعد الذكاء:' : 'AI Copilot Note:'} ${contextName}`,
      content: text,
      category: 'personal',
      tags: ['copilot-saved', activeTab],
    });
    setSavedNoteId(msgId);
    refreshData();
    setTimeout(() => setSavedNoteId(null), 3000);
  };

  const handleConvertToTask = (text: string) => {
    const firstLine = text.split('\n')[0].replace(/^[#*-\s]+/, '').slice(0, 60);
    storageService.addTask({
      title: firstLine || 'مهمة مستخرجة من الذكاء الاصطناعي',
      description: text,
      status: 'inbox',
      priority: 'high',
      dueDate: new Date().toISOString().split('T')[0],
      tags: ['ai-task'],
      subtasks: [],
    });
    refreshData();
  };

  const handleCopy = (msgId: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(msgId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div
      className={`fixed z-50 transition-all duration-300 ${
        isDocked
          ? 'bottom-4 end-4 w-96 h-[600px] rounded-3xl shadow-2xl border border-indigo-500/30 bg-white dark:bg-slate-900 overflow-hidden flex flex-col'
          : 'inset-y-0 end-0 w-full sm:w-[480px] bg-white dark:bg-slate-900 border-s border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col'
      }`}
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/30 border border-indigo-400/30 flex items-center justify-center text-white">
            <Sparkles className="w-4 h-4 text-amber-300" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <span>{language === 'ar' ? 'مساعد دماغ درش — AI Copilot' : 'Demagh Darsh Copilot'}</span>
            </h3>
            <span className="text-[10px] font-bold text-indigo-300/90 block">
              {language === 'ar' ? 'سياق النشاط:' : 'Context:'} {contextName}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsDocked(!isDocked)}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors hidden sm:block"
            title={isDocked ? 'توسيع' : 'تصغير'}
          >
            {isDocked ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={closeCopilot}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center py-10 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto">
              <Bot className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {language === 'ar' ? 'أنا معك في كل خطوة في النظام' : 'AI Copilot Active'}
              </h4>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                {language === 'ar'
                  ? 'أسألني عن أي شأن، اطلب تنظيم مهامك، أو توليد ملخصات وملاحظات سريعة.'
                  : 'Ask anything, request task breakdowns, or generate study notes.'}
              </p>
            </div>

            {/* Contextual Quick Suggestions */}
            {quickPrompts.length > 0 && (
              <div className="space-y-2 pt-2">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                  {language === 'ar' ? 'مقترحات سياقية سريعة:' : 'Context Prompts:'}
                </span>
                <div className="space-y-1.5">
                  {quickPrompts.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleSend(p)}
                      className="w-full text-start p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 text-xs text-slate-700 dark:text-slate-300 font-medium transition-all"
                    >
                      💡 {p}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'} space-y-1`}
            >
              <div
                className={`max-w-[88%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-indigo-600 text-white font-semibold rounded-br-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-xs border border-slate-200/60 dark:border-slate-700/60 whitespace-pre-wrap'
                }`}
              >
                {m.content || (
                  <span className="flex items-center gap-1.5 text-slate-400">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>{language === 'ar' ? 'جاري التفكير والتوليد...' : 'Thinking...'}</span>
                  </span>
                )}
              </div>

              {/* Actions on Assistant Response */}
              {m.role === 'assistant' && m.content && (
                <div className="flex items-center gap-2 pt-0.5 ps-1">
                  <button
                    onClick={() => handleCopy(m.id, m.content)}
                    className="text-[10px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1"
                  >
                    {copiedId === m.id ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedId === m.id ? 'تم النسخ' : 'نسخ'}</span>
                  </button>

                  <button
                    onClick={() => handleSaveToNotes(m.id, m.content)}
                    className="text-[10px] text-indigo-500 hover:text-indigo-600 font-bold flex items-center gap-1"
                  >
                    <Save className="w-3 h-3" />
                    <span>{savedNoteId === m.id ? 'تم الحفظ!' : 'حفظ بالملاحظات'}</span>
                  </button>

                  <button
                    onClick={() => handleConvertToTask(m.content)}
                    className="text-[10px] text-emerald-600 hover:text-emerald-500 font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3 h-3" />
                    <span>تحويل لمهمة</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Box */}
      <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              language === 'ar' ? 'اكتب سؤالك أو اطلب إجراءً ذكياً...' : 'Ask AI Copilot anything...'
            }
            className="flex-1 h-10 px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-hidden focus:border-indigo-500"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white flex items-center justify-center disabled:opacity-50 transition-all shrink-0"
          >
            <Send className="w-4 h-4 mirror-rtl" />
          </button>
        </form>
      </div>
    </div>
  );
};
