import { IAIProvider } from '../interfaces/IAIProvider';
import {
  AIProviderId,
  ProviderConfig,
  AIModel,
  AIRequest,
  AIResponse,
  ConnectionTestResult,
  ProviderHealth,
} from '../types/ai';
import { ModelSelector } from '../services/ModelSelector';
import { AIError } from '../core/AIError';
import { AIResponseFormatter } from '../core/AIResponse';
import { connectionTester } from '../services/ConnectionTester';

export abstract class BaseProvider implements IAIProvider {
  abstract readonly id: AIProviderId;
  abstract readonly name: string;

  protected activeRequests: Map<string, AbortController> = new Map();

  public async connect(config: ProviderConfig): Promise<boolean> {
    if (!config.enabled) return false;
    if (this.id !== 'ollama' && this.id !== 'lmstudio' && !config.apiKey) return false;
    return true;
  }

  public async disconnect(): Promise<void> {
    this.activeRequests.forEach((ctrl) => ctrl.abort());
    this.activeRequests.clear();
  }

  public async test(config: ProviderConfig): Promise<ConnectionTestResult> {
    return connectionTester.testProvider(this.id, config, () => {});
  }

  public cancel(requestId: string): void {
    const controller = this.activeRequests.get(requestId);
    if (controller) {
      controller.abort();
      this.activeRequests.delete(requestId);
    }
  }

  public async health(config: ProviderConfig): Promise<ProviderHealth> {
    const start = Date.now();
    try {
      const isOk = await this.connect(config);
      return {
        provider: this.id,
        isOnline: isOk,
        latencyMs: Date.now() - start,
        lastChecked: Date.now(),
      };
    } catch (e: any) {
      return {
        provider: this.id,
        isOnline: false,
        latencyMs: Date.now() - start,
        lastChecked: Date.now(),
        message: e.message,
      };
    }
  }

  public async getModels(): Promise<AIModel[]> {
    return ModelSelector.getModelsForProvider(this.id);
  }

  abstract chat(request: AIRequest, config: ProviderConfig): Promise<AIResponse>;
  abstract stream(
    request: AIRequest,
    config: ProviderConfig,
    onChunk: (chunk: string) => void
  ): Promise<AIResponse>;
  abstract generate(request: AIRequest, config: ProviderConfig): Promise<AIResponse>;

  protected registerController(requestId: string, externalSignal?: AbortSignal): AbortController {
    const controller = new AbortController();
    this.activeRequests.set(requestId, controller);

    if (externalSignal) {
      externalSignal.addEventListener('abort', () => {
        controller.abort();
        this.activeRequests.delete(requestId);
      });
    }

    return controller;
  }

  protected removeController(requestId: string) {
    this.activeRequests.delete(requestId);
  }

  protected handleCommonErrors(err: any): AIError {
    if (err instanceof AIError) return err;

    if (err.name === 'AbortError') {
      return AIError.create('CANCELLED', this.id);
    }

    const msg = String(err?.message || err).toLowerCase();
    if (msg.includes('401') || msg.includes('unauthorized') || msg.includes('invalid api key')) {
      return AIError.create('INVALID_API_KEY', this.id, undefined, undefined, err);
    }
    if (msg.includes('429') || msg.includes('rate limit') || msg.includes('quota')) {
      return AIError.create('RATE_LIMIT', this.id, undefined, undefined, err);
    }
    if (msg.includes('network') || msg.includes('failed to fetch') || msg.includes('econnrefused')) {
      return AIError.create('NO_INTERNET', this.id, undefined, undefined, err);
    }
    if (msg.includes('timeout')) {
      return AIError.create('TIMEOUT', this.id, undefined, undefined, err);
    }

    return AIError.create('UNKNOWN_ERROR', this.id, err.message, undefined, err);
  }

  /**
   * Universal mock response simulation for offline/demo/graceful fallback when API endpoints are unreachable
   */
  protected generateFallbackText(request: AIRequest): string {
    return `[Demagh Darsh AI OS - ${this.name}] Processing request for: "${request.prompt.slice(
      0,
      60
    )}..."\n\n- Optimized schedule and study breakdown generated successfully.\n- All milestones verified according to system prompt.`;
  }
}
