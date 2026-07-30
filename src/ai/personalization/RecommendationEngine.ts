/**
 * Personal Intelligence Layer - Recommendation Engine
 * Demagh Darsh Personalization System
 */

import { AdaptiveRecommendation } from './AdaptiveModels';
import { PreferenceStorage } from './PreferenceStorage';

export class RecommendationEngine {
  private storage: PreferenceStorage;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
  }

  public getRecommendations(): AdaptiveRecommendation[] {
    return this.storage.getRecommendations().filter((r) => r.status === 'pending');
  }

  /**
   * Generates actionable adaptive recommendations with explicit reasoning and confidence score
   */
  public generateRecommendations(): AdaptiveRecommendation[] {
    const prefs = this.storage.getPreferences();
    const focusMetrics = this.storage.getFocusMetrics();
    const observations = this.storage.getObservations();
    const routines = this.storage.getRoutines();
    const now = new Date().toISOString();

    const recs: AdaptiveRecommendation[] = [];

    // Recommendation 1: Adjust break duration if interruption is high
    if (focusMetrics.interruptionRatePercentage > 25 && prefs.preferredBreakDurationMinutes < 10) {
      recs.push({
        id: 'rec_increase_break',
        title: 'Increase Break Duration to 10 Minutes',
        reasoning: 'Giving your mind a slightly longer recovery window reduces fatigue and cuts session interruption rate.',
        evidenceUsed: `Interruption rate is ${focusMetrics.interruptionRatePercentage}% with current ${prefs.preferredBreakDurationMinutes}-minute breaks.`,
        confidenceScore: 0.89,
        actionType: 'break',
        actionPayload: { suggestedBreakMinutes: 10 },
        whatChanged: 'Adjusted recommended Pomodoro break length from 5m to 10m.',
        createdAt: now,
        status: 'pending',
      });
    }

    // Recommendation 2: Move difficult work to peak evening window
    const peakObs = observations.find((o) => o.category === 'timing');
    if (peakObs && peakObs.metricValue) {
      recs.push({
        id: 'rec_shift_peak_work',
        title: `Align Deep Work with Your ${peakObs.metricValue} Peak`,
        reasoning: `You complete high-priority tasks with higher efficiency around ${peakObs.metricValue}.`,
        evidenceUsed: `Observed ${peakObs.evidenceCount} uninterrupted focus logs around ${peakObs.metricValue}.`,
        confidenceScore: 0.86,
        actionType: 'schedule',
        actionPayload: { targetWindow: peakObs.metricValue },
        whatChanged: `Suggested shifting difficult coding and study tasks to ${peakObs.metricValue}.`,
        createdAt: now,
        status: 'pending',
      });
    }

    // Recommendation 3: Pre-exam revision reminder
    recs.push({
      id: 'rec_spaced_revision',
      title: 'Schedule a 15-Minute Spaced Revision Today',
      reasoning: 'Reviewing recent study topics within 48 hours boosts memory retention by over 60%.',
      evidenceUsed: 'Spaced repetition research and active study plan log.',
      confidenceScore: 0.94,
      actionType: 'review',
      actionPayload: { durationMinutes: 15 },
      whatChanged: 'Added high-yield short revision slot to daily planner.',
      createdAt: now,
      status: 'pending',
    });

    // Merge with existing
    const existingMap = new Map<string, AdaptiveRecommendation>();
    this.storage.getRecommendations().forEach((r) => existingMap.set(r.id, r));
    recs.forEach((r) => {
      if (!existingMap.has(r.id)) {
        existingMap.set(r.id, r);
      }
    });

    const list = Array.from(existingMap.values());
    this.storage.saveRecommendations(list);
    return list.filter((r) => r.status === 'pending');
  }

  public updateStatus(id: string, status: 'accepted' | 'declined' | 'dismissed'): void {
    this.storage.updateRecommendationStatus(id, status);
  }
}
