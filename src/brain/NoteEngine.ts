/**
 * Second Brain - Note Engine (CRUD & Core Orchestrator)
 * Demagh Darsh Knowledge Management System
 */

import { Note, NoteType, EntityReference } from './BrainTypes';
import { BrainStorage } from './BrainStorage';
import { MarkdownEngine } from './MarkdownEngine';
import { TagEngine } from './TagEngine';
import { BrainHistory } from './BrainHistory';

export class NoteEngine {
  private static instance: NoteEngine;
  private storage = BrainStorage.getInstance();
  private markdownEngine = MarkdownEngine.getInstance();
  private tagEngine = TagEngine.getInstance();
  private history = BrainHistory.getInstance();

  private constructor() {}

  public static getInstance(): NoteEngine {
    if (!NoteEngine.instance) {
      NoteEngine.instance = new NoteEngine();
    }
    return NoteEngine.instance;
  }

  public getAllNotes(): Note[] {
    return this.storage.getNotes();
  }

  public getActiveNotes(): Note[] {
    return this.storage.getNotes().filter((n) => !n.isDeleted);
  }

  public getNoteById(id: string): Note | undefined {
    return this.storage.getNotes().find((n) => n.id === id);
  }

  public createNote(params: {
    title: string;
    content?: string;
    type?: NoteType;
    tags?: string[];
    colorTag?: string;
    priority?: 'low' | 'medium' | 'high' | 'urgent';
    subjectId?: string;
    projectId?: string;
    folder?: string;
    references?: EntityReference[];
  }): Note {
    const now = new Date().toISOString();
    const content = params.content || '';
    const wordCount = this.markdownEngine.calculateWordCount(content);
    const readingTimeMinutes = this.markdownEngine.calculateReadingTime(wordCount);

    const initialTags = this.tagEngine.extractAndNormalizeTags({
      tags: params.tags || [],
      content,
      type: params.type || 'rich',
      priority: params.priority,
    });

    const newNote: Note = {
      id: `note_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: params.title || 'Untitled Note',
      content,
      type: params.type || 'rich',
      tags: initialTags,
      colorTag: params.colorTag,
      priority: params.priority,
      subjectId: params.subjectId,
      projectId: params.projectId,
      folder: params.folder,
      isPinned: false,
      isArchived: false,
      isFavorite: false,
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
      lastViewedAt: now,
      wordCount,
      readingTimeMinutes,
      checklists: this.markdownEngine.parseChecklists(content),
      references: params.references || [],
      versions: [
        {
          versionId: `v_${Date.now()}`,
          title: params.title || 'Untitled Note',
          content,
          savedAt: now,
          wordCount,
          changeSummary: 'Created note',
        },
      ],
    };

    const notes = this.storage.getNotes();
    notes.unshift(newNote);
    this.storage.saveNotes(notes);
    return newNote;
  }

  public updateNote(id: string, updates: Partial<Note>, addSnapshot: boolean = false): Note | null {
    const notes = this.storage.getNotes();
    const index = notes.findIndex((n) => n.id === id);
    if (index === -1) return null;

    const current = notes[index];
    const newContent = updates.content !== undefined ? updates.content : current.content;
    const wordCount = this.markdownEngine.calculateWordCount(newContent);
    const readingTimeMinutes = this.markdownEngine.calculateReadingTime(wordCount);

    let updatedVersions = current.versions || [];
    if (addSnapshot) {
      updatedVersions = this.history.addVersionSnapshot(current, 'User update');
    }

    const updatedTags = updates.tags
      ? this.tagEngine.extractAndNormalizeTags({ ...current, ...updates, content: newContent })
      : current.tags;

    const updatedNote: Note = {
      ...current,
      ...updates,
      content: newContent,
      wordCount,
      readingTimeMinutes,
      tags: updatedTags,
      checklists: this.markdownEngine.parseChecklists(newContent),
      updatedAt: new Date().toISOString(),
      versions: updatedVersions,
    };

    notes[index] = updatedNote;
    this.storage.saveNotes(notes);
    return updatedNote;
  }

  public togglePin(id: string): Note | null {
    const note = this.getNoteById(id);
    if (!note) return null;
    return this.updateNote(id, { isPinned: !note.isPinned });
  }

  public toggleFavorite(id: string): Note | null {
    const note = this.getNoteById(id);
    if (!note) return null;
    return this.updateNote(id, { isFavorite: !note.isFavorite });
  }

  public toggleArchive(id: string): Note | null {
    const note = this.getNoteById(id);
    if (!note) return null;
    return this.updateNote(id, { isArchived: !note.isArchived });
  }

  public moveToRecycleBin(id: string): boolean {
    const notes = this.storage.getNotes();
    const index = notes.findIndex((n) => n.id === id);
    if (index === -1) return false;

    const note = notes[index];
    note.isDeleted = true;
    note.deletedAt = new Date().toISOString();

    const bin = this.storage.getRecycleBin();
    bin.unshift(note);

    notes.splice(index, 1);
    this.storage.saveNotes(notes);
    this.storage.saveRecycleBin(bin);
    return true;
  }

  public restoreFromRecycleBin(id: string): Note | null {
    const bin = this.storage.getRecycleBin();
    const index = bin.findIndex((n) => n.id === id);
    if (index === -1) return null;

    const note = bin[index];
    note.isDeleted = false;
    delete note.deletedAt;

    bin.splice(index, 1);
    const notes = this.storage.getNotes();
    notes.unshift(note);

    this.storage.saveNotes(notes);
    this.storage.saveRecycleBin(bin);
    return note;
  }

  public permanentlyDelete(id: string): boolean {
    const bin = this.storage.getRecycleBin();
    const updatedBin = bin.filter((n) => n.id !== id);
    this.storage.saveRecycleBin(updatedBin);
    return true;
  }
}
