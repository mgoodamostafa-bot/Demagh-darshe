/**
 * Personal Intelligence Layer - Preference Storage Service
 * Demagh Darsh Personalization System
 */

import {
  UserPreferences,
  PrivacyConsentSettings,
  BehavioralObservation,
  DetectedRoutine,
  FocusMetrics,
  LearningStyleProfile,
  ProductivityProfile,
  PositiveHabit,
  SmartInsight,
  AdaptiveRecommendation,
  MemoryRecord,
} from './AdaptiveModels';

const STORAGE_KEYS = {
  PREFERENCES: 'dd_personalization_user_preferences',
  CONSENT: 'dd_personalization_privacy_consent',
  OBSERVATIONS: 'dd_personalization_behavioral_observations',
  ROUTINES: 'dd_personalization_detected_routines',
  FOCUS_METRICS: 'dd_personalization_focus_metrics',
  LEARNING_STYLE: 'dd_personalization_learning_style',
  PRODUCTIVITY_PROFILE: 'dd_personalization_productivity_profile',
  HABITS: 'dd_personalization_positive_habits',
  INSIGHTS: 'dd_personalization_smart_insights',
  RECOMMENDATIONS: 'dd_personalization_adaptive_recommendations',
  MEMORY_RECORDS: 'dd_personalization_memory_records',
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'en',
  explanationStyle: 'step-by-step',
  planningStyle: 'adaptive',
  preferredFocusDurationMinutes: 25,
  preferredPomodoroLengthMinutes: 25,
  preferredWorkHoursStart: '09:00',
  preferredWorkHoursEnd: '17:00',
  preferredStudyHoursStart: '18:00',
  preferredStudyHoursEnd: '22:00',
  preferredBreakDurationMinutes: 5,
  favoriteAiProvider: 'google',
  favoriteAiModel: 'gemini-1.5-pro',
  preferredLearningDifficulty: 'adaptive',
  notificationStyle: 'balanced',
  customNotes: '',
  updatedAt: new Date().toISOString(),
};

export const DEFAULT_CONSENT: PrivacyConsentSettings = {
  isPersonalizationEnabled: true,
  isLearningPaused: false,
  allowBehaviorAnalysis: true,
  allowRoutineDetection: true,
  allowFocusTracking: true,
  allowSmartRecommendations: true,
  dataRetentionDays: 0,
  lastConsentDate: new Date().toISOString(),
};

type StorageChangeListener = () => void;

export class PreferenceStorage {
  private static instance: PreferenceStorage;
  private listeners: Set<StorageChangeListener> = new Set();

  private constructor() {}

  public static getInstance(): PreferenceStorage {
    if (!PreferenceStorage.instance) {
      PreferenceStorage.instance = new PreferenceStorage();
    }
    return PreferenceStorage.instance;
  }

  public subscribe(listener: StorageChangeListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void {
    this.listeners.forEach((listener) => {
      try {
        listener();
      } catch (err) {
        console.error('Error in PreferenceStorage listener:', err);
      }
    });
  }

  private getItem<T>(key: string, defaultValue: T): T {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return defaultValue;
      return JSON.parse(raw) as T;
    } catch (e) {
      console.warn(`Failed to parse ${key} from localStorage:`, e);
      return defaultValue;
    }
  }

