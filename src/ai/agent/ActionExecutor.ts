/**
 * ActionExecutor - Safely Executes Actions against System State & Captures Snapshots
 */

import { storageService } from '../../services/storage';
import { ExecutableAction } from './types';
import { ActionValidator } from './ActionValidator';
import { AgentLogger } from './AgentLogger';
import { PersonalizationManager } from '../personalization/PersonalizationManager';

export interface ExecutionActionResult {
  success: boolean;
  action: ExecutableAction;
  createdId?: string;
  error?: string;
}

export class ActionExecutor {
  private validator = new ActionValidator();
  private logger = AgentLogger.getInstance();

  public async executeAction(action: ExecutableAction): Promise<ExecutionActionResult> {
    this.logger.info('ActionExecutor', `Executing action '${action.title}' (${action.type})`);

    // Step 1: Validate action
    const validation = this.validator.validate(action);
    if (!validation.isValid) {
      action.status = 'failed';
      action.error = validation.errors.join('; ');
      return { success: false, action, error: action.error };
    }

    action.status = 'executing';

    try {
      let createdId: string | undefined;

      switch (action.type) {
        case 'create_task': {
          const newTask = storageService.createTask({
            title: action.payload.title,
            description: action.payload.description || '',
            priority: action.payload.priority || 'medium',
            status: action.payload.status || 'planned',
            dueDate: action.payload.dueDate,
            projectId: action.payload.projectId,
            subjectId: action.payload.subjectId,
            examId: action.payload.examId,
            estimatedMinutes: action.payload.estimatedMinutes || 30,
            tags: action.payload.tags || ['AI-Agent'],
            subtasks: action.payload.subtasks || [],
          });
          createdId = newTask.id;
          action.rollbackSnapshot = { actionType: 'create_task', taskId: newTask.id };
          action.affectedObjectId = newTask.id;
          break;
        }

        case 'update_task': {
          const taskId = action.payload.id || action.affectedObjectId;
          const tasks = storageService.getTasks();
          const existing = tasks.find((t) => t.id === taskId);
          if (existing) {
            action.rollbackSnapshot = { actionType: 'update_task', previousTaskState: { ...existing } };
            storageService.updateTask(taskId, action.payload.updates || action.payload);
          }
          break;
        }

        case 'delete_task': {
          const taskId = action.payload.id || action.affectedObjectId;
          const tasks = storageService.getTasks();
          const existing = tasks.find((t) => t.id === taskId);
          if (existing) {
            action.rollbackSnapshot = { actionType: 'delete_task', previousTaskState: { ...existing } };
            storageService.deleteTask(taskId);
          }
          break;
        }

        case 'create_project': {
          const newProj = storageService.createProject({
            name: action.payload.name,
            description: action.payload.description || '',
            color: action.payload.color || '#6366f1',
            status: 'active',
            priority: action.payload.priority || 'medium',
            dueDate: action.payload.dueDate,
          });
          createdId = newProj.id;
          action.rollbackSnapshot = { actionType: 'create_project', projectId: newProj.id };
          action.affectedObjectId = newProj.id;
          break;
        }

        case 'create_goal': {
          const newGoal = storageService.createGoal({
            title: action.payload.title,
            description: action.payload.description || '',
            targetDate: action.payload.targetDate,
            category: action.payload.category || 'academic',
            status: 'active',
          });
          createdId = newGoal.id;
          action.rollbackSnapshot = { actionType: 'create_goal', goalId: newGoal.id };
          action.affectedObjectId = newGoal.id;
          break;
        }

        case 'create_subject': {
          const newSub = storageService.createSubject({
            name: action.payload.name,
            code: action.payload.code || 'SUB-101',
            instructor: action.payload.instructor || 'Professor',
            color: action.payload.color || '#3b82f6',
            semester: action.payload.semester || 'Semester 1',
            description: action.payload.description || '',
          });
          createdId = newSub.id;
          action.rollbackSnapshot = { actionType: 'create_subject', subjectId: newSub.id };
          action.affectedObjectId = newSub.id;
          break;
        }

        case 'create_exam': {
          const newExam = storageService.createExam({
            title: action.payload.title,
            subjectId: action.payload.subjectId || 'default_subject',
            examDate: action.payload.examDate || new Date().toISOString().split('T')[0],
            topicIds: action.payload.topicIds || [],
            description: action.payload.description || '',
          });
          createdId = newExam.id;
          action.rollbackSnapshot = { actionType: 'create_exam', examId: newExam.id };
          action.affectedObjectId = newExam.id;
          break;
        }

        case 'generate_study_plan': {
          const newPlan = storageService.createStudyPlan({
            title: action.payload.title,
            subjectId: action.payload.subjectId || 'default_subject',
            examId: action.payload.examId,
            startDate: action.payload.startDate || new Date().toISOString().split('T')[0],
            endDate: action.payload.endDate || new Date().toISOString().split('T')[0],
            status: 'active',
            dailyTargetMinutes: action.payload.dailyTargetMinutes || 60,
          });
          createdId = newPlan.id;

          // Also generate daily study plan items if provided
          if (action.payload.items && Array.isArray(action.payload.items)) {
            for (const item of action.payload.items) {
              storageService.createStudyPlanItem({
                studyPlanId: newPlan.id,
                date: item.date || newPlan.startDate,
                title: item.title || 'Study Session',
                targetMinutes: item.targetMinutes || 45,
                completed: false,
              });
            }
          }

          action.rollbackSnapshot = { actionType: 'generate_study_plan', studyPlanId: newPlan.id };
          action.affectedObjectId = newPlan.id;
          break;
        }

        case 'create_focus_session': {
          const newSession = storageService.logFocusSession({
            type: action.payload.type || 'pomodoro',
            durationMinutes: action.payload.durationMinutes || 25,
            actualMinutes: action.payload.durationMinutes || 25,
            completed: true,
            taskId: action.payload.taskId,
            notes: action.payload.notes || 'Agent Scheduled Focus',
            xpEarned: 25,
          });
          createdId = newSession.id;
          action.rollbackSnapshot = { actionType: 'create_focus_session', sessionId: newSession.id };
          action.affectedObjectId = newSession.id;
          break;
        }

        default: {
          this.logger.info('ActionExecutor', `Generic action executed: ${action.type}`);
          break;
        }
      }

      action.status = 'completed';
      action.executedAt = new Date().toISOString();

      // Trigger adaptive analysis in background
      PersonalizationManager.getInstance().adaptiveEngine.runBackgroundAnalysis({
        tasks: storageService.getTasks(),
        focusSessions: storageService.getFocusSessions(),
        subjects: storageService.getSubjects(),
        exams: storageService.getExams(),
      });

      return { success: true, action, createdId };
    } catch (err: any) {
      action.status = 'failed';
      action.error = err.message || 'Execution error';
      this.logger.error('ActionExecutor', `Failed executing action '${action.title}'`, err);
      return { success: false, action, error: action.error };
    }
  }
}
