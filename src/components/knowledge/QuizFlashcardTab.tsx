import React, { useState } from 'react';
import { KnowledgeEngine } from '../../ai/knowledge/KnowledgeEngine';
import { Flashcard, QuestionDifficulty, Quiz } from '../../ai/knowledge/types';
import {
  HelpCircle,
  Layers,
  CheckCircle2,
  XCircle,
  Sparkles,
  RotateCcw,
  Eye,
  Award,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';

interface QuizFlashcardTabProps {
  engine: KnowledgeEngine;
  initialTopic?: string;
}

export const QuizFlashcardTab: React.FC<QuizFlashcardTabProps> = ({
  engine,
  initialTopic = 'React App Router',
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'quiz' | 'flashcards'>('quiz');
  const [topic, setTopic] = useState(initialTopic);
  const [difficulty, setDifficulty] = useState<QuestionDifficulty>('medium');

  // Quiz State
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(() =>
    engine.createQuiz(initialTopic, 'medium', 4)
  );
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizEval, setQuizEval] = useState<any>(null);

  // Flashcards State
  const [flashcards, setFlashcards] = useState<Flashcard[]>(() =>
    engine.createFlashcards(initialTopic, 'General Learning', 'medium')
  );
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const handleGenerateQuiz = () => {
    const qz = engine.createQuiz(topic, difficulty, 4);
    setActiveQuiz(qz);
    setUserAnswers({});
    setQuizSubmitted(false);
    setQuizEval(null);
  };

  const handleSubmitQuiz = () => {
    if (!activeQuiz) return;
    const evaluation = engine['service'].quizEngine.evaluateQuiz(activeQuiz, userAnswers);
    setQuizEval(evaluation);
    setQuizSubmitted(true);
  };

  const handleGenerateCards = () => {
    const fc = engine.createFlashcards(topic, 'General Learning', difficulty);
    setFlashcards(fc);
    setCardIndex(0);
    setIsFlipped(false);
    setShowHint(false);
  };

  const handleRatingCard = (rating: number) => {
    if (flashcards.length === 0) return;
    const currentCard = flashcards[cardIndex];
    const updated = engine['service'].flashcardEngine.updateReviewSchedule(currentCard, rating);

    const updatedCards = [...flashcards];
    updatedCards[cardIndex] = updated;
    setFlashcards(updatedCards);

    // Advance to next card
    setIsFlipped(false);
    setShowHint(false);
    if (cardIndex < flashcards.length - 1) {
      setCardIndex(cardIndex + 1);
    } else {
      setCardIndex(0);
    }
  };

  const currentCard = flashcards[cardIndex];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Tab Switcher & Generator Controls */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-fit">
            <button
              onClick={() => setActiveSubTab('quiz')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeSubTab === 'quiz'
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <HelpCircle className="w-4 h-4" />
              <span>Interactive Quiz Studio</span>
            </button>
            <button
              onClick={() => setActiveSubTab('flashcards')}
              className={`flex items-center gap-2 px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeSubTab === 'flashcards'
                  ? 'bg-white dark:bg-slate-900 text-purple-600 dark:text-purple-400 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Spaced Repetition Flashcards</span>
            </button>
          </div>

          <div className="flex items-center gap-2 flex-1 md:max-w-md">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Topic for Quiz / Flashcards"
              className="flex-1 px-3.5 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold"
            />
            <button
              onClick={activeSubTab === 'quiz' ? handleGenerateQuiz : handleGenerateCards}
              className="px-4 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-all flex items-center gap-1 shrink-0"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Generate</span>
            </button>
          </div>
        </div>
      </div>

      {/* QUIZ STUDIO */}
      {activeSubTab === 'quiz' && activeQuiz && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800 uppercase tracking-wider">
                {activeQuiz.difficulty} Assessment
              </span>
              <h2 className="text-xl font-black text-slate-900 dark:text-slate-100 mt-2">
                {activeQuiz.title}
              </h2>
            </div>

            {quizSubmitted && quizEval && (
              <div className="flex items-center gap-3 bg-emerald-50 dark:bg-emerald-950/50 p-3 rounded-2xl border border-emerald-200 dark:border-emerald-800">
                <Award className="w-6 h-6 text-emerald-600" />
                <div>
                  <span className="text-xl font-black text-emerald-600 block">
                    {quizEval.scorePercent}%
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                    {quizEval.correctCount} / {quizEval.totalCount} Correct
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Question List */}
          <div className="space-y-6">
            {activeQuiz.questions.map((q, idx) => {
              const evalItem = quizEval?.feedback?.find((f: any) => f.questionId === q.id);

              return (
                <div
                  key={q.id}
                  className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <span>{q.question}</span>
                    </h3>

                    {quizSubmitted && evalItem && (
                      <span className="shrink-0">
                        {evalItem.isCorrect ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                        ) : (
                          <XCircle className="w-5 h-5 text-rose-500" />
                        )}
                      </span>
                    )}
                  </div>

                  {/* Code Snippet if present */}
                  {q.codeSnippet && (
                    <pre className="p-3 rounded-xl bg-slate-950 text-emerald-400 font-mono text-xs overflow-x-auto">
                      <code>{q.codeSnippet}</code>
                    </pre>
                  )}

                  {/* Options for MCQ / True False */}
                  {q.options && q.options.length > 0 && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2">
                      {q.options.map((opt, oIdx) => {
                        const selected = userAnswers[q.id] === opt;
                        return (
                          <button
                            key={oIdx}
                            disabled={quizSubmitted}
                            onClick={() =>
                              setUserAnswers((prev) => ({ ...prev, [q.id]: opt }))
                            }
                            className={`p-3 rounded-xl text-xs font-semibold text-start transition-all border ${
                              selected
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:bg-slate-100'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Text Input for Short Answer / Coding */}
                  {!q.options && (
                    <textarea
                      disabled={quizSubmitted}
                      value={userAnswers[q.id] || ''}
                      onChange={(e) =>
                        setUserAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                      }
                      rows={2}
                      placeholder="Type your answer here..."
                      className="w-full p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium focus:outline-none"
                    />
                  )}

                  {/* Explanation feedback after submit */}
                  {quizSubmitted && (
                    <div className="p-3 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 text-xs text-indigo-900 dark:text-indigo-200 border border-indigo-200/60 dark:border-indigo-800/60">
                      <span className="font-bold">Correct Answer:</span> {q.correctAnswer}
                      <p className="mt-1 font-medium">{q.explanation}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {!quizSubmitted ? (
            <button
              onClick={handleSubmitQuiz}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm transition-all shadow-sm"
            >
              Submit Quiz Answers
            </button>
          ) : (
            <button
              onClick={handleGenerateQuiz}
              className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Retake Quiz or Generate New Questions</span>
            </button>
          )}
        </div>
      )}

      {/* FLASHCARDS STUDIO */}
      {activeSubTab === 'flashcards' && flashcards.length > 0 && currentCard && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 md:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-6 max-w-2xl mx-auto">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>
              Card {cardIndex + 1} of {flashcards.length}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 border border-purple-200 dark:border-purple-800">
              SM-2 Interval: {currentCard.reviewSchedule.intervalDays}d
            </span>
          </div>

          {/* Interactive Flip Card */}
          <div
            onClick={() => setIsFlipped(!isFlipped)}
            className="w-full min-h-[220px] p-8 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-950 text-white cursor-pointer shadow-lg flex flex-col items-center justify-center text-center transition-all duration-300 hover:scale-[1.01]"
          >
            {!isFlipped ? (
              <div>
                <span className="text-[10px] font-mono text-purple-400 uppercase tracking-widest block mb-2">
                  Question (Click to flip)
                </span>
                <h3 className="text-lg font-extrabold leading-snug">
                  {currentCard.question}
                </h3>
              </div>
            ) : (
              <div className="animate-fadeIn">
                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest block mb-2">
                  Answer
                </span>
                <p className="text-sm font-medium leading-relaxed text-slate-200">
                  {currentCard.answer}
                </p>
              </div>
            )}
          </div>

          {/* Hint Section */}
          {currentCard.hint && (
            <div className="text-center">
              {!showHint ? (
                <button
                  onClick={() => setShowHint(true)}
                  className="text-xs text-indigo-500 font-semibold hover:underline flex items-center gap-1 mx-auto"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Show Hint</span>
                </button>
              ) : (
                <p className="text-xs italic text-amber-600 dark:text-amber-400 font-medium">
                  Hint: {currentCard.hint}
                </p>
              )}
            </div>
          )}

          {/* SM-2 Spaced Repetition Performance Rating Buttons */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block text-center">
              Rate Recall Quality (Updates SM-2 Schedule):
            </span>
            <div className="grid grid-cols-5 gap-2">
              {[
                { r: 1, label: 'Again', color: 'bg-rose-600' },
                { r: 2, label: 'Hard', color: 'bg-orange-600' },
                { r: 3, label: 'Good', color: 'bg-indigo-600' },
                { r: 4, label: 'Easy', color: 'bg-emerald-600' },
                { r: 5, label: 'Perfect', color: 'bg-teal-600' },
              ].map((btn) => (
                <button
                  key={btn.r}
                  onClick={() => handleRatingCard(btn.r)}
                  className={`py-2 rounded-xl text-white font-bold text-xs transition-all ${btn.color} hover:brightness-110 shadow-xs`}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
