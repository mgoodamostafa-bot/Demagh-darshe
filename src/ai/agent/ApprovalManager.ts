/**
 * ApprovalManager - Manages User Approval, Plan Previews & Approval States
 */

import { AgentPlan, ApprovalRequest, RiskLevel } from './types';
import { AgentLogger } from './AgentLogger';

export class ApprovalManager {
  private logger = AgentLogger.getInstance();

  public createApprovalRequest(plan: AgentPlan): ApprovalRequest {
    const affectedObjectsCount = plan.requiredActions.length;
    let overallRisk: RiskLevel = plan.riskLevel;

    // Upgrade risk level if any action is high risk
    if (plan.requiredActions.some((a) => a.riskLevel === 'high')) {
      overallRisk = 'high';
    }

    const request: ApprovalRequest = {
      id: `appr_${Date.now()}`,
      planId: plan.id,
      summary: plan.summary,
      actionsToPerform: plan.requiredActions,
      affectedObjectsCount,
      estimatedImpact: `Will affect ${affectedObjectsCount} OS records across tasks, plans, and focus blocks.`,
      overallRisk,
      status: 'pending_approval',
      requestedAt: new Date().toISOString(),
    };

    this.logger.info('ApprovalManager', 'Created approval request', request);
    return request;
  }

  public approveRequest(request: ApprovalRequest, userNotes?: string): ApprovalRequest {
    request.status = 'approved';
    request.userNotes = userNotes;
    request.decidedAt = new Date().toISOString();
    this.logger.info('ApprovalManager', `Request ${request.id} APPROVED by user.`);
    return request;
  }

  public rejectRequest(request: ApprovalRequest, reason?: string): ApprovalRequest {
    request.status = 'rejected';
    request.userNotes = reason || 'Rejected by user.';
    request.decidedAt = new Date().toISOString();
    this.logger.info('ApprovalManager', `Request ${request.id} REJECTED by user.`);
    return request;
  }
}
