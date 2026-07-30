/**
 * Personal Intelligence Layer - Schedule Analyzer
 * Demagh Darsh Personalization System
 */

import { PreferenceStorage } from './PreferenceStorage';
import { Task, Exam, StudyPlan } from '../../types';

export interface ScheduleLoad {
  date: string;
  taskCount: number;
  estimatedMinutes: number;
  loadLevel: 'light' | 'moderate' | 'heavy' | 'overloaded';
}

export class ScheduleAnalyzer {
  private storage: PreferenceStorage;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
  }

  /**
   * Analyzes load distribution across dates for tasks, exams, and study plans
   */
  public analyzeScheduleLoad(data: { tasks?: Task[]; exams?: Exam[]; studyPlans?: StudyPlan[] }): ScheduleLoad[] {
    const { tasks = [], exams = [] } = data;
    const dateMap = new Map<string, { count: number; minutes: number }>();

    // Process tasks
    tasks.forEach((t) => {
      const dateKey = t.dueDate || new Date().toISOString().split('T')[0];
      const est = t.estimatedMinutes || 30;
      const current = dateMap.get(dateKey) || { count: 0, minutes: 0 };
      dateMap.set(dateKey, { count: current.count + 1, minutes: current.minutes + est });
    });

    // Process exams (each exam counts as high load on exam day)
    exams.forEach((e) => {
      const dateKey = e.examDate || new Date().toISOString().split('T')[0];
      const current = dateMap.get(dateKey) || { count: 0, minutes: 0 };
      dateMap.set(dateKey, { count: current.count + 1, minutes: current.minutes + 180 });
    });

    const result: ScheduleLoad[] = [];
    dateMap.forEach((val, dateKey) => {
      let loadLevel: 'light' | 'moderate' | 'heavy' | 'overloaded' = 'light';
      if (val.minutes > 240 || val.count > 8) loadLevel = 'overloaded';
      else if (val.minutes > 150 || val.count > 5) loadLevel = 'heavy';
      else if (val.minutes > 60 || val.count > 2) loadLevel = 'moderate';

      result.push({
        date: dateKey,
        taskCount: val.count,
        estimatedMinutes: val.minutes,
        loadLevel,
      });
    });

    return result.sort((a, b) => a.date.localeCompare(b.date));
  }
}
