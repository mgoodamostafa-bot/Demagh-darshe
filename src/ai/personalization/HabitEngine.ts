/**
 * Personal Intelligence Layer - Habit Engine
 * Demagh Darsh Personalization System
 */

import { PositiveHabit } from './AdaptiveModels';
import { PreferenceStorage } from './PreferenceStorage';

export class HabitEngine {
  private storage: PreferenceStorage;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
  }

  public getHabits(): PositiveHabit[] {
    return this.storage.getHabits();
  }

  /**
   * Logs completion of a habit and updates streak counters
   */
  public logHabitCompletion(habitId: string): PositiveHabit | null {
    const habits = this.getHabits();
    const habitIdx = habits.findIndex((h) => h.id === habitId);
    if (habitIdx < 0) return null;

    const todayStr = new Date().toISOString().split('T')[0];
    const habit = habits[habitIdx];

    // Check if already completed today
    const alreadyLogged = habit.lastCompletedAt && habit.lastCompletedAt.startsWith(todayStr);
    if (alreadyLogged) return habit;

    const newStreak = habit.currentStreakDays + 1;
    const bestStreak = Math.max(habit.bestStreakDays, newStreak);
    const completedThisWeek = habit.completedThisWeekCount + 1;

    const updated: PositiveHabit = {
      ...habit,
      currentStreakDays: newStreak,
      bestStreakDays: bestStreak,
      completedThisWeekCount: completedThisWeek,
      lastCompletedAt: new Date().toISOString(),
      historyLog: [
        { date: todayStr, completed: true },
        ...(habit.historyLog || []).slice(0, 30),
      ],
    };

    habits[habitIdx] = updated;
    this.storage.saveHabits(habits);
    return updated;
  }

  /**
   * Evaluates habit streaks based on user activity
   */
  public evaluateHabits(activity: {
    hasPlannedToday?: boolean;
    hasFocusedToday?: boolean;
    hasRevisedToday?: boolean;
  }): PositiveHabit[] {
    if (activity.hasPlannedToday) {
      this.logHabitCompletion('h_daily_planning');
    }
    if (activity.hasFocusedToday) {
      this.logHabitCompletion('h_focus_sessions');
    }
    if (activity.hasRevisedToday) {
      this.logHabitCompletion('h_study_revision');
    }
    return this.getHabits();
  }
}
