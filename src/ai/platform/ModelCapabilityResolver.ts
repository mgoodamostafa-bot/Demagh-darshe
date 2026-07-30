import { capabilityRegistry, CapabilityType } from './CapabilityRegistry';

export type ModelComplexity = 'fast' | 'balanced' | 'pro' | 'reasoning' | 'local';

export interface ModelResolution {
  provider: string;
  modelId: string;
  complexity: ModelComplexity;
  reason: string;
}

export class ModelCapabilityResolver {
  private static instance: ModelCapabilityResolver;

  // Matrix linking specific capabilities to their ideal Model Complexity
  private capabilityModelMatrix: Record<CapabilityType, ModelComplexity> = {
    planning: 'reasoning',
    learning: 'pro',
    teaching: 'pro',
    research: 'reasoning',
    scheduling: 'balanced',
    task_management: 'fast',
    projects: 'balanced',
    goals: 'balanced',
    notes: 'fast',
    knowledge: 'pro',
    search: 'fast',
    exam_planning: 'reasoning',
    revision: 'balanced',
    focus: 'fast',
    analytics: 'pro',
    automation: 'balanced',
    memory: 'fast',
    vision: 'pro', // Needs vision capability
    voice: 'fast',
    pdf: 'pro',
    ocr: 'fast',
    summarization: 'fast',
    translation: 'balanced',
    flashcards: 'balanced',
    quiz: 'balanced',
    mind_maps: 'pro',
    notifications: 'fast',
    calendar: 'fast',
    email: 'balanced',
    cloud: 'fast',
    future_capabilities: 'fast',
  };

  private constructor() {}

  public static getInstance(): ModelCapabilityResolver {
    if (!ModelCapabilityResolver.instance) {
      ModelCapabilityResolver.instance = new ModelCapabilityResolver();
    }
    return ModelCapabilityResolver.instance;
  }

  /**
   * Resolve the best suited model and provider for a list of required capabilities
   */
  public resolveModel(
    requiredCapabilities: CapabilityType[],
    offlineMode: boolean = false,
    manualComplexityOverride?: ModelComplexity
  ): ModelResolution {
    if (offlineMode) {
      return {
        provider: 'ollama',
        modelId: 'llama3:latest',
        complexity: 'local',
        reason: 'Forced local execution due to offline network constraints.',
      };
    }

    if (manualComplexityOverride) {
      return this.getModelByComplexity(manualComplexityOverride, 'User manually overrode complexity constraints.');
    }

    // Evaluate the highest complexity required by the requested capabilities
    let highestComplexity: ModelComplexity = 'fast';
    const complexityRank: Record<ModelComplexity, number> = {
      fast: 1,
      balanced: 2,
      pro: 3,
      reasoning: 4,
      local: 0,
    };

    for (const cap of requiredCapabilities) {
      const ideal = this.capabilityModelMatrix[cap] || 'fast';
      if (complexityRank[ideal] > complexityRank[highestComplexity]) {
        highestComplexity = ideal;
      }
    }

    return this.getModelByComplexity(highestComplexity, `Resolved highest capability complexity required: ${highestComplexity}`);
  }

  private getModelByComplexity(complexity: ModelComplexity, reason: string): ModelResolution {
    switch (complexity) {
      case 'reasoning':
        return {
          provider: 'gemini',
          modelId: 'gemini-2.5-pro',
          complexity,
          reason: `${reason}. Routing to high-reasoning Gemini 2.5 Pro model.`,
        };
      case 'pro':
        return {
          provider: 'gemini',
          modelId: 'gemini-1.5-pro',
          complexity,
          reason: `${reason}. Routing to full Gemini 1.5 Pro multimodal engine.`,
        };
      case 'balanced':
        return {
          provider: 'gemini',
          modelId: 'gemini-1.5-flash',
          complexity,
          reason: `${reason}. Routing to balanced Gemini 1.5 Flash.`,
        };
      case 'fast':
      default:
        return {
          provider: 'gemini',
          modelId: 'gemini-2.5-flash',
          complexity,
          reason: `${reason}. Routing to ultra-responsive Gemini 2.5 Flash.`,
        };
    }
  }
}

export const modelCapabilityResolver = ModelCapabilityResolver.getInstance();
