export interface SkillPermissions {
  read: boolean;
  write: boolean;
  delete: boolean;
  import: boolean;
  export: boolean;
  ai: boolean;
  knowledge: boolean;
  search: boolean;
  planning: boolean;
  execution: boolean;
}

export interface SkillMetadata {
  id: string;
  name: string;
  description: string;
  version: string;
  author?: string;
  category: 'academic' | 'productivity' | 'content' | 'coding' | 'brain' | 'utility' | 'automation' | 'media';
  tags: string[];
  icon?: string;
}

export interface SkillTelemetry {
  executionId: string;
  skillId: string;
  startTime: number;
  endTime: number;
  durationMs: number;
  tokensUsed?: number;
  status: 'success' | 'error' | 'cached' | 'cancelled';
  errorDetails?: string;
}

export interface SkillResult<T = any> {
  success: boolean;
  skillId: string;
  data?: T;
  output?: string;
  message?: string;
  error?: string;
  artifacts?: any[];
  telemetry?: SkillTelemetry;
  executionTimeMs?: number;
}

export interface SharedAppDataContext {
  tasks: any[];
  projects: any[];
  goals: any[];
  subjects: any[];
  assignments: any[];
  exams: any[];
  notes: any[];
  secondBrainNodes: any[];
  knowledgeGraph: any;
  resources: any[];
  aiMemory: any[];
  calendar: any[];
  focusSessions: any[];
  analytics: any;
  settings: any;
  language: 'ar' | 'en';
  theme: string;
  permissions: string[];
  currentScreen?: string;
  selectedItem?: any;
  activeWorkspace?: string;
  [key: string]: any;
}

export interface SkillContext {
  executionId: string;
  userPrompt: string;
  intent?: string;
  appData: SharedAppDataContext;
  history?: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
  params?: Record<string, any>;
  signal?: AbortSignal;
  onChunk?: (chunk: string) => void;
}

export interface ISkill {
  id: string;
  name: string;
  description: string;
  supportedIntents: string[];
  requiredContext: string[];
  permissions: SkillPermissions;
  priority: number;
  dependencies: string[];
  metadata?: SkillMetadata;

  execute(context: SkillContext, params?: any): Promise<SkillResult>;
  validate(context: SkillContext, params?: any): boolean;
  canExecute(context: SkillContext): boolean;
  estimateCost(params?: any): number;
}

export interface PipelineStep {
  skillId: string;
  params?: any;
  condition?: (context: SkillContext, previousResults: Record<string, SkillResult>) => boolean;
}

export type PipelineMode = 'sequential' | 'parallel' | 'conditional';

export interface PipelineConfig {
  mode: PipelineMode;
  steps: PipelineStep[];
  retryCount?: number;
  timeoutMs?: number;
  rollbackOnFailure?: boolean;
}
