/**
 * Second Brain - Global Search Engine
 * Demagh Darsh Knowledge Management Engine
 */

import { Note, BrainSearchResult } from './BrainTypes';
import { KnowledgeIndex } from './KnowledgeIndex';
import { storageService } from '../services/storage';

export class SearchEngine {
  private static instance: SearchEngine;
  private index = KnowledgeIndex.getInstance();

  private constructor() {}

  public static getInstance(): SearchEngine {
    if (!SearchEngine.instance) {
      SearchEngine.instance = new SearchEngine();
    }
    return SearchEngine.instance;
  }

  /**
   * Universal Global Search across all Second Brain Notes & OS entities
   */
  public searchAll(
    query: string,
    notes: Note[],
    filters?: {
      type?: string;
      subjectId?: string;
      tag?: string;
      isFavorite?: boolean;
    }
  ): BrainSearchResult[] {
    if (!query.trim()) return [];

    const term = query.toLowerCase().trim();
    this.index.indexNotes(notes);

    // 1. Search Notes
    let noteResults = this.index.searchIndex(term, notes);

    // Apply filters
    if (filters) {
      if (filters.tag) {
        noteResults = noteResults.filter((r) => r.tags.includes(filters.tag!));
      }
      if (filters.isFavorite) {
        const favIds = new Set(notes.filter((n) => n.isFavorite).map((n) => n.id));
        noteResults = noteResults.filter((r) => favIds.has(r.id));
      }
    }

    const entityResults: BrainSearchResult[] = [];

    // 2. Search Tasks
    try {
      const tasks = storageService.getTasks();
      tasks.forEach((t) => {
        if (t.title.toLowerCase().includes(term) || (t.description && t.description.toLowerCase().includes(term))) {
          entityResults.push({
            id: `task_${t.id}`,
            title: t.title,
            snippet: `Task [${t.status}] - Priority: ${t.priority}`,
            type: 'task',
            score: t.title.toLowerCase().includes(term) ? 8 : 4,
            tags: t.tags || [],
            updatedAt: t.updatedAt || new Date().toISOString(),
          });
        }
      });

      // 3. Search Projects
      const projects = storageService.getProjects();
      projects.forEach((p) => {
        if (p.name.toLowerCase().includes(term) || (p.description && p.description.toLowerCase().includes(term))) {
          entityResults.push({
            id: `project_${p.id}`,
            title: p.name,
            snippet: `Project [${p.status}] - ${p.description || ''}`,
            type: 'project',
            score: p.name.toLowerCase().includes(term) ? 9 : 4,
            tags: [],
            updatedAt: p.updatedAt || new Date().toISOString(),
          });
        }
      });

      // 4. Search Subjects & Exams
      const subjects = storageService.getSubjects();
      subjects.forEach((s) => {
        if (s.name.toLowerCase().includes(term) || (s.code && s.code.toLowerCase().includes(term))) {
          entityResults.push({
            id: `subject_${s.id}`,
            title: s.code ? `${s.code}: ${s.name}` : s.name,
            snippet: `Academic Subject - Credits: ${s.credits || 3}`,
            type: 'subject',
            score: 10,
            tags: s.code ? [s.code.toLowerCase()] : [],
            updatedAt: new Date().toISOString(),
          });
        }
      });

      const exams = storageService.getExams();
      exams.forEach((e) => {
        if (e.title.toLowerCase().includes(term)) {
          entityResults.push({
            id: `exam_${e.id}`,
            title: e.title,
            snippet: `Upcoming Exam - Date: ${e.examDate || 'TBD'}`,
            type: 'exam',
            score: 9,
            tags: [],
            updatedAt: new Date().toISOString(),
          });
        }
      });
    } catch (err) {
      console.warn('Error querying OS entities in Global Brain Search:', err);
    }

    const combined = [...noteResults, ...entityResults];
    return combined.sort((a, b) => b.score - a.score);
  }
}
