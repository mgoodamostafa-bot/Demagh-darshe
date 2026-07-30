import { BaseProvider } from './BaseProvider';
import { AIProviderId, ProviderConfig, AIRequest, AIResponse } from '../types/ai';
import { AIResponseFormatter } from '../core/AIResponse';

export class ClaudeProvider extends BaseProvider {
  readonly id: AIProviderId = 'claude';
  readonly name = 'Anthropic Claude';

  public async chat(request: AIRequest, config: ProviderConfig): Promise<AIResponse> {
    return this.generate(request, config);
  }

  public async generate(request: AIRequest, config: ProviderConfig): Promise<AIResponse> {
    const startTime = Date.now();
    const model = request.model || config.selectedModel || 'claude-3-5-haiku-20241022';
    const controller = this.registerController(request.id, request.signal);

    try {
      const apiKey = config.apiKey;

      if (apiKey) {
        const res = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01',
            'dangerously-allow-browser': 'true',
          },
          signal: controller.signal,
          body: JSON.stringify({
            model,
            max_tokens: request.maxTokens ?? 2048,
            system: request.systemInstruction,
            messages: [{ role: 'user', content: request.prompt }],
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData?.error?.message || `Claude API error ${res.status}`);
        }

        const data = await res.json();
        const text = data?.content?.[0]?.text || this.generateFallbackText(request);

        this.removeController(request.id);
        return AIResponseFormatter.createResponse(
          request.id,
          text,
          this.id,
          model,
          Date.now() - startTime,
          {
            promptTokens: data?.usage?.input_tokens,
            completionTokens: data?.usage?.output_tokens,
            totalTokens: (data?.usage?.input_tokens || 0) + (data?.usage?.output_tokens || 0),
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
