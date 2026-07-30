/**
 * ActionRegistry - Catalog of Registered Executable Action Templates
 */

import { ExecutableAction, ExecutableActionType, RiskLevel } from './types';

export interface ActionDefinition {
  type: ExecutableActionType;
  titleTemplate: string;
  defaultRisk: RiskLevel;
  affectedObjectType: ExecutableAction['affectedObjectType'];
  descriptionTemplate: string;
}

export class ActionRegistry {
  private static definitions: Map<ExecutableActionType, ActionDefinition> = new Map([
    [
      'create_task',
      {
        type: 'create_task',
        titleTemplate: 'Create Task: {title}',
        defaultRisk: 'low',
        affectedObjectType: 'task',
        descriptionTemplate: 'Creates a new task in the workspace.',
      },
    ],
    [
      'update_task',
      {
        type: 'update_task',
        titleTemplate: 'Update Task: {title}',
        defaultRisk: 'low',
        affectedObjectType: 'task',
        descriptionTemplate: 'Updates task details or status.',
      },
    ],
    [
      'delete_task',
      {
        type: 'delete_task',
        titleTemplate: 'Delete Task ID: {id}',
        defaultRisk: 'high',
        affectedObjectType: 'task',
        descriptionTemplate: 'Removes a task from the system.',
      },
    ],
    [
      'create_project',
      {
        type: 'create_project',
        titleTemplate: 'Create Project: {name}',
        defaultRisk: 'low',
        affectedObjectType: 'project',
        descriptionTemplate: 'Creates a new project structure.',
      },
    ],
    [
      'create_goal',
      {
        type: 'create_goal',
        titleTemplate: 'Create Goal: {title}',
        defaultRisk: 'low',
        affectedObjectType: 'goal',
        descriptionTemplate: 'Creates a high-level target goal.',
      },
    ],
    [
      'generate_study_plan',
      {
        type: 'generate_study_plan',
        titleTemplate: 'Generate Study Plan: {title}',
        defaultRisk: 'medium',
        affectedObjectType: 'study_plan',
        descriptionTemplate: 'Builds a multi-day structured study plan.',
      },
    ],
    [
      'generate_revision_plan',
      {
        type: 'generate_revision_plan',
        titleTemplate: 'Schedule Spaced Revision: {topic}',
        defaultRisk: 'low',
        affectedObjectType: 'study_plan',
        descriptionTemplate: 'Schedules optimal active recall intervals.',
      },
    ],
    [
      'create_focus_session',
      {
        type: 'create_focus_session',
        titleTemplate: 'Schedule Focus Session: {duration} min',
        defaultRisk: 'low',
        affectedObjectType: 'focus_session',
        descriptionTemplate: 'Schedules a deep focus session block.',
      },
    ],
    [
      'create_subject',
      {
        type: 'create_subject',
        titleTemplate: 'Create Subject: {name}',
        defaultRisk: 'low',
        affectedObjectType: 'subject',
        descriptionTemplate: 'Adds an academic subject to student workspace.',
      },
    ],
    [
      'create_assignment',
      {
        type: 'create_assignment',
        titleTemplate: 'Create Assignment: {title}',
        defaultRisk: 'low',
        affectedObjectType: 'task',
        descriptionTemplate: 'Tracks an academic assignment deadline.',
      },
    ],
    [
      'create_exam',
      {
        type: 'create_exam',
        titleTemplate: 'Register Exam: {title}',
        defaultRisk: 'medium',
        affectedObjectType: 'exam',
        descriptionTemplate: 'Registers an upcoming exam milestone.',
      },
    ],
    [
      'create_flashcards',
      {
        type: 'create_flashcards',
        titleTemplate: 'Generate Flashcard Deck: {topic}',
        defaultRisk: 'low',
        affectedObjectType: 'notes',
        descriptionTemplate: 'Creates interactive revision flashcards.',
      },
    ],
    [
      'generate_quiz',
      {
        type: 'generate_quiz',
        titleTemplate: 'Build Diagnostic Quiz: {topic}',
        defaultRisk: 'low',
        affectedObjectType: 'notes',
        descriptionTemplate: 'Generates an active recall quiz assessment.',
      },
    ],
    [
      'create_notes',
      {
        type: 'create_notes',
        titleTemplate: 'Create Note: {title}',
        defaultRisk: 'low',
        affectedObjectType: 'notes',
        descriptionTemplate: 'Saves structured notes to knowledge base.',
      },
    ],
    [
      'archive_item',
      {
        type: 'archive_item',
        titleTemplate: 'Archive Item: {title}',
        defaultRisk: 'medium',
        affectedObjectType: 'task',
        descriptionTemplate: 'Archives an item away from active views.',
      },
    ],
    [
      'restore_item',
      {
        type: 'restore_item',
        titleTemplate: 'Restore Archived Item: {title}',
        defaultRisk: 'low',
        affectedObjectType: 'task',
        descriptionTemplate: 'Restores an archived item back to active state.',
      },
    ],
    [
      'export_data',
      {
        type: 'export_data',
        titleTemplate: 'Export System Data',
        defaultRisk: 'low',
        affectedObjectType: 'system',
        descriptionTemplate: 'Exports workspace data to JSON format.',
      },
    ],
    [
      'import_data',
      {
        type: 'import_data',
        titleTemplate: 'Import Data Package',
        defaultRisk: 'high',
        affectedObjectType: 'system',
        descriptionTemplate: 'Restores system state from backup JSON.',
      },
    ],
  ]);

  public static getDefinition(type: ExecutableActionType): ActionDefinition | undefined {
    return this.definitions.get(type);
  }

  public static createAction(
    type: ExecutableActionType,
    payload: Record<string, any>,
    overrides?: Partial<ExecutableAction>
  ): ExecutableAction {
    const def = this.definitions.get(type) || {
      type,
      titleTemplate: `Execute ${type}`,
      defaultRisk: 'low',
      affectedObjectType: 'system',
      descriptionTemplate: 'System operation',
    };

    let title = def.titleTemplate;
    for (const [key, val] of Object.entries(payload)) {
      title = title.replace(`{${key}}`, String(val));
    }

    return {
      id: `act_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type,
      title,
      description: def.descriptionTemplate,
      payload,
      status: 'pending',
      riskLevel: overrides?.riskLevel || def.defaultRisk,
      affectedObjectType: overrides?.affectedObjectType || def.affectedObjectType,
      affectedObjectId: overrides?.affectedObjectId,
      estimatedImpact: overrides?.estimatedImpact || 'Direct state modification',
    };
  }
}
