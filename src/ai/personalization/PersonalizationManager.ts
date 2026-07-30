/**
 * Personal Intelligence Layer - Personalization Manager
 * Demagh Darsh Personalization System
 */

import { PreferenceStorage } from './PreferenceStorage';
import { PreferenceEngine } from './PreferenceEngine';
import { BehaviorAnalyzer } from './BehaviorAnalyzer';
import { RoutineDetector } from './RoutineDetector';
import { LearningStyleAnalyzer } from './LearningStyleAnalyzer';
import { FocusAnalyzer } from './FocusAnalyzer';
import { ProductivityProfiler } from './ProductivityProfiler';
import { ScheduleAnalyzer } from './ScheduleAnalyzer';
import { HabitEngine } from './HabitEngine';
import { InsightGenerator } from './InsightGenerator';
import { RecommendationEngine } from './RecommendationEngine';
import { AdaptivePlanner } from './AdaptivePlanner';
import { AdaptiveEngine } from './AdaptiveEngine';
import { ConsentManager } from './ConsentManager';
import { PrivacyManager } from './PrivacyManager';

export class PersonalizationManager {
  private static instance: PersonalizationManager;

  public readonly storage: PreferenceStorage;
  public readonly preferenceEngine: PreferenceEngine;
  public readonly behaviorAnalyzer: BehaviorAnalyzer;
  public readonly routineDetector: RoutineDetector;
  public readonly learningStyleAnalyzer: LearningStyleAnalyzer;
  public readonly focusAnalyzer: FocusAnalyzer;
  public readonly productivityProfiler: ProductivityProfiler;
  public readonly scheduleAnalyzer: ScheduleAnalyzer;
  public readonly habitEngine: HabitEngine;
  public readonly insightGenerator: InsightGenerator;
  public readonly recommendationEngine: RecommendationEngine;
  public readonly adaptivePlanner: AdaptivePlanner;
  public readonly adaptiveEngine: AdaptiveEngine;
  public readonly consentManager: ConsentManager;
  public readonly privacyManager: PrivacyManager;

  private constructor() {
    this.storage = PreferenceStorage.getInstance();
    this.preferenceEngine = new PreferenceEngine(this.storage);
    this.behaviorAnalyzer = new BehaviorAnalyzer(this.storage);
    this.routineDetector = new RoutineDetector(this.storage);
    this.learningStyleAnalyzer = new LearningStyleAnalyzer(this.storage);
    this.focusAnalyzer = new FocusAnalyzer(this.storage);
    this.productivityProfiler = new ProductivityProfiler(this.storage);
    this.scheduleAnalyzer = new ScheduleAnalyzer(this.storage);
    this.habitEngine = new HabitEngine(this.storage);
    this.insightGenerator = new InsightGenerator(this.storage);
    this.recommendationEngine = new RecommendationEngine(this.storage);
    this.adaptivePlanner = new AdaptivePlanner(this.storage);
    this.adaptiveEngine = new AdaptiveEngine(this.storage);
    this.consentManager = new ConsentManager(this.storage);
    this.privacyManager = new PrivacyManager(this.storage);
  }

  public static getInstance(): PersonalizationManager {
    if (!PersonalizationManager.instance) {
      PersonalizationManager.instance = new PersonalizationManager();
    }
    return PersonalizationManager.instance;
  }

  public subscribe(listener: () => void): () => void {
    return this.storage.subscribe(listener);
  }
}
