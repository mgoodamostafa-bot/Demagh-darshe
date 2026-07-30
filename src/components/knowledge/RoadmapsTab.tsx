import React, { useState } from 'react';
import { KnowledgeEngine } from '../../ai/knowledge/KnowledgeEngine';
import { ExamStudyPlan, LearningRoadmap, ProjectLearningPlan } from '../../ai/knowledge/types';
import {
  Compass,
  Award,
  FolderKanban,
  CheckCircle2,
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  ChevronRight,
  BookOpen,
} from 'lucide-react';

interface RoadmapsTabProps {
  engine: KnowledgeEngine;
  onStartFocusSession?: (topic: string) => void;
}

export const RoadmapsTab: React.FC<RoadmapsTabProps> = ({
  engine,
  onStartFocusSession,
}) => {
  const [plannerType, setPlannerType] = useState<'roadmap' | 'exam' | 'project'>('roadmap');

  // Generator inputs
  const [roadmapGoal, setRoadmapGoal] = useState('Full Stack Developer');
  const [examName, setExamName] = useState('Computer Science Fundamentals');
  const [subjectName, setSubjectName] = useState('Software Engineering 101');
  const [examDays, setExamDays] = useState(7);
  const [projectTitle, setProjectTitle] = useState('Enterprise ERP System');

  // Generated outputs
  const [roadmap, setRoadmap] = useState<LearningRoadmap | null>(() =>
    engine.createRoadmap('Full Stack Developer')
  );
  const [examPlan, setExamPlan] = useState<ExamStudyPlan | null>(null);
  const [projectPlan, setProjectPlan] = useState<ProjectLearningPlan | null>(null);

  const handleGenerate = () => {
    if (plannerType === 'roadmap') {
      setRoadmap(engine.createRoadmap(roadmapGoal));
    } else if (plannerType === 'exam') {
      setExamPlan(engine.createExamPlan(examName, subjectName, examDays));
    } else if (plannerType === 'project') {
      setProjectPlan(engine.createProjectPlan(projectTitle));
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Planner Mode Selectors */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => setPlannerType('roadmap')}
            className={`p-4 rounded-xl border text-start transition-all flex items-start gap-3 ${
              plannerType === 'roadmap'
                ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-700 ring-2 ring-indigo-500/20'
                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
            }`}
          >
            <Compass className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Career Roadmap
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Multi-week mastery path for full stack, AI, data science, etc.
              </p>
            </div>
          </button>

          <button
            onClick={() => {
              setPlannerType('exam');
              if (!examPlan) setExamPlan(engine.createExamPlan(examName, subjectName, examDays));
            }}
            className={`p-4 rounded-xl border text-start transition-all flex items-start gap-3 ${
              plannerType === 'exam'
                ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-700 ring-2 ring-indigo-500/20'
                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
            }`}
          >
            <Award className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Exam Mode
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Countdown study schedule, revision notes, and focus sessions.
              </p>
            </div>
          </button>

          <button
            onClick={() => {
              setPlannerType('project');
              if (!projectPlan) setProjectPlan(engine.createProjectPlan(projectTitle));
            }}
            className={`p-4 rounded-xl border text-start transition-all flex items-start gap-3 ${
              plannerType === 'project'
                ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-400 dark:border-indigo-700 ring-2 ring-indigo-500/20'
                : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
            }`}
          >
            <FolderKanban className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Project-Based Learning
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Build real software systems (e.g. ERP, OS) step-by-step.
              </p>
            </div>
          </button>
        </div>

        {/* Dynamic Inputs Bar */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row gap-3 items-center">
          {plannerType === 'roadmap' && (
            <input
              type="text"
              value={roadmapGoal}
              onChange={(e) => setRoadmapGoal(e.target.value)}
              placeholder="e.g. Full Stack Developer, AI Engineer, Cyber Security"
              className="flex-1 w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold"
            />
          )}

          {plannerType === 'exam' && (
            <div className="flex-1 w-full flex flex-col md:flex-row gap-2">
              <input
                type="text"
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                placeholder="Exam Title"
                className="flex-1 px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold"
              />
              <input
                type="number"
                value={examDays}
                onChange={(e) => setExamDays(parseInt(e.target.value) || 7)}
                placeholder="Days until exam"
                className="w-full md:w-32 px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold"
              />
            </div>
          )}

          {plannerType === 'project' && (
            <input
              type="text"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              placeholder="e.g. Enterprise ERP System, E-Commerce Engine"
              className="flex-1 w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold"
            />
          )}

          <button
            onClick={handleGenerate}
            className="w-full md:w-auto px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-all flex items-center justify-center gap-1.5 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generate Plan</span>
          </button>
        </div>
      </div>

      {/* Render Career Roadmap */}
      {plannerType === 'roadmap' && roadmap && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 uppercase tracking-wider">
              {roadmap.totalEstimatedWeeks}-Week Learning Roadmap
            </span>
            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 mt-2">
              Target Goal: {roadmap.targetGoal}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
              {roadmap.summary}
            </p>
          </div>

          {/* Milestones Sequence */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
              Curriculum Milestones
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {roadmap.milestones.map((ms, idx) => (
                <div
                  key={ms.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                      Milestone {idx + 1} ({ms.weekRange})
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      Active Phase
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {ms.title}
                  </h4>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {ms.description}
                  </p>
                  <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/80">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Key Topics:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {ms.topics.map((tp, tIdx) => (
                        <span
                          key={tIdx}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800"
                        >
                          {tp}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Render Exam Plan */}
      {plannerType === 'exam' && examPlan && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 uppercase tracking-wider">
                Exam Mode Active
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 mt-2">
                {examPlan.examName} ({examPlan.subjectName})
              </h2>
            </div>
            <div className="text-center bg-rose-50 dark:bg-rose-950/40 p-3 rounded-2xl border border-rose-200 dark:border-rose-800">
              <span className="text-2xl font-black text-rose-600 dark:text-rose-400 block">
                {examPlan.daysRemaining}
              </span>
              <span className="text-[10px] font-bold text-rose-700 dark:text-rose-300">Days Left</span>
            </div>
          </div>

          {/* Daily Schedule */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
              Daily Countdown Schedule
            </h3>
            <div className="space-y-2">
              {examPlan.dailyPlan.map((dp) => (
                <div
                  key={dp.dayNumber}
                  className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                      D{dp.dayNumber}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {dp.dateStr}
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {dp.focusTopics.join(' • ')}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => onStartFocusSession?.(`${examPlan.examName} Revision`)}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-all flex items-center gap-1 shrink-0"
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Focus {dp.focusSessionMinutes}m</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Render Project Plan */}
      {plannerType === 'project' && projectPlan && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 uppercase tracking-wider">
              Project Learning Sequence
            </span>
            <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 mt-2">
              {projectPlan.projectTitle} (~{projectPlan.estimatedHours} Hours)
            </h2>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {projectPlan.techStack.map((tech, idx) => (
                <span
                  key={idx}
                  className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>

          {/* Sequence Steps */}
          <div className="space-y-3">
            {projectPlan.learningSequence.map((seq) => (
              <div
                key={seq.step}
                className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center">
                    {seq.step}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    {seq.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 ps-8">
                  {seq.objective}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
