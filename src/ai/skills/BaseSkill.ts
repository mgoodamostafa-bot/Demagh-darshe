import { ISkill, SkillContext, SkillPermissions, SkillResult, SkillMetadata } from '../shared/types';
import { aiEngine } from '../core/AIEngine';

export abstract class BaseSkill implements ISkill {
  abstract id: string;
  abstract name: string;
  abstract description: string;
  abstract supportedIntents: string[];
  abstract requiredContext: string[];
  abstract priority: number;

  permissions: SkillPermissions = {
    read: true,
    write: true,
    delete: false,
    import: false,
    export: false,
    ai: true,
    knowledge: true,
    search: true,
    planning: true,
    execution: true,
  };

  dependencies: string[] = [];

  metadata?: SkillMetadata;

  public validate(context: SkillContext, params?: any): boolean {
    return !!context.userPrompt && context.userPrompt.trim().length > 0;
  }

  public canExecute(context: SkillContext): boolean {
    return true;
  }

  public estimateCost(params?: any): number {
    return 1;
  }

  protected async callAI(prompt: string, context: SkillContext, systemPrompt?: string): Promise<string> {
    const sys = systemPrompt || `أنت مهتم بمهارة ${this.name} في Demagh Darsh Personal OS. قدم إجابة مفيدة ودقيقة جداً.`;
    if (context.onChunk) {
      const res = await aiEngine.executeStream(
        { prompt, systemInstruction: sys },
        context.onChunk,
        context.appData
      );
      return res.text || '';
    } else {
      const res = await aiEngine.execute({ prompt, systemInstruction: sys }, context.appData);
      return res.text || '';
    }
  }

  abstract execute(context: SkillContext, params?: any): Promise<SkillResult>;
}
