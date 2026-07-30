/**
 * Personal Intelligence Layer - Data Models & Types
 * Demagh Darsh Personalization System
 */

export type PlanningStyle = 'time-blocking' | 'kanban' | 'list-based' | 'milestone-driven' | 'adaptive';
export type ExplanationStyle = 'concise' | 'detailed' | 'step-by-step' | 'analogy-driven' | 'socratic';
export type LearningDifficulty = 'beginner' | 'intermediate' | 'advanced' | 'adaptive';
export type NotificationStyle = 'minimal' | 'balanced' | 'proactive' | 'silent';
export type LearningStyleType = 'visual' | 'text' | 'video' | 'interactive' | 'project-based' | 'quiz-first' | 'flashcards-first';
export type ProductivityArchetype = 'planner' | 'executor' | 'creative' | 'researcher' | 'balanced' | 'student' | 'developer' | 'designer';

export interface UserPreferences {
  language: string; // 'en' | 'ar'
  explanationStyle: ExplanationStyle;
  planningStyle: PlanningStyle;
  preferredFocusDurationMinutes: number; // e.g. 25
  preferredPomodoroLengthMinutes: number; // e.g. 25
  preferredWorkHoursStart: string; // '09:00'
  preferredWorkHoursEnd: string; // '17:00'
  preferredStudyHoursStart: string; // '18:00'
  preferredStudyHoursEnd: string; // '22:00'
  preferredBreakDurationMinutes: number; // e.g. 5
  favoriteAiProvider: string; // 'google' | 'openai' | 'anthropic' | 'groq'
  favoriteAiModel: string; // 'gemini-1.5-pro' | 'gemini-1.5-flash' etc
  preferredLearningDifficulty: LearningDifficulty;
  notificationStyle: NotificationStyle;
  customNotes?: string;
  updatedAt: string;
}

export interface BehavioralObservation {
  id: string;
  category: 'timing' | 'focus' | 'completion' | 'subject' | 'delay';
  title: string;
  description: string;
  metricValue?: string | number;
  confidenceScore: number; // 0.0 - 1.0
  evidenceCount: number;
  lastObservedAt: string;
  isEditable?: boolean;
}

export interface DetectedRoutine {
  id: string;
  patternName: string; // e.g., "Studies every evening", "Focuses better at night"
  frequency: string; // e.g., "Daily at 19:00", "Fridays at 16:00"
  confidenceScore: number; // 0.0 - 1.0
  evidence: string[]; // List of supporting data points
  suggestedAction?: string; // Optional gentle tip
  createdAt: string;
  isActive: boolean;
}

export interface FocusMetrics {
  totalSessionsCount: number;
  totalFocusMinutes: number;
  averageDurationMinutes: number;
  bestSessionLengthMinutes: number;
  interruptionRatePercentage: number; // 0 - 100
  deepWorkFrequencyPerWeek: number;
  averageRecoveryTimeMinutes: number;
  peakFocusHour: number; // 0 - 23
  lastUpdated: string;
}

export interface LearningStyleProfile {
  primaryStyle: LearningStyleType;
  secondaryStyle?: LearningStyleType;
  styleScores: Record<LearningStyleType, number>; // 0 - 100
  recommendedFormats: string[];
  lastUpdated: string;
}

export interface ProductivityProfile {
  primaryArchetype: ProductivityArchetype;
  secondaryArchetype?: ProductivityArchetype;
  archetypeScores: Record<ProductivityArchetype, number>; // 0 - 100
  traits: string[];
  strengths: string[];
  suggestedOptimizations: string[];
  lastUpdated: string;
}

export interface PositiveHabit {
  id: string;
  name: string; // e.g., "Daily Planning", "Morning Review", "Study Streak"
  category: 'planning' | 'review' | 'focus' | 'study' | 'revision';
  currentStreakDays: number;
  bestStreakDays: number;
  targetPerWeekCount: number;
  completedThisWeekCount: number;
  lastCompletedAt?: string;
  historyLog: { date: string; completed: boolean }[];
}

export interface SmartInsight {
  id: string;
  title: string;
  observation: string;
  evidence: string; // Fact-based proof
  confidenceScore: number; // 0 - 1.0
  category: 'productivity' | 'focus' | 'study' | 'planning';
  createdAt: string;
  isDismissed?: boolean;
}

export interface AdaptiveRecommendation {
  id: string;
  title: string;
  reasoning: string;
  evidenceUsed: string;
  confidenceScore: number;
  actionType: 'schedule' | 'focus' | 'study' | 'break' | 'review';
  actionPayload?: Record<string, any>;
  whatChanged: string;
  createdAt: string;
  status: 'pending' | 'accepted' | 'declined' | 'dismissed';
}

export interface PrivacyConsentSettings {
  isPersonalizationEnabled: boolean;
  isLearningPaused: boolean;
  allowBehaviorAnalysis: boolean;
  allowRoutineDetection: boolean;
  allowFocusTracking: boolean;
  allowSmartRecommendations: boolean;
  dataRetentionDays: number; // 0 = indefinite
  lastConsentDate: string;
}

export type MemoryScopeType = 'session' | 'preference' | 'behavior_stats' | 'ai_suggestion';

export interface MemoryRecord {
  id: string;
  scope: MemoryScopeType;
  key: string;
  title: string;
  data: any;
  createdAt: string;
  updatedAt: string;
  isSensitive?: boolean;
}
