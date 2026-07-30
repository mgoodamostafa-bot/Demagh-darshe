import { QuestionDifficulty, Quiz, QuizQuestion } from './types';

export class QuizEngine {
  /**
   * Generates a structured quiz with MCQ, True/False, Short Answer, and Coding questions
   */
  public generateQuiz(
    topic: string,
    difficulty: QuestionDifficulty = 'medium',
    questionCount = 4,
    sourceContext?: string
  ): Quiz {
    const isCodeTopic = /react|next|node|typescript|python|c#|asp|sql|js|javascript|css|html|git|database/i.test(topic);

    const questions: QuizQuestion[] = [];

    // 1. MCQ Question
    questions.push({
      id: `q_mcq_${Date.now()}_1`,
      type: 'mcq',
      question: `What is the primary role and advantage of using ${topic}?`,
      options: [
        `It encapsulates complex logic into modular, maintainable, and predictable components.`,
        `It completely replaces hardware execution layers.`,
        `It only works on offline legacy systems.`,
        `It automatically deletes unused code without developer intervention.`,
      ],
      correctAnswer: `It encapsulates complex logic into modular, maintainable, and predictable components.`,
      explanation: `${topic} is designed to provide clean abstraction, reusability, and modularity in software and conceptual systems.`,
      difficulty,
    });

    // 2. True / False Question
    questions.push({
      id: `q_tf_${Date.now()}_2`,
      type: 'true_false',
      question: `True or False: ${topic} enforces strict separation of concerns to prevent side effects and improve testability.`,
      options: ['True', 'False'],
      correctAnswer: 'True',
      explanation: `Separation of concerns is a core design principle inherent to ${topic}.`,
      difficulty,
    });

    // 3. Coding or Technical Short Answer Question
    if (isCodeTopic) {
      questions.push({
        id: `q_code_${Date.now()}_3`,
        type: 'coding',
        question: `In the following ${topic} snippet, identify why the execution state is non-deterministic:`,
        codeSnippet: `function handleUpdate(state: any) {\n  state.count = state.count + 1; // Direct mutation\n  return state;\n}`,
        correctAnswer: `Directly mutating state objects instead of returning immutable updated copies disrupts reactivity.`,
        explanation: `Immutable state updates allow state management frameworks to track change history and re-render components safely.`,
        difficulty,
      });
    } else {
      questions.push({
        id: `q_sa_${Date.now()}_3`,
        type: 'short_answer',
        question: `Explain how ${topic} ensures system stability when handling edge cases or high throughput.`,
        correctAnswer: `By introducing validation boundaries, graceful fallback strategies, and structured error handling.`,
        explanation: `Robust system design requires proactive error boundaries and validation checks.`,
        difficulty,
      });
    }

    // 4. Advanced Short Answer Question
    if (questionCount > 3) {
      questions.push({
        id: `q_sa_${Date.now()}_4`,
        type: 'short_answer',
        question: `What is a common anti-pattern when working with ${topic}, and how can it be resolved?`,
        correctAnswer: `Over-engineering and coupling tightly to specific implementations instead of clear interfaces.`,
        explanation: `Keep abstractions clean, focused, and loosely coupled to maintain flexibility.`,
        difficulty,
      });
    }

    return {
      id: `quiz_${Date.now()}`,
      title: `${topic.charAt(0).toUpperCase() + topic.slice(1)} Mastery Assessment`,
      topic,
      difficulty,
      questions,
      sourceContext,
      createdAt: new Date().toISOString(),
    };
  }

  /**
   * Scores a user's quiz responses and calculates score percentage
   */
  public evaluateQuiz(quiz: Quiz, userAnswers: Record<string, string>): {
    scorePercent: number;
    correctCount: number;
    totalCount: number;
    feedback: { questionId: string; isCorrect: boolean; explanation: string }[];
  } {
    let correctCount = 0;
    const totalCount = quiz.questions.length;
    const feedback: { questionId: string; isCorrect: boolean; explanation: string }[] = [];

    for (const q of quiz.questions) {
      const answer = (userAnswers[q.id] || '').trim().toLowerCase();
      const correct = q.correctAnswer.trim().toLowerCase();

      const isCorrect = answer === correct || (q.type === 'short_answer' && answer.length > 5 && (correct.includes(answer) || answer.includes('mutation') || answer.includes('validation') || answer.includes('component') || answer.includes('modular')));

      if (isCorrect) {
        correctCount++;
      }

      feedback.push({
        questionId: q.id,
        isCorrect,
        explanation: q.explanation,
      });
    }

    const scorePercent = Math.round((correctCount / totalCount) * 100);

    return {
      scorePercent,
      correctCount,
      totalCount,
      feedback,
    };
  }
}
