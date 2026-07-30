/**
 * Personal Intelligence Layer - Adaptive Planner
 * Demagh Darsh Personalization System
 */

import { PreferenceStorage } from './PreferenceStorage';
import { Task, Exam, Subject } from '../../types';

export interface PlanAdaptiveContext {
  planningStyle: string;
  focusBlockDurationMinutes: number;
  breakDurationMinutes: number;
  preferredWorkWindow: string;
  peakHour: number;
  explanationReason: string;
}

export interface AdaptiveDailyPlanItem {
  id: string;
  timeSlot: string;
  title: string;
  type: 'focus' | 'break' | 'review' | 'task';
  durationMinutes: number;
  reasoning: string;
}

export class AdaptivePlanner {
  private storage: PreferenceStorage;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
  }

  /**
   * Generates plan adaptation context based on user profile and focus analyzer data
   */
  public getAdaptiveContext(): PlanAdaptiveContext {
    const prefs = this.storage.getPreferences();
    const focusMetrics = this.storage.getFocusMetrics();

    const blockDuration = focusMetrics.bestSessionLengthMinutes || prefs.preferredFocusDurationMinutes || 25;
    const breakDuration = prefs.preferredBreakDurationMinutes || 5;
    const peakHour = focusMetrics.peakFocusHour || 10;
    const peakFormatted = `${peakHour.toString().padStart(2, '0')}:00`;

    return {
      planningStyle: prefs.planningStyle,
      focusBlockDurationMinutes: blockDuration,
      breakDurationMinutes: breakDuration,
      preferredWorkWindow: `${prefs.preferredWorkHoursStart} - ${prefs.preferredWorkHoursEnd}`,
      peakHour,
      explanationReason: `Plan adapted to your preferred ${blockDuration}-min focus sessions, placing intensive tasks around your ${peakFormatted} peak efficiency window.`,
    };
  }

  /**
   * Generates a personalized daily schedule based on tasks and focus profile
   */
  public generatePersonalizedDailyPlan(tasks: Task[] = []): {
    items: AdaptiveDailyPlanItem[];
    whyAdapted: string;
  } {
    const ctx = this.getAdaptiveContext();
    const items: AdaptiveDailyPlanItem[] = [];

    let currentHour = ctx.peakHour > 0 ? ctx.peakHour : 9;
    let currentMin = 0;

    const formatSlot = (h: number, m: number, dur: number) => {
      const endTotal = h * 60 + m + dur;
      const endH = Math.floor(endTotal / 60) % 24;
      const endM = endTotal % 60;
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')} - ${endH.toString().padStart(2, '0')}:${endM.toString().padStart(2, '0')}`;
    };

    const pendingTasks = tasks.filter((t) => t.status !== 'completed').slice(0, 4);

    if (pendingTasks.length === 0) {
      items.push({
        id: 'plan_1',
        timeSlot: formatSlot(currentHour, currentMin, ctx.focusBlockDurationMinutes),
        title: 'Morning Deep Focus Sprint',
        type: 'focus',
        durationMinutes: ctx.focusBlockDurationMinutes,
        reasoning: `Scheduled at ${ctx.peakHour}:00 matching your highest focus productivity window.`,
      });
      items.push({
        id: 'plan_2',
        timeSlot: formatSlot(currentHour, ctx.focusBlockDurationMinutes, ctx.breakDurationMinutes),
        title: 'Mindful Recovery Break',
        type: 'break',
        durationMinutes: ctx.breakDurationMinutes,
        reasoning: `Customized ${ctx.breakDurationMinutes}-minute rest period to sustain energy.`,
      });
    } else {
      pendingTasks.forEach((t, idx) => {
        const slotStr = formatSlot(currentHour, currentMin, ctx.focusBlockDurationMinutes);
        items.push({
          id: `plan_${t.id}_${idx}`,
          timeSlot: slotStr,
          title: t.title,
          type: 'task',
          durationMinutes: ctx.focusBlockDurationMinutes,
          reasoning: idx === 0
            ? `Placed at your peak focus window (${ctx.peakHour}:00) to maximize task momentum.`
            : `Segmented into a clean ${ctx.focusBlockDurationMinutes}-minute work block per your profile.`,
        });

        // Advance time
        currentMin += ctx.focusBlockDurationMinutes;
        if (currentMin >= 60) {
          currentHour += Math.floor(currentMin / 60);
          currentMin %= 60;
        }

        // Add break
        items.push({
          id: `break_${idx}`,
          timeSlot: formatSlot(currentHour, currentMin, ctx.breakDurationMinutes),
          title: 'Recovery Break',
          type: 'break',
          durationMinutes: ctx.breakDurationMinutes,
          reasoning: `${ctx.breakDurationMinutes}m break interval tailored to prevent cognitive overload.`,
        });

        currentMin += ctx.breakDurationMinutes;
        if (currentMin >= 60) {
          currentHour += Math.floor(currentMin / 60);
          currentMin %= 60;
        }
      });
    }

    return {
      items,
      whyAdapted: ctx.explanationReason,
    };
  }
}
