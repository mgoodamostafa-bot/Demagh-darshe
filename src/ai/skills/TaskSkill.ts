import { BaseSkill } from './BaseSkill';
import { SkillContext, SkillResult } from '../shared/types';
import { storageService } from '../../services/storage';

export class TaskSkill extends BaseSkill {
  id = 'task_skill';
  name = 'Task Management & Action Skill';
  description = 'Manages tasks, organizes inbox, sets priorities, and generates actionable task items.';
  supportedIntents = ['task_management', 'create_task', 'organize_tasks'];
  requiredContext = ['tasks'];
  priority = 9;

  async execute(context: SkillContext): Promise<SkillResult> {
    const prompt = `حلل المهام واقترح أفضل ترتيب لتنفيذ: "${context.userPrompt}". المهام الحالية: ${context.appData.tasks?.length || 0} مهمة.`;
    const output = await this.callAI(prompt, context);

    return {
      success: true,
      skillId: this.id,
      output,
    };
  }
}