  private setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      this.notify();
    } catch (e) {
      console.error(`Failed to save ${key} to localStorage:`, e);
    }
  }

  // --- User Preferences ---
  public getPreferences(): UserPreferences {
    return this.getItem<UserPreferences>(STORAGE_KEYS.PREFERENCES, DEFAULT_PREFERENCES);
  }

  public savePreferences(prefs: Partial<UserPreferences>): UserPreferences {
    const current = this.getPreferences();
    const updated: UserPreferences = {
      ...current,
      ...prefs,
      updatedAt: new Date().toISOString(),
    };
    this.setItem(STORAGE_KEYS.PREFERENCES, updated);
    return updated;
  }

  // --- Privacy Consent ---
  public getConsentSettings(): PrivacyConsentSettings {
    return this.getItem<PrivacyConsentSettings>(STORAGE_KEYS.CONSENT, DEFAULT_CONSENT);
  }

  public saveConsentSettings(consent: Partial<PrivacyConsentSettings>): PrivacyConsentSettings {
    const current = this.getConsentSettings();
    const updated: PrivacyConsentSettings = {
      ...current,
      ...consent,
      lastConsentDate: new Date().toISOString(),
    };
    this.setItem(STORAGE_KEYS.CONSENT, updated);
    return updated;
  }

  // --- Observations ---
  public getObservations(): BehavioralObservation[] {
    return this.getItem<BehavioralObservation[]>(STORAGE_KEYS.OBSERVATIONS, []);
  }

  public saveObservations(observations: BehavioralObservation[]): void {
    this.setItem(STORAGE_KEYS.OBSERVATIONS, observations);
  }

  public deleteObservation(id: string): void {
    const list = this.getObservations().filter((o) => o.id !== id);
    this.saveObservations(list);
  }

  // --- Routines ---
  public getRoutines(): DetectedRoutine[] {
    return this.getItem<DetectedRoutine[]>(STORAGE_KEYS.ROUTINES, []);
  }

  public saveRoutines(routines: DetectedRoutine[]): void {
    this.setItem(STORAGE_KEYS.ROUTINES, routines);
  }

  public deleteRoutine(id: string): void {
    const list = this.getRoutines().filter((r) => r.id !== id);
    this.saveRoutines(list);
  }

  // --- Focus Metrics ---
  public getFocusMetrics(): FocusMetrics {
    return this.getItem<FocusMetrics>(STORAGE_KEYS.FOCUS_METRICS, {
      totalSessionsCount: 0,
      totalFocusMinutes: 0,
      averageDurationMinutes: 25,
      bestSessionLengthMinutes: 25,
      interruptionRatePercentage: 0,
      deepWorkFrequencyPerWeek: 0,
      averageRecoveryTimeMinutes: 5,
      peakFocusHour: 10,
      lastUpdated: new Date().toISOString(),
    });
  }

  public saveFocusMetrics(metrics: FocusMetrics): void {
    this.setItem(STORAGE_KEYS.FOCUS_METRICS, metrics);
  }

  // --- Learning Style ---
  public getLearningStyleProfile(): LearningStyleProfile {
    return this.getItem<LearningStyleProfile>(STORAGE_KEYS.LEARNING_STYLE, {
      primaryStyle: 'interactive',
      styleScores: {
        visual: 20,
        text: 20,
        video: 10,
        interactive: 30,
        'project-based': 10,
        'quiz-first': 5,
        'flashcards-first': 5,
      },
      recommendedFormats: ['Interactive Exercises', 'Visual Diagrams', 'Practice Quizzes'],
      lastUpdated: new Date().toISOString(),
    });
  }

  public saveLearningStyleProfile(profile: LearningStyleProfile): void {
    this.setItem(STORAGE_KEYS.LEARNING_STYLE, profile);
  }

  // --- Productivity Profile ---
  public getProductivityProfile(): ProductivityProfile {
    return this.getItem<ProductivityProfile>(STORAGE_KEYS.PRODUCTIVITY_PROFILE, {
      primaryArchetype: 'balanced',
      archetypeScores: {
        planner: 20,
        executor: 25,
        creative: 15,
        researcher: 10,
        balanced: 30,
        student: 0,
        developer: 0,
        designer: 0,
      },
      traits: ['Adaptable Focus', 'Structured Workflow', 'Goal Oriented'],
      strengths: ['Consistent Session Habits', 'Clear Prioritization'],
      suggestedOptimizations: ['Schedule deep work blocks during peak morning hours'],
      lastUpdated: new Date().toISOString(),
    });
  }

  public saveProductivityProfile(profile: ProductivityProfile): void {
    this.setItem(STORAGE_KEYS.PRODUCTIVITY_PROFILE, profile);
  }

  // --- Positive Habits ---
  public getHabits(): PositiveHabit[] {
    return this.getItem<PositiveHabit[]>(STORAGE_KEYS.HABITS, [
      {
        id: 'h_daily_planning',
        name: 'Daily Planning',
        category: 'planning',
        currentStreakDays: 3,
        bestStreakDays: 7,
        targetPerWeekCount: 7,
        completedThisWeekCount: 3,
        historyLog: [],
      },
      {
        id: 'h_focus_sessions',
        name: 'Daily Focus Sessions',
        category: 'focus',
        currentStreakDays: 2,
        bestStreakDays: 5,
        targetPerWeekCount: 5,
        completedThisWeekCount: 2,
        historyLog: [],
      },
      {
        id: 'h_study_revision',
        name: 'Weekly Revision',
        category: 'revision',
        currentStreakDays: 1,
        bestStreakDays: 4,
        targetPerWeekCount: 3,
        completedThisWeekCount: 1,
        historyLog: [],
      },
    ]);
  }

  public saveHabits(habits: PositiveHabit[]): void {
    this.setItem(STORAGE_KEYS.HABITS, habits);
  }

  // --- Smart Insights ---
  public getInsights(): SmartInsight[] {
    return this.getItem<SmartInsight[]>(STORAGE_KEYS.INSIGHTS, []);
  }

  public saveInsights(insights: SmartInsight[]): void {
    this.setItem(STORAGE_KEYS.INSIGHTS, insights);
  }

  public deleteInsight(id: string): void {
    const list = this.getInsights().filter((i) => i.id !== id);
    this.saveInsights(list);
  }

  // --- Recommendations ---
  public getRecommendations(): AdaptiveRecommendation[] {
    return this.getItem<AdaptiveRecommendation[]>(STORAGE_KEYS.RECOMMENDATIONS, []);
  }

  public saveRecommendations(recs: AdaptiveRecommendation[]): void {
    this.setItem(STORAGE_KEYS.RECOMMENDATIONS, recs);
  }

  public updateRecommendationStatus(id: string, status: 'accepted' | 'declined' | 'dismissed'): void {
    const recs = this.getRecommendations().map((r) => (r.id === id ? { ...r, status } : r));
    this.saveRecommendations(recs);
  }

  // --- Memory Records (Session, Preferences, Stats, AI Suggestions) ---
  public getMemoryRecords(): MemoryRecord[] {
    return this.getItem<MemoryRecord[]>(STORAGE_KEYS.MEMORY_RECORDS, []);
  }

  public saveMemoryRecords(records: MemoryRecord[]): void {
    this.setItem(STORAGE_KEYS.MEMORY_RECORDS, records);
  }

  public addOrUpdateMemoryRecord(record: Omit<MemoryRecord, 'createdAt' | 'updatedAt'>): MemoryRecord {
    const list = this.getMemoryRecords();
    const existingIdx = list.findIndex((r) => r.id === record.id || (r.scope === record.scope && r.key === record.key));

    const now = new Date().toISOString();
    let updatedRecord: MemoryRecord;

    if (existingIdx >= 0) {
      updatedRecord = {
        ...list[existingIdx],
        ...record,
        updatedAt: now,
      };
      list[existingIdx] = updatedRecord;
    } else {
      updatedRecord = {
        ...record,
        createdAt: now,
        updatedAt: now,
      };
      list.unshift(updatedRecord);
    }

    this.saveMemoryRecords(list);
    return updatedRecord;
  }

  public deleteMemoryRecord(id: string): void {
    const list = this.getMemoryRecords().filter((m) => m.id !== id);
    this.saveMemoryRecords(list);
  }

  // --- Reset & Wipe ---
  public wipeAllData(): void {
    Object.values(STORAGE_KEYS).forEach((key) => {
      localStorage.removeItem(key);
    });
    this.setItem(STORAGE_KEYS.PREFERENCES, DEFAULT_PREFERENCES);
    this.setItem(STORAGE_KEYS.CONSENT, { ...DEFAULT_CONSENT, isPersonalizationEnabled: false });
    this.notify();
  }

  public exportProfileJSON(): string {
    const exportObject = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      preferences: this.getPreferences(),
      consent: this.getConsentSettings(),
      observations: this.getObservations(),
      routines: this.getRoutines(),
      focusMetrics: this.getFocusMetrics(),
      learningStyle: this.getLearningStyleProfile(),
      productivityProfile: this.getProductivityProfile(),
      habits: this.getHabits(),
      insights: this.getInsights(),
      recommendations: this.getRecommendations(),
      memoryRecords: this.getMemoryRecords(),
    };
    return JSON.stringify(exportObject, null, 2);
  }

  public importProfileJSON(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);
      if (data.preferences) this.setItem(STORAGE_KEYS.PREFERENCES, data.preferences);
      if (data.consent) this.setItem(STORAGE_KEYS.CONSENT, data.consent);
      if (Array.isArray(data.observations)) this.setItem(STORAGE_KEYS.OBSERVATIONS, data.observations);
      if (Array.isArray(data.routines)) this.setItem(STORAGE_KEYS.ROUTINES, data.routines);
      if (data.focusMetrics) this.setItem(STORAGE_KEYS.FOCUS_METRICS, data.focusMetrics);
      if (data.learningStyle) this.setItem(STORAGE_KEYS.LEARNING_STYLE, data.learningStyle);
      if (data.productivityProfile) this.setItem(STORAGE_KEYS.PRODUCTIVITY_PROFILE, data.productivityProfile);
      if (Array.isArray(data.habits)) this.setItem(STORAGE_KEYS.HABITS, data.habits);
      if (Array.isArray(data.insights)) this.setItem(STORAGE_KEYS.INSIGHTS, data.insights);
      if (Array.isArray(data.recommendations)) this.setItem(STORAGE_KEYS.RECOMMENDATIONS, data.recommendations);
      if (Array.isArray(data.memoryRecords)) this.setItem(STORAGE_KEYS.MEMORY_RECORDS, data.memoryRecords);

      this.notify();
      return true;
    } catch (e) {
      console.error('Failed to import personalization JSON profile:', e);
      return false;
    }
  }
}
