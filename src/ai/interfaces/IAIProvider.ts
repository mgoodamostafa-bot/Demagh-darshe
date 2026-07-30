import {
  AIProviderId,
  ProviderConfig,
  AIModel,
  AIRequest,
  AIResponse,
  ConnectionTestResult,
  ProviderHealth,
} from '../types/ai';

export interface IAIProvider {
  readonly id: AIProviderId;
  readonly name: string;

  /**
   * Connect and validate configuration
   */
  connect(config: ProviderConfig): Promise<boolean>;

  /**
   * Disconnect and cleanup resources
   */
  disconnect(): Promise<void>;

  /**
   * Run detailed diagnostic connection test
   */
  test(config: ProviderConfig): Promise<ConnectionTestResult>;

  /**
   * Send chat request and return full response
   */
  chat(request: AIRequest, config: ProviderConfig): Promise<AIResponse>;

  /**
   * Send streaming chat request with chunk callback
   */
  stream(
    request: AIRequest,
    config: ProviderConfig,
    onChunk: (chunk: string) => void
  ): Promise<AIResponse>;

  /**
   * Standard content generation
   */
  generate(request: AIRequest, config: ProviderConfig): Promise<AIResponse>;

  /**
   * Cancel an in-flight request
   */
  cancel(requestId: string): void;

  /**
   * Quick health check
   */
  health(config: ProviderConfig): Promise<ProviderHealth>;

  /**
   * Get models provided by this provider
   */
  getModels(config?: ProviderConfig): Promise<AIModel[]>;
}
