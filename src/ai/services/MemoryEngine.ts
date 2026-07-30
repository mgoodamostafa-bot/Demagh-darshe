import { AIMemoryData } from '../types/ai';

const MEMORY_STORAGE_KEY = 'demagh_darsh_ai_memory_v1';

export const DEFAULT_AI_MEMORY: AIMemoryData = {
  preferredLanguage: 'auto',
  explanationStyle: 'simple',
  preferredStudyTime: 'morning',
  favoriteProvider: 'gemini',
  favoriteModel: 'gemini-3.6-flash',
  planningStyle: 'flexible',
  motivationStyle: 'encouraging',
  customNotes: [],
};

export class MemoryEngine {
  private listeners: Set<(memory: AIMemoryData) => void> = new Set();

  public getMemory(): AIMemoryData {
    try {
      const raw = localStorage.getItem(MEMORY_STORAGE_KEY);
      if (!raw) return DEFAULT_AI_MEMORY;
      return { ...DEFAULT_AI_MEMORY, ...JSON.parse(raw) };
    } catch {
      return DEFAULT_AI_MEMORY;
    }
  }

  public saveMemory(memory: AIMemoryData): void {
    try {
      localStorage.setItem(MEMORY_STORAGE_KEY, JSON.stringify(memory));
      this.notify(memory);
    } catch (e) {
      console.error('Failed to save AI memory:', e);
    }
  }

  public updateMemory(partial: Partial<AIMemoryData>): AIMemoryData {
    const current = this.getMemory();
    const updated = { ...current, ...partial };
    this.saveMemory(updated);
    return updated;
  }

  public resetMemory(): AIMemoryData {
    this.saveMemory(DEFAULT_AI_MEMORY);
    return DEFAULT_AI_MEMORY;
  }

  /**
   * Export memory as a JSON file download
   */
  public exportMemory(): void {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(this.getMemory(), null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `demagh_darsh_ai_memory_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  }

  /**
   * Import memory from JSON string
   */
  public importMemory(jsonString: string): AIMemoryData {
    try {
      const parsed = JSON.parse(jsonString);
      const updated = { ...DEFAULT_AI_MEMORY, ...parsed };
      this.saveMemory(updated);
      return updated;
    } catch {
      throw new Error('Invalid JSON memory file.');
    }
  }

  public subscribe(listener: (memory: AIMemoryData) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(memory: AIMemoryData) {
    this.listeners.forEach((l) => l(memory));
  }
}

export const memoryEngine = new MemoryEngine();
