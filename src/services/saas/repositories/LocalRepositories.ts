import {
  IUserRepository,
  ITaskRepository,
  IProjectRepository,
  IGoalRepository,
  ISubjectRepository,
  INoteRepository,
  IAIRepository,
  ICalendarRepository,
  CalendarEvent,
  IFocusSessionRepository,
} from './interfaces';
import { IStorageProvider } from '../IStorageProvider';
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

// Storage keys for SaaS multi-tenant sandbox
const SAAS_KEYS = {
  TASKS: 'saas_tasks',
  PROJECTS: 'saas_projects',
  GOALS: 'saas_goals',
  SUBJECTS: 'saas_subjects',
  TOPICS: 'saas_topics',
  ASSIGNMENTS: 'saas_assignments',
  EXAMS: 'saas_exams',
  STUDY_PLANS: 'saas_study_plans',
  STUDY_PLAN_ITEMS: 'saas_study_plan_items',
  NOTES: 'saas_notes',
  AI_CONFIGS: 'saas_ai_configs',
  AI_MEMORIES: 'saas_ai_memories',
  STATS: 'saas_stats',
  ACHIEVEMENTS: 'saas_achievements',
  REWARDS: 'saas_rewards',
  USER_PROFILE: 'saas_user_profile',
};

export class LocalUserRepository implements IUserRepository {
  private storage: IStorageProvider;

  constructor(storage: IStorageProvider) {
    this.storage = storage;
  }

  public async getCurrentUser(): Promise<SaaSUser | null> {
    return this.storage.getItem<SaaSUser | null>('demagh_darsh_auth_user', null);
  }

  public async getCurrentProfile(): Promise<SaaSProfile | null> {
    return this.storage.getItem<SaaSProfile | null>('demagh_darsh_auth_profile', null);
  }

