/**
 * Second Brain - Version History & Recovery Engine
 * Demagh Darsh Knowledge Management Engine
 */

import { Note, NoteVersion } from './BrainTypes';

export class BrainHistory {
  private static instance: BrainHistory;

  private constructor() {}

  public static getInstance(): BrainHistory {
    if (!BrainHistory.instance) {
      BrainHistory.instance = new BrainHistory();
    }
    return BrainHistory.instance;
  }

  /**
   * Adds a new version snapshot before major edit
   */
  public addVersionSnapshot(note: Note, summary?: string): NoteVersion[] {
    const versions = note.versions || [];
    const newVersion: NoteVersion = {
      versionId: `v_${Date.now()}`,
      title: note.title,
      content: note.content,
      savedAt: new Date().toISOString(),
      changeSummary: summary || 'Auto-saved edit',
      wordCount: note.wordCount,
    };

    // Keep max 15 snapshots
    const updated = [newVersion, ...versions].slice(0, 15);
    return updated;
  }

  /**
   * Restores a note to a previous version
   */
  public restoreVersion(note: Note, versionId: string): Note {
    const version = (note.versions || []).find((v) => v.versionId === versionId);
    if (!version) return note;

    return {
      ...note,
      title: version.title,
      content: version.content,
      wordCount: version.wordCount,
      updatedAt: new Date().toISOString(),
    };
  }
}
