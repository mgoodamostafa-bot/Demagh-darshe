export type AIProviderId =
  | 'gemini'
  | 'openai'
  | 'claude'
  | 'openrouter'
  | 'ollama'
  | 'lmstudio'
  | 'azure_openai';

export type ModelCategory = 'fast' | 'balanced' | 'pro' | 'reasoning' | 'local';

export interface AIModel {
  id: string;
  name: string;
  provider: AIProviderId;
  maxTokens: number;
  contextWindow: number;
  supportsStreaming: boolean;
  supportsVision: boolean;
  supportsTools: boolean;
  isDefault?: boolean;
  category: ModelCategory;
  descriptionEn: string;
  descriptionAr: string;
}

export interface ProviderConfig {
  apiKey: string;
  selectedModel: string;
  baseUrl?: string;
  apiVersion?: string;
  organizationId?: string;
  enabled: boolean;
}

export interface AISettings {
  enabled: boolean;
  activeProvider: AIProviderId;
  fallbackProvider?: AIProviderId;
  providerConfigs: Record<AIProviderId, ProviderConfig>;
  temperature: number; // 0.0 - 2.0
  topP: number; // 0.0 - 1.0
  maxTokens: number;
  streaming: boolean;
  systemPrompt: string;
  preferredLanguage: 'auto' | 'ar' | 'en';
  responseLength: 'concise' | 'balanced' | 'detailed';
  reasoningLevel: 'low' | 'medium' | 'high';
  creativityLevel: 'precise' | 'balanced' | 'creative';
  autoSave: boolean;
}

export interface AIContextData {
  tasks?: Array<{ id: string; title: string; status: string; priority?: string; dueDate?: string }>;
  projects?: Array<{ id: string; name: string; status?: string }>;
  goals?: Array<{ id: string; title: string; targetDate?: string }>;
  subjects?: Array<{ id: string; name: string; color?: string }>;
  focusSessions?: Array<{ durationMinutes: number; completed: boolean }>;
  achievements?: Array<{ id: string; title: string }>;
  activeModule?: string;
  userPreferences?: {
    language: string;
    theme: string;
    dailyResetTime: string;
  };
  currentScreen?: string;
  currentTimeZone?: string;
  extraMeta?: Record<string, any>;
}

export interface AIRequest {
  id: string;
  prompt: string;
  systemInstruction?: string;
  templateId?: string;
  templateParams?: Record<string, any>;
  context?: AIContextData;
  model?: string;
  provider?: AIProviderId;
  temperature?: number;
  topP?: number;
  maxTokens?: number;
  stream?: boolean;
  stopSequences?: string[];
  signal?: AbortSignal;
}

export interface AIResponse {
  id: string;
  requestId: string;
  text: string;
  provider: AIProviderId;
  model: string;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
  finishReason?: 'stop' | 'length' | 'content_filter' | 'error';
  latencyMs: number;
  timestamp: number;
  metadata?: Record<string, any>;
}

export type AIErrorCode =
  | 'NO_INTERNET'
  | 'TIMEOUT'
  | 'INVALID_API_KEY'
  | 'PROVIDER_UNAVAILABLE'
  | 'RATE_LIMIT'
  | 'MODEL_UNAVAILABLE'
  | 'UNKNOWN_ERROR'
  | 'CANCELLED'
  | 'AI_DISABLED';

export interface AIErrorDetail {
  code: AIErrorCode;
  messageEn: string;
  messageAr: string;
  provider: AIProviderId;
  rawError?: any;
  retryable: boolean;
}

export type ConnectionStatus = 'disconnected' | 'testing' | 'green' | 'yellow' | 'red';

export interface ConnectionTestStep {
  id: string;
  nameEn: string;
  nameAr: string;
  status: 'pending' | 'running' | 'success' | 'failed';
  messageEn?: string;
  messageAr?: string;
}

export interface ConnectionTestResult {
  success: boolean;
  status: ConnectionStatus;
  provider: AIProviderId;
  latencyMs: number;
  availableModels: string[];
  steps: ConnectionTestStep[];
  errorMessageEn?: string;
  errorMessageAr?: string;
}

export interface ProviderHealth {
  provider: AIProviderId;
  isOnline: boolean;
  latencyMs: number;
  lastChecked: number;
  message?: string;
}

export interface AIMemoryItem {
  key: string;
  value: any;
  updatedAt: number;
}

export interface AIMemoryData {
  preferredLanguage: 'auto' | 'ar' | 'en';
  explanationStyle: 'simple' | 'academic' | 'bullet_points' | 'analogy';
  preferredStudyTime: 'morning' | 'afternoon' | 'evening' | 'night';
  favoriteProvider: AIProviderId;
  favoriteModel: string;
  planningStyle: 'strict' | 'flexible' | 'pomodoro';
  motivationStyle: 'encouraging' | 'direct' | 'gamified';
  customNotes?: string[];
}

export interface PromptTemplate {
  id: string;
  category: 'planning' | 'learning' | 'productivity' | 'review';
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  systemPromptEn: string;
  systemPromptAr: string;
  userPromptTemplateEn: string;
  userPromptTemplateAr: string;
  defaultParams?: Record<string, any>;
}