  public async updateProfile(updates: Partial<SaaSProfile>): Promise<SaaSProfile> {
    const current = await this.getCurrentProfile();
    const fallbackProfile: SaaSProfile = {
      id: 'local-profile',
      userId: 'local-user',
      fullName: updates.fullName || 'Guest',
      subscriptionTier: 'free',
      onboarded: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updated = { ...(current || fallbackProfile), ...updates, updatedAt: new Date().toISOString() };
    await this.storage.setItem('demagh_darsh_auth_profile', updated);
    return updated;
  }

  public async getStats(): Promise<UserStats> {
    const defaultStats: UserStats = {
      xp: 150,
      level: 1,
      streakDays: 3,
      lastActiveDate: new Date().toISOString().split('T')[0],
      tasksCompletedTotal: 4,
      focusMinutesTotal: 75,
      studyMinutesTotal: 50,
      productivityScore: 85,
    };
    return this.storage.getItem<UserStats>(SAAS_KEYS.STATS, defaultStats);
  }

  public async addXP(amount: number): Promise<UserStats> {
    const stats = await this.getStats();
    const newXp = stats.xp + amount;
    const newLevel = Math.floor(newXp / 200) + 1;
    const updated = { ...stats, xp: newXp, level: newLevel };
    await this.storage.setItem(SAAS_KEYS.STATS, updated);
    return updated;
  }

  public async updateStats(stats: UserStats): Promise<UserStats> {
    await this.storage.setItem(SAAS_KEYS.STATS, stats);
    return stats;
  }

  public async getAchievements(): Promise<Achievement[]> {
    const defaultAchievements: Achievement[] = [
      {
        id: 'ach_first_task',
        titleAr: 'أول خطوة في الطريق',
        titleEn: 'First Step Forward',
        descAr: 'أكملت أول مهمة لك على نظام دماغ درش.',
        descEn: 'Completed your first task on Demagh Darsh.',
        icon: 'CheckCircle2',
        xpReward: 50,
        unlockedAt: new Date().toISOString(),
        category: 'productivity',
      },
      {
        id: 'ach_focus_master',
        titleAr: 'سيد التركيز',
        titleEn: 'Focus Master',
        descAr: 'أكملت 60 دقيقة من التركيز العميق.',
        descEn: 'Completed 60 minutes of deep focus time.',
        icon: 'Timer',
        xpReward: 100,
        unlockedAt: new Date().toISOString(),
        category: 'focus',
      },
      {
        id: 'ach_streak_3',
        titleAr: 'شعلة الاستمرارية',
        titleEn: 'Consistency Flame',
        descAr: 'حافظت على الاستمرارية لمدة 3 أيام متتالية.',
        descEn: 'Maintained a 3-day streak.',
        icon: 'Flame',
        xpReward: 75,
        unlockedAt: new Date().toISOString(),
        category: 'streak',
      },
    ];
    return this.storage.getItem<Achievement[]>(SAAS_KEYS.ACHIEVEMENTS, defaultAchievements);
  }

  public async getRewards(): Promise<UserReward[]> {
    const defaultRewards: UserReward[] = [
      {
        id: 'rew_1',
        title: 'استراحة قهوة 15 دقيقة ☕',
        description: 'خذ استراحة بدون أي شعور بالذنب.',
        xpCost: 100,
        isUnlocked: false,
        createdAt: new Date().toISOString(),
      },
      {
        id: 'rew_2',
        title: 'مشاهدة حلقة من مسلسل مفضل 🎬',
        description: 'مكافأة بعد إنجاز مشروع أو جلسة تركيز طويـلة.',
        xpCost: 300,
        isUnlocked: false,
        createdAt: new Date().toISOString(),
      },
    ];
    return this.storage.getItem<UserReward[]>(SAAS_KEYS.REWARDS, defaultRewards);
  }

  public async createReward(data: { title: string; description?: string; xpCost: number }): Promise<UserReward> {
    const rewards = await this.getRewards();
    const newRew: UserReward = {
      id: `rew_${Date.now()}`,
      title: data.title,
      description: data.description,
      xpCost: data.xpCost,
      isUnlocked: false,
      createdAt: new Date().toISOString(),
    };
    await this.storage.setItem(SAAS_KEYS.REWARDS, [newRew, ...rewards]);
    return newRew;
  }

  public async redeemReward(rewardId: string): Promise<boolean> {
    const rewards = await this.getRewards();
    const reward = rewards.find((r) => r.id === rewardId);
    const stats = await this.getStats();

    if (!reward || reward.isUnlocked || stats.xp < reward.xpCost) return false;

    reward.isUnlocked = true;
    reward.unlockedAt = new Date().toISOString();

    await this.storage.setItem(SAAS_KEYS.REWARDS, rewards);
    return true;
  }
}

export class LocalTaskRepository implements ITaskRepository {
  private storage: IStorageProvider;

  constructor(storage: IStorageProvider) {
    this.storage = storage;
  }

  public async getTasks(workspaceId: string): Promise<Task[]> {
    const tasks = await this.storage.getItem<Task[]>(SAAS_KEYS.TASKS, []);
    return tasks.filter((t: any) => t.workspaceId === workspaceId);
  }

