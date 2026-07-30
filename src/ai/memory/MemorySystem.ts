export interface MemoryItem {
  id: string;
  key: string;
  value: string;
  category: 'preference' | 'academic_fact' | 'goal' | 'interaction' | 'general';
  timestamp: string;
}

export class MemorySystem {
  private static instance: MemorySystem;
  private STORAGE_KEY = 'demagh_darsh_ai_memory';

  private constructor() {}

  public static getInstance(): MemorySystem {
    if (!MemorySystem.instance) {
      MemorySystem.instance = new MemorySystem();
    }
    return MemorySystem.instance;
  }

  public getMemories(): MemoryItem[] {
    const raw = localStorage.getItem(this.STORAGE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }

  public addMemory(key: string, value: string, category: MemoryItem['category'] = 'general'): MemoryItem {
    const memories = this.getMemories();
    const existingIndex = memories.findIndex((m) => m.key.toLowerCase() === key.toLowerCase());

    const newItem: MemoryItem = {
      id: existingIndex !== -1 ? memories[existingIndex].id : `mem_${Date.now()}`,
      key,
      value,
      category,
      timestamp: new Date().toISOString(),
    };

    if (existingIndex !== -1) {
      memories[existingIndex] = newItem;
    } else {
      memories.push(newItem);
    }

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(memories));
    return newItem;
  }

  public removeMemory(id: string): void {
    const memories = this.getMemories().filter((m) => m.id !== id);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(memories));
  }

  public searchMemory(query: string): MemoryItem[] {
    const memories = this.getMemories();
    const q = query.toLowerCase();
    return memories.filter(
      (m) => m.key.toLowerCase().includes(q) || m.value.toLowerCase().includes(q)
    );
  }

  public formatMemoryPrompt(): string {
    const memories = this.getMemories();
    if (memories.length === 0) return '';
    return `\n\n--- AI Long-Term Memory ---\n${memories
      .map((m) => `- [${m.category}] ${m.key}: ${m.value}`)
      .join('\n')}\n`;
  }
}

export const memorySystem = MemorySystem.getInstance();
