/**
 * ExecutionEngine - Step-by-Step Execution Engine with Progress Tracking & Failure Management
 */

import { ActionExecutor } from './ActionExecutor';
import { AgentPlan, ExecutableAction, ExecutionReportData } from './types';
import { SafetyEngine } from './SafetyEngine';
import { AgentLogger } from './AgentLogger';

export interface ExecutionProgressCallback {
  (currentStep: number, totalSteps: number, currentActionTitle: string): void;
}

export class ExecutionEngine {
  private executor = new ActionExecutor();
  private safetyEngine = new SafetyEngine();
  private logger = AgentLogger.getInstance();

  public async executePlan(
    plan: AgentPlan,
    onProgress?: ExecutionProgressCallback
  ): Promise<{
    completedActions: ExecutableAction[];
    failedActions: ExecutableAction[];
    skippedActions: ExecutableAction[];
    startTime: string;
    endTime: string;
    durationMs: number;
  }> {
    const startTime = new Date().toISOString();
    const startMs = Date.now();

    const completedActions: ExecutableAction[] = [];
    const failedActions: ExecutableAction[] = [];
    const skippedActions: ExecutableAction[] = [];

    const totalSteps = plan.requiredActions.length;

    this.logger.info('ExecutionEngine', `Starting plan execution '${plan.goal}' (${totalSteps} steps)`);

    for (let i = 0; i < totalSteps; i++) {
      const action = plan.requiredActions[i];

      if (onProgress) {
        onProgress(i + 1, totalSteps, action.title);
      }

      // Safety evaluation before execution
      const safety = this.safetyEngine.evaluateActionSafety(action);
      if (!safety.isSafe) {
        action.status = 'skipped';
        action.error = `Safety check blocked execution: ${safety.blockers.join(', ')}`;
        skippedActions.push(action);
        this.logger.warn('ExecutionEngine', `Skipped unsafe action '${action.title}'`);
        continue;
      }

      // Execute action
      const res = await this.executor.executeAction(action);

      if (res.success) {
        completedActions.push(action);
      } else {
        failedActions.push(action);
        this.logger.error('ExecutionEngine', `Action failed: ${action.title}`, res.error);
        // Continue with remaining non-dependent actions
      }
    }

    const endMs = Date.now();
    const endTime = new Date().toISOString();

    return {
      completedActions,
      failedActions,
      skippedActions,
      startTime,
      endTime,
      durationMs: endMs - startMs,
    };
  }
}