  public async createTask(workspaceId: string, userId: string, taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Promise<Task> {
    const allTasks = await this.storage.getItem<Task[]>(SAAS_KEYS.TASKS, []);
    const now = new Date().toISOString();
    const newTask: Task = {
      ...taskData,
      id: `task_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: now,
      updatedAt: now,
    } as any;

    // Inject SaaS tenant metadata
    (newTask as any).workspaceId = workspaceId;
    (newTask as any).createdBy = userId;

    await this.storage.setItem(SAAS_KEYS.TASKS, [newTask, ...allTasks]);
    return newTask;
  }

  public async updateTask(taskId: string, updates: Partial<Task>): Promise<Task | null> {
    const allTasks = await this.storage.getItem<Task[]>(SAAS_KEYS.TASKS, []);
    const index = allTasks.findIndex((t) => t.id === taskId);
    if (index === -1) return null;

    const current = allTasks[index];
    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    allTasks[index] = updated;
    await this.storage.setItem(SAAS_KEYS.TASKS, allTasks);
    return updated;
  }

  public async deleteTask(taskId: string): Promise<boolean> {
    const allTasks = await this.storage.getItem<Task[]>(SAAS_KEYS.TASKS, []);
    const filtered = allTasks.filter((t) => t.id !== taskId);
    if (filtered.length === allTasks.length) return false;
    await this.storage.setItem(SAAS_KEYS.TASKS, filtered);
    return true;
  }

  public async addSubtask(taskId: string, title: string): Promise<Task | null> {
    const task = (await this.storage.getItem<Task[]>(SAAS_KEYS.TASKS, [])).find((t) => t.id === taskId);
    if (!task) return null;

    const newSubtask = {
      id: `st_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      title,
      completed: false,
    };

    const updatedSubtasks = [...task.subtasks, newSubtask];
    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }

  public async toggleSubtask(taskId: string, subtaskId: string): Promise<Task | null> {
    const task = (await this.storage.getItem<Task[]>(SAAS_KEYS.TASKS, [])).find((t) => t.id === taskId);
    if (!task) return null;

    const updatedSubtasks = task.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );

    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }

  public async deleteSubtask(taskId: string, subtaskId: string): Promise<Task | null> {
    const task = (await this.storage.getItem<Task[]>(SAAS_KEYS.TASKS, [])).find((t) => t.id === taskId);
    if (!task) return null;

    const updatedSubtasks = task.subtasks.filter((st) => st.id !== subtaskId);
    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }
}

export class LocalProjectRepository implements IProjectRepository {
  private storage: IStorageProvider;

  constructor(storage: IStorageProvider) {
    this.storage = storage;
  }

  public async getProjects(workspaceId: string): Promise<Project[]> {
    const projects = await this.storage.getItem<Project[]>(SAAS_KEYS.PROJECTS, []);
    return projects.filter((p: any) => p.workspaceId === workspaceId);
  }

  public async createProject(workspaceId: string, userId: string, projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'progressPercent'>): Promise<Project> {
    const allProjects = await this.storage.getItem<Project[]>(SAAS_KEYS.PROJECTS, []);
    const now = new Date().toISOString();
    const newProject: Project = {
      ...projectData,
      id: `proj_${Date.now()}`,
      progressPercent: 0,
      createdAt: now,
      updatedAt: now,
    } as any;

    (newProject as any).workspaceId = workspaceId;
    (newProject as any).createdBy = userId;

    await this.storage.setItem(SAAS_KEYS.PROJECTS, [newProject, ...allProjects]);
    return newProject;
  }

  public async updateProject(projectId: string, updates: Partial<Project>): Promise<Project | null> {
    const allProjects = await this.storage.getItem<Project[]>(SAAS_KEYS.PROJECTS, []);
    const index = allProjects.findIndex((p) => p.id === projectId);
    if (index === -1) return null;

    const current = allProjects[index];
    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    allProjects[index] = updated;
    await this.storage.setItem(SAAS_KEYS.PROJECTS, allProjects);
    return updated;
  }

  public async deleteProject(projectId: string): Promise<boolean> {
    const allProjects = await this.storage.getItem<Project[]>(SAAS_KEYS.PROJECTS, []);
    const filtered = allProjects.filter((p) => p.id !== projectId);
    if (filtered.length === allProjects.length) return false;
    await this.storage.setItem(SAAS_KEYS.PROJECTS, filtered);
    return true;
  }
}

export class LocalGoalRepository implements IGoalRepository {
  private storage: IStorageProvider;

  constructor(storage: IStorageProvider) {
    this.storage = storage;
  }

  public async getGoals(workspaceId: string): Promise<Goal[]> {
    const goals = await this.storage.getItem<Goal[]>(SAAS_KEYS.GOALS, []);
    return goals.filter((g: any) => g.workspaceId === workspaceId);
  }

