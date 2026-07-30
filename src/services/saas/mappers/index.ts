import {
  Task,
  Project,
  Goal,
  Subject,
  Topic,
  Assignment,
  Exam,
  StudyPlan,
  StudyPlanItem,
  FocusSession,
  UserStats,
  UserReward,
  Achievement,
} from '../../../types';

/**
 * Helper to normalize null values from SQL to undefined for TypeScript safety
 */
function clean<T>(val: T): T | undefined {
  return val === null ? undefined : val;
}

export const TaskMapper = {
  toDomain(row: any): Task {
    return {
      id: row.id,
      title: row.title,
      description: clean(row.description),
      status: row.status,
      priority: row.priority,
      dueDate: clean(row.due_date),
      startDate: clean(row.start_date),
      completedAt: clean(row.completed_at),
      estimatedMinutes: clean(row.estimated_minutes),
      actualMinutes: clean(row.actual_minutes),
      tags: row.tags || [],
      subtasks: row.subtasks || [],
      projectId: clean(row.project_id),
      goalId: clean(row.goal_id),
      subjectId: clean(row.subject_id),
      topicId: clean(row.topic_id),
      examId: clean(row.exam_id),
      assignmentId: clean(row.assignment_id),
      studyPlanId: clean(row.study_plan_id),
      parentTaskId: clean(row.parent_task_id),
      recurring: clean(row.recurring),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      workspaceId: row.workspace_id,
      createdBy: row.created_by,
    } as any;
  },

  toInsert(workspaceId: string, userId: string, domain: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) {
    return {
      workspace_id: workspaceId,
      created_by: userId,
      title: domain.title,
      description: domain.description || null,
      status: domain.status || 'inbox',
      priority: domain.priority || 'medium',
      due_date: domain.dueDate || null,
      start_date: domain.startDate || null,
      completed_at: domain.completedAt || null,
      estimated_minutes: domain.estimatedMinutes || null,
      actual_minutes: domain.actualMinutes || null,
      tags: domain.tags || [],
      subtasks: domain.subtasks || [],
      project_id: domain.projectId || null,
      goal_id: domain.goalId || null,
      subject_id: domain.subjectId || null,
      topic_id: domain.topicId || null,
      exam_id: domain.examId || null,
      assignment_id: domain.assignmentId || null,
      study_plan_id: domain.studyPlanId || null,
      parent_task_id: domain.parentTaskId || null,
      recurring: domain.recurring || null,
    };
  },

  toUpdate(domain: Partial<Task>) {
    const update: any = {};
    if (domain.title !== undefined) update.title = domain.title;
    if (domain.description !== undefined) update.description = domain.description || null;
    if (domain.status !== undefined) update.status = domain.status;
    if (domain.priority !== undefined) update.priority = domain.priority;
    if (domain.dueDate !== undefined) update.due_date = domain.dueDate || null;
    if (domain.startDate !== undefined) update.start_date = domain.startDate || null;
    if (domain.completedAt !== undefined) update.completed_at = domain.completedAt || null;
    if (domain.estimatedMinutes !== undefined) update.estimated_minutes = domain.estimatedMinutes || null;
    if (domain.actualMinutes !== undefined) update.actual_minutes = domain.actualMinutes || null;
    if (domain.tags !== undefined) update.tags = domain.tags;
    if (domain.subtasks !== undefined) update.subtasks = domain.subtasks;
    if (domain.projectId !== undefined) update.project_id = domain.projectId || null;
    if (domain.goalId !== undefined) update.goal_id = domain.goalId || null;
    if (domain.subjectId !== undefined) update.subject_id = domain.subjectId || null;
    if (domain.topicId !== undefined) update.topic_id = domain.topicId || null;
    if (domain.examId !== undefined) update.exam_id = domain.examId || null;
    if (domain.assignmentId !== undefined) update.assignment_id = domain.assignmentId || null;
    if (domain.studyPlanId !== undefined) update.study_plan_id = domain.studyPlanId || null;
    if (domain.parentTaskId !== undefined) update.parent_task_id = domain.parentTaskId || null;
    if (domain.recurring !== undefined) update.recurring = domain.recurring || null;
    update.updated_at = new Date().toISOString();
    return update;
  }
};

