/**
 * Demagh Darsh OS - Enterprise AI Agent Types
 * Clean Architecture & Type Definitions
 */

export type AgentIntentType =
  | 'plan_study'
  | 'explain_topic'
  | 'create_tasks'
  | 'break_project'
  | 'generate_roadmap'
  | 'schedule_week'
  | 'reschedule_today'
  | 'create_exam_plan'
  | 'analyze_productivity'
  | 'generate_quiz'
  | 'generate_flashcards'
  | 'search_resources'
  | 'research_topic'
  | 'summarize_notes'
  | 'custom_command';

export type RiskLevel = 'low' | 'medium' | 'high';

export type ActionStatus = 'pending' | 'executing' | 'completed' | 'failed' | 'skipped' | 'cancelled';

export type WorkflowStep =
  | 'idle'
  | 'detecting_intent'
  | 'reasoning'
  | 'planning'
  | 'awaiting_approval'
  | 'executing'
  | 'verifying'
  | 'completed'
  | 'failed'
  | 'rolled_back';

export interface AgentIntent {
  primaryIntent: AgentIntentType;
  secondaryIntents: AgentIntentType[];
  confidence: number; // 0 - 100
  extractedEntities: {
    examName?: string;
    daysRemaining?: number;
    subjectName?: string;
    projectTitle?: string;
    targetDays?: number;
    taskTitles?: string[];
    topicName?: string;
    rawQuery: string;
  };
  explanation: string;
}

export interface AgentContextData {
  userLanguage: 'ar' | 'en';
  activeMode: 'personal' | 'student';
  currentStreak: number;
  totalXP: number;
  tasksCount: {
    total: number;
    completed: number;
    pending: number;
    overdue: number;
  };
  examsCount: {
    upcoming: number;
    nextExamTitle?: string;
    nextExamDays?: number;
  };
  projectsCount: {
    active: number;
  };
  focusMinutesToday: number;
  recentHistorySummary?: string;
  timestamp: string;
}

export interface ReasoningResult {
  whyRecommendation: string;
  keyReasons: string[];
  evidenceData: string[];
  confidenceScore: number; // 0 - 100
  missingInformation?: string[];
  riskAnalysis: {
    level: RiskLevel;
    mitigation: string;
  };
}

export type ExecutableActionType =
  | 'create_task'
  | 'update_task'
  | 'delete_task'
  | 'create_project'
  | 'create_goal'
  | 'generate_study_plan'
  | 'generate_revision_plan'
  | 'create_focus_session'
  | 'create_subject'
  | 'create_assignment'
  | 'create_exam'
  | 'create_flashcards'
  | 'generate_quiz'
  | 'create_notes'
  | 'archive_item'
  | 'restore_item'
  | 'export_data'
  | 'import_data';

export interface ExecutableAction {
  id: string;
  type: ExecutableActionType;
  title: string;
  description: string;
  payload: Record<string, any>;
  status: ActionStatus;
  riskLevel: RiskLevel;
  affectedObjectType: 'task' | 'project' | 'goal' | 'subject' | 'exam' | 'study_plan' | 'focus_session' | 'notes' | 'system';
  affectedObjectId?: string;
  estimatedImpact: string;
  rollbackSnapshot?: Record<string, any>;
  executedAt?: string;
  error?: string;
}

export interface AgentPlan {
  id: string;
  goal: string;
  summary: string;
  requiredActions: ExecutableAction[];
  estimatedTimeMinutes: number;
  dependencies: string[];
  riskLevel: RiskLevel;
  confidenceScore: number;
  expectedResult: string;
  createdAt: string;
}

export interface ApprovalRequest {
  id: string;
  planId: string;
  summary: string;
  actionsToPerform: ExecutableAction[];
  affectedObjectsCount: number;
  estimatedImpact: string;
  overallRisk: RiskLevel;
  status: 'pending_approval' | 'approved' | 'edited' | 'rejected';
  userNotes?: string;
  requestedAt: string;
  decidedAt?: string;
}

export interface ExecutionReportData {
  id: string;
  planId: string;
  goal: string;
  startTime: string;
  endTime: string;
  durationMs: number;
  totalActions: number;
  completedActions: ExecutableAction[];
  failedActions: ExecutableAction[];
  skippedActions: ExecutableAction[];
  warnings: string[];
  recommendations: string[];
  nextSuggestedAction?: string;
  success: boolean;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  userRequest: string;
  intents: AgentIntentType[];
  planSummary: string;
  actionsCount: number;
  approvalStatus: 'approved' | 'rejected' | 'auto_cancelled';
  executionSuccess: boolean;
  canRollback: boolean;
  rolledBack?: boolean;
  rolledBackAt?: string;
  actionsSnapshot: ExecutableAction[];
}

export interface AutomationRule {
  id: string;
  title: string;
  description: string;
  triggerCondition: string;
  isTriggered: boolean;
  actionPrompt: string;
  suggestedPlanGoal: string;
}
