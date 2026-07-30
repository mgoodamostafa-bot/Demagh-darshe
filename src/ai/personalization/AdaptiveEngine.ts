/**
 * Personal Intelligence Layer - Adaptive Engine
 * Demagh Darsh Personalization System
 */

import { PreferenceStorage } from './PreferenceStorage';
import { BehaviorAnalyzer } from './BehaviorAnalyzer';
import { RoutineDetector } from './RoutineDetector';
import { FocusAnalyzer } from './FocusAnalyzer';
import { ProductivityProfiler } from './ProductivityProfiler';
import { LearningStyleAnalyzer } from './LearningStyleAnalyzer';
import { InsightGenerator } from './InsightGenerator';
import { RecommendationEngine } from './RecommendationEngine';
import { ConsentManager } from './ConsentManager';
import { Task, FocusSession, Subject, Exam, Project } from '../../types';

export class AdaptiveEngine {
  private storage: PreferenceStorage;
  private behaviorAnalyzer: BehaviorAnalyzer;
  private routineDetector: RoutineDetector;
  private focusAnalyzer: FocusAnalyzer;
  private productivityProfiler: ProductivityProfiler;
  private learningStyleAnalyzer: LearningStyleAnalyzer;
  private insightGenerator: InsightGenerator;
  private recommendationEngine: RecommendationEngine;
  private consentManager: ConsentManager;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
    this.behaviorAnalyzer = new BehaviorAnalyzer(storage);
    this.routineDetector = new RoutineDetector(storage);
    this.focusAnalyzer = new FocusAnalyzer(storage);
    this.productivityProfiler = new ProductivityProfiler(storage);
    this.learningStyleAnalyzer = new LearningStyleAnalyzer(storage);
    this.insightGenerator = new InsightGenerator(storage);
    this.recommendationEngine = new RecommendationEngine(storage);
    this.consentManager = new ConsentManager(storage);
  }

  /**
   * Non-blocking background sync & analysis run
   */
  public runBackgroundAnalysis(data: {
    tasks?: Task[];
    focusSessions?: FocusSession[];
    subjects?: Subject[];
    exams?: Exam[];
    projects?: Project[];
  }): void {
    if (!this.consentManager.isLearningAllowed()) {
      return;
    }

    // Schedule analysis in background macro-task to keep UI snappy
    setTimeout(() => {
      try {
        if (data.tasks || data.focusSessions || data.subjects) {
          this.behaviorAnalyzer.analyzeBehavior(data);
        }

        if (data.focusSessions || data.tasks) {
          this.routineDetector.detectRoutines(data);
        }

        if (data.focusSessions) {
          this.focusAnalyzer.analyzeFocusSessions(data.focusSessions);
        }

        if (data.tasks || data.projects) {
          this.productivityProfiler.generateProfile(data);
        }

        this.insightGenerator.generateInsights();
        this.recommendationEngine.generateRecommendations();
      } catch (e) {
        console.error('Error during AdaptiveEngine background analysis:', e);
      }
    }, 50);
  }

  /**
   * Formats token-optimized context prompt for AI Agents
   */
  public getPromptContext(): string {
    if (!this.consentManager.getConsent().isPersonalizationEnabled) {
      return 'Personalization is currently disabled by user preference.';
    }

    const prefs = this.storage.getPreferences();
    const insights = this.insightGenerator.getInsights().slice(0, 2);
    const recs = this.recommendationEngine.getRecommendations().slice(0, 2);
    const profile = this.productivityProfiler.getProfile();
    const learning = this.learningStyleAnalyzer.getProfile();

    const lines: string[] = [
      `=== ADAPTIVE PERSONAL INTELLIGENCE CONTEXT ===`,
      `[User Profile]`,
      `- Explanation Style: ${prefs.explanationStyle}`,
      `- Planning Style: ${prefs.planningStyle}`,
      `- Preferred Focus Session: ${prefs.preferredFocusDurationMinutes}m work, ${prefs.preferredBreakDurationMinutes}m break`,
      `- Preferred Work Window: ${prefs.preferredWorkHoursStart} - ${prefs.preferredWorkHoursEnd}`,
      `- Productivity Archetype: ${profile.primaryArchetype} (Secondary: ${profile.secondaryArchetype || 'none'})`,
      `- Primary Learning Style: ${learning.primaryStyle}`,
      ``,
    ];

    if (insights.length > 0) {
      lines.push(`[Active Key Insights & Observations]`);
      insights.forEach((ins) => {
        lines.push(`* ${ins.title}: ${ins.observation} (Evidence: ${ins.evidence})`);
      });
      lines.push(``);
    }

    if (recs.length > 0) {
      lines.push(`[Active Adaptive Recommendations]`);
      recs.forEach((rec) => {
        lines.push(`* ${rec.title}: ${rec.reasoning}`);
      });
      lines.push(``);
    }

    lines.push(`Note: Honor user preferences transparently and explain reasoning whenever modifying plans.`);
    lines.push(`===============================================`);

    return lines.join('\n');
  }
}
