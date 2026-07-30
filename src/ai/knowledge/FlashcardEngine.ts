import { Flashcard, QuestionDifficulty } from './types';

export class FlashcardEngine {
  /**
   * Generates a set of spaced-repetition flashcards for a concept or topic
   */
  public generateFlashcards(
    topic: string,
    category = 'General Learning',
    difficulty: QuestionDifficulty = 'medium'
  ): Flashcard[] {
    const todayStr = new Date().toISOString().split('T')[0];

    const cards: { question: string; answer: string; hint?: string }[] = [
      {
        question: `What is the core definition and primary benefit of ${topic}?`,
        answer: `${topic} provides a structured pattern to simplify complex logic, enforce maintainability, and allow clean component reuse.`,
        hint: `Think about modularity and separation of concerns.`,
      },
      {
        question: `What is the most critical rule to follow when implementing ${topic}?`,
        answer: `Avoid direct mutation of internal state; always pass immutable parameters or work through defined interfaces/handlers.`,
        hint: `Relates to state predictability and debugging ease.`,
      },
      {
        question: `How does ${topic} improve long-term codebase scalability?`,
        answer: `It isolates dependencies, minimizes side effects, and allows independent testing and optimization of isolated modules.`,
        hint: `Consider automated unit testing and team collaboration.`,
      },
      {
        question: `What is a common pitfall or anti-pattern to avoid when using ${topic}?`,
        answer: `Over-complicating small single-purpose routines and tightly coupling distinct layers without clear contract abstractions.`,
        hint: `Keep things as simple as possible, but no simpler.`,
      },
    ];

    return cards.map((c, index) => ({
      id: `fc_${Date.now()}_${index}`,
      question: c.question,
      answer: c.answer,
      hint: c.hint,
      category,
      difficulty,
      reviewSchedule: {
        intervalDays: 1,
        easeFactor: 2.5,
        repetitions: 0,
        nextReviewDate: todayStr,
      },
    }));
  }

  /**
   * Applies SuperMemo SM-2 spaced repetition algorithm to update flashcard review schedule based on performance rating (0 to 5)
   */
  public updateReviewSchedule(card: Flashcard, qualityRating: number): Flashcard {
    // qualityRating: 0 (total blackout) to 5 (perfect recall)
    const q = Math.max(0, Math.min(5, qualityRating));
    let { intervalDays, easeFactor, repetitions } = card.reviewSchedule;

    if (q >= 3) {
      if (repetitions === 0) {
        intervalDays = 1;
      } else if (repetitions === 1) {
        intervalDays = 6;
      } else {
        intervalDays = Math.round(intervalDays * easeFactor);
      }
      repetitions += 1;
    } else {
      repetitions = 0;
      intervalDays = 1;
    }

    // Ease factor formula: EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
    easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3;

    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + intervalDays);
    const nextReviewDate = nextDate.toISOString().split('T')[0];

    return {
      ...card,
      reviewSchedule: {
        intervalDays,
        easeFactor,
        repetitions,
        nextReviewDate,
      },
    };
  }
}
