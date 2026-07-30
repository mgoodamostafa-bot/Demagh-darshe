/**
 * Second Brain - Tag Engine
 * Demagh Darsh Knowledge Management Engine
 */

import { Note } from './BrainTypes';
import { MarkdownEngine } from './MarkdownEngine';

export class TagEngine {
  private static instance: TagEngine;
  private markdownEngine = MarkdownEngine.getInstance();

  private constructor() {}

  public static getInstance(): TagEngine {
    if (!TagEngine.instance) {
      TagEngine.instance = new TagEngine();
    }
    return TagEngine.instance;
  }

  /**
   * Automatically extracts and normalizes tags from note content and metadata
   */
  public extractAndNormalizeTags(note: Partial<Note>): string[] {
    const tags = new Set<string>();

    // 1. Existing tags array
    if (note.tags && Array.isArray(note.tags)) {
      note.tags.forEach((t) => tags.add(this.cleanTag(t)));
    }

    // 2. Hashtags in content
    if (note.content) {
      const inlineTags = this.markdownEngine.extractHashtags(note.content);
      inlineTags.forEach((t) => tags.add(this.cleanTag(t)));
    }

    // 3. Auto tag from NoteType
    if (note.type) {
      tags.add(this.cleanTag(note.type));
    }

    // 4. Priority tag
    if (note.priority) {
      tags.add(this.cleanTag(`priority-${note.priority}`));
    }

    return Array.from(tags).filter(Boolean);
  }

  public cleanTag(tag: string): string {
    return tag
      .trim()
      .toLowerCase()
      .replace(/^#/, '')
      .replace(/[^a-z0-9_-]/g, '-');
  }

  /**
   * Generates tag cloud with frequency count
   */
  public getTagCloud(notes: Note[]): { tag: string; count: number; color?: string }[] {
    const map = new Map<string, number>();
    notes.forEach((n) => {
      n.tags.forEach((t) => {
        const clean = this.cleanTag(t);
        map.set(clean, (map.get(clean) || 0) + 1);
      });
    });

    return Array.from(map.entries())
      .map(([tag, count]) => ({ tag, count }))
      .sort((a, b) => b.count - a.count);
  }
}
