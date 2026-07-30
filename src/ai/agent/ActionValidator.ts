/**
 * ActionValidator - Validates Proposed ExecutableActions against State
 */

import { storageService } from '../../services/storage';
import { ExecutableAction } from './types';
import { AgentLogger } from './AgentLogger';

export interface ActionValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

export class ActionValidator {
  private logger = AgentLogger.getInstance();

  public validate(action: ExecutableAction): ActionValidationResult {
    const errors: string[] = [];
    const warnings: string[] = [];

    const existingTasks = storageService.getTasks();
    const existingProjects = storageService.getProjects();
    const existingExams = storageService.getExams();
    const existingSubjects = storageService.getSubjects();

    switch (action.type) {
      case 'create_task': {
        const title = action.payload.title;
        if (!title || typeof title !== 'string') {
          errors.push('Task title is required.');
        } else {
          const duplicate = existingTasks.find(
            (t) => t.title.toLowerCase().trim() === title.toLowerCase().trim() && t.status !== 'completed'
          );
          if (duplicate) {
            warnings.push(`An active task with title '${title}' already exists.`);
          }
        }
        break;
      }

      case 'create_project': {
        const name = action.payload.name;
        if (!name || typeof name !== 'string') {
          errors.push('Project name is required.');
        } else {
          const duplicate = existingProjects.find(
            (p) => p.name.toLowerCase().trim() === name.toLowerCase().trim()
          );
          if (duplicate) {
            warnings.push(`A project named '${name}' already exists.`);
          }
        }
        break;
      }

      case 'create_exam': {
        const title = action.payload.title;
        if (!title) {
          errors.push('Exam title is required.');
        }
        break;
      }

      case 'create_subject': {
        const name = action.payload.name;
        if (!name) {
          errors.push('Subject name is required.');
        }
        break;
      }

      case 'delete_task': {
        const id = action.payload.id || action.affectedObjectId;
        if (!id) {
          errors.push('Task ID is required for deletion.');
        } else {
          const taskExists = existingTasks.some((t) => t.id === id);
          if (!taskExists) {
            errors.push(`Task with ID '${id}' was not found.`);
          }
        }
        break;
      }

      default:
        break;
    }

    const isValid = errors.length === 0;

    if (!isValid) {
      this.logger.warn('ActionValidator', `Validation errors for action '${action.title}'`, errors);
    }

    return { isValid, errors, warnings };
  }
}
