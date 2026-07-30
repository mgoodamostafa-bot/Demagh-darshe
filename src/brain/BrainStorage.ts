/**
 * Second Brain - Local Storage & Safety Engine
 * Demagh Darsh Knowledge Management System
 */

import { Note, NoteTemplate } from './BrainTypes';

export class BrainStorage {
  private static instance: BrainStorage;
  private STORAGE_KEY = 'demagh_brain_notes_v1';
  private RECYCLE_KEY = 'demagh_brain_recycle_bin_v1';
  private TEMPLATES_KEY = 'demagh_brain_custom_templates_v1';

  private constructor() {}

  public static getInstance(): BrainStorage {
    if (!BrainStorage.instance) {
      BrainStorage.instance = new BrainStorage();
    }
    return BrainStorage.instance;
  }

  public getNotes(): Note[] {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (!data) {
        const initial = this.getSeedNotes();
        this.saveNotes(initial);
        return initial;
      }
      return JSON.parse(data);
    } catch (e) {
      console.error('Error loading notes from localStorage:', e);
      return this.getSeedNotes();
    }
  }

  public saveNotes(notes: Note[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(notes));
    } catch (e) {
      console.error('Error saving notes to localStorage:', e);
    }
  }

  public getRecycleBin(): Note[] {
    try {
      const data = localStorage.getItem(this.RECYCLE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  public saveRecycleBin(notes: Note[]): void {
    try {
      localStorage.setItem(this.RECYCLE_KEY, JSON.stringify(notes));
    } catch (e) {
      console.error('Error saving recycle bin:', e);
    }
  }

  public getCustomTemplates(): NoteTemplate[] {
    try {
      const data = localStorage.getItem(this.TEMPLATES_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  public saveCustomTemplates(templates: NoteTemplate[]): void {
    try {
      localStorage.setItem(this.TEMPLATES_KEY, JSON.stringify(templates));
    } catch (e) {
      console.error('Error saving templates:', e);
    }
  }

  private getSeedNotes(): Note[] {
    const now = new Date().toISOString();
    return [
      {
        id: 'note_seed_1',
        title: 'Welcome to Demagh Darsh Second Brain 🧠',
        content: `# Welcome to Your Second Brain

Demagh Darsh is an interconnected Personal Operating System. Every note here links directly to your **Tasks**, **Projects**, **Exams**, **Subjects**, **Flashcards**, and **AI Conversations**.

## Core Capabilities
- **Bi-directional Wikilinks**: Type \`[[Note Title]]\` to link any note.
- **TeX Math Support**: Render equations like $E = mc^2$ or block LaTeX:
$$\\int_{0}^{\\infty} x^2 e^{-x} dx = 2$$
- **Smart Tags**: Use \`#computer-science\` or \`#exam-prep\` to auto-organize.
- **AI Assistant**: Highlight text or click **AI Actions** to explain, summarize, or generate flashcards & quizzes.

> "Your brain is for having ideas, not storing them." — David Allen

Connected to [[React Architecture]] and #computer-science.
`,
        type: 'rich',
        tags: ['welcome', 'second-brain', 'guide', 'productivity'],
        colorTag: '#8b5cf6',
        priority: 'high',
        isPinned: true,
        isArchived: false,
        isFavorite: true,
        isDeleted: false,
        createdAt: now,
        updatedAt: now,
        lastViewedAt: now,
        wordCount: 120,
        readingTimeMinutes: 1,
        references: [
          {
            id: 'task_welcome_1',
            type: 'task',
            title: 'Explore Second Brain Knowledge Graph',
            linkedAt: now,
          },
        ],
        versions: [
          {
            versionId: 'v1',
            title: 'Welcome to Demagh Darsh Second Brain 🧠',
            content: '# Welcome to Your Second Brain',
            savedAt: now,
            wordCount: 120,
          },
        ],
      },
      {
        id: 'note_seed_2',
        title: 'React Architecture & State Design Patterns',
        content: `# React Architecture & State Design Patterns

## Overview
Key patterns for high-performance React application architecture:

### 1. State Colocation
Keep state as close to where it is used as possible. Avoid global stores for ephemeral component state.

### 2. Component Composition
Use children and render props to decouple layout from business logic.

\`\`\`tsx
export const CardContainer = ({ children }: { children: React.ReactNode }) => {
  return <div className="p-4 rounded-xl shadow-sm border">{children}</div>;
};
\`\`\`

Related to #computer-science and #react.
`,
        type: 'code',
        tags: ['computer-science', 'react', 'web-dev', 'architecture'],
        colorTag: '#3b82f6',
        subjectId: 'sub_cs_1',
        isPinned: false,
        isArchived: false,
        isFavorite: true,
        isDeleted: false,
        createdAt: now,
        updatedAt: now,
        lastViewedAt: now,
        wordCount: 85,
        readingTimeMinutes: 1,
        codeLanguage: 'typescript',
        references: [],
        versions: [],
      },
      {
        id: 'note_seed_3',
        title: 'Cornell Lecture Notes: Calculus & Optimization',
        content: `# Cornell Lecture Notes: Calculus & Optimization

| Cues & Keywords | Lecture Content & Notes |
| :--- | :--- |
| Gradient Descent | Finding local minimum by stepping proportional to negative gradient: $\\theta_{t+1} = \\theta_t - \\alpha \\nabla L(\\theta)$ |
| Convexity | A function $f$ is convex if $f(\\lambda x + (1-\\lambda)y) \\le \\lambda f(x) + (1-\\lambda)f(y)$ |

## Summary
Gradient descent forms the fundamental optimization backplate for training machine learning neural networks.

Connected to #math and #ai.
`,
        type: 'lecture',
        tags: ['math', 'calculus', 'university', 'ai'],
        colorTag: '#10b981',
        isPinned: false,
        isArchived: false,
        isFavorite: false,
        isDeleted: false,
        createdAt: now,
        updatedAt: now,
        lastViewedAt: now,
        wordCount: 95,
        readingTimeMinutes: 1,
        references: [],
        versions: [],
      },
    ];
  }
}
