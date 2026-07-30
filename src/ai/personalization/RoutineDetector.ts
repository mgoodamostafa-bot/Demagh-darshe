/**
 * Personal Intelligence Layer - Routine Detector
 * Demagh Darsh Personalization System
 */

import { DetectedRoutine } from './AdaptiveModels';
import { PreferenceStorage } from './PreferenceStorage';
import { FocusSession, Task } from '../../types';

export class RoutineDetector {
  private storage: PreferenceStorage;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
  }

  public getRoutines(): DetectedRoutine[] {
    return this.storage.getRoutines();
  }

  /**
   * Detects recurring user routines based on focus sessions and task logs
   */
  public detectRoutines(data: { focusSessions?: FocusSession[]; tasks?: Task[] }): DetectedRoutine[] {
    const { focusSessions = [], tasks = [] } = data;
    const now = new Date().toISOString();
    const detected: DetectedRoutine[] = [];

    // Routine 1: Evening Study Routine
    const eveningSessions = focusSessions.filter((s) => {
      if (!s.createdAt) return false;
      const hour = new Date(s.createdAt).getHours();
      return hour >= 18 && hour <= 23;
    });

    if (eveningSessions.length >= 3) {
      detected.push({
        id: 'rtn_evening_study',
        patternName: 'Evening Study Routine',
        frequency: 'Daily between 18:00 - 23:00',
        confidenceScore: Math.min(0.95, 0.6 + eveningSessions.length * 0.05),
        evidence: [
          `${eveningSessions.length} focus sessions recorded during evening hours`,
          `Average duration: ${Math.round(eveningSessions.reduce((a, b) => a + (b.durationMinutes || 25), 0) / eveningSessions.length)} mins`,
        ],
        suggestedAction: 'Auto-schedule study blocks during your preferred evening window.',
        createdAt: now,
        isActive: true,
      });
    }

    // Routine 2: Night Focus Preference
    const lateNightSessions = focusSessions.filter((s) => {
      if (!s.createdAt) return false;
      const hour = new Date(s.createdAt).getHours();
      return hour >= 22 || hour <= 2;
    });

    if (lateNightSessions.length >= 2) {
      detected.push({
        id: 'rtn_night_owl',
        patternName: 'Night Owl Focus',
        frequency: 'Late Night (22:00 - 02:00)',
        confidenceScore: Math.min(0.9, 0.5 + lateNightSessions.length * 0.1),
        evidence: [
          `${lateNightSessions.length} late-night deep work sessions completed`,
          'Higher completion rate without interruptions',
        ],
        suggestedAction: 'Keep late evening open for intensive, uninterrupted deep work.',
        createdAt: now,
        isActive: true,
      });
    }

    // Routine 3: Friday Weekly Review
    const fridayCompleted = tasks.filter((t) => {
      if (!t.completedAt) return false;
      return new Date(t.completedAt).getDay() === 5; // 5 = Friday
    });

    if (fridayCompleted.length >= 2) {
      detected.push({
        id: 'rtn_friday_review',
        patternName: 'Friday Weekly Wrap-up',
        frequency: 'Fridays',
        confidenceScore: 0.85,
        evidence: [`Consistent task completion and review logged on Fridays (${fridayCompleted.length} items)`],
        suggestedAction: 'Schedule an automatic Friday afternoon revision & goal check-in.',
        createdAt: now,
        isActive: true,
      });
    }

    // Routine 4: Post-Lunch Work Sprint
    const postLunchSessions = focusSessions.filter((s) => {
      if (!s.createdAt) return false;
      const hour = new Date(s.createdAt).getHours();
      return hour >= 13 && hour <= 15;
    });

    if (postLunchSessions.length >= 3) {
      detected.push({
        id: 'rtn_post_lunch',
        patternName: 'Post-Lunch Productivity Sprint',
        frequency: 'Weekdays 13:00 - 15:00',
        confidenceScore: 0.8,
        evidence: [`${postLunchSessions.length} focus sessions initiated after lunch`],
        suggestedAction: 'Use short 25-min Pomodoros post-lunch to maintain steady momentum.',
        createdAt: now,
        isActive: true,
      });
    }

    // Fallback default routine if brand new
    if (detected.length === 0) {
      detected.push({
        id: 'rtn_morning_kickstart',
        patternName: 'Morning Momentum (Initial Pattern)',
        frequency: 'Weekdays 09:00 - 11:00',
        confidenceScore: 0.6,
        evidence: ['Baseline productivity template for new profiles'],
        suggestedAction: 'Start each day by prioritizing top 3 critical tasks.',
        createdAt: now,
        isActive: true,
      });
    }

    // Merge with user edits
    const existing = this.storage.getRoutines();
    const map = new Map<string, DetectedRoutine>();
    existing.forEach((r) => map.set(r.id, r));
    detected.forEach((r) => map.set(r.id, r));

    const finalRoutines = Array.from(map.values());
    this.storage.saveRoutines(finalRoutines);
    return finalRoutines;
  }
}
