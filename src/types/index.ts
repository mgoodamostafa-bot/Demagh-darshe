/**
 * Demagh Darsh (دماغ درش) - Personal Productivity & Focus OS
 * Core Domain Type Definitions
 */

export type Language = 'ar' | 'en';
export type Direction = 'rtl' | 'ltr';
export type Theme = 'light' | 'dark' | 'system';
export type AppMode = 'personal' | 'student';

export type FocusTheme = 
  | 'apple_ring'
  | 'apple_vision'
  | 'flip_clock'
  | 'liquid_ring'
  | 'glass_circle'
  | 'cyber_hud'
  | 'minimal'
  | 'dot_matrix'
  | 'neumorphism'
  | 'zen_enso';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  nickname?: string;
  onboarded?: boolean;
  bio?: string;
  joinedAt: string;
}

export interface UserSettings {
  language: Language;
  theme: Theme;
  activeMode: AppMode;
  dailyResetTime: string; // "04:00"
  autoCarryOverUnfinished: boolean;
  defaultFocusDurationMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  gamificationEnabled: boolean;
  focusTheme?: FocusTheme;
  studyOrWorkPreference?: 'study' | 'work';
  workingHoursStart?: string; // "09:00"
  workingHoursEnd?: string;   // "17:00"
  studyHoursStart?: string;   // "18:00"
  studyHoursEnd?: string;     // "22:00"
}

