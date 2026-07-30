import { providerManager } from './ProviderManager';
import { aiSettingsStorage } from '../storage/AISettingsStorage';
import { promptEngine } from '../services/PromptEngine';
import { contextEngine } from '../services/ContextEngine';
import { memoryEngine } from '../services/MemoryEngine';
import { streamingEngine } from '../services/StreamingEngine';
import { aiContextManager } from './AIContext';
import {
  AIRequest,
  AIResponse,
  AISettings,
  ConnectionTestResult,
  AIProviderId,
  AIContextData,
} from '../types/ai';

export class AIEngine {
  private static instance: AIEngine;

  private constructor() {}

  public static getInstance(): AIEngine {
    if (!AIEngine.instance) {
      AIEngine.instance = new AIEngine();
    }
    return AIEngine.instance;
  }

  /**
   * Primary entry point for AI generation across all features
   */
  public async execute(
    promptOrRequest: string | Partial<AIRequest>,
    appContext?: AIContextData
  ): Promise<AIResponse> {
    const settings = aiSettingsStorage.getSettings();

    let request: AIRequest;
    if (typeof promptOrRequest === 'string') {
      request = {
        id: `req_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        prompt: promptOrRequest,
      };
    } else {
      request = {
        id: promptOrRequest.id || `req_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        prompt: promptOrRequest.prompt || '',
        ...promptOrRequest,
      };
    }

    // Apply template interpolation if templateId provided
    if (request.templateId) {
      const { systemPrompt, userPrompt } = promptEngine.renderPrompt(
        request.templateId,
        request.templateParams || {},
        settings.preferredLanguage === 'ar' ? 'ar' : 'en'
      );
      request.systemInstruction = request.systemInstruction
        ? `${request.systemInstruction}\n${systemPrompt}`
        : systemPrompt;
      request.prompt = userPrompt;
    }

    // Append default system prompt if none set
    if (!request.systemInstruction) {
      request.systemInstruction = settings.systemPrompt;
    }

    // Inject App Context
    const effectiveContext = appContext || request.context || aiContextManager.getContext();
    const contextPrompt = contextEngine.formatContextPrompt(effectiveContext);
    if (contextPrompt) {
      request.prompt += contextPrompt;
    }

    // Apply settings defaults
    request.temperature = request.temperature ?? settings.temperature;
    request.topP = request.topP ?? settings.topP;
    request.maxTokens = request.maxTokens ?? settings.maxTokens;

    return providerManager.executeRequest(request, settings);
  }

  /**
   * Primary streaming entry point for live AI output
   */
  public async executeStream(
    promptOrRequest: string | Partial<AIRequest>,
    onChunk: (chunk: string) => void,
    appContext?: AIContextData
  ): Promise<AIResponse> {
    const settings = aiSettingsStorage.getSettings();

    let request: AIRequest;
    if (typeof promptOrRequest === 'string') {
      request = {
        id: `req_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        prompt: promptOrRequest,
      };
    } else {
      request = {
        id: promptOrRequest.id || `req_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        prompt: promptOrRequest.prompt || '',
        ...promptOrRequest,
      };
    }

    if (request.templateId) {
      const { systemPrompt, userPrompt } = promptEngine.renderPrompt(
        request.templateId,
        request.templateParams || {},
        settings.preferredLanguage === 'ar' ? 'ar' : 'en'
      );
      request.systemInstruction = request.systemInstruction
        ? `${request.systemInstruction}\n${systemPrompt}`
        : systemPrompt;
      request.prompt = userPrompt;
    }

    if (!request.systemInstruction) {
      request.systemInstruction = settings.systemPrompt;
    }

    const effectiveContext = appContext || request.context || aiContextManager.getContext();
    const contextPrompt = contextEngine.formatContextPrompt(effectiveContext);
    if (contextPrompt) {
      request.prompt += contextPrompt;
    }

    request.temperature = request.temperature ?? settings.temperature;
    request.topP = request.topP ?? settings.topP;
    request.maxTokens = request.maxTokens ?? settings.maxTokens;

    const controller = streamingEngine.createController(request.id);
    request.signal = controller.signal;

    try {
      const result = await providerManager.executeRequest(request, settings, onChunk);
      streamingEngine.removeController(request.id);
      return result;
    } catch (e) {
      streamingEngine.removeController(request.id);
      throw e;
    }
  }

  /**
   * Diagnostic connection test facade
   */
  public async testConnection(providerId?: AIProviderId): Promise<ConnectionTestResult> {
    const settings = aiSettingsStorage.getSettings();
    const targetProvider = providerId || settings.activeProvider;
    const config = settings.providerConfigs[targetProvider];

    return providerManager.testProvider(targetProvider, config);
  }

  public cancel(requestId: string): void {
    streamingEngine.cancel(requestId);
  }
}

export const aiEngine = AIEngine.getInstance();
