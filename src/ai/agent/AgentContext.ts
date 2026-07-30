/**
 * AgentContext - OS State Collector & Context Builder
 */

import { storageService } from '../../services/storage';
import { AgentContextData } from './types';
import { AgentLogger } from './AgentLogger';

export class AgentContext {
  private logger = AgentLogger.getInstance();

  public getOSContext(): AgentContextData {
    const profile = storageService.getProfile();
    const settings = storageService.getSettings();
    const stats = storageService.getStats();
    const tasks = storageService.getTasks();
    const exams = storageService.getExams();
    const projects = storageService.getProjects();
    const focusSessions = storageService.getFocusSessions();

    const todayStr = new Date().toISOString().split('T')[0];

    const pendingTasks = tasks.filter((t) => t.status !== 'completed' && t.status !== 'archived');
    const completedTasks = tasks.filter((t) => t.status === 'completed');
    const overdueTasks = pendingTasks.filter((t) => t.dueDate && t.dueDate < todayStr);

    // Calculate upcoming exam details
    const upcomingExams = exams
      .filter((e) => e.examDate >= todayStr)
      .sort((a, b) => a.examDate.localeCompare(b.examDate));

    let nextExamTitle: string | undefined;
    let nextExamDays: number | undefined;

    if (upcomingExams.length > 0) {
      nextExamTitle = upcomingExams[0].title;
      const examDateMs = new Date(upcomingExams[0].examDate).getTime();
      const todayMs = new Date(todayStr).getTime();
      const diffDays = Math.ceil((examDateMs - todayMs) / (1000 * 60 * 60 * 24));
      nextExamDays = Math.max(0, diffDays);
    }

    const todayFocus = focusSessions
      .filter((s) => s.createdAt.startsWith(todayStr) && s.completed)
      .reduce((sum, s) => sum + (s.actualMinutes || s.durationMinutes || 0), 0);

    const context: AgentContextData = {
      userLanguage: settings.language || 'en',
      activeMode: settings.activeMode || 'personal',
      currentStreak: stats.streakDays || 1,
      totalXP: stats.xp || 0,
      tasksCount: {
        total: tasks.length,
        completed: completedTasks.length,
        pending: pendingTasks.length,
        overdue: overdueTasks.length,
      },
      examsCount: {
        upcoming: upcomingExams.length,
        nextExamTitle,
        nextExamDays,
      },
      projectsCount: {
        active: projects.filter((p) => p.status === 'active' || p.status === 'planning').length,
      },
      focusMinutesToday: todayFocus,
      timestamp: new Date().toISOString(),
    };

    this.logger.debug('AgentContext', 'Fetched OS Context', context);
    return context;
  }
}
