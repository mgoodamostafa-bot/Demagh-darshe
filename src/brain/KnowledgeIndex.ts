/**
 * Second Brain - Knowledge Index
 * Demagh Darsh Knowledge Management Engine
 */

import { Note, BrainSearchResult } from './BrainTypes';

export class KnowledgeIndex {
  private static instance: KnowledgeIndex;
  private noteIndex = new Map<string, string>(); // noteId -> full text searchable string

  private constructor() {}

  public static getInstance(): KnowledgeIndex {
    if (!KnowledgeIndex.instance) {
      KnowledgeIndex.instance = new KnowledgeIndex();
    }
    return KnowledgeIndex.instance;
  }

  public indexNotes(notes: Note[]): void {
    this.noteIndex.clear();
    notes.forEach((note) => {
      if (note.isDeleted) return;
      const fullText = `${note.title} ${note.content} ${note.tags.join(' ')} ${note.type}`.toLowerCase();
      this.noteIndex.set(note.id, fullText);
    });
  }

  public searchIndex(query: string, notes: Note[]): BrainSearchResult[] {
    if (!query.trim()) return [];
    const term = query.toLowerCase().trim();
    const results: BrainSearchResult[] = [];

    notes.forEach((note) => {
      if (note.isDeleted) return;
      const fullText = this.noteIndex.get(note.id) || '';

      if (fullText.includes(term)) {
        let score = 0;
        if (note.title.toLowerCase().includes(term)) score += 10;
        if (note.tags.some((t) => t.toLowerCase().includes(term))) score += 5;
        if (fullText.includes(term)) score += 2;

        results.push({
          id: note.id,
          title: note.title,
          snippet: note.content.slice(0, 120) + '...',
          type: 'note',
          noteType: note.type,
          score,
          tags: note.tags,
          updatedAt: note.updatedAt,
        });
      }
    });

    return results.sort((a, b) => b.score - a.score);
  }
}