export const ProjectMapper = {
  toDomain(row: any): Project {
    return {
      id: row.id,
      name: row.name,
      description: clean(row.description),
      color: row.color,
      icon: clean(row.icon),
      status: row.status,
      priority: clean(row.priority),
      goalId: clean(row.goal_id),
      startDate: clean(row.start_date),
      dueDate: clean(row.due_date),
      progressPercent: row.progress_percent,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      workspaceId: row.workspace_id,
      createdBy: row.created_by,
    } as any;
  },

  toInsert(workspaceId: string, userId: string, domain: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'progressPercent'>) {
    return {
      workspace_id: workspaceId,
      created_by: userId,
      name: domain.name,
      description: domain.description || null,
      color: domain.color || '#6366f1',
      icon: domain.icon || null,
      status: domain.status || 'planning',
      priority: domain.priority || null,
      goal_id: domain.goalId || null,
      start_date: domain.startDate || null,
      due_date: domain.dueDate || null,
      progress_percent: 0,
    };
  },

  toUpdate(domain: Partial<Project>) {
    const update: any = {};
    if (domain.name !== undefined) update.name = domain.name;
    if (domain.description !== undefined) update.description = domain.description || null;
    if (domain.color !== undefined) update.color = domain.color;
    if (domain.icon !== undefined) update.icon = domain.icon || null;
    if (domain.status !== undefined) update.status = domain.status;
    if (domain.priority !== undefined) update.priority = domain.priority || null;
    if (domain.goalId !== undefined) update.goal_id = domain.goalId || null;
    if (domain.startDate !== undefined) update.start_date = domain.startDate || null;
    if (domain.dueDate !== undefined) update.due_date = domain.dueDate || null;
    if (domain.progressPercent !== undefined) update.progress_percent = domain.progressPercent;
    update.updated_at = new Date().toISOString();
    return update;
  }
};

export const GoalMapper = {
  toDomain(row: any): Goal {
    return {
      id: row.id,
      title: row.title,
      description: clean(row.description),
      targetDate: clean(row.target_date),
      category: row.category,
      status: row.status,
      progressPercent: row.progress_percent,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      workspaceId: row.workspace_id,
      createdBy: row.created_by,
    } as any;
  },

  toInsert(workspaceId: string, userId: string, domain: Omit<Goal, 'id' | 'createdAt' | 'updatedAt' | 'progressPercent'>) {
    return {
      workspace_id: workspaceId,
      created_by: userId,
      title: domain.title,
      description: domain.description || null,
      target_date: domain.targetDate || null,
      category: domain.category || 'personal',
      status: domain.status || 'active',
      progress_percent: 0,
    };
  },

  toUpdate(domain: Partial<Goal>) {
    const update: any = {};
    if (domain.title !== undefined) update.title = domain.title;
    if (domain.description !== undefined) update.description = domain.description || null;
    if (domain.targetDate !== undefined) update.target_date = domain.targetDate || null;
    if (domain.category !== undefined) update.category = domain.category;
    if (domain.status !== undefined) update.status = domain.status;
    if (domain.progressPercent !== undefined) update.progress_percent = domain.progressPercent;
    update.updated_at = new Date().toISOString();
    return update;
  }
};

export const SubjectMapper = {
  toDomain(row: any): Subject {
    return {
      id: row.id,
      name: row.name,
      code: clean(row.code),
      instructor: clean(row.instructor),
      color: row.color,
      icon: clean(row.icon),
      semester: clean(row.semester),
      credits: clean(row.credits),
      description: clean(row.description),
      notes: clean(row.notes),
      status: clean(row.status),
      createdAt: row.created_at,
      updatedAt: clean(row.updated_at),
      workspaceId: row.workspace_id,
      createdBy: row.created_by,
    } as any;
  },

  toInsert(workspaceId: string, userId: string, domain: Omit<Subject, 'id' | 'createdAt'>) {
    return {
      workspace_id: workspaceId,
      created_by: userId,
      name: domain.name,
      code: domain.code || null,
      instructor: domain.instructor || null,
      color: domain.color || '#6366f1',
      icon: domain.icon || null,
      semester: domain.semester || null,
      credits: domain.credits || null,
      description: domain.description || null,
      notes: domain.notes || null,
      status: domain.status || 'active',
    };
  },

  toUpdate(domain: Partial<Subject>) {
    const update: any = {};
    if (domain.name !== undefined) update.name = domain.name;
    if (domain.code !== undefined) update.code = domain.code || null;
    if (domain.instructor !== undefined) update.instructor = domain.instructor || null;
    if (domain.color !== undefined) update.color = domain.color;
    if (domain.icon !== undefined) update.icon = domain.icon || null;
    if (domain.semester !== undefined) update.semester = domain.semester || null;
    if (domain.credits !== undefined) update.credits = domain.credits || null;
    if (domain.description !== undefined) update.description = domain.description || null;
    if (domain.notes !== undefined) update.notes = domain.notes || null;
    if (domain.status !== undefined) update.status = domain.status;
    update.updated_at = new Date().toISOString();
    return update;
  }
};

