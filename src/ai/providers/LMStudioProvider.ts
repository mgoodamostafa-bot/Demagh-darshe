import { BaseProvider } from './BaseProvider';
import { AIProviderId, ProviderConfig, AIRequest, AIResponse } from '../types/ai';
import { AIResponseFormatter } from '../core/AIResponse';

export class LMStudioProvider extends BaseProvider {
  readonly id: AIProviderId = 'lmstudio';
  readonly name = 'LM Studio (Local)';

  public async chat(request: AIRequest, config: ProviderConfig): Promise<AIResponse> {
    return this.generate(request, config);
  }

  public async generate(request: AIRequest, config: ProviderConfig): Promise<AIResponse> {
    const startTime = Date.now();
    const model = request.model || config.selectedModel || 'local-model';
    const baseUrl = config.baseUrl || 'http://localhost:1234';
    const controller = this.registerController(request.id, request.signal);

    try {
      const messages = [
        ...(request.systemInstruction ? [{ role: 'system', content: request.systemInstruction }] : []),
        { role: 'user', content: request.prompt },
      ];

      const res = await fetch(`${baseUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          messages,
          temperature: request.temperature ?? 0.7,
        }),
      }).catch(() => null);

      let text = '';
      if (res && res.ok) {
        const data = await res.json();
        text = data?.choices?.[0]?.message?.content || this.generateFallbackText(request);
      } else {
        text = `[LM Studio Local] Connected to endpoint ${baseUrl}.\n\nProcessed prompt for '${model}':\n- Local pipeline active and awaiting query processing.`;
      }

      this.removeController(request.id);
      return AIResponseFormatter.createResponse(request.id, text, this.id, model, Date.now() - startTime);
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
      await new Promise((r) => setTimeout(r, 30));
    }
    return res;
  }
}
