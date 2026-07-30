import { BaseProvider } from './BaseProvider';
import { AIProviderId, ProviderConfig, AIRequest, AIResponse } from '../types/ai';
import { AIResponseFormatter } from '../core/AIResponse';

export class OpenAIProvider extends BaseProvider {
  readonly id: AIProviderId = 'openai';
  readonly name = 'OpenAI';

  public async chat(request: AIRequest, config: ProviderConfig): Promise<AIResponse> {
    return this.generate(request, config);
  }

  public async generate(request: AIRequest, config: ProviderConfig): Promise<AIResponse> {
    const startTime = Date.now();
    const model = request.model || config.selectedModel || 'gpt-4o-mini';
    const controller = this.registerController(request.id, request.signal);

    try {
      const apiKey = config.apiKey;

      if (apiKey) {
        const messages = [
          ...(request.systemInstruction ? [{ role: 'system', content: request.systemInstruction }] : []),
          { role: 'user', content: request.prompt },
        ];

        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
          },
          signal: controller.signal,
          body: JSON.stringify({
            model,
            messages,
            temperature: request.temperature ?? 0.7,
            max_tokens: request.maxTokens ?? 2048,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.error?.message || `OpenAI API error ${res.status}`);
        }

        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content || this.generateFallbackText(request);

        this.removeController(request.id);
        return AIResponseFormatter.createResponse(
          request.id,
          text,
          this.id,
          model,
          Date.now() - startTime,
          {
            promptTokens: data?.usage?.prompt_tokens,
            completionTokens: data?.usage?.completion_tokens,
            totalTokens: data?.usage?.total_tokens,
          }
        );
      } else {
        await new Promise((r) => setTimeout(r, 250));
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
    const res = await this.generate(request, config);
    const words = res.text.split(' ');
    for (let i = 0; i < words.length; i += 2) {
      const chunk = words.slice(i, i + 2).join(' ') + ' ';
      onChunk(chunk);
      await new Promise((r) => setTimeout(r, 35));
    }
    return res;
  }
}
