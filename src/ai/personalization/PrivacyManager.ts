/**
 * Personal Intelligence Layer - Privacy Manager
 * Demagh Darsh Personalization System
 */

import { PreferenceStorage } from './PreferenceStorage';

export class PrivacyManager {
  private storage: PreferenceStorage;

  constructor(storage: PreferenceStorage = PreferenceStorage.getInstance()) {
    this.storage = storage;
  }

  /**
   * Sanitizes text to remove any accidentally logged raw keys or tokens
   */
  public sanitizeText(input: string): string {
    if (!input) return '';
    return input
      .replace(/AIzaSy[A-Za-z0-9_-]{33}/g, '[REDACTED_API_KEY]')
      .replace(/sk-[A-Za-z0-9]{32,}/g, '[REDACTED_SECRET]');
  }

  /**
   * Deletes a specific item from memory or observations/routines/insights
   */
  public deleteItem(category: 'observation' | 'routine' | 'insight' | 'memory', id: string): void {
    switch (category) {
      case 'observation':
        this.storage.deleteObservation(id);
        break;
      case 'routine':
        this.storage.deleteRoutine(id);
        break;
      case 'insight':
        this.storage.deleteInsight(id);
        break;
      case 'memory':
        this.storage.deleteMemoryRecord(id);
        break;
    }
  }

  /**
   * Enforces retention policy on old memory records if configured
   */
  public enforceRetentionPolicy(): void {
    const consent = this.storage.getConsentSettings();
    if (consent.dataRetentionDays <= 0) return;

    const cutoffMs = Date.now() - consent.dataRetentionDays * 24 * 60 * 60 * 1000;

    const memoryRecords = this.storage.getMemoryRecords().filter((m) => {
      const updatedMs = new Date(m.updatedAt).getTime();
      return updatedMs >= cutoffMs;
    });
    this.storage.saveMemoryRecords(memoryRecords);

    const insights = this.storage.getInsights().filter((i) => {
      const createdMs = new Date(i.createdAt).getTime();
      return createdMs >= cutoffMs;
    });
    this.storage.saveInsights(insights);
  }
}
