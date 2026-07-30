/**
 * Personal Intelligence Layer - Focus Analyzer
 * Demagh Darsh Personalization System
 */

import { FocusMetrics } from './AdaptiveModels';
import { PreferenceStorage } from './PreferenceStorage';
import { FocusSession } from '../../types';

export class FocusAnalyzer {
  private storage: PreferenceStorage;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
  }

  public getMetrics(): FocusMetrics {
    return this.storage.getFocusMetrics();
  }

  /**
   * Analyzes focus sessions list to compute aggregate focus metrics & recovery patterns
   */
  public analyzeFocusSessions(sessions: FocusSession[]): FocusMetrics {
    if (!sessions || sessions.length === 0) {
      return this.getMetrics();
    }

    const completed = sessions.filter((s) => s.completed);
    const interrupted = sessions.filter((s) => !s.completed || (s.actualMinutes && s.actualMinutes < (s.durationMinutes || 25) * 0.5));

    const totalMinutes = completed.reduce((acc, s) => acc + (s.actualMinutes || s.durationMinutes || 25), 0);
    const avgDuration = completed.length > 0 ? Math.round(totalMinutes / completed.length) : 25;

    // Determine best session length based on completed sessions
    const lengthFrequency: Record<number, number> = {};
    completed.forEach((s) => {
      const len = s.durationMinutes || 25;
      lengthFrequency[len] = (lengthFrequency[len] || 0) + 1;
    });

    let bestLength = 25;
    let maxFreq = 0;
    Object.entries(lengthFrequency).forEach(([lenStr, freq]) => {
      if (freq > maxFreq) {
        maxFreq = freq;
        bestLength = parseInt(lenStr, 10);
      }
    });

    // Interruption rate
    const totalSessions = sessions.length;
    const interruptionRate = totalSessions > 0 ? Math.round((interrupted.length / totalSessions) * 100) : 0;

    // Deep work frequency per week (sessions >= 45 min)
    const deepWorkSessions = completed.filter((s) => (s.durationMinutes || s.actualMinutes || 0) >= 45);
    const deepWorkPerWeek = Math.max(1, Math.round(deepWorkSessions.length / 2));

    // Peak hour calculation using createdAt
    const hourCounts: Record<number, number> = {};
    completed.forEach((s) => {
      if (s.createdAt) {
        const hour = new Date(s.createdAt).getHours();
        hourCounts[hour] = (hourCounts[hour] || 0) + 1;
      }
    });

    let peakHour = 10;
    let maxHourCount = 0;
    Object.entries(hourCounts).forEach(([hStr, cnt]) => {
      if (cnt > maxHourCount) {
        maxHourCount = cnt;
        peakHour = parseInt(hStr, 10);
      }
    });

    const metrics: FocusMetrics = {
      totalSessionsCount: totalSessions,
      totalFocusMinutes: totalMinutes,
      averageDurationMinutes: avgDuration,
      bestSessionLengthMinutes: bestLength,
      interruptionRatePercentage: interruptionRate,
      deepWorkFrequencyPerWeek: deepWorkPerWeek,
      averageRecoveryTimeMinutes: interruptionRate > 30 ? 10 : 5,
      peakFocusHour: peakHour,
      lastUpdated: new Date().toISOString(),
    };

    this.storage.saveFocusMetrics(metrics);
    return metrics;
  }
}
