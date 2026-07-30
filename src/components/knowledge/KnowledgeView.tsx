import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { KnowledgeEngine } from '../../ai/knowledge/KnowledgeEngine';
import { SecondBrainView } from '../brain/SecondBrainView';
import { TeachTab } from './TeachTab';
import { ResourceSearchTab } from './ResourceSearchTab';
import { RoadmapsTab } from './RoadmapsTab';
import { QuizFlashcardTab } from './QuizFlashcardTab';
import { MindMapTab } from './MindMapTab';
import {
  Brain,
  Sparkles,
  Compass,
  Search,
  HelpCircle,
  ListTree,
  BookOpen,
  Award,
  Clock,
  Zap,
  FileText,
} from 'lucide-react';

export const KnowledgeView: React.FC = () => {
  const { activeSubject, activeExam, activeProject, stats, setActiveTab } = useApp();
  const { language, t } = useLanguage();

  const [activeSubView, setActiveSubView] = useState<
    'brain' | 'teach' | 'resources' | 'roadmaps' | 'quiz' | 'mindmap'
  >('brain');

  const [activeTopicOverride, setActiveTopicOverride] = useState<string>('React App Router');

  // Instantiate Knowledge Engine bound to Demagh Darsh OS context
  const engine = useMemo(() => {
    return new KnowledgeEngine({
      currentSubject: activeSubject?.name,
      currentProject: activeProject?.name,
      currentExam: activeExam?.title,
      language: language as 'en' | 'ar',
      focusStats: {
        totalHours: Math.round((stats.totalFocusTimeMinutes || 0) / 60),
        completedSessions: stats.completedFocusSessions || 0,
        currentStreakDays: stats.currentStreak || 0,
      },
    });
  }, [activeSubject, activeProject, activeExam, language, stats]);

  const handleNavigateSubTab = (tab: string, topic?: string) => {
    if (topic) setActiveTopicOverride(topic);
    if (tab === 'brain') setActiveSubView('brain');
    else if (tab === 'teach') setActiveSubView('teach');
    else if (tab === 'resources') setActiveSubView('resources');
    else if (tab === 'roadmaps') setActiveSubView('roadmaps');
    else if (tab === 'quiz') setActiveSubView('quiz');
    else if (tab === 'mindmap') setActiveSubView('mindmap');
  };

  const navItems = [
    {
      id: 'brain',
      label: 'Second Brain Notes',
      icon: <Brain className="w-4 h-4 text-purple-500" />,
    },
    {
      id: 'teach',
      label: 'Teach & Learn',
      icon: <FileText className="w-4 h-4 text-indigo-500" />,
    },
    {
      id: 'resources',
      label: 'Resource Navigator',
      icon: <Search className="w-4 h-4 text-blue-500" />,
    },
    {
      id: 'roadmaps',
      label: 'Roadmaps & Exam Planner',
      icon: <Compass className="w-4 h-4 text-cyan-500" />,
    },
    {
      id: 'quiz',
      label: 'Quiz & Flashcard Studio',
      icon: <HelpCircle className="w-4 h-4 text-emerald-500" />,
    },
    {
      id: 'mindmap',
      label: 'Mind Map Engine',
      icon: <ListTree className="w-4 h-4 text-amber-500" />,
    },
  ];

  return (
    <div className="space-y-6 pb-20 md:pb-10">
      {/* Header Banner & Demagh Darsh OS Context Summary */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 md:p-8 text-white shadow-lg border border-slate-800">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1.5 uppercase tracking-wider">
                <Brain className="w-3.5 h-3.5 text-indigo-400" />
                Demagh Darsh AI Knowledge Layer
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black tracking-tight text-white">
              Contextual Knowledge & Learning Engine
            </h1>
            <p className="text-xs md:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Your personal Teacher, Mentor, Research Assistant, and Knowledge Navigator deeply integrated into Demagh Darsh OS.
            </p>
          </div>

          {/* Context Sync Badges */}
          <div className="flex flex-wrap md:flex-col gap-2 shrink-0">
            {activeSubject && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-xs text-slate-200">
                <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
                <span>Subject: <strong>{activeSubject.name}</strong></span>
              </div>
            )}
            {activeExam && (
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-xs text-slate-200">
                <Award className="w-3.5 h-3.5 text-rose-400" />
                <span>Exam: <strong>{activeExam.title}</strong></span>
              </div>
            )}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700/80 text-xs text-slate-200">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Streak: <strong>{stats.currentStreak || 1} Days</strong></span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-6 pt-6 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveSubView(item.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${
                activeSubView === item.id
                  ? 'bg-white text-slate-900 border-white shadow-md'
                  : 'bg-slate-800/60 hover:bg-slate-800 text-slate-300 border-slate-700/60'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Render Active Knowledge View */}
      {activeSubView === 'brain' && <SecondBrainView />}

      {activeSubView === 'teach' && (
        <TeachTab
          engine={engine}
          onNavigateTab={handleNavigateSubTab}
          onStartFocusSession={() => setActiveTab('focus')}
        />
      )}

      {activeSubView === 'resources' && (
        <ResourceSearchTab
          engine={engine}
          initialQuery={activeTopicOverride}
          onNavigateTab={handleNavigateSubTab}
        />
      )}

      {activeSubView === 'roadmaps' && (
        <RoadmapsTab
          engine={engine}
          onStartFocusSession={() => setActiveTab('focus')}
        />
      )}

      {activeSubView === 'quiz' && (
        <QuizFlashcardTab
          engine={engine}
          initialTopic={activeTopicOverride}
        />
      )}

      {activeSubView === 'mindmap' && (
        <MindMapTab
          engine={engine}
          initialTopic={activeTopicOverride}
          onNavigateTab={handleNavigateSubTab}
        />
      )}
    </div>
  );
};
