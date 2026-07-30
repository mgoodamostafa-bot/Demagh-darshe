/**
 * Second Brain - Snippet Expansion Engine
 * Demagh Darsh Knowledge Management Engine
 */

import { TextSnippet } from './BrainTypes';

export class SnippetEngine {
  private static instance: SnippetEngine;

  private constructor() {}

  public static getInstance(): SnippetEngine {
    if (!SnippetEngine.instance) {
      SnippetEngine.instance = new SnippetEngine();
    }
    return SnippetEngine.instance;
  }

  public getSnippets(): TextSnippet[] {
    const today = new Date().toISOString().split('T')[0];
    return [
      {
        trigger: ':date',
        replacement: today,
        description: 'Inserts current YYYY-MM-DD date',
      },
      {
        trigger: ':todo',
        replacement: '- [ ] ',
        description: 'Inserts interactive checkbox item',
      },
      {
        trigger: ':callout',
        replacement: '> 💡 **Note**: ',
        description: 'Inserts highlighted callout quote',
      },
      {
        trigger: ':math',
        replacement: '$$\n\\int_{0}^{\\infty} f(x) dx\n$$',
        description: 'Inserts LaTeX equation block',
      },
      {
        trigger: ':code',
        replacement: '```typescript\n// Write code here\n```',
        description: 'Inserts TypeScript code block',
      },
    ];
  }

  /**
   * Replaces trigger in active text if detected at cursor
   */
  public processSnippets(text: string): { text: string; replaced: boolean } {
    let modified = text;
    let replaced = false;

    this.getSnippets().forEach((snip) => {
      if (modified.includes(snip.trigger)) {
        modified = modified.replace(new RegExp(snip.trigger, 'g'), snip.replacement);
        replaced = true;
      }
    });

    return { text: modified, replaced };
  }
}
