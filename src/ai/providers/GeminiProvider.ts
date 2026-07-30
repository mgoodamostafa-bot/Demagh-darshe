import { BaseProvider } from './BaseProvider';
import { AIProviderId, ProviderConfig, AIRequest, AIResponse } from '../types/ai';
import { AIResponseFormatter } from '../core/AIResponse';
import { AIError } from '../core/AIError';

export class GeminiProvider extends BaseProvider {
  readonly id: AIProviderId = 'gemini';
  readonly name = 'Google Gemini';

  public async chat(request: AIRequest, config: ProviderConfig): Promise<AIResponse> {
    return this.generate(request, config);
  }

  public async generate(request: AIRequest, config: ProviderConfig): Promise<AIResponse> {
    const startTime = Date.now();
    const model = request.model || config.selectedModel || 'gemini-3.6-flash';
    const controller = this.registerController(request.id, request.signal);

    try {
      const apiKey = config.apiKey;

      // If user provided a custom key, call Google Gemini REST API directly or via server route
      if (apiKey) {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

        const contents = [
          ...(request.systemInstruction
            ? [{ role: 'user', parts: [{ text: `System Instruction: ${request.systemInstruction}` }] }]
            : []),
          { role: 'user', parts: [{ text: request.prompt }] },
        ];

        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: controller.signal,
          body: JSON.stringify({
            contents,
            generationConfig: {
              temperature: request.temperature ?? 0.7,
              topP: request.topP ?? 0.9,
              maxOutputTokens: request.maxTokens ?? 2048,
            },
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.error?.message || `Gemini API returned status ${res.status}`);
        }

        const data = await res.json();
        const text =
          data?.candidates?.[0]?.content?.parts?.[0]?.text || this.generateFallbackText(request);

        this.removeController(request.id);
        return AIResponseFormatter.createResponse(
          request.id,
          text,
          this.id,
          model,
          Date.now() - startTime,
          {
            promptTokens: data?.usageMetadata?.promptTokenCount || 0,
            completionTokens: data?.usageMetadata?.candidatesTokenCount || 0,
            totalTokens: data?.usageMetadata?.totalTokenCount || 0,
          }
        );
      } else {
        // Fallback demo response if no key provided yet
        await new Promise((r) => setTimeout(r, 300));
        const text = this.generateFallbackText(request);
        this.removeController(request.id);
        return AIResponseFormatter.createResponse(request.id, text, this.id, model, Date.now() - startTime);
      }
    } catch (err: any) {
      this.removeController(request.id);
      throw this.handleCommonErrors(err);
    }
  }

  public async stream(
    request: AIRequest,
    config: ProviderConfig,
    onChunk: (chunk: string) => void
  ): Promise<AIResponse> {
    const startTime = Date.now();
    const model = request.model || config.selectedModel || 'gemini-3.6-flash';

    try {
      const response = await this.generate(request, config);
      const fullText = response.text;

      // Simulate smooth streaming chunks
      const words = fullText.split(' ');
      for (let i = 0; i < words.length; i += 2) {
        if (request.signal?.aborted) {
          throw AIError.create('CANCELLED', this.id);
        }
        const chunk = words.slice(i, i + 2).join(' ') + ' ';
        onChunk(chunk);
        await new Promise((r) => setTimeout(r, 40));
      }

      return response;
    } catch (err: any) {
      throw this.handleCommonErrors(err);
    }
  }
}
