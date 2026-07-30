/**
 * Second Brain - Core Architecture Types
 * Demagh Darsh Knowledge Management Engine
 */

export type NoteType =
  | 'quick'
  | 'rich'
  | 'study'
  | 'lecture'
  | 'meeting'
  | 'project'
  | 'research'
  | 'idea'
  | 'journal'
  | 'code'
  | 'math'
  | 'checklist'
  | 'voice_transcript'
  | 'pdf_summary'
  | 'ai_generated';

export type ConnectedEntityType =
  | 'task'
  | 'project'
  | 'goal'
  | 'subject'
  | 'assignment'
  | 'exam'
  | 'study_plan'
  | 'flashcard'
  | 'quiz'
  | 'resource'
  | 'ai_conversation'
  | 'ai_explanation'
  | 'focus_session'
  | 'tag'
  | 'note';

export interface EntityReference {
  id: string;
  type: ConnectedEntityType;
  title: string;
  subtitle?: string;
  metadata?: Record<string, any>;
  linkedAt: string;
}

export interface NoteVersion {
  versionId: string;
  title: string;
  content: string;
  savedAt: string;
  changeSummary?: string;
  wordCount: number;
}

export interface NoteChecklistItem {
  id: string;
  text: string;
  completed: boolean;
  dueDate?: string;
}

export interface Note {
  id: string;
  title: string;
  content: string; // Markdown / LaTeX / Callouts / [[Wikilinks]]
  type: NoteType;
  tags: string[];
  colorTag?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  subjectId?: string;
  projectId?: string;
  folder?: string;
  isPinned: boolean;
  isArchived: boolean;
  isFavorite: boolean;
  isDeleted: boolean; // Recycle Bin
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
  lastViewedAt: string;
  wordCount: number;
  readingTimeMinutes: number;
  checklists?: NoteChecklistItem[];
  references: EntityReference[]; // Explicit & automatically linked entities
  codeLanguage?: string; // For code notes
  canvasData?: {
    x: number;
    y: number;
    width: number;
    height: number;
    color?: string;
  };
  versions: NoteVersion[];
}

export interface KnowledgeNode {
  id: string;
  label: string;
  type: ConnectedEntityType | 'note';
  subType?: NoteType;
  group: string;
  weight: number; // Degree / connections count
  color: string;
  metadata?: Record<string, any>;
}

export interface KnowledgeLink {
  source: string; // Node ID
  target: string; // Node ID
  relationship: string; // e.g. 'references', 'belongs_to', 'generated_from', 'task_for'
  weight: number;
}

export interface SmartCollection {
  id: string;
  name: string;
  icon: string;
  color: string;
  filter: (note: Note) => boolean;
  isSystem: boolean;
}

export interface NoteTemplate {
  id: string;
  title: string;
  description: string;
  category: 'academic' | 'productivity' | 'engineering' | 'personal' | 'ai';
  type: NoteType;
  defaultTags: string[];
  content: string;
}

export interface TextSnippet {
  trigger: string; // e.g. ":cornell" or ":date"
  replacement: string;
  description: string;
}

export interface BrainSearchResult {
  id: string;
  title: string;
  snippet: string;
  type: ConnectedEntityType | 'note';
  noteType?: NoteType;
  score: number;
  tags: string[];
  updatedAt: string;
  url?: string;
}

export interface BrainAnalyticsData {
  totalNotes: number;
  totalWords: number;
  notesByType: Record<NoteType, number>;
  notesBySubject: Record<string, number>;
  mostConnectedNotes: { id: string; title: string; connectionsCount: number }[];
  dailyWritingHistory: { date: string; wordCount: number; notesCreated: number }[];
  learningHeatmap: { date: string; level: number }[]; // 0 to 4 intensity
  knowledgeGraphSize: { nodesCount: number; linksCount: number };
  topTags: { tag: string; count: number }[];
  avgReadingTimeMinutes: number;
}
