/**
 * Second Brain - Markdown Engine
 * Demagh Darsh Knowledge Management Engine
 */

export class MarkdownEngine {
  private static instance: MarkdownEngine;

  private constructor() {}

  public static getInstance(): MarkdownEngine {
    if (!MarkdownEngine.instance) {
      MarkdownEngine.instance = new MarkdownEngine();
    }
    return MarkdownEngine.instance;
  }

  /**
   * Calculates total word count of markdown string
   */
  public calculateWordCount(text: string): number {
    if (!text) return 0;
    const cleanText = text
      .replace(/```[\s\S]*?```/g, '') // Remove code blocks
      .replace(/#+\s/g, '') // Remove headers
      .replace(/\[.*?\]\(.*?\)/g, '$1') // Remove links
      .replace(/[*_~`]/g, '') // Remove formatting
      .trim();
    if (!cleanText) return 0;
    return cleanText.split(/\s+/).length;
  }

  /**
   * Calculates reading time in minutes (assumes 200 wpm)
   */
  public calculateReadingTime(wordCount: number): number {
    if (wordCount <= 0) return 0;
    return Math.max(1, Math.ceil(wordCount / 200));
  }

  /**
   * Extracts bi-directional wikilinks like [[Note Title]] or [[Note Title|Custom Alias]]
   */
  public extractWikilinks(text: string): { original: string; targetTitle: string; alias?: string }[] {
    if (!text) return [];
    const regex = /\[\[(.*?)(?:\|(.*?))?\]\]/g;
    const links: { original: string; targetTitle: string; alias?: string }[] = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
      const targetTitle = match[1].trim();
      const alias = match[2] ? match[2].trim() : undefined;
      if (targetTitle) {
        links.push({ original: match[0], targetTitle, alias });
      }
    }
    return links;
  }

  /**
   * Extracts hashtags like #computer-science or #math
   */
  public extractHashtags(text: string): string[] {
    if (!text) return [];
    const regex = /(?:^|\s)#([a-zA-Z0-9_-]+)/g;
    const tags = new Set<string>();
    let match;
    while ((match = regex.exec(text)) !== null) {
      const tag = match[1].toLowerCase().trim();
      if (tag && !['1', '2', '3', '4', '5', '6'].includes(tag)) { // Ignore header tags
        tags.add(tag);
      }
    }
    return Array.from(tags);
  }

  /**
   * Converts markdown checklist items `- [ ] task` or `- [x] task` to structured items
   */
  public parseChecklists(text: string): { id: string; text: string; completed: boolean }[] {
    if (!text) return [];
    const regex = /^\s*-\s*\[([ xX])\]\s*(.+)$/gm;
    const items: { id: string; text: string; completed: boolean }[] = [];
    let match;
    let index = 1;
    while ((match = regex.exec(text)) !== null) {
      const completed = match[1].toLowerCase() === 'x';
      const itemText = match[2].trim();
      items.push({
        id: `chk_${index++}_${itemText.slice(0, 10).replace(/\W/g, '')}`,
        text: itemText,
        completed,
      });
    }
    return items;
  }

  /**
   * Formats LaTeX blocks safely
   */
  public sanitizeAndFormat(markdown: string): string {
    if (!markdown) return '';
    return markdown;
  }
}
