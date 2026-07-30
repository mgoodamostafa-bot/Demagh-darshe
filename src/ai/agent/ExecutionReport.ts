/**
 * ExecutionReport - Generates Post-Mortem Audit & Execution Summary
 */

import { ExecutableAction, ExecutionReportData, AgentPlan } from './types';
import { AgentLogger } from './AgentLogger';

export class ExecutionReport {
  private logger = AgentLogger.getInstance();

  public generateReport(
    plan: AgentPlan,
    executionResult: {
      completedActions: ExecutableAction[];
      failedActions: ExecutableAction[];
      skippedActions: ExecutableAction[];
      startTime: string;
      endTime: string;
      durationMs: number;
    }
  ): ExecutionReportData {
    const { completedActions, failedActions, skippedActions, startTime, endTime, durationMs } = executionResult;

    const totalActions = plan.requiredActions.length;
    const isSuccess = failedActions.length === 0;

    const warnings: string[] = [];
    const recommendations: string[] = [];

    if (failedActions.length > 0) {
      warnings.push(`${failedActions.length} out of ${totalActions} actions encountered errors during execution.`);
      recommendations.push('Review system logs or retry failed action items individually.');
    }

    if (completedActions.length > 0) {
      recommendations.push('Check your updated Dashboard or Student Workspaces to review newly created items.');
      recommendations.push('Start a deep focus block to execute on your newly scheduled priorities.');
    }

    let nextSuggestedAction = 'Launch a 25-minute Pomodoro focus session to maintain momentum.';
    if (plan.riskLevel === 'high') {
      nextSuggestedAction = 'Verify newly created entities and verify backup snapshots if needed.';
    }

    const report: ExecutionReportData = {
      id: `rep_${Date.now()}`,
      planId: plan.id,
      goal: plan.goal,
      startTime,
      endTime,
      durationMs,
      totalActions,
      completedActions,
      failedActions,
      skippedActions,
      warnings,
      recommendations,
      nextSuggestedAction,
      success: isSuccess,
    };

    this.logger.info('ExecutionReport', `Generated execution report for '${plan.goal}'`, report);
    return report;
  }
}
