/**
 * WorkflowEngine - Pipeline Orchestrator & State Machine
 */

import { IntentDetector } from './IntentDetector';
import { ReasoningEngine } from './ReasoningEngine';
import { Planner } from './Planner';
import { ApprovalManager } from './ApprovalManager';
import { ExecutionEngine, ExecutionProgressCallback } from './ExecutionEngine';
import { ExecutionReport } from './ExecutionReport';
import { HistoryEngine } from './HistoryEngine';
import { RollbackEngine } from './RollbackEngine';
import { AgentContext } from './AgentContext';
import {
  AgentIntent,
  AgentPlan,
  ApprovalRequest,
  ExecutionReportData,
  ReasoningResult,
  WorkflowStep,
} from './types';
import { AgentLogger } from './AgentLogger';

export interface WorkflowState {
  step: WorkflowStep;
  query: string;
  intent?: AgentIntent;
  reasoning?: ReasoningResult;
  plan?: AgentPlan;
  approvalRequest?: ApprovalRequest;
  executionReport?: ExecutionReportData;
  error?: string;
  progress?: { current: number; total: number; actionTitle: string };
}

export class WorkflowEngine {
  private contextService = new AgentContext();
  private intentDetector = new IntentDetector();
  private reasoningEngine = new ReasoningEngine();
  private planner = new Planner();
  private approvalManager = new ApprovalManager();
  private executionEngine = new ExecutionEngine();
  private executionReportEngine = new ExecutionReport();
  private historyEngine = HistoryEngine.getInstance();
  private rollbackEngine = new RollbackEngine();
  private logger = AgentLogger.getInstance();

  private state: WorkflowState = {
    step: 'idle',
    query: '',
  };

  public getState(): WorkflowState {
    return { ...this.state };
  }

  /**
   * Pipeline Phase 1: Process User Query -> Detect Intent -> Reason -> Formulate Plan -> Request Approval
   */
  public async processUserQuery(query: string): Promise<WorkflowState> {
    this.logger.info('WorkflowEngine', `Processing query: "${query}"`);
    this.state = {
      step: 'detecting_intent',
      query,
    };

    try {
      const context = this.contextService.getOSContext();

      // Step 1: Detect Intent
      const intent = this.intentDetector.detectIntent(query);
      this.state.intent = intent;

      // Step 2: Reason
      this.state.step = 'reasoning';
      const reasoning = this.reasoningEngine.reason(intent, context);
      this.state.reasoning = reasoning;

      // Step 3: Plan
      this.state.step = 'planning';
      const plan = this.planner.generatePlan(intent, context);
      this.state.plan = plan;

      // Step 4: Approval Request
      this.state.step = 'awaiting_approval';
      const approvalRequest = this.approvalManager.createApprovalRequest(plan);
      this.state.approvalRequest = approvalRequest;

      this.logger.info('WorkflowEngine', 'Pipeline arrived at awaiting_approval step');
      return { ...this.state };
    } catch (err: any) {
      this.logger.error('WorkflowEngine', 'Pipeline failed during planning phase', err);
      this.state.step = 'failed';
      this.state.error = err.message || 'Workflow planning failed.';
      return { ...this.state };
    }
  }

  /**
   * Pipeline Phase 2: User Approval Decision -> Execution -> Verification -> Report
   */
  public async executeApprovedPlan(userNotes?: string, onProgress?: ExecutionProgressCallback): Promise<WorkflowState> {
    if (!this.state.plan || !this.state.approvalRequest) {
      throw new Error('No active plan or approval request found.');
    }

    this.logger.info('WorkflowEngine', 'User approved plan. Commencing execution.');
    this.approvalManager.approveRequest(this.state.approvalRequest, userNotes);

    this.state.step = 'executing';

    try {
      // Execute actions
      const result = await this.executionEngine.executePlan(this.state.plan, (current, total, actionTitle) => {
        this.state.progress = { current, total, actionTitle };
        if (onProgress) onProgress(current, total, actionTitle);
      });

      // Step 5: Verify & Report
      this.state.step = 'verifying';
      const report = this.executionReportEngine.generateReport(this.state.plan, result);
      this.state.executionReport = report;

      // Record to audit history
      this.historyEngine.recordRun(
        this.state.query,
        [this.state.intent?.primaryIntent || 'custom_command'],
        this.state.plan.summary,
        this.state.plan.requiredActions,
        'approved',
        report.success
      );

      this.state.step = 'completed';
      this.logger.info('WorkflowEngine', 'Workflow completed successfully!');
      return { ...this.state };
    } catch (err: any) {
      this.logger.error('WorkflowEngine', 'Execution phase failed', err);
      this.state.step = 'failed';
      this.state.error = err.message || 'Execution failed.';
      return { ...this.state };
    }
  }

  public rejectPlan(reason?: string): WorkflowState {
    if (this.state.approvalRequest) {
      this.approvalManager.rejectRequest(this.state.approvalRequest, reason);
      if (this.state.plan) {
        this.historyEngine.recordRun(
          this.state.query,
          [this.state.intent?.primaryIntent || 'custom_command'],
          this.state.plan.summary,
          this.state.plan.requiredActions,
          'rejected',
          false
        );
      }
    }

    this.state.step = 'idle';
    this.logger.info('WorkflowEngine', 'Plan rejected by user.');
    return { ...this.state };
  }

  public async rollbackLastRun(historyId: string): Promise<boolean> {
    const entry = this.historyEngine.getEntry(historyId);
    if (!entry || !entry.canRollback) return false;

    const res = this.rollbackEngine.rollbackActionList(entry.actionsSnapshot);
    if (res.success) {
      this.historyEngine.markRolledBack(historyId);
      this.state.step = 'rolled_back';
      return true;
    }
    return false;
  }

  public reset() {
    this.state = {
      step: 'idle',
      query: '',
    };
  }
}
