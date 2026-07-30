/**
 * Personal Intelligence Layer - Preference Engine
 * Demagh Darsh Personalization System
 */

import { UserPreferences } from './AdaptiveModels';
import { PreferenceStorage, DEFAULT_PREFERENCES } from './PreferenceStorage';

export class PreferenceEngine {
  private storage: PreferenceStorage;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
  }

  public getPreferences(): UserPreferences {
    return this.storage.getPreferences();
  }

  public updatePreferences(updates: Partial<UserPreferences>): UserPreferences {
    return this.storage.savePreferences(updates);
  }

  public resetToDefaults(): UserPreferences {
    return this.storage.savePreferences(DEFAULT_PREFERENCES);
  }

  /**
   * Generates a concise text summary of user preferences for AI prompt injection
   */
  public generateSystemPromptContext(): string {
    const p = this.getPreferences();
    return [
      `User Preferences & Style Context:`,
      `- Preferred Language: ${p.language === 'ar' ? 'Arabic' : 'English'}`,
      `- Explanation Style: ${p.explanationStyle}`,
      `- Planning Method: ${p.planningStyle}`,
      `- Focus Duration: ${p.preferredFocusDurationMinutes} min sessions, ${p.preferredBreakDurationMinutes} min breaks`,
      `- Preferred Work Hours: ${p.preferredWorkHoursStart} to ${p.preferredWorkHoursEnd}`,
      `- Preferred Study Hours: ${p.preferredStudyHoursStart} to ${p.preferredStudyHoursEnd}`,
      `- Learning Difficulty: ${p.preferredLearningDifficulty}`,
      p.customNotes ? `- Custom Notes: ${p.customNotes}` : '',
    ]
      .filter(Boolean)
      .join('\n');
  }
}
