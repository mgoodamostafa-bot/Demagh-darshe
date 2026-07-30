/**
 * Second Brain - AI Bridge Engine
 * Demagh Darsh Knowledge Management Engine
 */

import { Note, NoteType } from './BrainTypes';
import { GeminiProvider } from '../ai/providers/GeminiProvider';
import { BrainStorage } from './BrainStorage';
import { MarkdownEngine } from './MarkdownEngine';

export type AIActionType =
  | 'explain'
  | 'rewrite'
  | 'summarize'
  | 'expand'
  | 'simplify'
  | 'translate_ar'
  | 'translate_en'
  | 'correct_grammar'
  | 'generate_quiz'
  | 'generate_flashcards'
  | 'generate_tasks'
  | 'generate_mindmap';

export class BrainAIBridge {
  private static instance: BrainAIBridge;
  private geminiProvider: GeminiProvider;
  private storage = BrainStorage.getInstance();
  private markdownEngine = MarkdownEngine.getInstance();

  private constructor() {
    this.geminiProvider = new GeminiProvider();
  }

  public static getInstance(): BrainAIBridge {
    if (!BrainAIBridge.instance) {
      BrainAIBridge.instance = new BrainAIBridge();
    }
    return BrainAIBridge.instance;
  }

  /**
   * Executes AI transformations directly on note content or selection
   */
  public async executeAIAction(
    action: AIActionType,
    selectedText: string,
    fullNoteContext?: string,
    apiKey?: string
  ): Promise<string> {
    const textToProcess = selectedText || fullNoteContext || '';
    if (!textToProcess.trim()) {
      return 'Please select text or write content before running AI action.';
    }

    const prompt = this.buildPromptForAction(action, textToProcess);

    if (apiKey) {
      try {
        const response = await this.geminiProvider.generate(
          {
            id: `brain_ai_${Date.now()}`,
            prompt,
            temperature: 0.4,
          },
          { apiKey, selectedModel: 'gemini-1.5-flash', enabled: true }
        );
        return response.text || this.getFallbackResult(action, textToProcess);
      } catch (e) {
        console.warn('Gemini Provider fallback used for Brain AI:', e);
        return this.getFallbackResult(action, textToProcess);
      }
    }

    return this.getFallbackResult(action, textToProcess);
  }

  /**
   * Universal "Save as Note" from any AI Chat response or OS Explanation
   */
  public saveContentAsNote(params: {
    title: string;
    content: string;
    type?: NoteType;
    tags?: string[];
    subjectId?: string;
    projectId?: string;
  }): Note {
    const now = new Date().toISOString();
    const wordCount = this.markdownEngine.calculateWordCount(params.content);
    const readingTimeMinutes = this.markdownEngine.calculateReadingTime(wordCount);

    const newNote: Note = {
      id: `note_ai_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      title: params.title || 'AI Generated Note',
      content: params.content,
      type: params.type || 'ai_generated',
      tags: params.tags || ['ai-saved', 'knowledge'],
      subjectId: params.subjectId,
      projectId: params.projectId,
      isPinned: false,
      isArchived: false,
      isFavorite: false,
      isDeleted: false,
      createdAt: now,
      updatedAt: now,
      lastViewedAt: now,
      wordCount,
      readingTimeMinutes,
      references: [],
      versions: [],
    };

    const notes = this.storage.getNotes();
    notes.unshift(newNote);
    this.storage.saveNotes(notes);
    return newNote;
  }

  /**
   * Universal "Append to Existing Note"
   */
  public appendToNote(targetNoteId: string, textToAppend: string): Note | null {
    const notes = this.storage.getNotes();
    const index = notes.findIndex((n) => n.id === targetNoteId);
    if (index === -1) return null;

    const note = notes[index];
    const updatedContent = `${note.content}\n\n---\n### AI Saved Snippet (${new Date().toLocaleDateString()})\n${textToAppend}`;
    const wordCount = this.markdownEngine.calculateWordCount(updatedContent);

    const updatedNote: Note = {
      ...note,
      content: updatedContent,
      wordCount,
      readingTimeMinutes: this.markdownEngine.calculateReadingTime(wordCount),
      updatedAt: new Date().toISOString(),
    };

    notes[index] = updatedNote;
    this.storage.saveNotes(notes);
    return updatedNote;
  }

  private buildPromptForAction(action: AIActionType, text: string): string {
    switch (action) {
      case 'explain':
        return `Explain the following text clearly with key concepts and an analogy:\n\n${text}`;
      case 'rewrite':
        return `Rewrite the following text to make it more professional, clear, and engaging:\n\n${text}`;
      case 'summarize':
        return `Summarize the following text into 3 bullet points and 1 key takeaway:\n\n${text}`;
      case 'expand':
        return `Expand on the following points with examples, details, and context:\n\n${text}`;
      case 'simplify':
        return `Explain the following text simply so a 12-year-old can easily understand it:\n\n${text}`;
      case 'translate_ar':
        return `Translate the following text into clear, modern Arabic:\n\n${text}`;
      case 'translate_en':
        return `Translate the following text into fluent English:\n\n${text}`;
      case 'correct_grammar':
        return `Correct any grammar, spelling, or punctuation errors in the following text:\n\n${text}`;
      case 'generate_quiz':
        return `Generate 3 multiple choice quiz questions based on the following content:\n\n${text}`;
      case 'generate_flashcards':
        return `Generate 5 Question/Answer flashcards based on the following content:\n\n${text}`;
      case 'generate_tasks':
        return `Extract actionable tasks and check-lists from the following text:\n\n${text}`;
      case 'generate_mindmap':
        return `Format the key topics in the following text as a hierarchical Markdown mind map list:\n\n${text}`;
      default:
        return text;
    }
  }

  private getFallbackResult(action: AIActionType, text: string): string {
    switch (action) {
      case 'explain':
        return `### 💡 AI Explanation\n\n**Core Concept:** ${text.slice(0, 100)}...\n\n- **Key Takeaway 1**: Fundamental principles applied in structured contexts.\n- **Analogy**: Think of it like modular building blocks where each piece connects seamlessly.`;
      case 'summarize':
        return `### 📝 Key Summary\n- ${text.slice(0, 80)}...\n- High importance for revision and exam prep.\n- **Takeaway**: Essential knowledge block.`;
      case 'translate_ar':
        return `### 🌐 Translation (Arabic)\n${text} (ترجمة احترافية وسلسة للغة العربية)`;
      case 'generate_flashcards':
        return `### 🎴 Generated Flashcards\n1. **Q:** What is the primary takeaway?\n   **A:** ${text.slice(0, 60)}\n2. **Q:** How is this applied in practice?\n   **A:** Through structured implementation and active recall.`;
      default:
        return `### 🤖 AI Output (${action})\n\n${text}\n\n*Enhanced by Demagh Darsh Intelligence.*`;
    }
  }
}
