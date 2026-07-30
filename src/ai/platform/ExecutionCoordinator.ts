import { skillRegistry } from '../registry/SkillRegistry';
import { toolRegistry, toolExecutor, toolPermissionManager } from './ToolRegistry';
import { skillPlanner, ExecutionPlan, PlannedStep } from './SkillPlanner';
import { modelCapabilityResolver } from './ModelCapabilityResolver';
import { costEstimator } from './CostEstimator';
import { telemetryEngine } from './TelemetryEngine';
import { SkillSandbox } from './SkillSandbox';
import { aiEngine } from '../core/AIEngine';

export interface CoordinatorRequest {
  prompt: string;
  userPermissions?: string[];
  extraMeta?: Record<string, any>;
  onChunk?: (chunk: string) => void;
}

export interface CoordinatorResponse {
  plan: ExecutionPlan;
  finalAnswer: string;
  toolResults: Record<string, any>;
  telemetryId: string;
  durationMs: number;
}

export class ExecutionCoordinator {
  private static instance: ExecutionCoordinator;

  private constructor() {}

  public static getInstance(): ExecutionCoordinator {
    if (!ExecutionCoordinator.instance) {
      ExecutionCoordinator.instance = new ExecutionCoordinator();
    }
    return ExecutionCoordinator.instance;
  }

  /**
   * Main entry point to plan, secure, sandbox and execute user prompts
   */
  public async coordinate(req: CoordinatorRequest): Promise<CoordinatorResponse> {
    const startTime = Date.now();
    const permissions = req.userPermissions || ['*']; // Full capabilities by default

    // 1. Generate multi-skill dynamic execution plan
    const plan = skillPlanner.plan(req.prompt);

    const toolResults: Record<string, any> = {};
    let aggregatedSkillOutputs: string[] = [];

    // 2. Loop through plan steps
    for (const step of plan.steps) {
      step.status = 'running';

      if (step.type === 'tool') {
        // Run as a Tool call with security checks
        if (!toolPermissionManager.hasPermission(step.targetId, permissions)) {
          step.status = 'failed';
          toolResults[step.targetId] = { success: false, error: 'Unauthorized: Permission Denied for this tool.' };
          telemetryEngine.logEvent({
            type: 'tool',
            targetId: step.targetId,
            status: 'failure',
            durationMs: 0,
            error: 'Permission Denied',
          });
          continue;
        }

        try {
          const res = await toolExecutor.executeTool(step.targetId, step.params, req.extraMeta);
          toolResults[step.targetId] = res;
          step.status = 'completed';

          telemetryEngine.logEvent({
            type: 'tool',
            targetId: step.targetId,
            status: 'success',
            durationMs: 50,
          });
        } catch (err: any) {
          step.status = 'failed';
          toolResults[step.targetId] = { success: false, error: err?.message };

          telemetryEngine.logEvent({
            type: 'tool',
            targetId: step.targetId,
            status: 'failure',
            durationMs: 50,
            error: err?.message,
          });
        }
      } else {
        // Run as a Skill call inside our Sandbox isolation container
        const skill = skillRegistry.getSkill(step.targetId);
        if (!skill) {
          step.status = 'failed';
          continue;
        }

        const modelRes = modelCapabilityResolver.resolveModel(step.capabilities);
        const estimates = costEstimator.estimate(req.prompt, modelRes.complexity);

        const sandboxRes = await SkillSandbox.executeSafe(step.targetId, async () => {
          // Construct prompt + optional tool output context
          let finalPrompt = req.prompt;
          if (Object.keys(toolResults).length > 0) {
            finalPrompt += `\n\n[معلومات إضافية من أدوات النظام]:\n${JSON.stringify(toolResults)}`;
          }

          // Execute via direct streaming/regular completion inside core AI engine
          if (req.onChunk) {
            const aiRes = await aiEngine.executeStream(
              {
                prompt: finalPrompt,
                systemInstruction: `أنت مهارة ${skill.name}. استخدم الإمكانيات التالية: ${step.capabilities.join(', ')}.\nالإرشاد النموذجي: ${modelRes.reason}`,
              },
              req.onChunk,
              req.extraMeta
            );
            return { success: true, skillId: skill.id, output: aiRes.text };
          } else {
            const aiRes = await aiEngine.execute(
              {
                prompt: finalPrompt,
                systemInstruction: `أنت مهارة ${skill.name}. استخدم الإمكانيات التالية: ${step.capabilities.join(', ')}.\nالإرشاد النموذجي: ${modelRes.reason}`,
              },
              req.extraMeta
            );
            return { success: true, skillId: skill.id, output: aiRes.text };
          }
        });

        if (sandboxRes.success && sandboxRes.output) {
          aggregatedSkillOutputs.push(sandboxRes.output);
          step.status = 'completed';

          telemetryEngine.logEvent({
            type: 'skill',
            targetId: step.targetId,
            status: 'success',
            durationMs: Date.now() - startTime,
            inputTokens: estimates.inputTokens,
            outputTokens: estimates.outputTokens,
            modelId: modelRes.modelId,
            provider: modelRes.provider,
          });
        } else {
          step.status = 'failed';
          telemetryEngine.logEvent({
            type: 'skill',
            targetId: step.targetId,
            status: 'failure',
            durationMs: Date.now() - startTime,
            error: sandboxRes.error,
          });
        }
      }
    }

    // 3. Output aggregation
    let finalAnswer = aggregatedSkillOutputs.join('\n\n');
    if (!finalAnswer) {
      finalAnswer = "اكتملت أدوات النظام بنجاح للتأثير على البيانات.";
    }

    const durationMs = Date.now() - startTime;

    telemetryEngine.logEvent({
      type: 'orchestration',
      targetId: 'execution_coordinator',
      status: 'success',
      durationMs,
    });

    return {
      plan,
      finalAnswer,
      toolResults,
      telemetryId: `tel_${Date.now()}`,
      durationMs,
    };
  }
}

export const executionCoordinator = ExecutionCoordinator.getInstance();
export const skillLoader = {
  loadSkillManifests(): string[] {
    return skillRegistry.getAllSkills().map((s) => s.id);
  },
};