export const TopicMapper = {
  toDomain(row: any): Topic {
    return {
      id: row.id,
      subjectId: row.subject_id,
      parentId: clean(row.parent_id),
      chapter: clean(row.chapter),
      title: row.title,
      description: clean(row.description),
      notes: clean(row.notes),
      status: row.status,
      difficulty: clean(row.difficulty),
      estimatedMinutes: clean(row.estimated_minutes),
      actualStudyMinutes: clean(row.actual_study_minutes),
      masteryPercentage: row.mastery_percentage,
      lastReviewedAt: clean(row.last_reviewed_at),
      revisionCount: row.revision_count,
      createdAt: row.created_at,
      updatedAt: clean(row.updated_at),
      workspaceId: row.workspace_id,
      createdBy: row.created_by,
    } as any;
  },

  toInsert(workspaceId: string, userId: string, domain: Omit<Topic, 'id' | 'createdAt'>) {
    return {
      workspace_id: workspaceId,
      created_by: userId,
      subject_id: domain.subjectId,
      parent_id: domain.parentId || null,
      chapter: domain.chapter || null,
      title: domain.title,
      description: domain.description || null,
      notes: domain.notes || null,
      status: domain.status || 'not_started',
      difficulty: domain.difficulty || null,
      estimated_minutes: domain.estimatedMinutes || null,
      actual_study_minutes: domain.actualStudyMinutes || null,
      mastery_percentage: domain.masteryPercentage || 0,
      last_reviewed_at: domain.lastReviewedAt || null,
      revision_count: domain.revisionCount || 0,
    };
  },

  toUpdate(domain: Partial<Topic>) {
    const update: any = {};
    if (domain.subjectId !== undefined) update.subject_id = domain.subjectId;
    if (domain.parentId !== undefined) update.parent_id = domain.parentId || null;
    if (domain.chapter !== undefined) update.chapter = domain.chapter || null;
    if (domain.title !== undefined) update.title = domain.title;
    if (domain.description !== undefined) update.description = domain.description || null;
    if (domain.notes !== undefined) update.notes = domain.notes || null;
    if (domain.status !== undefined) update.status = domain.status;
    if (domain.difficulty !== undefined) update.difficulty = domain.difficulty || null;
    if (domain.estimatedMinutes !== undefined) update.estimated_minutes = domain.estimatedMinutes || null;
    if (domain.actualStudyMinutes !== undefined) update.actual_study_minutes = domain.actualStudyMinutes || null;
    if (domain.masteryPercentage !== undefined) update.mastery_percentage = domain.masteryPercentage;
    if (domain.lastReviewedAt !== undefined) update.last_reviewed_at = domain.lastReviewedAt || null;
    if (domain.revisionCount !== undefined) update.revision_count = domain.revisionCount;
    update.updated_at = new Date().toISOString();
    return update;
  }
};

export const AssignmentMapper = {
  toDomain(row: any): Assignment {
    return {
      id: row.id,
      subjectId: row.subject_id,
      topicIds: row.topic_ids || [],
      title: row.title,
      description: clean(row.description),
      deadline: row.deadline,
      priority: row.priority,
      status: row.status,
      grade: clean(row.grade),
      estimatedMinutes: clean(row.estimated_minutes),
      actualMinutes: clean(row.actual_minutes),
      linkedTaskIds: row.linked_task_ids || [],
      createdAt: row.created_at,
      updatedAt: clean(row.updated_at),
      workspaceId: row.workspace_id,
      createdBy: row.created_by,
    } as any;
  },

  toInsert(workspaceId: string, userId: string, domain: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt'>) {
    return {
      workspace_id: workspaceId,
      created_by: userId,
      subject_id: domain.subjectId,
      topic_ids: domain.topicIds || [],
      title: domain.title,
      description: domain.description || null,
      deadline: domain.deadline,
      priority: domain.priority || 'medium',
      status: domain.status || 'not_started',
      grade: domain.grade || null,
      estimated_minutes: domain.estimatedMinutes || null,
      actual_minutes: domain.actualMinutes || null,
      linked_task_ids: domain.linkedTaskIds || [],
    };
  },

  toUpdate(domain: Partial<Assignment>) {
    const update: any = {};
    if (domain.subjectId !== undefined) update.subject_id = domain.subjectId;
    if (domain.topicIds !== undefined) update.topic_ids = domain.topicIds;
    if (domain.title !== undefined) update.title = domain.title;
    if (domain.description !== undefined) update.description = domain.description || null;
    if (domain.deadline !== undefined) update.deadline = domain.deadline;
    if (domain.priority !== undefined) update.priority = domain.priority;
    if (domain.status !== undefined) update.status = domain.status;
    if (domain.grade !== undefined) update.grade = domain.grade || null;
    if (domain.estimatedMinutes !== undefined) update.estimated_minutes = domain.estimatedMinutes || null;
    if (domain.actualMinutes !== undefined) update.actual_minutes = domain.actualMinutes || null;
    if (domain.linkedTaskIds !== undefined) update.linked_task_ids = domain.linkedTaskIds;
    update.updated_at = new Date().toISOString();
    return update;
  }
};

