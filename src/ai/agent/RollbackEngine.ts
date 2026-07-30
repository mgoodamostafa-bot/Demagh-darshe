/**
 * RollbackEngine - Automatic and On-Demand Undo & System State Restoration
 */

import { storageService } from '../../services/storage';
import { ExecutableAction } from './types';
import { AgentLogger } from './AgentLogger';

export interface RollbackResult {
  success: boolean;
  rolledBackCount: number;
  errors: string[];
}

export class RollbackEngine {
  private logger = AgentLogger.getInstance();

  public rollbackAction(action: ExecutableAction): boolean {
    if (!action.rollbackSnapshot) {
      this.logger.warn('RollbackEngine', `No snapshot found for action '${action.title}'`);
      return false;
    }

    try {
      const snapshot = action.rollbackSnapshot;

      switch (snapshot.actionType) {
        case 'create_task': {
          if (snapshot.taskId) {
            storageService.deleteTask(snapshot.taskId);
          }
          break;
        }

        case 'update_task': {
          if (snapshot.previousTaskState) {
            storageService.updateTask(snapshot.previousTaskState.id, snapshot.previousTaskState);
          }
          break;
        }

        case 'delete_task': {
          if (snapshot.previousTaskState) {
            storageService.createTask(snapshot.previousTaskState);
          }
          break;
        }

        case 'create_project': {
          if (snapshot.projectId) {
            storageService.deleteProject(snapshot.projectId);
          }
          break;
        }

        case 'create_goal': {
          if (snapshot.goalId) {
            storageService.deleteGoal(snapshot.goalId);
          }
          break;
        }

        case 'create_subject': {
          if (snapshot.subjectId) {
            storageService.deleteSubject(snapshot.subjectId);
          }
          break;
        }

        case 'create_exam': {
          if (snapshot.examId) {
            storageService.deleteExam(snapshot.examId);
          }
          break;
        }

        case 'generate_study_plan': {
          if (snapshot.studyPlanId) {
            storageService.deleteStudyPlan(snapshot.studyPlanId);
          }
          break;
        }

        default:
          break;
      }

      action.status = 'cancelled';
      this.logger.info('RollbackEngine', `Rolled back action '${action.title}'`);
      return true;
    } catch (err: any) {
      this.logger.error('RollbackEngine', `Error rolling back action '${action.title}'`, err);
      return false;
    }
  }

  public rollbackActionList(actions: ExecutableAction[]): RollbackResult {
    this.logger.info('RollbackEngine', `Initiating rollback for ${actions.length} actions`);
    let rolledBackCount = 0;
    const errors: string[] = [];

    // Rollback in reverse execution order
    const completedActions = [...actions].reverse().filter((a) => a.status === 'completed');

    for (const action of completedActions) {
      const ok = this.rollbackAction(action);
      if (ok) {
        rolledBackCount++;
      } else {
        errors.push(`Failed to rollback action '${action.title}'.`);
      }
    }

    return {
      success: errors.length === 0,
      rolledBackCount,
      errors,
    };
  }
}
