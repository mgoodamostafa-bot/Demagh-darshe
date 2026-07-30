/**
 * Second Brain - Collections Engine
 * Demagh Darsh Knowledge Management Engine
 */

import { Note, SmartCollection } from './BrainTypes';

export class CollectionsEngine {
  private static instance: CollectionsEngine;

  private constructor() {}

  public static getInstance(): CollectionsEngine {
    if (!CollectionsEngine.instance) {
      CollectionsEngine.instance = new CollectionsEngine();
    }
    return CollectionsEngine.instance;
  }

  public getSmartCollections(): SmartCollection[] {
    return [
      {
        id: 'col_pinned',
        name: 'Pinned Notes',
        icon: 'Pin',
        color: '#f59e0b',
        filter: (n: Note) => n.isPinned && !n.isDeleted,
        isSystem: true,
      },
      {
        id: 'col_favorites',
        name: 'Favorites',
        icon: 'Star',
        color: '#ef4444',
        filter: (n: Note) => n.isFavorite && !n.isDeleted,
        isSystem: true,
      },
      {
        id: 'col_recent',
        name: 'Recent Notes',
        icon: 'Clock',
        color: '#3b82f6',
        filter: (n: Note) => !n.isDeleted,
        isSystem: true,
      },
      {
        id: 'col_academic',
        name: 'University & Academic',
        icon: 'GraduationCap',
        color: '#8b5cf6',
        filter: (n: Note) =>
          !n.isDeleted &&
          (n.tags.some((t) => ['university', 'lecture', 'math', 'exam', 'study-notes', 'academic'].includes(t)) ||
            n.type === 'lecture' ||
            n.type === 'study'),
        isSystem: true,
      },
      {
        id: 'col_programming',
        name: 'Programming & Engineering',
        icon: 'Code',
        color: '#06b6d4',
        filter: (n: Note) =>
          !n.isDeleted &&
          (n.tags.some((t) => ['computer-science', 'react', 'code', 'engineering', 'web-dev'].includes(t)) ||
            n.type === 'code'),
        isSystem: true,
      },
      {
        id: 'col_ai',
        name: 'AI & Research',
        icon: 'Sparkles',
        color: '#a855f7',
        filter: (n: Note) =>
          !n.isDeleted &&
          (n.tags.some((t) => ['ai', 'research', 'paper-summary', 'machine-learning'].includes(t)) ||
            n.type === 'research' ||
            n.type === 'ai_generated'),
        isSystem: true,
      },
      {
        id: 'col_meetings',
        name: 'Meeting & Team Notes',
        icon: 'Users',
        color: '#10b981',
        filter: (n: Note) => !n.isDeleted && n.type === 'meeting',
        isSystem: true,
      },
      {
        id: 'col_archived',
        name: 'Archived',
        icon: 'Archive',
        color: '#64748b',
        filter: (n: Note) => n.isArchived && !n.isDeleted,
        isSystem: true,
      },
      {
        id: 'col_trash',
        name: 'Recycle Bin',
        icon: 'Trash2',
        color: '#f43f5e',
        filter: (n: Note) => n.isDeleted,
        isSystem: true,
      },
    ];
  }
}