  public async createGoal(workspaceId: string, userId: string, goalData: Omit<Goal, 'id' | 'createdAt' | 'updatedAt' | 'progressPercent'>): Promise<Goal> {
    const allGoals = await this.storage.getItem<Goal[]>(SAAS_KEYS.GOALS, []);
    const now = new Date().toISOString();
    const newGoal: Goal = {
      ...goalData,
      id: `goal_${Date.now()}`,
      progressPercent: 0,
      createdAt: now,
      updatedAt: now,
    } as any;

    (newGoal as any).workspaceId = workspaceId;
    (newGoal as any).createdBy = userId;

    await this.storage.setItem(SAAS_KEYS.GOALS, [newGoal, ...allGoals]);
    return newGoal;
  }

  public async updateGoal(goalId: string, updates: Partial<Goal>): Promise<Goal | null> {
    const allGoals = await this.storage.getItem<Goal[]>(SAAS_KEYS.GOALS, []);
    const index = allGoals.findIndex((g) => g.id === goalId);
    if (index === -1) return null;

    const current = allGoals[index];
    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    allGoals[index] = updated;
    await this.storage.setItem(SAAS_KEYS.GOALS, allGoals);
    return updated;
  }

  public async deleteGoal(goalId: string): Promise<boolean> {
    const allGoals = await this.storage.getItem<Goal[]>(SAAS_KEYS.GOALS, []);
    const filtered = allGoals.filter((g) => g.id !== goalId);
    if (filtered.length === allGoals.length) return false;
    await this.storage.setItem(SAAS_KEYS.GOALS, filtered);
    return true;
  }
}

export class LocalSubjectRepository implements ISubjectRepository {
  private storage: IStorageProvider;

  constructor(storage: IStorageProvider) {
    this.storage = storage;
  }

  // Subjects
  public async getSubjects(workspaceId: string): Promise<Subject[]> {
    return (await this.storage.getItem<Subject[]>(SAAS_KEYS.SUBJECTS, [])).filter((s: any) => s.workspaceId === workspaceId);
  }

