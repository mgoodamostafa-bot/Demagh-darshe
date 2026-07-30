/**
 * Second Brain - Exporter Engine
 * Demagh Darsh Knowledge Management Engine
 */

import { Note } from './BrainTypes';

export class BrainExporter {
  private static instance: BrainExporter;

  private constructor() {}

  public static getInstance(): BrainExporter {
    if (!BrainExporter.instance) {
      BrainExporter.instance = new BrainExporter();
    }
    return BrainExporter.instance;
  }

  public exportToJson(notes: Note[]): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        system: 'Demagh Darsh Second Brain',
        version: '1.0',
        count: notes.length,
        notes,
      },
      null,
      2
    );
  }

  public exportToMarkdown(note: Note): string {
    const meta = `---
title: "${note.title}"
type: "${note.type}"
tags: [${note.tags.map((t) => `"${t}"`).join(', ')}]
created: "${note.createdAt}"
updated: "${note.updatedAt}"
---

`;
    return meta + note.content;
  }

  public downloadFile(filename: string, content: string, mimeType: string = 'text/plain'): void {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }
}
