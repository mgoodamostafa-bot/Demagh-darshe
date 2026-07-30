import { ISkill, SkillContext, SkillResult, PipelineConfig } from '../shared/types';
import { skillExecutor } from './SkillExecutor';
import { skillRegistry } from '../registry/SkillRegistry';

export class SkillPipeline {
  private config: PipelineConfig;

  constructor(config: PipelineConfig) {
    this.config = config;
  }

  public async execute(context: SkillContext): Promise<Record<string, SkillResult>> {
    const results: Record<string, SkillResult> = {};

    if (this.config.mode === 'parallel') {
      const promises = this.config.steps.map(async (step) => {
        const skill = skillRegistry.getSkill(step.skillId);
        if (!skill) {
          return {
            skillId: step.skillId,
            result: {
              success: false,
              skillId: step.skillId,
              error: `Skill ${step.skillId} not registered`,
            },
          };
        }
        const res = await skillExecutor.executeSkill(skill, context, step.params);
        return { skillId: step.skillId, result: res };
      });

      const resList = await Promise.all(promises);
      for (const item of resList) {
        results[item.skillId] = item.result;
      }
      return results;
    }

    // Sequential / Conditional Pipeline
    for (const step of this.config.steps) {
      if (step.condition && !step.condition(context, results)) {
        continue;
      }

      const skill = skillRegistry.getSkill(step.skillId);
      if (!skill) {
        results[step.skillId] = {
          success: false,
          skillId: step.skillId,
          error: `Skill ${step.skillId} not registered`,
        };
        if (this.config.rollbackOnFailure) break;
        continue;
      }

      let attempts = 0;
      const maxAttempts = (this.config.retryCount || 0) + 1;
      let res: SkillResult | null = null;

      while (attempts < maxAttempts) {
        attempts++;
        res = await skillExecutor.executeSkill(skill, context, step.params);
        if (res.success) break;
      }

      if (res) {
        results[step.skillId] = res;
        if (!res.success && this.config.rollbackOnFailure) {
          console.warn(`[SkillPipeline] Rolling back execution due to failure in skill ${step.skillId}`);
          break;
        }
      }
    }

    return results;
  }
}
