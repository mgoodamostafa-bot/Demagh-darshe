/**
 * AgentMemoryBridge - Bridge to User Memory, Preferences & Knowledge Base Context
 */

import { AgentLogger } from './AgentLogger';

export interface UserMemoryFact {
  id: string;
  category: 'preference' | 'academic' | 'workflow' | 'habit';
  fact: string;
  createdAt: string;
}

export class AgentMemoryBridge {
  private static instance: AgentMemoryBridge;
  private logger = AgentLogger.getInstance();
  private memoryFacts: UserMemoryFact[] = [];
  private STORAGE_KEY = 'demagh_darsh_agent_memory';

  private constructor() {
    this.loadMemory();
  }

  public static getInstance(): AgentMemoryBridge {
    if (!AgentMemoryBridge.instance) {
      AgentMemoryBridge.instance = new AgentMemoryBridge();
    }
    return AgentMemoryBridge.instance;
  }

  private loadMemory() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (data) {
        this.memoryFacts = JSON.parse(data);
      } else {
        // Default seed facts
        this.memoryFacts = [
          {
            id: 'mem_1',
            category: 'workflow',
            fact: 'User prefers 25-minute Pomodoro focus blocks with active recall.',
            createdAt: new Date().toISOString(),
          },
          {
            id: 'mem_2',
            category: 'academic',
            fact: 'User prepares intensively for examinations 5 days in advance.',
            createdAt: new Date().toISOString(),
          },
        ];
        this.saveMemory();
      }
    } catch (e) {
      this.logger.error('AgentMemoryBridge', 'Failed loading memory', e);
    }
  }

  private saveMemory() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.memoryFacts));
    } catch (e) {
      this.logger.error('AgentMemoryBridge', 'Failed saving memory', e);
    }
  }

  public getFacts(): UserMemoryFact[] {
    return [...this.memoryFacts];
  }

  public addFact(category: UserMemoryFact['category'], fact: string) {
    const entry: UserMemoryFact = {
      id: `mem_${Date.now()}`,
      category,
      fact,
      createdAt: new Date().toISOString(),
    };
    this.memoryFacts.unshift(entry);
    this.saveMemory();
    this.logger.info('AgentMemoryBridge', `Saved memory fact: ${fact}`);
  }

  public removeFact(id: string) {
    this.memoryFacts = this.memoryFacts.filter((f) => f.id !== id);
    this.saveMemory();
  }
}
