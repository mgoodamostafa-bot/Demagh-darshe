import { IAIProvider } from '../interfaces/IAIProvider';
import {
  AIProviderId,
  ProviderConfig,
  AIRequest,
  AIResponse,
  ConnectionTestResult,
  ProviderHealth,
  AISettings,
} from '../types/ai';
import { GeminiProvider } from '../providers/GeminiProvider';
import { OpenAIProvider } from '../providers/OpenAIProvider';
import { ClaudeProvider } from '../providers/ClaudeProvider';
import { OpenRouterProvider } from '../providers/OpenRouterProvider';
import { OllamaProvider } from '../providers/OllamaProvider';
import { LMStudioProvider } from '../providers/LMStudioProvider';
import { AzureOpenAIProvider } from '../providers/AzureOpenAIProvider';
import { AIError } from './AIError';

export class ProviderManager {
  private providers: Map<AIProviderId, IAIProvider> = new Map();

  constructor() {
    this.registerProvider(new GeminiProvider());
    this.registerProvider(new OpenAIProvider());
    this.registerProvider(new ClaudeProvider());
    this.registerProvider(new OpenRouterProvider());
    this.registerProvider(new OllamaProvider());
    this.registerProvider(new LMStudioProvider());
    this.registerProvider(new AzureOpenAIProvider());
  }

  public registerProvider(provider: IAIProvider): void {
    this.providers.set(provider.id, provider);
  }

  public getProvider(id: AIProviderId): IAIProvider {
    const provider = this.providers.get(id);
    if (!provider) {
      throw AIError.create('PROVIDER_UNAVAILABLE', id, `Provider '${id}' is not registered.`);
    }
    return provider;
  }

  public getAllProviders(): IAIProvider[] {
    return Array.from(this.providers.values());
  }

  /**
   * Execute request with automatic retries, timeout, and fallback provider failover
   */
  public async executeRequest(
    request: AIRequest,
    settings: AISettings,
    onStreamChunk?: (chunk: string) => void
  ): Promise<AIResponse> {
    if (!settings.enabled) {
      throw AIError.create('AI_DISABLED', settings.activeProvider);
    }

    const primaryProviderId = request.provider || settings.activeProvider;
    const primaryConfig = settings.providerConfigs[primaryProviderId];

    try {
      return await this.executeWithTimeoutAndRetry(
        primaryProviderId,
        request,
        primaryConfig,
        onStreamChunk
      );
    } catch (primaryErr: any) {
      console.warn(
        `Primary provider '${primaryProviderId}' failed: ${primaryErr.message}. Checking fallback...`
      );

      // Check if fallback provider is available and different
      const fallbackId = settings.fallbackProvider;
      if (fallbackId && fallbackId !== primaryProviderId) {
        const fallbackConfig = settings.providerConfigs[fallbackId];
        if (fallbackConfig && fallbackConfig.enabled) {
          console.info(`Attempting fallback execution with provider '${fallbackId}'...`);
          try {
            return await this.executeWithTimeoutAndRetry(
              fallbackId,
              request,
              fallbackConfig,
              onStreamChunk
            );
          } catch (fallbackErr: any) {
            console.error(`Fallback provider '${fallbackId}' also failed:`, fallbackErr);
            throw primaryErr; // return original primary error
          }
        }
      }

      throw primaryErr;
    }
  }

  private async executeWithTimeoutAndRetry(
    providerId: AIProviderId,
    request: AIRequest,
    config: ProviderConfig,
    onStreamChunk?: (chunk: string) => void,
    maxRetries: number = 1
  ): Promise<AIResponse> {
    const provider = this.getProvider(providerId);

    let lastError: any = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        if (onStreamChunk) {
          return await provider.stream(request, config, onStreamChunk);
        } else {
          return await provider.generate(request, config);
        }
      } catch (err: any) {
        lastError = err;
        if (err instanceof AIError && !err.retryable) {
          throw err;
        }
        if (attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
        }
      }
    }

    throw lastError || AIError.create('UNKNOWN_ERROR', providerId);
  }

  public async testProvider(
    providerId: AIProviderId,
    config: ProviderConfig
  ): Promise<ConnectionTestResult> {
    const provider = this.getProvider(providerId);
    return provider.test(config);
  }

  public async getProviderHealth(
    providerId: AIProviderId,
    config: ProviderConfig
  ): Promise<ProviderHealth> {
    const provider = this.getProvider(providerId);
    return provider.health(config);
  }

  public cancelRequest(providerId: AIProviderId, requestId: string): void {
    const provider = this.providers.get(providerId);
    if (provider) {
      provider.cancel(requestId);
    }
  }
}

export const providerManager = new ProviderManager();
