import { storageService } from '../../services/storage';
import { SharedAppDataContext } from '../shared/types';

export class ContextBuilder {
  private static instance: ContextBuilder;

  private constructor() {}

  public static getInstance(): ContextBuilder {
    if (!ContextBuilder.instance) {
      ContextBuilder.instance = new ContextBuilder();
    }
    return ContextBuilder.instance;
  }

  public buildContext(extraMeta?: Record<string, any>): SharedAppDataContext {
    const tasks = storageService.getTasks();
    const projects = storageService.getProjects();
    const subjects = storageService.getSubjects();
    const assignments = storageService.getAssignments();
    const exams = storageService.getExams();
    const notes = storageService.getNotes ? storageService.getNotes() : [];
    const profile = storageService.getProfile();
    const settings = storageService.getSettings ? storageService.getSettings() : { language: 'ar' as const, theme: 'dark' as const };
    const focusSessions = storageService.getFocusSessions();
    const achievements = storageService.getAchievements();

    return {
      tasks,
      projects,
      goals: [],
      subjects,
      assignments,
      exams,
      notes,
      secondBrainNodes: notes,
      knowledgeGraph: { nodesCount: notes.length + subjects.length + tasks.length },
      resources: [],
      aiMemory: [],
      calendar: [],
      focusSessions,
      analytics: {
        totalTasks: tasks.length,
        completedTasks: tasks.filter((t) => t.status === 'completed').length,
        totalSubjects: subjects.length,
        totalExams: exams.length,
      },
      settings: { ...profile, ...settings },
      language: settings.language === 'en' ? 'en' : 'ar',
      theme: settings.theme || 'dark',
      permissions: ['read', 'write', 'ai', 'knowledge', 'search', 'planning'],
      currentScreen: extraMeta?.activeModule || 'dashboard',
      selectedItem: extraMeta?.activeItem || null,
      activeWorkspace: extraMeta?.activeWorkspace || 'default',
      ...extraMeta,
    };
  }

  public formatPromptContext(context: SharedAppDataContext): string {
    const parts: string[] = [];

    parts.push(`[System Context - Demagh Darsh Personal AI OS]`);
    parts.push(`Language: ${context.language === 'ar' ? 'Arabic (العربية)' : 'English'}`);
    parts.push(`Current Screen/Module: ${context.currentScreen}`);

    if (context.tasks && context.tasks.length > 0) {
      const pendingTasks = context.tasks.filter((t) => t.status !== 'completed').slice(0, 5);
      parts.push(`Active Tasks (${pendingTasks.length}): ${pendingTasks.map((t) => t.title).join(', ')}`);
    }

    if (context.subjects && context.subjects.length > 0) {
      parts.push(`Study Subjects (${context.subjects.length}): ${context.subjects.map((s) => s.name).join(', ')}`);
    }

    if (context.exams && context.exams.length > 0) {
      parts.push(`Upcoming Exams (${context.exams.length}): ${context.exams.map((e) => e.title).join(', ')}`);
    }

    if (context.notes && context.notes.length > 0) {
      parts.push(`Recent Second Brain Notes (${Math.min(context.notes.length, 3)}): ${context.notes.slice(0, 3).map((n: any) => n.title).join(', ')}`);
    }

    if (context.selectedItem) {
      parts.push(`Selected Item Data: ${JSON.stringify(context.selectedItem)}`);
    }

    return `\n\n--- Shared Intelligence Context ---\n${parts.join('\n')}\n--- End Context ---\n`;
  }
}

export const contextBuilder = ContextBuilder.getInstance();
