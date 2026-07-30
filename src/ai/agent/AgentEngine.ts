/**
 * AgentEngine - Central Enterprise AI Agent Facade
 */

import { WorkflowEngine, WorkflowState } from './WorkflowEngine';
import { AutomationEngine } from './AutomationEngine';
import { AgentMemoryBridge } from './AgentMemoryBridge';
import { HistoryEngine } from './HistoryEngine';
import { AgentContext } from './AgentContext';
import { AutomationRule, HistoryEntry } from './types';
import { AgentLogger } from './AgentLogger';

export class AgentEngine {
  private static instance: AgentEngine;
  private workflowEngine = new WorkflowEngine();
  private automationEngine = new AutomationEngine();
  private memoryBridge = AgentMemoryBridge.getInstance();
  private historyEngine = HistoryEngine.getInstance();
  private contextService = new AgentContext();
  private logger = AgentLogger.getInstance();

  private constructor() {}

  public static getInstance(): AgentEngine {
    if (!AgentEngine.instance) {
      AgentEngine.instance = new AgentEngine();
    }
    return AgentEngine.instance;
  }

  /**
   * Process a natural language query through the Agent Pipeline
   */
  public async processQuery(query: string): Promise<WorkflowState> {
    return this.workflowEngine.processUserQuery(query);
  }

  /**
   * User approves plan and begins safe execution
   */
  public async approveAndExecute(
    userNotes?: string,
    onProgress?: (current: number, total: number, title: string) => void
  ): Promise<WorkflowState> {
    return this.workflowEngine.executeApprovedPlan(userNotes, onProgress);
  }

  /**
   * User rejects proposed plan
   */
  public rejectPlan(reason?: string): WorkflowState {
    return this.workflowEngine.rejectPlan(reason);
  }

  /**
   * Rollback a previous run by history ID
   */
  public async rollbackRun(historyId: string): Promise<boolean> {
    return this.workflowEngine.rollbackLastRun(historyId);
  }

  /**
   * Get active state of the agent
   */
  public getState(): WorkflowState {
    return this.workflowEngine.getState();
  }

  /**
   * Reset active state
   */
  public resetState() {
    this.workflowEngine.reset();
  }

  /**
   * Evaluate proactive automations for OS context
   */
  public getProactiveAutomations(): AutomationRule[] {
    const context = this.contextService.getOSContext();
    return this.automationEngine.evaluateRules(context);
  }

  /**
   * Get historical audit trail
   */
  public getAuditHistory(): HistoryEntry[] {
    return this.historyEngine.getHistory();
  }

  /**
   * Memory bridge facts
   */
  public getMemoryFacts() {
    return this.memoryBridge.getFacts();
  }

  public addMemoryFact(category: 'preference' | 'academic' | 'workflow' | 'habit', fact: string) {
    this.memoryBridge.addFact(category, fact);
  }
}
