import { ISkill, SkillContext, SkillResult, SkillTelemetry } from '../shared/types';
import { skillCache } from '../shared/SkillCache';

export class SkillExecutor {
  private static instance: SkillExecutor;

  private constructor() {}

  public static getInstance(): SkillExecutor {
    if (!SkillExecutor.instance) {
      SkillExecutor.instance = new SkillExecutor();
    }
    return SkillExecutor.instance;
  }

  public async executeSkill(
    skill: ISkill,
    context: SkillContext,
    params?: any
  ): Promise<SkillResult> {
    const startTime = Date.now();
    const cacheKey = `skill_cache_${skill.id}_${JSON.stringify(params || {})}_${context.userPrompt}`;

    // Check cache if applicable
    if (skill.permissions.read && skillCache.has(cacheKey)) {
      const cachedResult = skillCache.get<SkillResult>(cacheKey);
      if (cachedResult) {
        return {
          ...cachedResult,
          telemetry: {
            executionId: context.executionId,
            skillId: skill.id,
            startTime,
            endTime: Date.now(),
            durationMs: Date.now() - startTime,
            status: 'cached',
          },
        };
      }
    }

    // Permission check
    if (!skill.canExecute(context)) {
      return {
        success: false,
        skillId: skill.id,
        error: `Insufficient permissions to execute skill: ${skill.name}`,
        executionTimeMs: Date.now() - startTime,
      };
    }

    // Validation check
    if (!skill.validate(context, params)) {
      return {
        success: false,
        skillId: skill.id,
        error: `Validation failed for skill: ${skill.name}`,
        executionTimeMs: Date.now() - startTime,
      };
    }

    try {
      const result = await skill.execute(context, params);
      const endTime = Date.now();
      const durationMs = endTime - startTime;

      const telemetry: SkillTelemetry = {
        executionId: context.executionId,
        skillId: skill.id,
        startTime,
        endTime,
        durationMs,
        status: result.success ? 'success' : 'error',
      };

      const finalResult: SkillResult = {
        ...result,
        telemetry,
        executionTimeMs: durationMs,
      };

      // Cache successful read-only results
      if (result.success && !skill.permissions.write && !skill.permissions.delete) {
        skillCache.set(cacheKey, finalResult, 120000); // 2 min
      }

      return finalResult;
    } catch (err: any) {
      const endTime = Date.now();
      return {
        success: false,
        skillId: skill.id,
        error: err?.message || 'An error occurred during skill execution',
        telemetry: {
          executionId: context.executionId,
          skillId: skill.id,
          startTime,
          endTime,
          durationMs: endTime - startTime,
          status: 'error',
          errorDetails: err?.message,
        },
        executionTimeMs: endTime - startTime,
      };
    }
  }
}

export const skillExecutor = SkillExecutor.getInstance();
