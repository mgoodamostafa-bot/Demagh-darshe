import { AIContextData } from '../types/ai';

export class ContextEngine {
  /**
   * Summarize application state into an optimized context prompt string.
   * Keeps token count small by sending only essential information.
   */
  public formatContextPrompt(context?: AIContextData, maxItems: number = 5): string {
    if (!context) return '';

    const parts: string[] = [];

    if (context.currentScreen) {
      parts.push(`Current Active View: ${context.currentScreen}`);
    }

    if (context.userPreferences) {
      parts.push(
        `User Language: ${context.userPreferences.language}, Theme: ${context.userPreferences.theme}`
      );
    }

    if (context.tasks && context.tasks.length > 0) {
      const activeTasks = context.tasks
        .slice(0, maxItems)
        .map((t) => `- [${t.status}] ${t.title}${t.priority ? ` (${t.priority})` : ''}`)
        .join('\n');
      parts.push(`Recent Tasks (${context.tasks.length} total):\n${activeTasks}`);
    }

    if (context.goals && context.goals.length > 0) {
      const activeGoals = context.goals
        .slice(0, maxItems)
        .map((g) => `- ${g.title}${g.targetDate ? ` (Target: ${g.targetDate})` : ''}`)
        .join('\n');
      parts.push(`Active Goals:\n${activeGoals}`);
    }

    if (context.subjects && context.subjects.length > 0) {
      const activeSubjects = context.subjects.map((s) => s.name).join(', ');
      parts.push(`Academic Subjects: ${activeSubjects}`);
    }

    if (context.focusSessions && context.focusSessions.length > 0) {
      const totalMin = context.focusSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
      parts.push(`Today's Focus Time: ${totalMin} minutes across ${context.focusSessions.length} sessions.`);
    }

    if (context.currentTimeZone) {
      parts.push(`Timezone: ${context.currentTimeZone}`);
    }

    if (parts.length === 0) return '';

    return `\n\n--- APP CONTEXT ---\n${parts.join('\n')}\n--- END CONTEXT ---`;
  }
}

export const contextEngine = new ContextEngine();