export const ExamMapper = {
  toDomain(row: any): Exam {
    return {
      id: row.id,
      subjectId: row.subject_id,
      title: row.title,
      description: clean(row.description),
      examDate: row.exam_date,
      location: clean(row.location),
      topicIds: row.topic_ids || [],
      status: clean(row.status),
      preparationPercent: row.preparation_percent,
      studyPlanId: clean(row.study_plan_id),
      createdAt: row.created_at,
      updatedAt: clean(row.updated_at),
      workspaceId: row.workspace_id,
      createdBy: row.created_by,
    } as any;
  },

  toInsert(workspaceId: string, userId: string, domain: Omit<Exam, 'id' | 'createdAt' | 'updatedAt'>) {
    return {
      workspace_id: workspaceId,
      created_by: userId,
      subject_id: domain.subjectId,
      title: domain.title,
      description: domain.description || null,
      exam_date: domain.examDate,
      location: domain.location || null,
      topic_ids: domain.topicIds || [],
      status: domain.status || 'upcoming',
      preparation_percent: domain.preparationPercent || 0,
      study_plan_id: domain.studyPlanId || null,
    };
  },

  toUpdate(domain: Partial<Exam>) {
    const update: any = {};
    if (domain.subjectId !== undefined) update.subject_id = domain.subjectId;
    if (domain.title !== undefined) update.title = domain.title;
    if (domain.description !== undefined) update.description = domain.description || null;
    if (domain.examDate !== undefined) update.exam_date = domain.examDate;
    if (domain.location !== undefined) update.location = domain.location || null;
    if (domain.topicIds !== undefined) update.topic_ids = domain.topicIds;
    if (domain.status !== undefined) update.status = domain.status;
    if (domain.preparationPercent !== undefined) update.preparation_percent = domain.preparationPercent;
    if (domain.studyPlanId !== undefined) update.study_plan_id = domain.studyPlanId || null;
    update.updated_at = new Date().toISOString();
    return update;
  }
};

export const StudyPlanMapper = {
  toDomain(row: any): StudyPlan {
    return {
      id: row.id,
      title: row.title,
      subjectId: row.subject_id,
      examId: clean(row.exam_id),
      startDate: row.start_date,
      endDate: row.end_date,
      status: row.status,
      dailyTargetMinutes: row.daily_target_minutes,
      createdAt: row.created_at,
      updatedAt: clean(row.updated_at),
      workspaceId: row.workspace_id,
      createdBy: row.created_by,
    } as any;
  },

  toInsert(workspaceId: string, userId: string, domain: Omit<StudyPlan, 'id' | 'createdAt' | 'updatedAt'>) {
    return {
      workspace_id: workspaceId,
      created_by: userId,
      title: domain.title,
      subject_id: domain.subjectId,
      exam_id: domain.examId || null,
      start_date: domain.startDate,
      end_date: domain.endDate,
      status: domain.status || 'draft',
      daily_target_minutes: domain.dailyTargetMinutes || 0,
    };
  },

  toUpdate(domain: Partial<StudyPlan>) {
    const update: any = {};
    if (domain.title !== undefined) update.title = domain.title;
    if (domain.subjectId !== undefined) update.subject_id = domain.subjectId;
    if (domain.examId !== undefined) update.exam_id = domain.examId || null;
    if (domain.startDate !== undefined) update.start_date = domain.startDate;
    if (domain.endDate !== undefined) update.end_date = domain.endDate;
    if (domain.status !== undefined) update.status = domain.status;
    if (domain.dailyTargetMinutes !== undefined) update.daily_target_minutes = domain.dailyTargetMinutes;
    update.updated_at = new Date().toISOString();
    return update;
  }
};

