import { ISkill, SkillContext, PipelineConfig, PipelineStep } from '../shared/types';

export interface ExecutionPlan {
  id: string;
  intent: string;
  skillsToExecute: string[];
  pipelineConfig: PipelineConfig;
  estimatedCost: number;
}

export class ExecutionPlanner {
  private static instance: ExecutionPlanner;

  private constructor() {}

  public static getInstance(): ExecutionPlanner {
    if (!ExecutionPlanner.instance) {
      ExecutionPlanner.instance = new ExecutionPlanner();
    }
    return ExecutionPlanner.instance;
  }

  public createPlan(
    intent: string,
    requestedSkillIds: string[],
    availableSkillsMap: Map<string, ISkill>,
    context: SkillContext
  ): ExecutionPlan {
    // Resolve dependency graph
    const resolvedSkillIds: string[] = [];
    const visited = new Set<string>();

    const resolveDependencies = (skillId: string) => {
      if (visited.has(skillId)) return;
      visited.add(skillId);

      const skill = availableSkillsMap.get(skillId);
      if (skill) {
        if (skill.dependencies && skill.dependencies.length > 0) {
          for (const depId of skill.dependencies) {
            resolveDependencies(depId);
          }
        }
        resolvedSkillIds.push(skillId);
      }
    };

    for (const skillId of requestedSkillIds) {
      resolveDependencies(skillId);
    }

    // Sort by priority if applicable
    resolvedSkillIds.sort((a, b) => {
      const skillA = availableSkillsMap.get(a);
      const skillB = availableSkillsMap.get(b);
      return (skillB?.priority || 0) - (skillA?.priority || 0);
    });

    const steps: PipelineStep[] = resolvedSkillIds.map((id) => ({
      skillId: id,
      params: context.params,
    }));

    let estimatedCost = 0;
    for (const id of resolvedSkillIds) {
      const s = availableSkillsMap.get(id);
      if (s) {
        estimatedCost += s.estimateCost(context.params);
      }
    }

    return {
      id: `plan_${Date.now()}`,
      intent,
      skillsToExecute: resolvedSkillIds,
      pipelineConfig: {
        mode: resolvedSkillIds.length > 1 ? 'sequential' : 'sequential',
        steps,
        timeoutMs: 30000,
        rollbackOnFailure: false,
      },
      estimatedCost,
    };
  }
}

export const executionPlanner = ExecutionPlanner.getInstance();
