import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { storageService } from '../../services/storage';
import { aiEngine } from '../../ai/core/AIEngine';
import {
  Search,
  CheckSquare,
  FolderKanban,
  Target,
  GraduationCap,
  Award,
  Calendar,
  Sparkles,
  Timer,
  Settings,
  Plus,
  ArrowRight,
  X,
  Brain,
  Terminal,
  Activity,
  History,
  Pin
} from 'lucide-react';

interface UnifiedCommand {
  id: string;
  category: 'command' | 'workspace' | 'action';
  labelEn: string;
  labelAr: string;
  icon: React.ReactNode;
  action: () => void;
}

export const UnifiedCommandCenter: React.FC = () => {
  const { isSearchOpen, closeSearch, setActiveTab, openQuickCapture, openCopilot } = useApp();
  const { t, language } = useLanguage();

  const [query, setQuery] = useState('');
  const [aiMode, setAiMode] = useState(false);
  const [aiAnswer, setAiAnswer] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // Spotlight Keyboard Navigation state
  const [focusedIndex, setFocusedIndex] = useState(0);

  // Recent and pinned searches storage
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('demagh_darsh_recent_searches');
      return saved ? JSON.parse(saved) : ['focus session', 'math homework', 'exam plan'];
    } catch {
      return [];
    }
  });

  const [pinnedSearches] = useState<string[]>(['Second Brain', 'Today Tasks', 'Physics Exam Prep']);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isSearchOpen) {
      setQuery('');
      setAiMode(false);
      setAiAnswer('');
      setFocusedIndex(0);
      // Autofocus input
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isSearchOpen]);

  const handleNavigate = (tab: string) => {
    setActiveTab(tab);
    closeSearch();
  };

  const handleRunAiQuery = async (searchQuery: string = query) => {
    if (!searchQuery.trim() || aiLoading) return;
    setAiMode(true);
    setAiLoading(true);
    setAiAnswer('');

    // Save search query to recents
    const filteredRecents = [searchQuery, ...recentSearches.filter(s => s !== searchQuery)].slice(0, 5);
    setRecentSearches(filteredRecents);
    localStorage.setItem('demagh_darsh_recent_searches', JSON.stringify(filteredRecents));

    try {
      await aiEngine.executeStream(
        `أنت المحرك الذكي المساعد السريع لمركز العمليات في نظام دماغ درش.\nسؤال المستخدم: ${searchQuery}\nقدم إجابة موجزة، رائعة ومباشرة.`,
        (chunk) => {
          setAiAnswer((prev) => prev + chunk);
        }
      );
    } catch (e) {
      setAiAnswer(language === 'ar' ? 'عذراً، تعذر الاتصال بالمساعد الذكي.' : 'Error calling fast AI engine.');
    } finally {
      setAiLoading(false);
    }
  };

  // Grouped commands hierarchy
  const actionCommands: UnifiedCommand[] = [
    {
      id: 'act_quick_capture',
      category: 'action',
      labelEn: 'Create New Task / Fast Note',
      labelAr: 'إضافة مهمة أو مذكر خاطرة سريعة',
      icon: <Plus className="w-4 h-4 text-emerald-500" />,
      action: () => {
        closeSearch();
        openQuickCapture();
      },
    },
    {
      id: 'act_copilot',
      category: 'action',
      labelEn: 'Open Global AI Copilot Assistant',
      labelAr: 'فتح المساعد الشامل الذكي',
      icon: <Sparkles className="w-4 h-4 text-indigo-500" />,
      action: () => {
        closeSearch();
        openCopilot();
      },
    },
    {
      id: 'act_focus',
      category: 'action',
      labelEn: 'Initiate Serene Study Session (Focus Engine)',
      labelAr: 'بدء جلسة دراسة وتركيز هادئة',
      icon: <Timer className="w-4 h-4 text-amber-500" />,
      action: () => handleNavigate('focus'),
    },
    {
      id: 'act_brain',
      category: 'action',
      labelEn: 'Open Second Brain Workspace',
      labelAr: 'فتح مستندات العقل الثاني والملاحظات',
      icon: <Brain className="w-4 h-4 text-purple-500" />,
      action: () => handleNavigate('brain'),
    },
    {
      id: 'act_settings',
      category: 'action',
      labelEn: 'Open OS Settings & Personalization',
      labelAr: 'فتح الإعدادات العامة والتخصيص',
      icon: <Settings className="w-4 h-4 text-slate-500" />,
      action: () => handleNavigate('settings'),
    },
    {
      id: 'act_goal',
      category: 'action',
      labelEn: 'Configure New Academic Goal',
      labelAr: 'إضافة وتحديد هدف أكاديمي جديد',
      icon: <Target className="w-4 h-4 text-rose-500" />,
      action: () => handleNavigate('goals'),
    },
  ];

  const workspaceNavCommands: UnifiedCommand[] = [
    { id: 'ws_home', category: 'workspace', labelEn: 'Go to Home Workspace (Dashboard)', labelAr: 'الذهاب إلى مساحة العمل الرئيسية', icon: <Terminal className="w-4 h-4 text-indigo-500" />, action: () => handleNavigate('dashboard') },
    { id: 'ws_today', category: 'workspace', labelEn: 'Go to Today Workspace', labelAr: 'الذهاب إلى مساحة عمل اليوم', icon: <Calendar className="w-4 h-4 text-indigo-400" />, action: () => handleNavigate('today') },
    { id: 'ws_tasks', category: 'workspace', labelEn: 'Go to Tasks Manager', labelAr: 'الذهاب إلى مدير المهام', icon: <CheckSquare className="w-4 h-4 text-emerald-500" />, action: () => handleNavigate('tasks') },
    { id: 'ws_projects', category: 'workspace', labelEn: 'Go to Active Projects', labelAr: 'الذهاب إلى مساحة المشاريع', icon: <FolderKanban className="w-4 h-4 text-sky-500" />, action: () => handleNavigate('projects') },
    { id: 'ws_subjects', category: 'workspace', labelEn: 'Go to Academics Subjects', labelAr: 'الذهاب إلى مساق المواد الدراسية', icon: <GraduationCap className="w-4 h-4 text-amber-500" />, action: () => handleNavigate('subjects') },
    { id: 'ws_exams', category: 'workspace', labelEn: 'Go to Exams Calendar', labelAr: 'الذهاب إلى مفكرة الامتحانات', icon: <Award className="w-4 h-4 text-rose-500" />, action: () => handleNavigate('exams') },
  ];

  if (!isSearchOpen) return null;

  // Retrieve current database elements based on query matching
  const searchResults = storageService.globalSearch(query);

  // Compile active navigable items to handle mathematical Keyboard selection
  const flatItems: Array<{
    id: string;
    label: string;
    type: 'command' | 'result';
    icon: React.ReactNode;
    action: () => void;
  }> = [];

  // If query is empty, display system actions & workspaces
  if (!query.trim()) {
    actionCommands.forEach((cmd) => {
      flatItems.push({
        id: cmd.id,
        label: language === 'ar' ? cmd.labelAr : cmd.labelEn,
        type: 'command',
        icon: cmd.icon,
        action: cmd.action,
      });
    });

    workspaceNavCommands.forEach((cmd) => {
      flatItems.push({
        id: cmd.id,
        label: language === 'ar' ? cmd.labelAr : cmd.labelEn,
        type: 'command',
        icon: cmd.icon,
        action: cmd.action,
      });
    });
  } else {
    // If typing, list matching tasks, projects, exams, subjects
    searchResults.tasks.forEach((t) => {
      flatItems.push({
        id: t.id,
        label: t.title,
        type: 'result',
        icon: <CheckSquare className="w-4 h-4 text-indigo-500" />,
        action: () => handleNavigate('tasks'),
      });
    });

    searchResults.projects.forEach((p) => {
      flatItems.push({
        id: p.id,
        label: p.name,
        type: 'result',
        icon: <FolderKanban className="w-4 h-4 text-sky-500" />,
        action: () => handleNavigate('projects'),
      });
    });

    searchResults.subjects.forEach((s) => {
      flatItems.push({
        id: s.id,
        label: s.name,
        type: 'result',
        icon: <GraduationCap className="w-4 h-4 text-amber-500" />,
        action: () => handleNavigate('subjects'),
      });
    });

    if (searchResults.exams) {
      searchResults.exams.forEach((e) => {
        flatItems.push({
          id: e.id,
          label: e.title,
          type: 'result',
          icon: <Award className="w-4 h-4 text-rose-500" />,
          action: () => handleNavigate('exams'),
        });
      });
    }
  }

  // Handle keyboard events (ArrowUp, ArrowDown, Enter, Escape)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex((prev) => (prev + 1) % Math.max(1, flatItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex((prev) => (prev - 1 + flatItems.length) % Math.max(1, flatItems.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (e.ctrlKey) {
        handleRunAiQuery();
      } else if (flatItems[focusedIndex]) {
        flatItems[focusedIndex].action();
      }
    } else if (e.key === 'Escape') {
      closeSearch();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-slate-950/60 backdrop-blur-md animate-fadeIn">
      <div
        className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh] animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Command Input Header */}
        <div className="p-4 border-b border-slate-200/80 dark:border-slate-800/80 flex items-center gap-3 bg-slate-50/50 dark:bg-slate-950/30">
          <Terminal className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />

          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setFocusedIndex(0);
              if (aiMode) setAiMode(false);
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              language === 'ar'
                ? 'ابحث، تنقل، شغل مؤقت التركيز، أو اسأل الذكاء الاصطناعي (Ctrl+Enter)...'
                : 'Search, start timers, hop workspaces, or ask AI (Ctrl+Enter)...'
            }
            className="flex-1 bg-transparent border-0 text-sm md:text-base font-semibold text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-hidden"
          />

          {query.trim() && (
            <button
              onClick={() => handleRunAiQuery()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-extrabold text-xs shadow-xs transition-all shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{language === 'ar' ? 'اسأل ذكائي' : 'Ask AI'}</span>
            </button>
          )}

          <button
            onClick={closeSearch}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Command Spotlight Content Body */}
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
          {aiMode ? (
            /* AI Answer Stream Panel */
            <div className="space-y-3 p-5 rounded-2xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/50">
              <div className="flex items-center justify-between text-xs font-black text-indigo-600 dark:text-indigo-400">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>{language === 'ar' ? 'إيجاز المحرك الذكي السريع:' : 'Spotlight OS AI Answer:'}</span>
                </span>
                {aiLoading && <span className="animate-pulse">{language === 'ar' ? 'يجيب الآن...' : 'Thinking...'}</span>}
              </div>
              <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-wrap font-semibold">
                {aiAnswer || (language === 'ar' ? 'جاري الصياغة والاتصال...' : 'Formulating response...')}
              </p>
            </div>
          ) : (
            <>
              {/* If Query is empty, present Pinned & Recent searches as spotlight headers */}
              {!query.trim() && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-2">
                  {/* Pinned shortcuts */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Pin className="w-3 h-3 text-indigo-500" />
                      {language === 'ar' ? 'أبحاث مثبتة' : 'Pinned Hotkeys'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {pinnedSearches.map((ps, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setQuery(ps);
                            handleRunAiQuery(ps);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-800/80 text-[10px] font-black text-slate-600 dark:text-slate-300 transition-colors"
                        >
                          {ps}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Recent Queries */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <History className="w-3 h-3 text-purple-500" />
                      {language === 'ar' ? 'عمليات البحث الأخيرة' : 'Recent Searches'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {recentSearches.map((rs, idx) => (
                        <button
                          key={idx}
                          onClick={() => {
                            setQuery(rs);
                            handleRunAiQuery(rs);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-slate-800/80 text-[10px] font-black text-slate-600 dark:text-slate-300 transition-colors"
                        >
                          {rs}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Render Spotlight flat navigated list */}
              <div className="space-y-1">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block mb-2">
                  {query.trim() ? (language === 'ar' ? 'نتائج مطابقة للمصطلحات' : 'Matching Database Elements') : (language === 'ar' ? 'عمليات المساحة الفورية' : 'Workspace Operations & Commands')}
                </span>

                {flatItems.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-400">
                    {language === 'ar' ? 'لم يتم العثور على نتائج تطابق هذا البحث.' : 'No matching items or commands found.'}
                  </div>
                ) : (
                  flatItems.map((item, idx) => {
                    const isFocused = idx === focusedIndex;
                    return (
                      <div
                        key={item.id}
                        onClick={item.action}
                        onMouseEnter={() => setFocusedIndex(idx)}
                        className={`flex items-center justify-between p-3 rounded-2xl cursor-pointer transition-all ${
                          isFocused
                            ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/15'
                            : 'bg-slate-50 dark:bg-slate-800/40 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`${isFocused ? 'text-white' : 'text-slate-400'}`}>
                            {item.icon}
                          </span>
                          <span className={`text-xs font-black truncate ${isFocused ? 'text-white' : 'text-slate-700 dark:text-slate-200'}`}>
                            {item.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {isFocused && (
                            <span className="text-[9px] font-bold font-mono bg-white/20 text-white px-2 py-0.5 rounded-lg uppercase">
                              Enter to Open
                            </span>
                          )}
                          <ArrowRight className={`w-3.5 h-3.5 ${isFocused ? 'text-white' : 'text-slate-400'} mirror-rtl`} />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>

        {/* Command Spotlight Footer */}
        <div className="p-3 border-t border-slate-200/80 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-950/30 flex items-center justify-between text-[10px] text-slate-400 font-mono font-bold">
          <div className="flex items-center gap-2">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>Esc Quit</span>
          </div>
          <span>Ctrl + K Spotlight</span>
        </div>
      </div>
    </div>
  );
};
