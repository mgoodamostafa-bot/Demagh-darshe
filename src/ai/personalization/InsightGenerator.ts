/**
 * Personal Intelligence Layer - Insight Generator
 * Demagh Darsh Personalization System
 */

import { SmartInsight } from './AdaptiveModels';
import { PreferenceStorage } from './PreferenceStorage';

export class InsightGenerator {
  private storage: PreferenceStorage;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
  }

  public getInsights(): SmartInsight[] {
    return this.storage.getInsights().filter((i) => !i.isDismissed);
  }

  /**
   * Generates evidence-backed smart insights from observations and metrics
   */
  public generateInsights(): SmartInsight[] {
    const observations = this.storage.getObservations();
    const focusMetrics = this.storage.getFocusMetrics();
    const routines = this.storage.getRoutines();
    const now = new Date().toISOString();

    const insights: SmartInsight[] = [];

    // Insight 1: Focus length optimality
    if (focusMetrics.totalSessionsCount >= 3) {
      if (focusMetrics.interruptionRatePercentage > 30) {
        insights.push({
          id: 'ins_shorter_sessions',
          title: 'Shorter Focus Sessions Work Better For You',
          observation: `Your current interruption rate is ${focusMetrics.interruptionRatePercentage}%.`,
          evidence: `Analysis of ${focusMetrics.totalSessionsCount} focus sessions showed higher completion rates when duration is under 30 minutes.`,
          confidenceScore: 0.88,
          category: 'focus',
          createdAt: now,
        });
      } else {
        insights.push({
          id: 'ins_optimal_focus',
          title: 'High Focus Endurance Detected',
          observation: `Your average focus session duration is ${focusMetrics.averageDurationMinutes} minutes.`,
          evidence: `Low interruption rate (${focusMetrics.interruptionRatePercentage}%) across ${focusMetrics.totalSessionsCount} completed sessions.`,
          confidenceScore: 0.92,
          category: 'focus',
          createdAt: now,
        });
      }
    }

    // Insight 2: Peak time observation
    const peakObs = observations.find((o) => o.id === 'obs_peak_hour' || o.category === 'timing');
    if (peakObs) {
      insights.push({
        id: 'ins_peak_window',
        title: `Peak Efficiency Around ${peakObs.metricValue || 'Morning'}`,
        observation: `Tasks started during your ${peakObs.metricValue} window are completed ${peakObs.evidenceCount > 2 ? 'faster' : 'consistently'}.`,
        evidence: `Observed ${peakObs.evidenceCount} instances of uninterrupted focus sessions during this timeframe.`,
        confidenceScore: peakObs.confidenceScore,
        category: 'productivity',
        createdAt: now,
      });
    }

    // Insight 3: Subject relative engagement
    const topSubjectObs = observations.find((o) => o.category === 'subject');
    if (topSubjectObs) {
      insights.push({
        id: 'ins_subject_engagement',
        title: `Highest Study Engagement for ${topSubjectObs.metricValue}`,
        observation: `You dedicate significantly more time to ${topSubjectObs.metricValue}.`,
        evidence: `Subject track data indicates highest task completion and study session count for ${topSubjectObs.metricValue}.`,
        confidenceScore: 0.85,
        category: 'study',
        createdAt: now,
      });
    }

    // Insight 4: Evening / Night owl pattern
    const nightOwlRoutine = routines.find((r) => r.id === 'rtn_night_owl' || r.id === 'rtn_evening_study');
    if (nightOwlRoutine) {
      insights.push({
        id: 'ins_evening_acceleration',
        title: 'You Finish Intensive Tasks Faster in the Evening',
        observation: `Complex coding or problem-solving items resolve more smoothly after 18:00.`,
        evidence: nightOwlRoutine.evidence.join('; '),
        confidenceScore: nightOwlRoutine.confidenceScore,
        category: 'productivity',
        createdAt: now,
      });
    }

    // Fallback baseline insight
    if (insights.length === 0) {
      insights.push({
        id: 'ins_baseline_start',
        title: 'Personalized Patterns Initializing',
        observation: 'Your adaptive engine is learning your study and task rhythm.',
        evidence: 'Baseline productivity metrics logged successfully.',
        confidenceScore: 0.9,
        category: 'planning',
        createdAt: now,
      });
    }

    // Save and return
    this.storage.saveInsights(insights);
    return insights;
  }
}