export const StudyPlanItemMapper = {
  toDomain(row: any): StudyPlanItem {
    return {
      id: row.id,
      studyPlanId: row.study_plan_id,
      date: row.date,
      title: clean(row.title),
      topicId: clean(row.topic_id),
      taskId: clean(row.task_id),
      targetMinutes: row.target_minutes,
      actualMinutes: clean(row.actual_minutes),
      completed: row.completed,
      createdAt: row.created_at,
      workspaceId: row.workspace_id,
      createdBy: row.created_by,
    } as any;
  },

  toInsert(workspaceId: string, userId: string, domain: Omit<StudyPlanItem, 'id' | 'createdAt'>) {
    return {
      workspace_id: workspaceId,
      created_by: userId,
      study_plan_id: domain.studyPlanId,
      date: domain.date,
      title: domain.title || null,
      topic_id: domain.topicId || null,
      task_id: domain.taskId || null,
      target_minutes: domain.targetMinutes || 0,
      actual_minutes: domain.actualMinutes || null,
      completed: domain.completed || false,
    };
  },

  toUpdate(domain: Partial<StudyPlanItem>) {
    const update: any = {};
    if (domain.studyPlanId !== undefined) update.study_plan_id = domain.studyPlanId;
    if (domain.date !== undefined) update.date = domain.date;
    if (domain.title !== undefined) update.title = domain.title || null;
    if (domain.topicId !== undefined) update.topic_id = domain.topicId || null;
    if (domain.taskId !== undefined) update.task_id = domain.taskId || null;
    if (domain.targetMinutes !== undefined) update.target_minutes = domain.targetMinutes;
    if (domain.actualMinutes !== undefined) update.actual_minutes = domain.actualMinutes || null;
    if (domain.completed !== undefined) update.completed = domain.completed;
    return update;
  }
};

export const FocusSessionMapper = {
  toDomain(row: any): FocusSession {
    return {
      id: row.id,
      type: row.type,
      durationMinutes: row.duration_minutes,
      actualMinutes: row.actual_minutes,
      completed: row.completed,
      taskId: clean(row.task_id),
      projectId: clean(row.project_id),
      goalId: clean(row.goal_id),
      subjectId: clean(row.subject_id),
      topicId: clean(row.topic_id),
      examId: clean(row.exam_id),
      notes: clean(row.notes),
      xpEarned: row.xp_earned,
      createdAt: row.created_at,
      workspaceId: row.workspace_id,
      createdBy: row.created_by,
    } as any;
  },

  toInsert(workspaceId: string, userId: string, domain: Omit<FocusSession, 'id' | 'createdAt'>) {
    return {
      workspace_id: workspaceId,
      created_by: userId,
      type: domain.type,
      duration_minutes: domain.durationMinutes,
      actual_minutes: domain.actualMinutes,
      completed: domain.completed,
      task_id: domain.taskId || null,
      project_id: domain.projectId || null,
      goal_id: domain.goalId || null,
      subject_id: domain.subjectId || null,
      topic_id: domain.topicId || null,
      exam_id: domain.examId || null,
      notes: domain.notes || null,
      xp_earned: domain.xpEarned || 0,
    };
  }
};

export const UserStatsMapper = {
  toDomain(row: any): UserStats {
    if (!row) {
      return {
        xp: 150,
        level: 1,
        streakDays: 3,
        lastActiveDate: new Date().toISOString().split('T')[0],
        tasksCompletedTotal: 4,
        focusMinutesTotal: 75,
        studyMinutesTotal: 50,
        productivityScore: 85,
      };
    }
    return {
      xp: row.xp ?? 150,
      level: row.level ?? 1,
      streakDays: row.streak_days ?? 3,
      lastActiveDate: row.last_active_date || new Date().toISOString().split('T')[0],
      tasksCompletedTotal: row.tasks_completed_total ?? 0,
      focusMinutesTotal: row.focus_minutes_total ?? 0,
      studyMinutesTotal: row.study_minutes_total ?? 0,
      productivityScore: row.productivity_score ?? 85,
    };
  },

  toInsertOrUpdate(userId: string, domain: UserStats) {
    return {
      user_id: userId,
      xp: domain.xp,
      level: domain.level,
      streak_days: domain.streakDays,
      last_active_date: domain.lastActiveDate,
      tasks_completed_total: domain.tasksCompletedTotal,
      focus_minutes_total: domain.focusMinutesTotal,
      study_minutes_total: domain.studyMinutesTotal,
      productivity_score: domain.productivityScore,
      updated_at: new Date().toISOString(),
    };
  }
};

export const UserRewardMapper = {
  toDomain(row: any): UserReward {
    return {
      id: row.id,
      title: row.title,
      description: clean(row.description),
      xpCost: row.xp_cost,
      isUnlocked: row.is_unlocked,
      unlockedAt: clean(row.unlocked_at),
      createdAt: row.created_at,
    };
  }
};
