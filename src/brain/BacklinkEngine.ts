/**
 * Second Brain - Backlink Engine
 * Demagh Darsh Knowledge Management Engine
 */

import { Note, EntityReference } from './BrainTypes';
import { MarkdownEngine } from './MarkdownEngine';

export interface BacklinkItem {
  sourceNoteId: string;
  sourceNoteTitle: string;
  snippet: string;
  relationship: 'wikilink' | 'tag' | 'entity_reference';
  updatedAt: string;
}

export class BacklinkEngine {
  private static instance: BacklinkEngine;
  private markdownEngine = MarkdownEngine.getInstance();

  private constructor() {}

  public static getInstance(): BacklinkEngine {
    if (!BacklinkEngine.instance) {
      BacklinkEngine.instance = new BacklinkEngine();
    }
    return BacklinkEngine.instance;
  }

  /**
   * Finds all notes that link TO the specified target note or title
   */
  public getBacklinksForNote(targetNote: Note, allNotes: Note[]): BacklinkItem[] {
    const backlinks: BacklinkItem[] = [];
    const targetTitleLower = targetNote.title.toLowerCase().trim();

    allNotes.forEach((source) => {
      if (source.id === targetNote.id || source.isDeleted) return;

      // 1. Check Wikilinks
      const wikilinks = this.markdownEngine.extractWikilinks(source.content);
      const isWikilinked = wikilinks.some((w) => w.targetTitle.toLowerCase() === targetTitleLower);

      if (isWikilinked) {
        backlinks.push({
          sourceNoteId: source.id,
          sourceNoteTitle: source.title,
          snippet: this.extractContextSnippet(source.content, targetNote.title),
          relationship: 'wikilink',
          updatedAt: source.updatedAt,
        });
        return;
      }

      // 2. Check Shared Tags
      const sharedTags = source.tags.filter((t) => targetNote.tags.includes(t));
      if (sharedTags.length >= 2) {
        backlinks.push({
          sourceNoteId: source.id,
          sourceNoteTitle: source.title,
          snippet: `Shares tags: #${sharedTags.join(', #')}`,
          relationship: 'tag',
          updatedAt: source.updatedAt,
        });
      }
    });

    return backlinks;
  }

  /**
   * Extracts a brief snippet around the referenced keyword/title
   */
  private extractContextSnippet(content: string, title: string): string {
    if (!content) return '';
    const index = content.toLowerCase().indexOf(title.toLowerCase());
    if (index === -1) return content.slice(0, 100) + '...';

    const start = Math.max(0, index - 40);
    const end = Math.min(content.length, index + title.length + 60);
    return (start > 0 ? '...' : '') + content.slice(start, end).replace(/\n/g, ' ') + (end < content.length ? '...' : '');
  }
}
