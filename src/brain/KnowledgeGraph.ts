/**
 * Second Brain - Knowledge Graph Engine
 * Demagh Darsh Knowledge Management Engine
 */

import { Note, KnowledgeNode, KnowledgeLink, ConnectedEntityType } from './BrainTypes';
import { storageService } from '../services/storage';

export class KnowledgeGraph {
  private static instance: KnowledgeGraph;

  private constructor() {}

  public static getInstance(): KnowledgeGraph {
    if (!KnowledgeGraph.instance) {
      KnowledgeGraph.instance = new KnowledgeGraph();
    }
    return KnowledgeGraph.instance;
  }

  /**
   * Builds the entire Second Brain Knowledge Network across Notes & OS entities
   */
  public buildFullGraph(notes: Note[]): { nodes: KnowledgeNode[]; links: KnowledgeLink[] } {
    const nodesMap = new Map<string, KnowledgeNode>();
    const links: KnowledgeLink[] = [];

    // 1. Add all Active Notes as Nodes
    notes.forEach((note) => {
      if (note.isDeleted) return;

      const nodeColor = this.getNoteNodeColor(note.type);
      nodesMap.set(note.id, {
        id: note.id,
        label: note.title,
        type: 'note',
        subType: note.type,
        group: 'notes',
        weight: 1,
        color: nodeColor,
        metadata: {
          wordCount: note.wordCount,
          updatedAt: note.updatedAt,
          tags: note.tags,
        },
      });
    });

    // 2. Add OS Entities (Tasks, Projects, Goals, Subjects, Exams, Study Plans)
    try {
      const tasks = storageService.getTasks();
      tasks.forEach((t) => {
        nodesMap.set(`task_${t.id}`, {
          id: `task_${t.id}`,
          label: t.title,
          type: 'task',
          group: 'tasks',
          weight: 1,
          color: '#f59e0b', // Amber
          metadata: { status: t.status, priority: t.priority },
        });
      });

      const projects = storageService.getProjects();
      projects.forEach((p) => {
        nodesMap.set(`project_${p.id}`, {
          id: `project_${p.id}`,
          label: p.name,
          type: 'project',
          group: 'projects',
          weight: 1,
          color: '#3b82f6', // Blue
        });
      });

      const goals = storageService.getGoals();
      goals.forEach((g) => {
        nodesMap.set(`goal_${g.id}`, {
          id: `goal_${g.id}`,
          label: g.title,
          type: 'goal',
          group: 'goals',
          weight: 1,
          color: '#10b981', // Emerald
        });
      });

      const subjects = storageService.getSubjects();
      subjects.forEach((s) => {
        nodesMap.set(`subject_${s.id}`, {
          id: `subject_${s.id}`,
          label: s.name,
          type: 'subject',
          group: 'subjects',
          weight: 1,
          color: s.color || '#8b5cf6', // Purple
        });
      });

      const exams = storageService.getExams();
      exams.forEach((e) => {
        nodesMap.set(`exam_${e.id}`, {
          id: `exam_${e.id}`,
          label: e.title,
          type: 'exam',
          group: 'exams',
          weight: 1,
          color: '#ef4444', // Red
        });
      });
    } catch (err) {
      console.warn('Unable to load some OS entities for knowledge graph:', err);
    }

    // 3. Connect Notes to Notes via [[Wikilinks]] & Shared Tags
    notes.forEach((note) => {
      if (note.isDeleted) return;

      // Connect Subject
      if (note.subjectId && nodesMap.has(`subject_${note.subjectId}`)) {
        links.push({
          source: note.id,
          target: `subject_${note.subjectId}`,
          relationship: 'belongs_to_subject',
          weight: 2,
        });
        this.incrementWeight(nodesMap, note.id);
        this.incrementWeight(nodesMap, `subject_${note.subjectId}`);
      }

      // Connect Project
      if (note.projectId && nodesMap.has(`project_${note.projectId}`)) {
        links.push({
          source: note.id,
          target: `project_${note.projectId}`,
          relationship: 'belongs_to_project',
          weight: 2,
        });
        this.incrementWeight(nodesMap, note.id);
        this.incrementWeight(nodesMap, `project_${note.projectId}`);
      }

      // Connect Explicit References
      note.references.forEach((ref) => {
        const entityNodeId = ref.type === 'note' ? ref.id : `${ref.type}_${ref.id}`;
        if (nodesMap.has(entityNodeId)) {
          links.push({
            source: note.id,
            target: entityNodeId,
            relationship: 'references',
            weight: 3,
          });
          this.incrementWeight(nodesMap, note.id);
          this.incrementWeight(nodesMap, entityNodeId);
        }
      });

      // Connect Wikilinks
      notes.forEach((other) => {
        if (other.id === note.id || other.isDeleted) return;
        if (note.content.toLowerCase().includes(`[[${other.title.toLowerCase()}]]`)) {
          links.push({
            source: note.id,
            target: other.id,
            relationship: 'wikilink',
            weight: 4,
          });
          this.incrementWeight(nodesMap, note.id);
          this.incrementWeight(nodesMap, other.id);
        }
      });
    });

    return {
      nodes: Array.from(nodesMap.values()),
      links,
    };
  }

  private incrementWeight(nodesMap: Map<string, KnowledgeNode>, nodeId: string): void {
    const node = nodesMap.get(nodeId);
    if (node) {
      node.weight += 1;
    }
  }

  private getNoteNodeColor(type: string): string {
    switch (type) {
      case 'quick': return '#64748b';
      case 'study': return '#8b5cf6';
      case 'lecture': return '#ec4899';
      case 'code': return '#06b6d4';
      case 'math': return '#3b82f6';
      case 'meeting': return '#f59e0b';
      case 'research': return '#10b981';
      case 'project': return '#6366f1';
      case 'ai_generated': return '#a855f7';
      default: return '#8b5cf6';
    }
  }
}
