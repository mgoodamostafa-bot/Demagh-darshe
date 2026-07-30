/**
 * Second Brain - Importer Engine
 * Demagh Darsh Knowledge Management Engine
 */

import { Note } from './BrainTypes';

export class BrainImporter {
  private static instance: BrainImporter;

  private constructor() {}

  public static getInstance(): BrainImporter {
    if (!BrainImporter.instance) {
      BrainImporter.instance = new BrainImporter();
    }
    return BrainImporter.instance;
  }

  /**
   * Imports notes from JSON payload exported from Obsidian, Notion, or Demagh Darsh
   */
  public importFromJson(jsonString: string): Note[] {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed)) {
        return parsed.filter((item) => item.id && item.title && item.content);
      } else if (parsed.notes && Array.isArray(parsed.notes)) {
        return parsed.notes.filter((item: any) => item.id && item.title && item.content);
      }
      return [];
    } catch (e) {
      console.error('Error importing JSON into Second Brain:', e);
      return [];
    }
  }

  /**
   * Converts plain markdown file string into a Note object
   */
  public importFromMarkdown(filename: string, markdownContent: string): Note {
    const title = filename.replace(/\.md$/i, '').replace(/[-_]/g, ' ');
    const now = new Date().toISOString();

    return {
      id: `note_imp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      title,
      content: markdownContent,
      type: 'rich',
      tags: ['imported', 'markdown'],
      isPinned: false,
      isArchived: false,
      isFavorite: false,
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
      lastViewedAt: now,
      wordCount: markdownContent.split(/\s+/).length,
      readingTimeMinutes: Math.ceil(markdownContent.split(/\s+/).length / 200),
      references: [],
      versions: [],
    };
  }
}
