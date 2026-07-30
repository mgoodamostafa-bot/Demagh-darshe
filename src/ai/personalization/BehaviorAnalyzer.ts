/**
 * Personal Intelligence Layer - Behavior Analyzer
 * Demagh Darsh Personalization System
 */

import { BehavioralObservation } from './AdaptiveModels';
import { PreferenceStorage } from './PreferenceStorage';
import { Task, FocusSession, Subject } from '../../types';

export class BehaviorAnalyzer {
  private storage: PreferenceStorage;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
  }

  public getObservations(): BehavioralObservation[] {
    return this.storage.getObservations();
  }

  /**
   * Analyzes activity data (tasks, focus sessions, subjects) and updates behavioral observations
   */
  public analyzeBehavior(data: {
    tasks?: Task[];
    focusSessions?: FocusSession[];
    subjects?: Subject[];
  }): BehavioralObservation[] {
    const { tasks = [], focusSessions = [], subjects = [] } = data;
    const observations: BehavioralObservation[] = [];
    const now = new Date().toISOString();

    // 1. Analyze focus session peak hours and average focus duration
    if (focusSessions.length > 0) {
      const completedSessions = focusSessions.filter((s) => s.completed);
      const totalMinutes = completedSessions.reduce((acc, s) => acc + (s.durationMinutes || s.actualMinutes || 25), 0);
      const avgMinutes = completedSessions.length > 0 ? Math.round(totalMinutes / completedSessions.length) : 25;

      // Group by hour of day using createdAt
      const hourCounts: Record<number, number> = {};
      completedSessions.forEach((s) => {
        if (s.createdAt) {
          const hour = new Date(s.createdAt).getHours();
          hourCounts[hour] = (hourCounts[hour] || 0) + 1;
        }
      });

      let peakHour = 10;
      let maxCount = 0;
      Object.entries(hourCounts).forEach(([hStr, count]) => {
        if (count > maxCount) {
          maxCount = count;
          peakHour = parseInt(hStr, 10);
        }
      });

      const peakHourFormatted = `${peakHour.toString().padStart(2, '0')}:00`;

      observations.push({
        id: 'obs_avg_focus',
        category: 'focus',
        title: 'Average Focus Session Length',
        description: `Your typical focus session lasts around ${avgMinutes} minutes.`,
        metricValue: `${avgMinutes} mins`,
        confidenceScore: Math.min(1.0, 0.4 + completedSessions.length * 0.1),
        evidenceCount: completedSessions.length,
        lastObservedAt: now,
        isEditable: true,
      });

      observations.push({
        id: 'obs_peak_hour',
        category: 'timing',
        title: 'Most Productive Time Window',
        description: `Highest focus density observed around ${peakHourFormatted}.`,
        metricValue: peakHourFormatted,
        confidenceScore: Math.min(1.0, 0.5 + maxCount * 0.1),
        evidenceCount: maxCount,
        lastObservedAt: now,
        isEditable: true,
      });
    }

    // 2. Analyze task completion speed & most productive day
    if (tasks.length > 0) {
      const completedTasks = tasks.filter((t) => t.status === 'completed');

      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const dayCounts: Record<string, number> = {};

      completedTasks.forEach((t) => {
        if (t.completedAt) {
          const dayName = dayNames[new Date(t.completedAt).getDay()];
          dayCounts[dayName] = (dayCounts[dayName] || 0) + 1;
        }
      });

      let bestDay = 'Monday';
      let maxDayCount = 0;
      Object.entries(dayCounts).forEach(([day, count]) => {
        if (count > maxDayCount) {
          maxDayCount = count;
          bestDay = day;
        }
      });

      if (maxDayCount > 0) {
        observations.push({
          id: 'obs_best_day',
          category: 'completion',
          title: 'Most Productive Day',
          description: `You mark the highest number of tasks complete on ${bestDay}s.`,
          metricValue: bestDay,
          confidenceScore: Math.min(1.0, 0.5 + maxDayCount * 0.1),
          evidenceCount: maxDayCount,
          lastObservedAt: now,
          isEditable: true,
        });
      }

      // Check delayed tasks tag
      const overdueTasks = tasks.filter((t) => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'completed');
      if (overdueTasks.length > 0) {
        const tagCounts: Record<string, number> = {};
        overdueTasks.forEach((t) => {
          const tag = t.tags?.[0] || 'general';
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        });

        let delayedTag = 'general';
        let maxDelayed = 0;
        Object.entries(tagCounts).forEach(([tag, count]) => {
          if (count > maxDelayed) {
            maxDelayed = count;
            delayedTag = tag;
          }
        });

        observations.push({
          id: 'obs_delayed_category',
          category: 'delay',
          title: 'Frequently Postponed Category',
          description: `Tasks with tag "${delayedTag}" tend to take longer to initiate.`,
          metricValue: delayedTag,
          confidenceScore: Math.min(1.0, 0.4 + maxDelayed * 0.15),
          evidenceCount: maxDelayed,
          lastObservedAt: now,
          isEditable: true,
        });
      }
    }

    // 3. Preferred Study Subjects
    if (subjects.length > 0) {
      const topSubject = subjects[0];
      if (topSubject) {
        observations.push({
          id: 'obs_top_subject',
          category: 'subject',
          title: 'Top Priority Study Subject',
          description: `Active engagement detected for ${topSubject.name}.`,
          metricValue: topSubject.name,
          confidenceScore: 0.8,
          evidenceCount: 1,
          lastObservedAt: now,
          isEditable: true,
        });
      }
    }

    // Merge new observations with existing manually edited ones
    const existing = this.storage.getObservations();
    const map = new Map<string, BehavioralObservation>();
    existing.forEach((o) => map.set(o.id, o));
    observations.forEach((o) => map.set(o.id, o));

    const updatedList = Array.from(map.values());
    this.storage.saveObservations(updatedList);
    return updatedList;
  }
}
