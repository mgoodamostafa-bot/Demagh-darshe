import { AIContextData } from '../types/ai';

export class AIContextManager {
  private currentContext: AIContextData = {};

  public setContext(context: AIContextData): void {
    this.currentContext = { ...context };
  }

  public updateContext(partial: Partial<AIContextData>): void {
    this.currentContext = { ...this.currentContext, ...partial };
  }

  public getContext(): AIContextData {
    return { ...this.currentContext };
  }

  public clear(): void {
    this.currentContext = {};
  }
}

export const aiContextManager = new AIContextManager();
