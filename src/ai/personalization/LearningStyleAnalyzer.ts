/**
 * Personal Intelligence Layer - Learning Style Analyzer
 * Demagh Darsh Personalization System
 */

import { LearningStyleProfile, LearningStyleType } from './AdaptiveModels';
import { PreferenceStorage } from './PreferenceStorage';

export class LearningStyleAnalyzer {
  private storage: PreferenceStorage;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
  }

  public getProfile(): LearningStyleProfile {
    return this.storage.getLearningStyleProfile();
  }

  /**
   * Analyzes interactions (e.g., flashcard views, quiz completions, video watches, notes) to refine learning profile
   */
  public analyzeLearningStyle(interactions: {
    flashcardsCompleted?: number;
    quizzesCompleted?: number;
    mindmapsViewed?: number;
    textNotesCreated?: number;
    projectsCreated?: number;
  }): LearningStyleProfile {
    const current = this.getProfile();
    const scores = { ...current.styleScores };

    const {
      flashcardsCompleted = 0,
      quizzesCompleted = 0,
      mindmapsViewed = 0,
      textNotesCreated = 0,
      projectsCreated = 0,
    } = interactions;

    scores['flashcards-first'] += flashcardsCompleted * 5;
    scores['quiz-first'] += quizzesCompleted * 5;
    scores['visual'] += mindmapsViewed * 5;
    scores['text'] += textNotesCreated * 3;
    scores['project-based'] += projectsCreated * 8;
    scores['interactive'] += (quizzesCompleted + flashcardsCompleted) * 2;

    // Determine primary & secondary style
    let primary: LearningStyleType = 'interactive';
    let secondary: LearningStyleType | undefined;
    let highestScore = -1;
    let secondHighest = -1;

    (Object.keys(scores) as LearningStyleType[]).forEach((style) => {
      const score = scores[style];
      if (score > highestScore) {
        secondHighest = highestScore;
        secondary = primary;
        highestScore = score;
        primary = style;
      } else if (score > secondHighest) {
        secondHighest = score;
        secondary = style;
      }
    });

    const recommendedFormatsMap: Record<LearningStyleType, string[]> = {
      visual: ['Interactive Diagrams', 'Concept Maps', 'Infographics'],
      text: ['Structured Reading Guides', 'Detailed Bullet Summaries', 'Comprehensive Notes'],
      video: ['Video Tutorials', 'Animated Explanations', 'Walkthrough Clips'],
      interactive: ['Active Recall Quizzes', 'Interactive Simulations', 'Practice Exercises'],
      'project-based': ['Hands-on Mini Projects', 'Practical Coding Labs', 'Real-world Case Studies'],
      'quiz-first': ['Pre-assessment Quizzes', 'Spaced Repetition Questions', 'Diagnostic Tests'],
      'flashcards-first': ['Spaced Repetition Decks', 'Quick Definition Cards', 'Formula Drill Sets'],
    };

    const newProfile: LearningStyleProfile = {
      primaryStyle: primary,
      secondaryStyle: secondary,
      styleScores: scores,
      recommendedFormats: [
        ...(recommendedFormatsMap[primary] || []),
        ...(secondary ? recommendedFormatsMap[secondary]?.slice(0, 1) || [] : []),
      ],
      lastUpdated: new Date().toISOString(),
    };

    this.storage.saveLearningStyleProfile(newProfile);
    return newProfile;
  }
}
