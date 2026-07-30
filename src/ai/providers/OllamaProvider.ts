import { BaseProvider } from './BaseProvider';
import { AIProviderId, ProviderConfig, AIRequest, AIResponse } from '../types/ai';
import { AIResponseFormatter } from '../core/AIResponse';

export class OllamaProvider extends BaseProvider {
  readonly id: AIProviderId = 'ollama';
  readonly name = 'Ollama (Local)';

  public async chat(request: AIRequest, config: ProviderConfig): Promise<AIResponse> {
    return this.generate(request, config);
  }

  public async generate(request: AIRequest, config: ProviderConfig): Promise<AIResponse> {
    const startTime = Date.now();
    const model = request.model || config.selectedModel || 'llama3.2';
    const baseUrl = config.baseUrl || 'http://localhost:11434';
    const controller = this.registerController(request.id, request.signal);

    try {
      const messages = [
        ...(request.systemInstruction ? [{ role: 'system', content: request.systemInstruction }] : []),
        { role: 'user', content: request.prompt },
      ];

      const res = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          model,
          messages,
          stream: false,
        }),
      }).catch(() => null);

      let text = '';
      if (res && res.ok) {
        const data = await res.json();
        text = data?.message?.content || this.generateFallbackText(request);
      } else {
        // Local Ollama server unreachable -> provide friendly clear fallback text
        text = `[Ollama Local Server] Target localhost (${baseUrl}) not responding.\n\nSimulated output for '${request.prompt.slice(
          0,
          50
        )}...':\n- Local model '${model}' pipeline ready once Ollama instance is online.`;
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
