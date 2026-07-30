import React from 'react';
import {
  Sparkles,
  Code,
  HelpCircle,
  Layers,
  Video,
  FileText,
  BookOpen,
  GitBranch,
  Calendar,
  Timer,
  Bookmark,
} from 'lucide-react';

interface SmartActionsBarProps {
  onExplainSimpler?: () => void;
  onShowExample?: () => void;
  onGenerateQuiz?: () => void;
  onGenerateFlashcards?: () => void;
  onFindVideos?: () => void;
  onFindDocs?: () => void;
  onFindBooks?: () => void;
  onFindGitHub?: () => void;
  onAddToStudyPlan?: () => void;
  onScheduleFocus?: () => void;
  onSaveNotes?: () => void;
  compact?: boolean;
}

export const SmartActionsBar: React.FC<SmartActionsBarProps> = ({
  onExplainSimpler,
  onShowExample,
  onGenerateQuiz,
  onGenerateFlashcards,
  onFindVideos,
  onFindDocs,
  onFindBooks,
  onFindGitHub,
  onAddToStudyPlan,
  onScheduleFocus,
  onSaveNotes,
  compact = false,
}) => {
  const actions = [
    { label: 'Explain Simpler', icon: <Sparkles className="w-3.5 h-3.5 text-amber-500" />, onClick: onExplainSimpler },
    { label: 'Show Example', icon: <Code className="w-3.5 h-3.5 text-indigo-500" />, onClick: onShowExample },
    { label: 'Generate Quiz', icon: <HelpCircle className="w-3.5 h-3.5 text-emerald-500" />, onClick: onGenerateQuiz },
    { label: 'Flashcards', icon: <Layers className="w-3.5 h-3.5 text-purple-500" />, onClick: onGenerateFlashcards },
    { label: 'Find Videos', icon: <Video className="w-3.5 h-3.5 text-rose-500" />, onClick: onFindVideos },
    { label: 'Official Docs', icon: <FileText className="w-3.5 h-3.5 text-blue-500" />, onClick: onFindDocs },
    { label: 'Books', icon: <BookOpen className="w-3.5 h-3.5 text-orange-500" />, onClick: onFindBooks },
    { label: 'GitHub Projects', icon: <GitBranch className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />, onClick: onFindGitHub },
    { label: 'Add to Plan', icon: <Calendar className="w-3.5 h-3.5 text-cyan-500" />, onClick: onAddToStudyPlan },
    { label: 'Focus Session', icon: <Timer className="w-3.5 h-3.5 text-teal-500" />, onClick: onScheduleFocus },
    { label: 'Save Note', icon: <Bookmark className="w-3.5 h-3.5 text-pink-500" />, onClick: onSaveNotes },
  ];

  return (
    <div className="flex items-center gap-1.5 flex-wrap pt-3 border-t border-slate-200/60 dark:border-slate-800/60">
      <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 me-1 uppercase tracking-wider">
        Smart Actions:
      </span>
      {actions.map((act, idx) => {
        if (!act.onClick) return null;
        return (
          <button
            key={idx}
            onClick={act.onClick}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800/80 dark:hover:bg-indigo-950/40 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all border border-slate-200/80 dark:border-slate-700/80 shadow-2xs active:scale-97 ${
              compact ? 'text-[11px] py-0.5 px-2' : ''
            }`}
          >
            {act.icon}
            <span>{act.label}</span>
          </button>
        );
      })}
    </div>
  );
};
