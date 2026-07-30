import { AIResponse, AIProviderId } from '../types/ai';

export class AIResponseFormatter {
  public static createResponse(
    requestId: string,
    text: string,
    provider: AIProviderId,
    model: string,
    latencyMs: number,
    usage?: { promptTokens?: number; completionTokens?: number; totalTokens?: number }
  ): AIResponse {
    return {
      id: `res_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      requestId,
      text,
      provider,
      model,
      usage,
      finishReason: 'stop',
      latencyMs,
      timestamp: Date.now(),
    };
  }
}