  public async createSubject(workspaceId: string, userId: string, subjectData: Omit<Subject, 'id' | 'createdAt'>): Promise<Subject> {
    const all = await this.storage.getItem<Subject[]>(SAAS_KEYS.SUBJECTS, []);
    const newSubj: Subject = {
      ...subjectData,
      id: `subj_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    (newSubj as any).workspaceId = workspaceId;
    (newSubj as any).createdBy = userId;

    await this.storage.setItem(SAAS_KEYS.SUBJECTS, [...all, newSubj]);
    return newSubj;
  }

  public async updateSubject(subjectId: string, updates: Partial<Subject>): Promise<Subject | null> {
    const all = await this.storage.getItem<Subject[]>(SAAS_KEYS.SUBJECTS, []);
    const index = all.findIndex((s) => s.id === subjectId);
    if (index === -1) return null;
    const updated = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
    all[index] = updated;
    await this.storage.setItem(SAAS_KEYS.SUBJECTS, all);
    return updated;
  }

  public async deleteSubject(subjectId: string): Promise<boolean> {
    const all = await this.storage.getItem<Subject[]>(SAAS_KEYS.SUBJECTS, []);
    const filtered = all.filter((s) => s.id !== subjectId);
    if (filtered.length === all.length) return false;
    await this.storage.setItem(SAAS_KEYS.SUBJECTS, filtered);
    return true;
  }

  // Topics
  public async getTopics(workspaceId: string): Promise<Topic[]> {
    return (await this.storage.getItem<Topic[]>(SAAS_KEYS.TOPICS, [])).filter((t: any) => t.workspaceId === workspaceId);
  }

  public async createTopic(workspaceId: string, userId: string, topicData: Omit<Topic, 'id' | 'createdAt'>): Promise<Topic> {
    const all = await this.storage.getItem<Topic[]>(SAAS_KEYS.TOPICS, []);
    const newTopic: Topic = {
      ...topicData,
      id: `topic_${Date.now()}`,
      createdAt: new Date().toISOString(),
    } as any;
    (newTopic as any).workspaceId = workspaceId;
    (newTopic as any).createdBy = userId;

    await this.storage.setItem(SAAS_KEYS.TOPICS, [...all, newTopic]);
    return newTopic;
  }

  public async updateTopic(topicId: string, updates: Partial<Topic>): Promise<Topic | null> {
    const all = await this.storage.getItem<Topic[]>(SAAS_KEYS.TOPICS, []);
    const index = all.findIndex((t) => t.id === topicId);
    if (index === -1) return null;
    const updated = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
    all[index] = updated;
    await this.storage.setItem(SAAS_KEYS.TOPICS, all);
    return updated;
  }

  public async deleteTopic(topicId: string): Promise<boolean> {
    const all = await this.storage.getItem<Topic[]>(SAAS_KEYS.TOPICS, []);
    const filtered = all.filter((t) => t.id !== topicId);
    if (filtered.length === all.length) return false;
    await this.storage.setItem(SAAS_KEYS.TOPICS, filtered);
    return true;
  }

  // Assignments
  public async getAssignments(workspaceId: string): Promise<Assignment[]> {
    return (await this.storage.getItem<Assignment[]>(SAAS_KEYS.ASSIGNMENTS, [])).filter((a: any) => a.workspaceId === workspaceId);
  }

  public async createAssignment(workspaceId: string, userId: string, data: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Assignment> {
    const all = await this.storage.getItem<Assignment[]>(SAAS_KEYS.ASSIGNMENTS, []);
    const newAsgn: Assignment = {
      ...data,
      id: `asgn_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    (newAsgn as any).workspaceId = workspaceId;
    (newAsgn as any).createdBy = userId;

    await this.storage.setItem(SAAS_KEYS.ASSIGNMENTS, [newAsgn, ...all]);
    return newAsgn;
  }

  public async updateAssignment(assignmentId: string, updates: Partial<Assignment>): Promise<Assignment | null> {
    const all = await this.storage.getItem<Assignment[]>(SAAS_KEYS.ASSIGNMENTS, []);
    const index = all.findIndex((a) => a.id === assignmentId);
    if (index === -1) return null;
    const updated = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
    all[index] = updated;
    await this.storage.setItem(SAAS_KEYS.ASSIGNMENTS, all);
    return updated;
  }

  public async deleteAssignment(assignmentId: string): Promise<boolean> {
    const all = await this.storage.getItem<Assignment[]>(SAAS_KEYS.ASSIGNMENTS, []);
    const filtered = all.filter((a) => a.id !== assignmentId);
    if (filtered.length === all.length) return false;
    await this.storage.setItem(SAAS_KEYS.ASSIGNMENTS, filtered);
    return true;
  }

  // Exams
  public async getExams(workspaceId: string): Promise<Exam[]> {
    return (await this.storage.getItem<Exam[]>(SAAS_KEYS.EXAMS, [])).filter((e: any) => e.workspaceId === workspaceId);
  }

  public async createExam(workspaceId: string, userId: string, data: Omit<Exam, 'id' | 'createdAt' | 'updatedAt'>): Promise<Exam> {
    const all = await this.storage.getItem<Exam[]>(SAAS_KEYS.EXAMS, []);
    const newExam: Exam = {
      ...data,
      id: `exam_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    (newExam as any).workspaceId = workspaceId;
    (newExam as any).createdBy = userId;

    await this.storage.setItem(SAAS_KEYS.EXAMS, [newExam, ...all]);
    return newExam;
  }

  public async updateExam(examId: string, updates: Partial<Exam>): Promise<Exam | null> {
    const all = await this.storage.getItem<Exam[]>(SAAS_KEYS.EXAMS, []);
    const index = all.findIndex((e) => e.id === examId);
    if (index === -1) return null;
    const updated = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
    all[index] = updated;
    await this.storage.setItem(SAAS_KEYS.EXAMS, all);
    return updated;
  }

  public async deleteExam(examId: string): Promise<boolean> {
    const all = await this.storage.getItem<Exam[]>(SAAS_KEYS.EXAMS, []);
    const filtered = all.filter((e) => e.id !== examId);
    if (filtered.length === all.length) return false;
    await this.storage.setItem(SAAS_KEYS.EXAMS, filtered);
    return true;
  }

  // Study Plans
  public async getStudyPlans(workspaceId: string): Promise<StudyPlan[]> {
    return (await this.storage.getItem<StudyPlan[]>(SAAS_KEYS.STUDY_PLANS, [])).filter((p: any) => p.workspaceId === workspaceId);
  }

  public async createStudyPlan(workspaceId: string, userId: string, data: Omit<StudyPlan, 'id' | 'createdAt' | 'updatedAt'>): Promise<StudyPlan> {
    const all = await this.storage.getItem<StudyPlan[]>(SAAS_KEYS.STUDY_PLANS, []);
    const newPlan: StudyPlan = {
      ...data,
      id: `plan_${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    (newPlan as any).workspaceId = workspaceId;
    (newPlan as any).createdBy = userId;

    await this.storage.setItem(SAAS_KEYS.STUDY_PLANS, [newPlan, ...all]);
    return newPlan;
  }

  public async updateStudyPlan(planId: string, updates: Partial<StudyPlan>): Promise<StudyPlan | null> {
    const all = await this.storage.getItem<StudyPlan[]>(SAAS_KEYS.STUDY_PLANS, []);
    const index = all.findIndex((p) => p.id === planId);
    if (index === -1) return null;
    const updated = { ...all[index], ...updates, updatedAt: new Date().toISOString() };
    all[index] = updated;
    await this.storage.setItem(SAAS_KEYS.STUDY_PLANS, all);
    return updated;
  }

  public async deleteStudyPlan(planId: string): Promise<boolean> {
    const all = await this.storage.getItem<StudyPlan[]>(SAAS_KEYS.STUDY_PLANS, []);
    const filtered = all.filter((p) => p.id !== planId);
    if (filtered.length === all.length) return false;
    await this.storage.setItem(SAAS_KEYS.STUDY_PLANS, filtered);
    return true;
  }

  // Study Plan Items
  public async getStudyPlanItems(workspaceId: string, studyPlanId?: string): Promise<StudyPlanItem[]> {
    const all = (await this.storage.getItem<StudyPlanItem[]>(SAAS_KEYS.STUDY_PLAN_ITEMS, [])).filter((i: any) => i.workspaceId === workspaceId);
    if (studyPlanId) {
      return all.filter((item) => item.studyPlanId === studyPlanId);
    }
    return all;
  }

  public async createStudyPlanItem(workspaceId: string, userId: string, data: Omit<StudyPlanItem, 'id' | 'createdAt'>): Promise<StudyPlanItem> {
    const all = await this.storage.getItem<StudyPlanItem[]>(SAAS_KEYS.STUDY_PLAN_ITEMS, []);
    const newItem: StudyPlanItem = {
      ...data,
      id: `spi_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    (newItem as any).workspaceId = workspaceId;
    (newItem as any).createdBy = userId;

    await this.storage.setItem(SAAS_KEYS.STUDY_PLAN_ITEMS, [...all, newItem]);
    return newItem;
  }

  public async updateStudyPlanItem(itemId: string, updates: Partial<StudyPlanItem>): Promise<StudyPlanItem | null> {
    const all = await this.storage.getItem<StudyPlanItem[]>(SAAS_KEYS.STUDY_PLAN_ITEMS, []);
    const index = all.findIndex((i) => i.id === itemId);
    if (index === -1) return null;
    const updated = { ...all[index], ...updates };
    all[index] = updated;
    await this.storage.setItem(SAAS_KEYS.STUDY_PLAN_ITEMS, all);
    return updated;
  }

  public async deleteStudyPlanItem(itemId: string): Promise<boolean> {
    const all = await this.storage.getItem<StudyPlanItem[]>(SAAS_KEYS.STUDY_PLAN_ITEMS, []);
    const filtered = all.filter((i) => i.id !== itemId);
    if (filtered.length === all.length) return false;
    await this.storage.setItem(SAAS_KEYS.STUDY_PLAN_ITEMS, filtered);
    return true;
  }
}

export class LocalNoteRepository implements INoteRepository {
  private storage: IStorageProvider;

  constructor(storage: IStorageProvider) {
    this.storage = storage;
  }

  public async getNotes(workspaceId: string): Promise<any[]> {
    const notes = await this.storage.getItem<any[]>(SAAS_KEYS.NOTES, []);
    return notes.filter((n) => n.workspaceId === workspaceId);
  }

  public async saveNote(workspaceId: string, userId: string, noteData: any): Promise<any> {
    const allNotes = await this.storage.getItem<any[]>(SAAS_KEYS.NOTES, []);
    const now = new Date().toISOString();

    if (noteData.id) {
      const index = allNotes.findIndex((n) => n.id === noteData.id);
      if (index !== -1) {
        const updated = {
          ...allNotes[index],
          ...noteData,
          updatedAt: now,
        };
        allNotes[index] = updated;
        await this.storage.setItem(SAAS_KEYS.NOTES, allNotes);
        return updated;
      }
    }

    const newNote = {
      ...noteData,
      id: noteData.id || `note_${Date.now()}`,
      workspaceId,
      createdBy: userId,
      createdAt: now,
      updatedAt: now,
    };

    allNotes.unshift(newNote);
    await this.storage.setItem(SAAS_KEYS.NOTES, allNotes);
    return newNote;
  }

  public async deleteNote(noteId: string): Promise<void> {
    const allNotes = await this.storage.getItem<any[]>(SAAS_KEYS.NOTES, []);
    const filtered = allNotes.filter((n) => n.id !== noteId);
    await this.storage.setItem(SAAS_KEYS.NOTES, filtered);
  }
}

export class LocalAIRepository implements IAIRepository {
  private storage: IStorageProvider;

  constructor(storage: IStorageProvider) {
    this.storage = storage;
  }

  public async getAIConfig(workspaceId: string): Promise<WorkspaceAIConfig> {
    const configs = await this.storage.getItem<Record<string, WorkspaceAIConfig>>(SAAS_KEYS.AI_CONFIGS, {});
    const defaultVal: WorkspaceAIConfig = {
      workspaceId,
      provider: 'gemini',
      preferredModel: 'gemini-2.5-flash',
      systemPrompt: 'أنت مستشار درش للإنتاجية والتعلم الذكي.',
      updatedAt: new Date().toISOString(),
    };
    return configs[workspaceId] || defaultVal;
  }

  public async updateAIConfig(workspaceId: string, updates: Partial<WorkspaceAIConfig>): Promise<WorkspaceAIConfig> {
    const configs = await this.storage.getItem<Record<string, WorkspaceAIConfig>>(SAAS_KEYS.AI_CONFIGS, {});
    const current = configs[workspaceId] || {
      workspaceId,
      provider: 'gemini',
      preferredModel: 'gemini-2.5-flash',
      systemPrompt: 'أنت مستشار درش للإنتاجية والتعلم الذكي.',
      updatedAt: new Date().toISOString(),
    };

    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    configs[workspaceId] = updated;
    await this.storage.setItem(SAAS_KEYS.AI_CONFIGS, configs);
    return updated;
  }

  public async getAIMemory(workspaceId: string): Promise<string[]> {
    const memories = await this.storage.getItem<Record<string, string[]>>(SAAS_KEYS.AI_MEMORIES, {});
    return memories[workspaceId] || [];
  }

  public async saveAIMemory(workspaceId: string, memory: string[]): Promise<void> {
    const memories = await this.storage.getItem<Record<string, string[]>>(SAAS_KEYS.AI_MEMORIES, {});
    memories[workspaceId] = memory;
    await this.storage.setItem(SAAS_KEYS.AI_MEMORIES, memories);
  }
}

export class LocalCalendarRepository implements ICalendarRepository {
  private storage: IStorageProvider;

  constructor(storage: IStorageProvider) {
    this.storage = storage;
  }

  public async getEvents(workspaceId: string, startDate: string, endDate: string): Promise<CalendarEvent[]> {
    // Aggregates tasks, exams, assignments, and study plan items into uniform CalendarEvent elements!
    const tasks = (await this.storage.getItem<Task[]>(SAAS_KEYS.TASKS, [])).filter((t: any) => t.workspaceId === workspaceId);
    const exams = (await this.storage.getItem<Exam[]>(SAAS_KEYS.EXAMS, [])).filter((e: any) => e.workspaceId === workspaceId);
    const assignments = (await this.storage.getItem<Assignment[]>(SAAS_KEYS.ASSIGNMENTS, [])).filter((a: any) => a.workspaceId === workspaceId);
    const studyPlanItems = (await this.storage.getItem<StudyPlanItem[]>(SAAS_KEYS.STUDY_PLAN_ITEMS, [])).filter((i: any) => i.workspaceId === workspaceId);

    const events: CalendarEvent[] = [];

    // Map Tasks
    tasks.forEach((t) => {
      if (t.dueDate) {
        events.push({
          id: `cal_task_${t.id}`,
          title: t.title,
          start: t.dueDate,
          type: 'task',
          status: t.status,
          color: t.priority === 'urgent' ? '#ef4444' : (t.priority === 'high' ? '#f97316' : '#3b82f6'),
        });
      }
    });

    // Map Exams
    exams.forEach((e) => {
      events.push({
        id: `cal_exam_${e.id}`,
        title: `امتحان: ${e.title}`,
        start: e.examDate,
        type: 'exam',
        status: e.status,
        color: '#f43f5e', // rose
      });
    });

    // Map Assignments
    assignments.forEach((a) => {
      events.push({
        id: `cal_asgn_${a.id}`,
        title: `تكليف: ${a.title}`,
        start: a.deadline,
        type: 'assignment',
        status: a.status,
        color: '#10b981', // emerald
      });
    });

    // Map Study Plan Items
    studyPlanItems.forEach((spi) => {
      events.push({
        id: `cal_spi_${spi.id}`,
        title: spi.title || 'جلسة مذاكرة مخططة',
        start: spi.date,
        type: 'study_plan_item',
        status: spi.completed ? 'completed' : 'pending',
        color: '#8b5cf6', // violet
      });
    });

    return events.filter((evt) => evt.start >= startDate && evt.start <= endDate);
  }
}

export class LocalFocusSessionRepository implements IFocusSessionRepository {
  private storage: IStorageProvider;

  constructor(storage: IStorageProvider) {
    this.storage = storage;
  }

  public async getFocusSessions(workspaceId: string): Promise<FocusSession[]> {
    const sessions = await this.storage.getItem<FocusSession[]>('demagh_darsh_focus_sessions', []);
    return sessions.filter((s: any) => s.workspaceId === workspaceId || !s.workspaceId);
  }

  public async createFocusSession(
    workspaceId: string,
    userId: string,
    data: Omit<FocusSession, 'id' | 'createdAt'>
  ): Promise<FocusSession> {
    const sessions = await this.storage.getItem<FocusSession[]>('demagh_darsh_focus_sessions', []);
    const newSession: FocusSession = {
      ...data,
      id: `focus_${Date.now()}`,
      createdAt: new Date().toISOString(),
    } as any;

    (newSession as any).workspaceId = workspaceId;
    (newSession as any).createdBy = userId;

    await this.storage.setItem('demagh_darsh_focus_sessions', [newSession, ...sessions]);
    return newSession;
  }
}

