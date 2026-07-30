import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Modal } from '../ui/Modal';
import { storageService } from '../../services/storage';
import { Search, CheckSquare, FolderKanban, Target, GraduationCap, BookOpen, FileCheck, Award, Calendar, ArrowRight } from 'lucide-react';

export const SearchModal: React.FC = () => {
  const { isSearchOpen, closeSearch, setActiveTab } = useApp();
  const [query, setQuery] = useState('');

  const results = storageService.globalSearch(query);

  const handleNavigate = (tab: string) => {
    setActiveTab(tab);
    closeSearch();
    setQuery('');
  };

  const totalResults =
    results.tasks.length +
    results.projects.length +
    results.goals.length +
    results.subjects.length +
    (results.topics?.length || 0) +
    (results.assignments?.length || 0) +
    (results.exams?.length || 0) +
    (results.studyPlans?.length || 0);

  return (
    <Modal isOpen={isSearchOpen} onClose={closeSearch} title="البحث الشامل في النظام">
      <div className="space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute start-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن مهمة، مشروع، هدف، مادة، امتحان، واجب، أو موضوع..."
            className="w-full h-11 ps-9 pe-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-sm focus:outline-hidden focus:border-indigo-500 text-slate-900 dark:text-slate-100"
            autoFocus
          />
        </div>

        {!query.trim() ? (
          <div className="text-center py-8 text-xs text-slate-400">
            اكتب للبحث السريع في جميع عناصر نظام دماغ درش
          </div>
        ) : (
          <div className="space-y-4 max-h-80 overflow-y-auto pe-1">
            {/* Tasks Results */}
            {results.tasks.length > 0 && (
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  المهام ({results.tasks.length})
                </span>
                {results.tasks.map((task) => (
                  <div
                    key={task.id}
                    onClick={() => handleNavigate('tasks')}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer text-xs transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <CheckSquare className="w-4 h-4 text-indigo-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {task.title}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 mirror-rtl" />
                  </div>
                ))}
              </div>
            )}

            {/* Projects Results */}
            {results.projects.length > 0 && (
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  المشاريع ({results.projects.length})
                </span>
                {results.projects.map((proj) => (
                  <div
                    key={proj.id}
                    onClick={() => handleNavigate('projects')}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer text-xs transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <FolderKanban className="w-4 h-4 text-indigo-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {proj.name}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 mirror-rtl" />
                  </div>
                ))}
              </div>
            )}

            {/* Goals Results */}
            {results.goals.length > 0 && (
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  الأهداف ({results.goals.length})
                </span>
                {results.goals.map((goal) => (
                  <div
                    key={goal.id}
                    onClick={() => handleNavigate('goals')}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer text-xs transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Target className="w-4 h-4 text-indigo-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {goal.title}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 mirror-rtl" />
                  </div>
                ))}
              </div>
            )}

            {/* Subjects Results */}
            {results.subjects.length > 0 && (
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  المواد الدراسية ({results.subjects.length})
                </span>
                {results.subjects.map((subj) => (
                  <div
                    key={subj.id}
                    onClick={() => handleNavigate('subjects')}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer text-xs transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-amber-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {subj.name}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 mirror-rtl" />
                  </div>
                ))}
              </div>
            )}

            {/* Topics Results */}
            {results.topics && results.topics.length > 0 && (
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  الموضوعات ({results.topics.length})
                </span>
                {results.topics.map((topic) => (
                  <div
                    key={topic.id}
                    onClick={() => handleNavigate('subjects')}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer text-xs transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-blue-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {topic.title}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 mirror-rtl" />
                  </div>
                ))}
              </div>
            )}

            {/* Assignments Results */}
            {results.assignments && results.assignments.length > 0 && (
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  الواجبات والتكليفات ({results.assignments.length})
                </span>
                {results.assignments.map((asgn) => (
                  <div
                    key={asgn.id}
                    onClick={() => handleNavigate('assignments')}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer text-xs transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <FileCheck className="w-4 h-4 text-emerald-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {asgn.title}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 mirror-rtl" />
                  </div>
                ))}
              </div>
            )}

            {/* Exams Results */}
            {results.exams && results.exams.length > 0 && (
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  الامتحانات ({results.exams.length})
                </span>
                {results.exams.map((exam) => (
                  <div
                    key={exam.id}
                    onClick={() => handleNavigate('exams')}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer text-xs transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-rose-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {exam.title}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 mirror-rtl" />
                  </div>
                ))}
              </div>
            )}

            {/* Study Plans Results */}
            {results.studyPlans && results.studyPlans.length > 0 && (
              <div className="space-y-1">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                  خطط المذاكرة ({results.studyPlans.length})
                </span>
                {results.studyPlans.map((plan) => (
                  <div
                    key={plan.id}
                    onClick={() => handleNavigate('study_plans')}
                    className="flex items-center justify-between p-2.5 rounded-lg hover:bg-indigo-50 dark:hover:bg-slate-800 cursor-pointer text-xs transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-purple-500" />
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {plan.title}
                      </span>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400 mirror-rtl" />
                  </div>
                ))}
              </div>
            )}

            {totalResults === 0 && (
              <div className="text-center py-6 text-xs text-slate-400">
                لم يتم العثور على أي نتائج مطابقة لـ "{query}"
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};
