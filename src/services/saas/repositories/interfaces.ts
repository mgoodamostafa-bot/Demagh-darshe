import {
  SaaSUser,
  SaaSProfile,
  Task,
  Project,
  Goal,
  Subject,
  Topic,
  Assignment,
  Exam,
  StudyPlan,
  StudyPlanItem,
  UserStats,
  Achievement,
  UserReward,
  WorkspaceAIConfig,
  FocusSession,
} from '../../../types';

export interface IUserRepository {
  getCurrentUser(): Promise<SaaSUser | null>;
  getCurrentProfile(): Promise<SaaSProfile | null>;
  updateProfile(updates: Partial<SaaSProfile>): Promise<SaaSProfile>;
  getStats(): Promise<UserStats>;
  addXP(amount: number): Promise<UserStats>;
  updateStats(stats: UserStats): Promise<UserStats>;
  getAchievements(): Promise<Achievement[]>;
  getRewards(): Promise<UserReward[]>;
  createReward(data: { title: string; description?: string; xpCost: number }): Promise<UserReward>;
  redeemReward(rewardId: string): Promise<boolean>;
}

export interface ITaskRepository {
  getTasks(workspaceId: string): Promise<Task[]>;
  createTask(workspaceId: string, userId: string, taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task>;
  updateTask(taskId: string, updates: Partial<Task>): Promise<Task | null>;
  deleteTask(taskId: string): Promise<boolean>;
  addSubtask(taskId: string, title: string): Promise<Task | null>;
  toggleSubtask(taskId: string, subtaskId: string): Promise<Task | null>;
  deleteSubtask(taskId: string, subtaskId: string): Promise<Task | null>;
}

export interface IProjectRepository {
  getProjects(workspaceId: string): Promise<Project[]>;
  createProject(workspaceId: string, userId: string, projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'progressPercent'>): Promise<Project>;
  updateProject(projectId: string, updates: Partial<Project>): Promise<Project | null>;
  deleteProject(projectId: string): Promise<boolean>;
}

export interface IGoalRepository {
  getGoals(workspaceId: string): Promise<Goal[]>;
  createGoal(workspaceId: string, userId: string, goalData: Omit<Goal, 'id' | 'createdAt' | 'updatedAt' | 'progressPercent'>): Promise<Goal>;
  updateGoal(goalId: string, updates: Partial<Goal>): Promise<Goal | null>;
  deleteGoal(goalId: string): Promise<boolean>;
}

export interface ISubjectRepository {
  getSubjects(workspaceId: string): Promise<Subject[]>;
  createSubject(workspaceId: string, userId: string, subjectData: Omit<Subject, 'id' | 'createdAt'>): Promise<Subject>;
  updateSubject(subjectId: string, updates: Partial<Subject>): Promise<Subject | null>;
  deleteSubject(subjectId: string): Promise<boolean>;

  getTopics(workspaceId: string): Promise<Topic[]>;
  createTopic(workspaceId: string, userId: string, topicData: Omit<Topic, 'id' | 'createdAt'>): Promise<Topic>;
  updateTopic(topicId: string, updates: Partial<Topic>): Promise<Topic | null>;
  deleteTopic(topicId: string): Promise<boolean>;

  getAssignments(workspaceId: string): Promise<Assignment[]>;
  createAssignment(workspaceId: string, userId: string, data: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Assignment>;
  updateAssignment(assignmentId: string, updates: Partial<Assignment>): Promise<Assignment | null>;
  deleteAssignment(assignmentId: string): Promise<boolean>;

  getExams(workspaceId: string): Promise<Exam[]>;
  createExam(workspaceId: string, userId: string, data: Omit<Exam, 'id' | 'createdAt' | 'updatedAt'>): Promise<Exam>;
  updateExam(examId: string, updates: Partial<Exam>): Promise<Exam | null>;
  deleteExam(examId: string): Promise<boolean>;

  getStudyPlans(workspaceId: string): Promise<StudyPlan[]>;
  createStudyPlan(workspaceId: string, userId: string, data: Omit<StudyPlan, 'id' | 'createdAt' | 'updatedAt'>): Promise<StudyPlan>;
  updateStudyPlan(planId: string, updates: Partial<StudyPlan>): Promise<StudyPlan | null>;
  deleteStudyPlan(planId: string): Promise<boolean>;

  getStudyPlanItems(workspaceId: string, studyPlanId?: string): Promise<StudyPlanItem[]>;
  createStudyPlanItem(workspaceId: string, userId: string, data: Omit<StudyPlanItem, 'id' | 'createdAt'>): Promise<StudyPlanItem>;
  updateStudyPlanItem(itemId: string, updates: Partial<StudyPlanItem>): Promise<StudyPlanItem | null>;
  deleteStudyPlanItem(itemId: string): Promise<boolean>;
}

export interface INoteRepository {
  getNotes(workspaceId: string): Promise<any[]>;
  saveNote(workspaceId: string, userId: string, noteData: any): Promise<any>;
  deleteNote(noteId: string): Promise<void>;
}

export interface IAIRepository {
  getAIConfig(workspaceId: string): Promise<WorkspaceAIConfig>;
  updateAIConfig(workspaceId: string, updates: Partial<WorkspaceAIConfig>): Promise<WorkspaceAIConfig>;
  getAIMemory(workspaceId: string): Promise<string[]>;
  saveAIMemory(workspaceId: string, memory: string[]): Promise<void>;
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end?: string;
  type: 'task' | 'exam' | 'assignment' | 'study_plan_item';
  status?: string;
  color?: string;
}

export interface ICalendarRepository {
  getEvents(workspaceId: string, startDate: string, endDate: string): Promise<CalendarEvent[]>;
}

export interface IFocusSessionRepository {
  getFocusSessions(workspaceId: string): Promise<FocusSession[]>;
  createFocusSession(workspaceId: string, userId: string, data: Omit<FocusSession, 'id' | 'createdAt'>): Promise<FocusSession>;
}
