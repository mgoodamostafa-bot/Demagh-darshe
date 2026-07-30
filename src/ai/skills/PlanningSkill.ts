import { BaseSkill } from './BaseSkill';
import { SkillContext, SkillResult } from '../shared/types';

export class PlanningSkill extends BaseSkill {
  id = 'planning_skill';
  name = 'Strategic Planning & Roadmap Skill';
  description = 'Creates actionable execution plans, breakdowns, and step-by-step milestones.';
  supportedIntents = ['planning', 'task_breakdown', 'roadmap_generation'];
  requiredContext = ['tasks', 'projects', 'goals'];
  priority = 9;

  async execute(context: SkillContext): Promise<SkillResult> {
    const prompt = `قم بإنشاء خطة تنفيذية استراتيجية واضحة ومقسمة إلى خطوات قابلة للتطبيق بخصوص: "${context.userPrompt}".`;
    const output = await this.callAI(prompt, context);

    return {
      success: true,
      skillId: this.id,
      output,
    };
  }
}
