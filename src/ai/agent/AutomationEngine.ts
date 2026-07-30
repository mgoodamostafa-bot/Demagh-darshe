/**
 * AutomationEngine - Proactive OS Intelligence Triggers
 */

import { AgentContextData, AutomationRule } from './types';
import { AgentLogger } from './AgentLogger';

export class AutomationEngine {
  private logger = AgentLogger.getInstance();

  public evaluateRules(context: AgentContextData): AutomationRule[] {
    const rules: AutomationRule[] = [];

    // Rule 1: Approaching Exam Trigger
    if (context.examsCount.upcoming > 0 && context.examsCount.nextExamDays !== undefined) {
      const days = context.examsCount.nextExamDays;
      if (days <= 7) {
        rules.push({
          id: 'auto_exam_prep',
          title: `Upcoming Exam: ${context.examsCount.nextExamTitle || 'Examination'} in ${days} days`,
          description: `You have an exam in ${days} days. Generate an active recall study schedule and diagnostic quiz.`,
          triggerCondition: `Exam in ${days} days (<= 7 days threshold)`,
          isTriggered: true,
          actionPrompt: `Generate exam preparation plan for ${context.examsCount.nextExamTitle} in ${days} days`,
          suggestedPlanGoal: `Accelerated Prep Plan for ${context.examsCount.nextExamTitle}`,
        });
      }
    }

    // Rule 2: Overdue Tasks Bottleneck
    if (context.tasksCount.overdue > 3) {
      rules.push({
        id: 'auto_overdue_clearance',
        title: `Schedule Bottleneck: ${context.tasksCount.overdue} Overdue Tasks`,
        description: `Overdue tasks are accumulating. Re-balance today's queue and clear low-priority items.`,
        triggerCondition: `${context.tasksCount.overdue} overdue tasks (> 3 threshold)`,
        isTriggered: true,
        actionPrompt: `Reschedule my ${context.tasksCount.overdue} overdue tasks to available focus slots`,
        suggestedPlanGoal: `Clear ${context.tasksCount.overdue} Overdue Bottlenecks`,
      });
    }

    // Rule 3: Zero Focus Minutes Today
    if (context.focusMinutesToday === 0 && context.tasksCount.pending > 0) {
      rules.push({
        id: 'auto_focus_boost',
        title: `Zero Focus Recorded Today`,
        description: `Boost productivity by launching a 25-minute Pomodoro focus block now.`,
        triggerCondition: `0 focus minutes with ${context.tasksCount.pending} pending tasks`,
        isTriggered: true,
        actionPrompt: `Schedule a 25 minute focus block for top priority task`,
        suggestedPlanGoal: `Launch Deep Focus Block`,
      });
    }

    this.logger.info('AutomationEngine', `Evaluated ${rules.length} active automation triggers`);
    return rules;
  }
}
