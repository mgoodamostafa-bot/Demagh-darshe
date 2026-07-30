/**
 * ReasoningEngine - Formulates "WHY" Explanations & Risk Evaluations
 */

import { AgentContextData, AgentIntent, ReasoningResult, RiskLevel } from './types';
import { AgentLogger } from './AgentLogger';

export class ReasoningEngine {
  private logger = AgentLogger.getInstance();

  public reason(intent: AgentIntent, context: AgentContextData): ReasoningResult {
    const primary = intent.primaryIntent;
    const entities = intent.extractedEntities;

    let whyRecommendation = '';
    const keyReasons: string[] = [];
    const evidenceData: string[] = [];
    let confidenceScore = intent.confidence;
    const missingInformation: string[] = [];
    let riskLevel: RiskLevel = 'low';
    let mitigation = 'Executed through safe preview and approval workflow.';

    switch (primary) {
      case 'create_exam_plan': {
        const examName = entities.examName || context.examsCount.nextExamTitle || 'Examination';
        const days = entities.daysRemaining || context.examsCount.nextExamDays || 5;

        whyRecommendation = `Structuring an accelerated study schedule for '${examName}' because the target exam is in ${days} days.`;
        keyReasons.push(
          `Exam is approaching in ${days} days requiring active recall & revision intervals.`,
          `Current pending tasks (${context.tasksCount.pending}) need alignment with exam study blocks.`,
          `Focus time today stands at ${context.focusMinutesToday} minutes.`
        );
        evidenceData.push(
          `Exam Date: In ${days} days`,
          `Pending Tasks: ${context.tasksCount.pending}`,
          `Active Streak: ${context.currentStreak} Days`
        );
        if (days <= 3) {
          riskLevel = 'medium';
          mitigation = 'Focus blocks prioritized to prevent burnout.';
        }
        break;
      }

      case 'break_project': {
        const projectTitle = entities.projectTitle || 'New System Project';
        const days = entities.targetDays || 30;

        whyRecommendation = `Decomposing '${projectTitle}' into structured milestones and tasks over ${days} days for optimal completion rate.`;
        keyReasons.push(
          `Breaking large goals into bite-sized tasks reduces cognitive load by 60%.`,
          `Current active projects (${context.projectsCount.active}) allow dedicated capacity for this new workflow.`,
          `Aligns tasks with weekly focus quotas.`
        );
        evidenceData.push(
          `Project Target: ${days} days`,
          `Active Projects: ${context.projectsCount.active}`,
          `Total System XP: ${context.totalXP}`
        );
        break;
      }

      case 'reschedule_today': {
        whyRecommendation = `Re-optimizing today's schedule because ${context.tasksCount.overdue} tasks are overdue and require immediate re-balancing.`;
        keyReasons.push(
          `Overdue items (${context.tasksCount.overdue}) create bottleneck friction.`,
          `Re-prioritizing urgent tasks restores momentum without breaking streak.`,
          `Adjusts focus sessions according to historical completion rates.`
        );
        evidenceData.push(
          `Overdue Tasks Count: ${context.tasksCount.overdue}`,
          `Pending Tasks Count: ${context.tasksCount.pending}`
        );
        riskLevel = 'medium';
        mitigation = 'Original due dates preserved in history snapshot for rollback if needed.';
        break;
      }

      default: {
        whyRecommendation = `Generated optimized workflow based on query '${entities.rawQuery}'.`;
        keyReasons.push(
          `Engine evaluated system context (${context.tasksCount.pending} pending tasks, ${context.currentStreak} day streak).`,
          `Action plan structured according to Demagh Darsh OS execution guidelines.`
        );
        evidenceData.push(
          `Active Mode: ${context.activeMode}`,
          `Current Streak: ${context.currentStreak}`
        );
        break;
      }
    }

    if (confidenceScore < 70) {
      missingInformation.push('Detailed topic list or preferred daily focus time capacity.');
    }

    const result: ReasoningResult = {
      whyRecommendation,
      keyReasons,
      evidenceData,
      confidenceScore,
      missingInformation: missingInformation.length > 0 ? missingInformation : undefined,
      riskAnalysis: {
        level: riskLevel,
        mitigation,
      },
    };

    this.logger.info('ReasoningEngine', 'Reasoning complete', result);
    return result;
  }
}
