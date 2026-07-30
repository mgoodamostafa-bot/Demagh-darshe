import React, { useState, useEffect } from 'react';
import { KnowledgeEngine } from '../../ai/knowledge/KnowledgeEngine';
import { ExplanationMode, ExplanationResponse, KnowledgeResource } from '../../ai/knowledge/types';
import { SmartActionsBar } from './SmartActionsBar';
import {
  Sparkles,
  BookOpen,
  Clock,
  CheckCircle2,
  Code2,
  ArrowRight,
  Zap,
  Lightbulb,
  ExternalLink,
  ChevronRight,
  Smile,
  ListTree,
  RotateCcw,
} from 'lucide-react';

interface TeachTabProps {
  engine: KnowledgeEngine;
  onNavigateTab: (tab: string, topic?: string) => void;
  onStartFocusSession?: (topic: string) => void;
  onSaveNote?: (title: string, content: string) => void;
}

export const TeachTab: React.FC<TeachTabProps> = ({
  engine,
  onNavigateTab,
  onStartFocusSession,
  onSaveNote,
}) => {
  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<ExplanationMode>('intermediate');
  const [feynman, setFeynman] = useState(false);
  const [stepByStep, setStepByStep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<ExplanationResponse | null>(null);

  const presetTopics = [
    'React App Router',
    'Electric Field',
    'How to build ERP',
    'TypeScript Generics',
    'Python Data Structures',
    'Clean Code & SOLID',
  ];

  const handleTeach = async (topicToTeach?: string) => {
    const activeTopic = topicToTeach || query;
    if (!activeTopic.trim()) return;

    setLoading(true);
    try {
      const res = await engine.teach(activeTopic, mode, {
        feynman,
        stepByStep,
      });
      setResponse(res);
    } catch {
      // Fallback response handled internally
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial default demo topic
    if (!response) {
      handleTeach('React App Router & Server Components');
    }
  }, []);

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Teaching Control Hub */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm">
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
          {/* Main Search / Query Bar */}
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleTeach()}
              placeholder="What would you like to understand completely today?"
              className="w-full ps-11 pe-24 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
            />
            <Sparkles className="w-5 h-5 text-indigo-500 absolute start-3.5 top-3.5" />
            <button
              onClick={() => handleTeach()}
              disabled={loading}
              className="absolute end-2 top-2 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-all flex items-center gap-1.5 shadow-sm shadow-indigo-600/20 active:scale-97 disabled:opacity-50"
            >
              {loading ? (
                <RotateCcw className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <>
                  <span>Teach Me</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Preset Topic Quick Pills */}
        <div className="mt-3.5 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 whitespace-nowrap">
            Quick Topics:
          </span>
          {presetTopics.map((pt, idx) => (
            <button
              key={idx}
              onClick={() => {
                setQuery(pt);
                handleTeach(pt);
              }}
              className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-indigo-950/50 text-slate-600 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-medium whitespace-nowrap transition-colors border border-slate-200/60 dark:border-slate-700/60"
            >
              {pt}
            </button>
          ))}
        </div>

        {/* Explanation Mode Controls & Toggles */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-4">
          {/* Mode Selector */}
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1 rounded-xl">
            {(['beginner', 'intermediate', 'advanced'] as ExplanationMode[]).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  if (response) handleTeach();
                }}
                className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition-all ${
                  mode === m
                    ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                    : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          {/* Special Teaching Toggles */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setFeynman(!feynman);
                if (response) handleTeach();
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                feynman
                  ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800 shadow-2xs'
                  : 'bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
              }`}
            >
              <Smile className="w-4 h-4 text-amber-500" />
              <span>Feynman Mode (Like I'm 10)</span>
            </button>

            <button
              onClick={() => {
                setStepByStep(!stepByStep);
                if (response) handleTeach();
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                stepByStep
                  ? 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800 shadow-2xs'
                  : 'bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:bg-slate-100'
              }`}
            >
              <ListTree className="w-4 h-4 text-indigo-500" />
              <span>Step-by-Step Mode</span>
            </button>
          </div>
        </div>
      </div>

      {/* Teaching Response Output */}
      {loading ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 border border-slate-200/80 dark:border-slate-800 text-center animate-pulse">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center mx-auto mb-3 text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-6 h-6 animate-spin" />
          </div>
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            Demagh Darsh AI Engine is synthesizing lesson...
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            Formulating pedagogical analogies, steps, verified code examples, and smart follow-ups.
          </p>
        </div>
      ) : response ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          {/* Response Title & Badges Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800/80 uppercase tracking-wider">
                  {response.mode} Level
                </span>
                {response.feynmanEnabled && (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800/80">
                    🐣 Feynman Analogy
                  </span>
                )}
                {response.stepByStepEnabled && (
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-950/60 text-cyan-600 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800/80">
                    🪜 Step-by-Step
                  </span>
                )}
              </div>
              <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 mt-2 tracking-tight">
                {response.conceptTitle}
              </h2>
            </div>

            <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl">
                <Clock className="w-3.5 h-3.5 text-indigo-500" />
                ~{response.estimatedLearningTimeMinutes} min learn time
              </span>
              <span className="flex items-center gap-1 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800/50">
                <CheckCircle2 className="w-3.5 h-3.5" />
                {response.confidenceScore}% Confidence
              </span>
            </div>
          </div>

          {/* Executive Summary Card */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/80 border border-slate-200/70 dark:border-slate-800">
            <h4 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-indigo-500" />
              <span>Core Summary</span>
            </h4>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
              {response.summary}
            </p>
          </div>

          {/* Feynman Analogy Box (If enabled) */}
          {response.analogy && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-amber-50/80 to-amber-100/40 dark:from-amber-950/30 dark:to-amber-900/10 border border-amber-200 dark:border-amber-800/60 text-amber-900 dark:text-amber-100">
              <div className="flex items-center gap-2 font-bold text-sm text-amber-800 dark:text-amber-300 mb-1">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>Everyday Analogy (Feynman Mode)</span>
              </div>
              <p className="text-sm font-medium leading-relaxed italic">
                "{response.analogy}"
              </p>
            </div>
          )}

          {/* Detailed Explanation Text */}
          <div className="prose prose-slate dark:prose-invert max-w-none">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-2">
              Deep Conceptual Breakdown
            </h3>
            <p className="text-sm font-normal text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {response.detailedExplanation}
            </p>
          </div>

          {/* Step-by-Step Breakdown (If stepByStep) */}
          {response.steps && response.steps.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <ListTree className="w-5 h-5 text-indigo-500" />
                <span>Progressive Learning Steps</span>
              </h3>
              <div className="grid grid-cols-1 gap-3">
                {response.steps.map((st) => (
                  <div
                    key={st.stepNumber}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex items-start gap-3"
                  >
                    <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {st.stepNumber}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                        {st.title}
                      </h4>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                        {st.content}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Takeaways */}
          {response.keyTakeaways && response.keyTakeaways.length > 0 && (
            <div className="pt-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-2.5 flex items-center gap-2">
                <Zap className="w-4 h-4 text-indigo-500" />
                <span>Key Takeaways</span>
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {response.keyTakeaways.map((kt, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-950/40 text-xs font-medium text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-800"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{kt}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Code Examples (If present) */}
          {response.codeExamples && response.codeExamples.length > 0 && (
            <div className="space-y-3 pt-2">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Code2 className="w-4 h-4 text-indigo-500" />
                <span>Verified Code Implementation</span>
              </h3>
              {response.codeExamples.map((ce, idx) => (
                <div key={idx} className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-200">
                  <div className="px-4 py-2 bg-slate-900 flex items-center justify-between text-xs font-mono text-slate-400 border-b border-slate-800">
                    <span>{ce.title || ce.language}</span>
                    <span className="uppercase text-[10px] font-bold text-indigo-400">{ce.language}</span>
                  </div>
                  <pre className="p-4 text-xs font-mono overflow-x-auto text-emerald-400 leading-relaxed">
                    <code>{ce.code}</code>
                  </pre>
                  <div className="px-4 py-2 bg-slate-900/60 text-[11px] text-slate-400 border-t border-slate-800/80">
                    {ce.description}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Smart Actions Bar */}
          <SmartActionsBar
            onExplainSimpler={() => {
              setFeynman(true);
              handleTeach();
            }}
            onShowExample={() => handleTeach(`${response.conceptTitle} practical code example`)}
            onGenerateQuiz={() => onNavigateTab('quiz', response.conceptTitle)}
            onGenerateFlashcards={() => onNavigateTab('quiz', response.conceptTitle)}
            onFindVideos={() => onNavigateTab('resources', `${response.conceptTitle} video`)}
            onFindDocs={() => onNavigateTab('resources', response.conceptTitle)}
            onFindBooks={() => onNavigateTab('resources', `${response.conceptTitle} book`)}
            onFindGitHub={() => onNavigateTab('resources', `${response.conceptTitle} github`)}
            onAddToStudyPlan={() => onNavigateTab('roadmaps', response.conceptTitle)}
            onScheduleFocus={() => onStartFocusSession?.(response.conceptTitle)}
            onSaveNotes={() => onSaveNote?.(response.conceptTitle, response.detailedExplanation)}
          />

          {/* Smart Follow-Ups Suggestions */}
          {response.followUpSuggestions && response.followUpSuggestions.length > 0 && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">
                Next Suggested Learning Steps:
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {response.followUpSuggestions.map((fu) => (
                  <button
                    key={fu.id}
                    onClick={() => {
                      setQuery(fu.actionPrompt);
                      handleTeach(fu.actionPrompt);
                    }}
                    className="p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 dark:bg-slate-950 dark:hover:bg-indigo-950/40 text-start transition-all border border-slate-200/80 dark:border-slate-800 group"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                        {fu.title}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
};