export interface Workspace {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

/* --- Task & Project Entities --- */

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'inbox' | 'planned' | 'in_progress' | 'completed' | 'cancelled' | 'archived';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate?: string; // ISO date string (YYYY-MM-DD)
  startDate?: string;
  completedAt?: string;
  estimatedMinutes?: number;
  actualMinutes?: number;
  tags: string[];
  subtasks: Subtask[];
  projectId?: string;
  goalId?: string;
  subjectId?: string; // Student Mode connection
  topicId?: string;
  examId?: string;
  assignmentId?: string;
  studyPlanId?: string;
  parentTaskId?: string;
  recurring?: {
    frequency: 'daily' | 'weekly' | 'monthly';
    interval?: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  color: string;
  icon?: string;
  status: 'planning' | 'active' | 'on_hold' | 'completed' | 'archived';
  priority?: TaskPriority;
  goalId?: string;
  startDate?: string;
  dueDate?: string;
  progressPercent: number; // 0-100 derived from tasks
  createdAt: string;
  updatedAt: string;
}

export type GoalCategory = 'personal' | 'academic' | 'career' | 'learning' | 'health' | 'other';
export type GoalStatus = 'active' | 'completed' | 'paused' | 'archived';

export interface Goal {
  id: string;
  title: string;
  description?: string;
  targetDate?: string;
  category: GoalCategory;
  status: GoalStatus;
  progressPercent: number; // 0-100 derived from projects/tasks
  createdAt: string;
  updatedAt: string;
}

/* --- Student Mode Entities --- */

export type SubjectStatus = 'active' | 'completed' | 'archived';

export interface Subject {
  id: string;
  name: string;
  code?: string;
  instructor?: string;
  color: string;
  icon?: string;
  semester?: string;
  credits?: number;
  description?: string;
  notes?: string;
  status?: SubjectStatus;
  createdAt: string;
  updatedAt?: string;
}

export type TopicStatus = 'not_started' | 'learning' | 'reviewed' | 'mastered';
export type TopicDifficulty = 'easy' | 'medium' | 'hard';

export interface Topic {
  id: string;
  subjectId: string;
  parentId?: string; // Hierarchical parent topic or chapter ID
  chapter?: string;
  title: string;
  description?: string;
  notes?: string;
  status: TopicStatus;
  difficulty?: TopicDifficulty;
  estimatedMinutes?: number;
  actualStudyMinutes?: number;
  masteryPercentage?: number; // 0-100
  lastReviewedAt?: string;
  revisionCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export type AssignmentStatus = 'not_started' | 'in_progress' | 'submitted' | 'completed' | 'cancelled';

export interface Assignment {
  id: string;
  subjectId: string;
  topicIds?: string[];
  title: string;
  description?: string;
  deadline: string; // ISO date YYYY-MM-DD
  priority: TaskPriority;
  status: AssignmentStatus;
  grade?: string;
  estimatedMinutes?: number;
  actualMinutes?: number;
  linkedTaskIds?: string[];
  createdAt: string;
  updatedAt?: string;
}

export type ExamStatus = 'upcoming' | 'in_preparation' | 'completed' | 'cancelled';

export interface Exam {
  id: string;
  subjectId: string;
  title: string;
  description?: string;
  examDate: string; // ISO date YYYY-MM-DD or datetime
  location?: string;
  topicIds: string[]; // Topic IDs
  status?: ExamStatus;
  preparationPercent?: number; // 0-100 (derived or calculated)
  studyPlanId?: string;
  createdAt: string;
  updatedAt?: string;
}

export type StudyPlanStatus = 'draft' | 'active' | 'completed' | 'archived';

export interface StudyPlanItem {
  id: string;
  studyPlanId: string;
  date: string; // YYYY-MM-DD
  title?: string;
  topicId?: string;
  taskId?: string;
  targetMinutes: number;
  actualMinutes?: number;
  completed: boolean;
  createdAt: string;
}

export interface StudyPlan {
  id: string;
  title: string;
  subjectId: string;
  examId?: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  status: StudyPlanStatus;
  dailyTargetMinutes: number;
  items?: StudyPlanItem[];
  createdAt: string;
  updatedAt?: string;
}

export interface ExamReadiness {
  readinessScore: number; // 0-100
  topicMasteryScore: number; // 0-100 (40% weight)
  studyPlanScore: number; // 0-100 (25% weight)
  revisionScore: number; // 0-100 (20% weight)
  assignmentScore: number; // 0-100 (15% weight)
  daysRemaining: number;
  daysRemainingText: string;
}

/* --- Focus Engine Entities --- */

export type FocusModeType = 'pomodoro' | 'custom' | 'deep_work';

export interface FocusSession {
  id: string;
  type: FocusModeType;
  durationMinutes: number;
  actualMinutes: number;
  completed: boolean;
  taskId?: string;
  projectId?: string;
  goalId?: string;
  subjectId?: string;
  topicId?: string;
  examId?: string;
  notes?: string;
  xpEarned: number;
  createdAt: string;
}

/* --- Gamification & Rewards --- */

export interface UserStats {
  xp: number;
  level: number;
  streakDays: number;
  lastActiveDate: string; // ISO date
  tasksCompletedTotal: number;
  focusMinutesTotal: number;
  studyMinutesTotal: number;
  productivityScore: number; // 0 - 100
}

export interface Achievement {
  id: string;
  titleAr: string;
  titleEn: string;
  descAr: string;
  descEn: string;
  icon: string;
  xpReward: number;
  unlockedAt?: string; // undefined if locked
  category: 'productivity' | 'focus' | 'student' | 'streak';
}

export interface UserReward {
  id: string;
  title: string;
  description?: string;
  xpCost: number;
  isUnlocked: boolean;
  unlockedAt?: string;
  createdAt: string;
}

/* --- Quick Capture --- */

export interface QuickCaptureData {
  title: string;
  category: 'task' | 'idea' | 'note' | 'subject_topic';
  priority?: TaskPriority;
  dueDate?: string;
  projectId?: string;
  goalId?: string;
  subjectId?: string;
}

/* --- Navigation --- */

export interface NavItem {
  id: string;
  labelAr: string;
  labelEn: string;
  icon: string; // Lucide icon name
  path: string;
  badge?: number;
  isStudentOnly?: boolean;
  isComingSoon?: boolean;
}

export * from './saas';

