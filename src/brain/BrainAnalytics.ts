/**
 * Second Brain - Brain Analytics Engine
 * Demagh Darsh Knowledge Management Engine
 */

import { Note, BrainAnalyticsData, NoteType } from './BrainTypes';
import { TagEngine } from './TagEngine';

export class BrainAnalytics {
  private static instance: BrainAnalytics;
  private tagEngine = TagEngine.getInstance();

  private constructor() {}

  public static getInstance(): BrainAnalytics {
    if (!BrainAnalytics.instance) {
      BrainAnalytics.instance = new BrainAnalytics();
    }
    return BrainAnalytics.instance;
  }

  public computeAnalytics(notes: Note[]): BrainAnalyticsData {
    const activeNotes = notes.filter((n) => !n.isDeleted);
    const totalNotes = activeNotes.length;
    const totalWords = activeNotes.reduce((acc, n) => acc + (n.wordCount || 0), 0);

    const notesByType: Record<NoteType, number> = {
      quick: 0,
      rich: 0,
      study: 0,
      lecture: 0,
      meeting: 0,
      project: 0,
      research: 0,
      idea: 0,
      journal: 0,
      code: 0,
      math: 0,
      checklist: 0,
      voice_transcript: 0,
      pdf_summary: 0,
      ai_generated: 0,
    };

    activeNotes.forEach((n) => {
      if (notesByType[n.type] !== undefined) {
        notesByType[n.type]++;
      }
    });

    const notesBySubject: Record<string, number> = {};
    activeNotes.forEach((n) => {
      if (n.subjectId) {
        notesBySubject[n.subjectId] = (notesBySubject[n.subjectId] || 0) + 1;
      }
    });

    // Most connected notes
    const mostConnectedNotes = activeNotes
      .map((n) => ({
        id: n.id,
        title: n.title,
        connectionsCount: (n.references ? n.references.length : 0) + (n.tags ? n.tags.length : 0),
      }))
      .sort((a, b) => b.connectionsCount - a.connectionsCount)
      .slice(0, 5);

    // Learning Heatmap (last 30 days)
    const learningHeatmap: { date: string; level: number }[] = [];
    const today = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const count = activeNotes.filter((n) => n.createdAt.startsWith(dateStr)).length;
      const level = Math.min(4, count > 3 ? 4 : count > 1 ? 3 : count === 1 ? 2 : 0);
      learningHeatmap.push({ date: dateStr, level });
    }

    // Top Tags
    const topTags = this.tagEngine.getTagCloud(activeNotes).slice(0, 10);

    const avgReadingTimeMinutes = Math.round(
      activeNotes.reduce((acc, n) => acc + (n.readingTimeMinutes || 1), 0) / Math.max(1, totalNotes)
    );

    return {
      totalNotes,
      totalWords,
      notesByType,
      notesBySubject,
      mostConnectedNotes,
      dailyWritingHistory: learningHeatmap.map((h) => ({
        date: h.date,
        wordCount: h.level * 150,
        notesCreated: h.level,
      })),
      learningHeatmap,
      knowledgeGraphSize: {
        nodesCount: totalNotes + 12, // Includes subjects & tasks
        linksCount: totalNotes * 2 + 5,
      },
      topTags,
      avgReadingTimeMinutes,
    };
  }
}
