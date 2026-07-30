import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../../lib/utils';
import { PremiumButton } from './PremiumButton';
import { DemaghDarshLogo } from './DemaghDarshLogo';
import {
  Inbox,
  FolderKanban,
  Target,
  GraduationCap,
  Sparkles,
  Search,
  BookOpen,
  Timer,
  LineChart,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

export type EmptyStateType =
  | 'tasks'
  | 'projects'
  | 'goals'
  | 'subjects'
  | 'notes'
  | 'knowledge'
  | 'search'
  | 'ai'
  | 'focus'
  | 'analytics';

export interface PremiumEmptyStateProps {
  type: EmptyStateType;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const PremiumEmptyState: React.FC<PremiumEmptyStateProps> = ({
  type,
  title,
  description,
  actionLabel,
  onAction,
  className
}) => {
  const getIllustration = () => {
    const iconClass = "w-8 h-8 text-indigo-500 dark:text-indigo-400";
    switch (type) {
      case 'tasks':
        return <CheckCircle className={iconClass} />;
      case 'projects':
        return <FolderKanban className={iconClass} />;
      case 'goals':
        return <Target className={iconClass} />;
      case 'subjects':
        return <GraduationCap className={iconClass} />;
      case 'notes':
        return <BookOpen className={iconClass} />;
      case 'knowledge':
        return <Inbox className={iconClass} />;
      case 'search':
        return <Search className={iconClass} />;
      case 'ai':
        return <Sparkles className={iconClass} />;
      case 'focus':
        return <Timer className={iconClass} />;
      case 'analytics':
        return <LineChart className={iconClass} />;
      default:
        return <HelpCircle className={iconClass} />;
    }
  };

  const getDefaultText = () => {
    switch (type) {
      case 'tasks':
        return {
          title: 'All caught up!',
          description: 'Your priority slate is completely clean. Ready to plan some high-impact focus blocks?'
        };
      case 'projects':
        return {
          title: 'No active workspaces',
          description: 'Structure your knowledge base and goals inside dynamic custom project scopes.'
        };
      case 'goals':
        return {
          title: 'No academic goals configured',
          description: 'Establish clear target parameters and timeline countdowns to boost focus.'
        };
      case 'subjects':
        return {
          title: 'No academic subjects',
          description: 'Link study notes, task lists, and scheduled exam targets to curriculum subjects.'
        };
      case 'notes':
        return {
          title: 'Your Second Brain is blank',
          description: 'Capture markdown thoughts, active notes, and lecture guidelines immediately.'
        };
      case 'search':
        return {
          title: 'Search results empty',
          description: 'Could not locate matching database elements. Try revising your query parameters.'
        };
      case 'ai':
        return {
          title: 'AI model offline',
          description: 'Configure your credentials or establish a server query proxy to enable smart insights.'
        };
      case 'focus':
        return {
          title: 'No focus records',
          description: 'Lock in deep-study sessions to gather XP and track cognitive stamina metrics.'
        };
      case 'analytics':
        return {
          title: 'No telemetry data',
          description: 'Complete task flows and structured focus sessions to unlock insight charts.'
        };
      default:
        return {
          title: 'No content available',
          description: 'There is nothing to display in this view currently.'
        };
    }
  };

  const text = {
    title: title || getDefaultText().title,
    description: description || getDefaultText().description
  };

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center text-center p-8 md:p-12 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/10 min-h-[280px] relative overflow-hidden',
        className
      )}
    >
      {/* Monochrome watermark with 5-8% opacity (0.06 is perfectly safe) */}
      <div className="absolute inset-0 flex items-center justify-center overflow-hidden pointer-events-none z-0 select-none opacity-[0.06] dark:opacity-[0.04]">
        <DemaghDarshLogo variant="monochrome" className="w-56 h-56 text-slate-400 dark:text-slate-200" />
      </div>

      <div className="relative z-10 flex flex-col items-center justify-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4 shadow-xs"
        >
          {getIllustration()}
        </motion.div>
        <h3 className="text-xs md:text-sm font-black text-slate-800 dark:text-slate-200 mb-1.5 uppercase tracking-wide">
          {text.title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mb-5 leading-relaxed font-semibold">
          {text.description}
        </p>
        {actionLabel && onAction && (
          <PremiumButton variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </PremiumButton>
        )}
      </div>
    </div>
  );
};
export default PremiumEmptyState;
