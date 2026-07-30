/**
 * SafetyEngine - Enterprise Data Protection & Hazard Prevention
 */

import { ExecutableAction, RiskLevel } from './types';
import { AgentLogger } from './AgentLogger';

export interface SafetyCheckResult {
  isSafe: boolean;
  warnings: string[];
  blockers: string[];
  requiresExplicitConfirmation: boolean;
}

export class SafetyEngine {
  private logger = AgentLogger.getInstance();

  public evaluateActionSafety(action: ExecutableAction): SafetyCheckResult {
    const warnings: string[] = [];
    const blockers: string[] = [];
    let requiresExplicitConfirmation = false;

    // Rule 1: High risk or destructive actions require explicit confirmation
    if (action.riskLevel === 'high' || action.type === 'delete_task' || action.type === 'archive_item') {
      requiresExplicitConfirmation = true;
      warnings.push(`Action '${action.title}' alters or removes system data.`);
    }

    // Rule 2: Payload validation
    if (!action.payload || Object.keys(action.payload).length === 0) {
      blockers.push(`Action '${action.title}' has empty payload parameters.`);
    }

    // Rule 3: Task title safety
    if (action.type === 'create_task' && (!action.payload.title || action.payload.title.trim() === '')) {
      blockers.push('Task creation requires a non-empty title.');
    }

    const isSafe = blockers.length === 0;

    const result: SafetyCheckResult = {
      isSafe,
      warnings,
      blockers,
      requiresExplicitConfirmation,
    };

    if (!isSafe) {
      this.logger.warn('SafetyEngine', `Safety checks failed for action '${action.title}'`, result);
    } else {
      this.logger.debug('SafetyEngine', `Safety checks passed for action '${action.title}'`);
    }

    return result;
  }

  public evaluateActionListSafety(actions: ExecutableAction[]): SafetyCheckResult {
    const allWarnings: string[] = [];
    const allBlockers: string[] = [];
    let requiresExplicitConfirmation = false;

    const taskTitles = new Set<string>();

    for (const action of actions) {
      const singleRes = this.evaluateActionSafety(action);
      allWarnings.push(...singleRes.warnings);
      allBlockers.push(...singleRes.blockers);
      if (singleRes.requiresExplicitConfirmation) {
        requiresExplicitConfirmation = true;
      }

      // Check for duplicate creation in single run
      if (action.type === 'create_task' && action.payload.title) {
        const cleanTitle = action.payload.title.toLowerCase().trim();
        if (taskTitles.has(cleanTitle)) {
          allWarnings.push(`Duplicate task creation detected in batch: '${action.payload.title}'.`);
        }
        taskTitles.add(cleanTitle);
      }
    }

    return {
      isSafe: allBlockers.length === 0,
      warnings: Array.from(new Set(allWarnings)),
      blockers: Array.from(new Set(allBlockers)),
      requiresExplicitConfirmation,
    };
  }
}
