/**
 * HistoryEngine - Persisted Agent Execution Audit Trail & Rollback Registry
 */

import { HistoryEntry, ExecutableAction } from './types';
import { AgentLogger } from './AgentLogger';

export class HistoryEngine {
  private static instance: HistoryEngine;
  private logger = AgentLogger.getInstance();
  private STORAGE_KEY = 'demagh_darsh_agent_history';
  private history: HistoryEntry[] = [];

  private constructor() {
    this.loadHistory();
  }

  public static getInstance(): HistoryEngine {
    if (!HistoryEngine.instance) {
      HistoryEngine.instance = new HistoryEngine();
    }
    return HistoryEngine.instance;
  }

  private loadHistory() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      if (data) {
        this.history = JSON.parse(data);
      }
    } catch (e) {
      this.logger.error('HistoryEngine', 'Failed loading history', e);
    }
  }

  private saveHistory() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.history));
    } catch (e) {
      this.logger.error('HistoryEngine', 'Failed saving history', e);
    }
  }

  public recordRun(
    userRequest: string,
    intents: HistoryEntry['intents'],
    planSummary: string,
    actionsSnapshot: ExecutableAction[],
    approvalStatus: HistoryEntry['approvalStatus'],
    executionSuccess: boolean
  ): HistoryEntry {
    const entry: HistoryEntry = {
      id: `hist_${Date.now()}`,
      timestamp: new Date().toISOString(),
      userRequest,
      intents,
      planSummary,
      actionsCount: actionsSnapshot.length,
      approvalStatus,
      executionSuccess,
      canRollback: executionSuccess && actionsSnapshot.some((a) => a.rollbackSnapshot),
      rolledBack: false,
      actionsSnapshot,
    };

    this.history.unshift(entry);
    this.saveHistory();
    this.logger.info('HistoryEngine', `Recorded history entry ${entry.id}`, entry);
    return entry;
  }

  public markRolledBack(historyId: string) {
    const item = this.history.find((h) => h.id === historyId);
    if (item) {
      item.rolledBack = true;
      item.rolledBackAt = new Date().toISOString();
      item.canRollback = false;
      this.saveHistory();
      this.logger.info('HistoryEngine', `Marked history item ${historyId} as rolled back.`);
    }
  }

  public getHistory(): HistoryEntry[] {
    return [...this.history];
  }

  public getEntry(id: string): HistoryEntry | undefined {
    return this.history.find((h) => h.id === id);
  }

  public clearHistory() {
    this.history = [];
    this.saveHistory();
  }
}
