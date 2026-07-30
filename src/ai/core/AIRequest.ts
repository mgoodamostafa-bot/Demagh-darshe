import { AIRequest, AIProviderId, AIContextData } from '../types/ai';

export class AIRequestBuilder {
  private req: AIRequest;

  constructor(prompt: string) {
    this.req = {
      id: `req_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      prompt,
    };
  }

  public setSystemInstruction(sys: string): this {
    this.req.systemInstruction = sys;
    return this;
  }

  public setProvider(provider: AIProviderId): this {
    this.req.provider = provider;
    return this;
  }

  public setModel(model: string): this {
    this.req.model = model;
    return this;
  }

  public setTemperature(temp: number): this {
    this.req.temperature = temp;
    return this;
  }

  public setMaxTokens(max: number): this {
    this.req.maxTokens = max;
    return this;
  }

  public setContext(context: AIContextData): this {
    this.req.context = context;
    return this;
  }

  public setStream(stream: boolean): this {
    this.req.stream = stream;
    return this;
  }

  public setSignal(signal: AbortSignal): this {
    this.req.signal = signal;
    return this;
  }

  public build(): AIRequest {
    return { ...this.req };
  }
}
