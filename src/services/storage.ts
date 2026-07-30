import {
  UserProfile,
  UserSettings,
  Workspace,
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
  Achievement,
  UserReward,
  QuickCaptureData,
} from '../types';
import { saasRegistry } from './saas/SaaSRegistry';
import { getSupabaseClient } from '../lib/supabase/client';

type StorageListener = () => void;

class StorageService {
  private listeners: Set<StorageListener> = new Set();
  
  // Active Tenant Metadata Cache
  private currentUserId = 'user_default';
  private currentWorkspaceId = 'ws_main';

  // Synchronous In-Memory Cache (Active Client Cache Pattern)
  private cache = {
    profile: {} as UserProfile,
    settings: {} as UserSettings,
    stats: {} as UserStats,
    tasks: [] as Task[],
    projects: [] as Project[],
    goals: [] as Goal[],
    subjects: [] as Subject[],
    topics: [] as Topic[],
    assignments: [] as Assignment[],
    exams: [] as Exam[],
    studyPlans: [] as StudyPlan[],
    studyPlanItems: [] as StudyPlanItem[],
    focusSessions: [] as FocusSession[],
    achievements: [] as Achievement[],
    rewards: [] as UserReward[],
    notes: [] as any[],
  };

  constructor() {
    this.initializeTenantAndCache();
  }

  private async initializeTenantAndCache() {
    try {
      // Always seed the settings first
      const storage = saasRegistry.getStorageProvider();
      const storedSettings = await storage.getItem<UserSettings | null>('demagh_darsh_settings', null);
      if (storedSettings) {
        this.cache.settings = storedSettings;
      } else {
        this.cache.settings = {
          language: 'ar',
          theme: 'dark',
          activeMode: 'personal',
          dailyResetTime: '04:00',
          autoCarryOverUnfinished: true,
          defaultFocusDurationMinutes: 25,
          shortBreakMinutes: 5,
          longBreakMinutes: 15,
          soundEnabled: true,
          notificationsEnabled: true,
          gamificationEnabled: true,
          focusTheme: 'apple_ring',
        };
        await storage.setItem('demagh_darsh_settings', this.cache.settings);
      }

      const auth = saasRegistry.getAuthService();
      const user = await auth.getCurrentUser();
      const workspace = await auth.getCurrentWorkspace();
      const profile = await auth.getCurrentProfile();

      if (user) {
        this.currentUserId = user.id;
        if (workspace) this.currentWorkspaceId = workspace.id;

        // Seed current user profile details
        if (profile) {
          this.cache.profile = {
            id: profile.id,
            name: profile.fullName,
            email: user?.email || '',
            joinedAt: profile.createdAt,
          };
        } else {
          this.cache.profile = {
            id: this.currentUserId,
            name: 'مستخدم دماغ درش',
            email: 'user@demaghdarsh.os',
            joinedAt: new Date().toISOString(),
          };
        }

        await this.reloadAllFromRepositories();
      } else {
        // Unauthenticated fallback cache initialization
        this.cache.profile = {
          id: 'user_default',
          name: 'مستخدم دماغ درش',
          email: 'user@demaghdarsh.os',
          joinedAt: new Date().toISOString(),
        };
        this.cache.stats = {
          xp: 150,
          level: 1,
          streakDays: 3,
          lastActiveDate: new Date().toISOString().split('T')[0],
          tasksCompletedTotal: 4,
          focusMinutesTotal: 75,
          studyMinutesTotal: 50,
          productivityScore: 85,
        };
        this.notify();
      }
    } catch (error) {
      console.error('StorageService: Failed to initialize tenant cache', error);
    }
  }

  public async setTenant(userId: string, workspaceId: string, profile: any) {
    console.log(`[STORAGE] initialization started (userId: ${userId}, workspaceId: ${workspaceId})`);
    this.currentUserId = userId;
    this.currentWorkspaceId = workspaceId;
    if (profile) {
      this.cache.profile = {
        id: profile.id,
        name: profile.fullName || profile.name || '',
        nickname: profile.nickname,
        avatarUrl: profile.avatarUrl,
        bio: profile.bio,
        email: profile.email || '',
        joinedAt: profile.createdAt || profile.joinedAt || new Date().toISOString(),
        onboarded: profile.onboarded !== undefined ? profile.onboarded : true,
      };
    }
    await this.reloadAllFromRepositories();
    console.log('[STORAGE] initialization completed');
  }

  public async clearTenant() {
    this.currentUserId = 'user_default';
    this.currentWorkspaceId = 'ws_main';
    this.cache.profile = {
      id: 'user_default',
      name: 'مستخدم دماغ درش',
      email: 'user@demaghdarsh.os',
      joinedAt: new Date().toISOString(),
    };
    this.cache.stats = {
      xp: 150,
      level: 1,
      streakDays: 3,
      lastActiveDate: new Date().toISOString().split('T')[0],
      tasksCompletedTotal: 4,
      focusMinutesTotal: 75,
      studyMinutesTotal: 50,
      productivityScore: 85,
    };
    this.cache.tasks = [];
    this.cache.projects = [];
    this.cache.goals = [];
    this.cache.subjects = [];
    this.cache.topics = [];
    this.cache.assignments = [];
    this.cache.exams = [];
    this.cache.studyPlans = [];
    this.cache.studyPlanItems = [];
    this.cache.focusSessions = [];
    this.cache.achievements = [];
    this.cache.rewards = [];
    this.cache.notes = [];
    this.notify();
  }

  private queryWithTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
    let timer: NodeJS.Timeout;
    const timeoutPromise = new Promise<T>((resolve) => {
      timer = setTimeout(() => {
        console.warn(`[STORAGE] Query timed out after ${ms}ms, using fallback.`);
        resolve(fallback);
      }, ms);
    });

    return Promise.race([
      promise.then((res) => {
        clearTimeout(timer);
        return res;
      }).catch((err) => {
        clearTimeout(timer);
        console.warn('[STORAGE] Query failed, using fallback:', err);
        return fallback;
      }),
      timeoutPromise,
    ]);
  }

  private async reloadAllFromRepositories() {
    const wsId = this.currentWorkspaceId;

    // Concurrently load all data from Repositories with individual error & timeout boundaries
    const [
      stats,
      achievements,
      rewards,
      tasks,
      projects,
      goals,
      subjects,
      topics,
      assignments,
      exams,
      studyPlans,
      studyPlanItems,
      notes,
    ] = await Promise.all([
      this.queryWithTimeout(saasRegistry.users.getStats(), 5000, this.cache.stats),
      this.queryWithTimeout(saasRegistry.users.getAchievements(), 5000, []),
      this.queryWithTimeout(saasRegistry.users.getRewards(), 5000, []),
      this.queryWithTimeout(saasRegistry.tasks.getTasks(wsId), 5000, []),
      this.queryWithTimeout(saasRegistry.projects.getProjects(wsId), 5000, []),
      this.queryWithTimeout(saasRegistry.goals.getGoals(wsId), 5000, []),
      this.queryWithTimeout(saasRegistry.subjects.getSubjects(wsId), 5000, []),
      this.queryWithTimeout(saasRegistry.subjects.getTopics(wsId), 5000, []),
      this.queryWithTimeout(saasRegistry.subjects.getAssignments(wsId), 5000, []),
      this.queryWithTimeout(saasRegistry.subjects.getExams(wsId), 5000, []),
      this.queryWithTimeout(saasRegistry.subjects.getStudyPlans(wsId), 5000, []),
      this.queryWithTimeout(saasRegistry.subjects.getStudyPlanItems(wsId), 5000, []),
      this.queryWithTimeout(saasRegistry.notes.getNotes(wsId), 5000, []),
    ]);

    this.cache.stats = stats || this.cache.stats;
    this.cache.achievements = achievements || [];
    this.cache.rewards = rewards || [];
    this.cache.tasks = tasks || [];
    this.cache.projects = projects || [];
    this.cache.goals = goals || [];
    this.cache.subjects = subjects || [];
    this.cache.topics = topics || [];
    this.cache.assignments = assignments || [];
    this.cache.exams = exams || [];
    this.cache.studyPlans = studyPlans || [];
    this.cache.studyPlanItems = studyPlanItems || [];
    this.cache.notes = notes || [];

    // Sync focus sessions
    this.cache.focusSessions = await this.queryWithTimeout(
      saasRegistry.focusSessions.getFocusSessions(wsId),
      5000,
      []
    );

    this.notify();
  }

  public subscribe(listener: StorageListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  /* --- Profile & Settings --- */

  public getProfile(): UserProfile {
    return this.cache.profile;
  }

  public updateProfile(updates: Partial<UserProfile>): UserProfile {
    this.cache.profile = { ...this.cache.profile, ...updates };
    this.notify();

    // Async execute Repository action
    saasRegistry.users.updateProfile({
      fullName: updates.name || this.cache.profile.name,
      avatarUrl: updates.avatarUrl || this.cache.profile.avatarUrl,
    }).catch(console.error);

    // Sync to Supabase directly if active
    const supabase = getSupabaseClient();
    if (supabase && this.currentUserId && this.currentUserId !== 'user_default' && this.currentUserId !== '') {
      supabase.from('profiles').update({
        full_name: updates.name || this.cache.profile.name,
        nickname: updates.nickname !== undefined ? updates.nickname : this.cache.profile.nickname,
        avatar_url: updates.avatarUrl || this.cache.profile.avatarUrl,
        bio: updates.bio || this.cache.profile.bio,
        updated_at: new Date().toISOString()
      }).eq('user_id', this.currentUserId).then(({ error }) => {
        if (error) {
          console.error('[StorageService] Error syncing profile to Supabase:', error);
        } else {
          console.log('[StorageService] Profile synced to Supabase successfully');
        }
      });
    }

    return this.cache.profile;
  }

  public getSettings(): UserSettings {
    return this.cache.settings;
  }

  public updateSettings(updates: Partial<UserSettings>): UserSettings {
    this.cache.settings = { ...this.cache.settings, ...updates };
    this.notify();

    const storage = saasRegistry.getStorageProvider();
    storage.setItem('demagh_darsh_settings', this.cache.settings).catch(console.error);

    return this.cache.settings;
  }

  /* --- Tasks CRUD & Subtasks --- */

  public getTasks(): Task[] {
    return this.cache.tasks;
  }

  public createTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
    const tempId = `task_temp_${Date.now()}`;
    const nowStr = new Date().toISOString();
    const newTask: Task = {
      ...taskData,
      id: tempId,
      createdAt: nowStr,
      updatedAt: nowStr,
    };

    // Optimistically update memory cache
    this.cache.tasks = [newTask, ...this.cache.tasks];
    this.addXP(10);
    this.notify();

    // Persist asynchronously to Repository layer
    saasRegistry.tasks.createTask(this.currentWorkspaceId, this.currentUserId, taskData)
      .then((realTask) => {
        // Swap temp ID with real ID in cache
        this.cache.tasks = this.cache.tasks.map((t) => (t.id === tempId ? realTask : t));
        this.notify();
      })
      .catch(console.error);

    return newTask;
  }

  public updateTask(id: string, updates: Partial<Task>): Task | null {
    const index = this.cache.tasks.findIndex((t) => t.id === id);
    if (index === -1) return null;

    const current = this.cache.tasks[index];
    const isNowCompleted = updates.status === 'completed' && current.status !== 'completed';
    const isReopened = current.status === 'completed' && updates.status && updates.status !== 'completed';

    const updatedTask: Task = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
      completedAt: isNowCompleted
        ? new Date().toISOString()
        : isReopened
        ? undefined
        : current.completedAt,
    };

    // Optimistic Update
    this.cache.tasks[index] = updatedTask;
    this.notify();

    if (isNowCompleted) {
      this.addXP(25);
      const newTotal = this.cache.stats.tasksCompletedTotal + 1;
      this.cache.stats = { ...this.cache.stats, tasksCompletedTotal: newTotal };
      saasRegistry.users.updateStats(this.cache.stats).catch(console.error);
    }

    // Persist asynchronously
    saasRegistry.tasks.updateTask(id, updates).catch(console.error);

    return updatedTask;
  }

  public deleteTask(id: string): boolean {
    const index = this.cache.tasks.findIndex((t) => t.id === id);
    if (index === -1) return false;

    this.cache.tasks = this.cache.tasks.filter((t) => t.id !== id && t.parentTaskId !== id);
    this.notify();

    saasRegistry.tasks.deleteTask(id).catch(console.error);
    return true;
  }

  public addSubtask(taskId: string, title: string): Task | null {
    const task = this.cache.tasks.find((t) => t.id === taskId);
    if (!task) return null;

    const newSubtask = {
      id: `st_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      title,
      completed: false,
    };

    const updatedSubtasks = [...task.subtasks, newSubtask];
    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }

  public toggleSubtask(taskId: string, subtaskId: string): Task | null {
    const task = this.cache.tasks.find((t) => t.id === taskId);
    if (!task) return null;

    const updatedSubtasks = task.subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );

    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }

  public deleteSubtask(taskId: string, subtaskId: string): Task | null {
    const task = this.cache.tasks.find((t) => t.id === taskId);
    if (!task) return null;

    const updatedSubtasks = task.subtasks.filter((st) => st.id !== subtaskId);
    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }

  /* --- Projects Engine --- */

  public getProjects(): Project[] {
    // Derive progress Percent
    return this.cache.projects.map((p) => {
      const projectTasks = this.cache.tasks.filter((t) => t.projectId === p.id && t.status !== 'archived');
      const completedCount = projectTasks.filter((t) => t.status === 'completed').length;
      const computedProgress =
        projectTasks.length > 0 ? Math.round((completedCount / projectTasks.length) * 100) : 0;
      return { ...p, progressPercent: computedProgress };
    });
  }

  public createProject(
    projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'progressPercent'>
  ): Project {
    const tempId = `proj_temp_${Date.now()}`;
    const now = new Date().toISOString();
    const newProject: Project = {
      ...projectData,
      id: tempId,
      progressPercent: 0,
      createdAt: now,
      updatedAt: now,
    };

    this.cache.projects = [newProject, ...this.cache.projects];
    this.addXP(30);
    this.notify();

    saasRegistry.projects.createProject(this.currentWorkspaceId, this.currentUserId, projectData)
      .then((realProject) => {
        this.cache.projects = this.cache.projects.map((p) => (p.id === tempId ? realProject : p));
        this.notify();
      })
      .catch(console.error);

    return newProject;
  }

  public updateProject(id: string, updates: Partial<Project>): Project | null {
    const index = this.cache.projects.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const current = this.cache.projects[index];
    const isNowCompleted = updates.status === 'completed' && current.status !== 'completed';

    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.cache.projects[index] = updated;
    this.notify();

    if (isNowCompleted) {
      this.addXP(100);
    }

    saasRegistry.projects.updateProject(id, updates).catch(console.error);
    return updated;
  }

  public deleteProject(id: string): boolean {
    const index = this.cache.projects.findIndex((p) => p.id === id);
    if (index === -1) return false;

    this.cache.projects = this.cache.projects.filter((p) => p.id !== id);
    this.notify();

    saasRegistry.projects.deleteProject(id).catch(console.error);
    return true;
  }

  /* --- Goals Engine --- */

  public getGoals(): Goal[] {
    const projects = this.getProjects();
    return this.cache.goals.map((g) => {
      const linkedProjects = projects.filter((p) => p.goalId === g.id);
      const linkedTasks = this.cache.tasks.filter((t) => t.goalId === g.id && t.status !== 'archived');

      let progress = 0;
      if (linkedProjects.length > 0) {
        const totalProjectProgress = linkedProjects.reduce((acc, p) => acc + p.progressPercent, 0);
        progress = Math.round(totalProjectProgress / linkedProjects.length);
      } else if (linkedTasks.length > 0) {
        const completedTasks = linkedTasks.filter((t) => t.status === 'completed').length;
        progress = Math.round((completedTasks / linkedTasks.length) * 100);
      } else {
        progress = g.progressPercent || 0;
      }

      return { ...g, progressPercent: progress };
    });
  }

  public createGoal(goalData: Omit<Goal, 'id' | 'createdAt' | 'updatedAt' | 'progressPercent'>): Goal {
    const tempId = `goal_temp_${Date.now()}`;
    const now = new Date().toISOString();
    const newGoal: Goal = {
      ...goalData,
      id: tempId,
      progressPercent: 0,
      createdAt: now,
      updatedAt: now,
    };

    this.cache.goals = [newGoal, ...this.cache.goals];
    this.addXP(40);
    this.notify();

    saasRegistry.goals.createGoal(this.currentWorkspaceId, this.currentUserId, goalData)
      .then((realGoal) => {
        this.cache.goals = this.cache.goals.map((g) => (g.id === tempId ? realGoal : g));
        this.notify();
      })
      .catch(console.error);

    return newGoal;
  }

  public updateGoal(id: string, updates: Partial<Goal>): Goal | null {
    const index = this.cache.goals.findIndex((g) => g.id === id);
    if (index === -1) return null;

    const current = this.cache.goals[index];
    const isNowCompleted = updates.status === 'completed' && current.status !== 'completed';

    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.cache.goals[index] = updated;
    this.notify();

    if (isNowCompleted) {
      this.addXP(150);
    }

    saasRegistry.goals.updateGoal(id, updates).catch(console.error);
    return updated;
  }

  public deleteGoal(id: string): boolean {
    const index = this.cache.goals.findIndex((g) => g.id === id);
    if (index === -1) return false;

    this.cache.goals = this.cache.goals.filter((g) => g.id !== id);
    this.notify();

    saasRegistry.goals.deleteGoal(id).catch(console.error);
    return true;
  }

  /* --- Student OS Subjects, Topics, Assignments, Exams, Study Plans --- */

  public getSubjects(): Subject[] {
    return this.cache.subjects;
  }

  public createSubject(subjectData: Omit<Subject, 'id' | 'createdAt'>): Subject {
    const tempId = `subj_temp_${Date.now()}`;
    const newSubject: Subject = {
      ...subjectData,
      id: tempId,
      createdAt: new Date().toISOString(),
    };

    this.cache.subjects = [...this.cache.subjects, newSubject];
    this.addXP(20);
    this.notify();

    saasRegistry.subjects.createSubject(this.currentWorkspaceId, this.currentUserId, subjectData)
      .then((real) => {
        this.cache.subjects = this.cache.subjects.map((s) => (s.id === tempId ? real : s));
        this.notify();
      })
      .catch(console.error);

    return newSubject;
  }

  public updateSubject(id: string, updates: Partial<Subject>): Subject | null {
    const index = this.cache.subjects.findIndex((s) => s.id === id);
    if (index === -1) return null;

    const updated = { ...this.cache.subjects[index], ...updates, updatedAt: new Date().toISOString() };
    this.cache.subjects[index] = updated;
    this.notify();

    saasRegistry.subjects.updateSubject(id, updates).catch(console.error);
    return updated;
  }

  public deleteSubject(id: string): boolean {
    const index = this.cache.subjects.findIndex((s) => s.id === id);
    if (index === -1) return false;

    this.cache.subjects = this.cache.subjects.filter((s) => s.id !== id);
    this.notify();

    saasRegistry.subjects.deleteSubject(id).catch(console.error);
    return true;
  }

  // Topics
  public getTopics(): Topic[] {
    return this.cache.topics;
  }

  public createTopic(topicData: Omit<Topic, 'id' | 'createdAt'>): Topic {
    const tempId = `topic_temp_${Date.now()}`;
    const newTopic: Topic = {
      ...topicData,
      id: tempId,
      createdAt: new Date().toISOString(),
    };

    this.cache.topics = [...this.cache.topics, newTopic];
    this.addXP(15);
    this.notify();

    saasRegistry.subjects.createTopic(this.currentWorkspaceId, this.currentUserId, topicData)
      .then((real) => {
        this.cache.topics = this.cache.topics.map((t) => (t.id === tempId ? real : t));
        this.notify();
      })
      .catch(console.error);

    return newTopic;
  }

  public updateTopic(id: string, updates: Partial<Topic>): Topic | null {
    const index = this.cache.topics.findIndex((t) => t.id === id);
    if (index === -1) return null;

    const current = this.cache.topics[index];
    const isMasteredNow = updates.status === 'mastered' && current.status !== 'mastered';

    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
      lastReviewedAt: updates.status === 'reviewed' || updates.status === 'mastered' ? new Date().toISOString() : current.lastReviewedAt,
      revisionCount: (updates.status === 'reviewed' || updates.status === 'mastered') ? (current.revisionCount || 0) + 1 : current.revisionCount,
    };

    this.cache.topics[index] = updated;
    this.notify();

    if (isMasteredNow) {
      this.addXP(25);
    }

    saasRegistry.subjects.updateTopic(id, updates).catch(console.error);
    return updated;
  }

  public deleteTopic(id: string): boolean {
    const index = this.cache.topics.findIndex((t) => t.id === id);
    if (index === -1) return false;

    this.cache.topics = this.cache.topics.filter((t) => t.id !== id);
    this.notify();

    saasRegistry.subjects.deleteTopic(id).catch(console.error);
    return true;
  }

  // Assignments
  public getAssignments(): Assignment[] {
    return this.cache.assignments;
  }

  public createAssignment(data: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt'>): Assignment {
    const tempId = `asgn_temp_${Date.now()}`;
    const newAsgn: Assignment = {
      ...data,
      id: tempId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.cache.assignments = [newAsgn, ...this.cache.assignments];
    this.addXP(20);
    this.notify();

    saasRegistry.subjects.createAssignment(this.currentWorkspaceId, this.currentUserId, data)
      .then((real) => {
        this.cache.assignments = this.cache.assignments.map((a) => (a.id === tempId ? real : a));
        this.notify();
      })
      .catch(console.error);

    return newAsgn;
  }

  public updateAssignment(id: string, updates: Partial<Assignment>): Assignment | null {
    const index = this.cache.assignments.findIndex((a) => a.id === id);
    if (index === -1) return null;

    const current = this.cache.assignments[index];
    const isCompletedNow = (updates.status === 'completed' || updates.status === 'submitted') && current.status !== 'completed' && current.status !== 'submitted';

    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.cache.assignments[index] = updated;
    this.notify();

    if (isCompletedNow) {
      this.addXP(30);
    }

    saasRegistry.subjects.updateAssignment(id, updates).catch(console.error);
    return updated;
  }

  public deleteAssignment(id: string): boolean {
    const index = this.cache.assignments.findIndex((a) => a.id === id);
    if (index === -1) return false;

    this.cache.assignments = this.cache.assignments.filter((a) => a.id !== id);
    this.notify();

    saasRegistry.subjects.deleteAssignment(id).catch(console.error);
    return true;
  }

  // Exams
  public getExams(): Exam[] {
    return this.cache.exams;
  }

  public createExam(data: Omit<Exam, 'id' | 'createdAt' | 'updatedAt'>): Exam {
    const tempId = `exam_temp_${Date.now()}`;
    const newExam: Exam = {
      ...data,
      id: tempId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.cache.exams = [newExam, ...this.cache.exams];
    this.addXP(25);
    this.notify();

    saasRegistry.subjects.createExam(this.currentWorkspaceId, this.currentUserId, data)
      .then((real) => {
        this.cache.exams = this.cache.exams.map((e) => (e.id === tempId ? real : e));
        this.notify();
      })
      .catch(console.error);

    return newExam;
  }

  public updateExam(id: string, updates: Partial<Exam>): Exam | null {
    const index = this.cache.exams.findIndex((e) => e.id === id);
    if (index === -1) return null;

    const updated = {
      ...this.cache.exams[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.cache.exams[index] = updated;
    this.notify();

    saasRegistry.subjects.updateExam(id, updates).catch(console.error);
    return updated;
  }

  public deleteExam(id: string): boolean {
    const index = this.cache.exams.findIndex((e) => e.id === id);
    if (index === -1) return false;

    this.cache.exams = this.cache.exams.filter((e) => e.id !== id);
    this.notify();

    saasRegistry.subjects.deleteExam(id).catch(console.error);
    return true;
  }

  // Study Plans
  public getStudyPlans(): StudyPlan[] {
    return this.cache.studyPlans;
  }

  public createStudyPlan(data: Omit<StudyPlan, 'id' | 'createdAt' | 'updatedAt'>): StudyPlan {
    const tempId = `plan_temp_${Date.now()}`;
    const newPlan: StudyPlan = {
      ...data,
      id: tempId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.cache.studyPlans = [newPlan, ...this.cache.studyPlans];
    this.addXP(30);
    this.notify();

    saasRegistry.subjects.createStudyPlan(this.currentWorkspaceId, this.currentUserId, data)
      .then((real) => {
        this.cache.studyPlans = this.cache.studyPlans.map((p) => (p.id === tempId ? real : p));
        if (data.examId) {
          this.updateExam(data.examId, { studyPlanId: real.id });
        }
        this.notify();
      })
      .catch(console.error);

    return newPlan;
  }

  public updateStudyPlan(id: string, updates: Partial<StudyPlan>): StudyPlan | null {
    const index = this.cache.studyPlans.findIndex((p) => p.id === id);
    if (index === -1) return null;

    const updated = {
      ...this.cache.studyPlans[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.cache.studyPlans[index] = updated;
    this.notify();

    saasRegistry.subjects.updateStudyPlan(id, updates).catch(console.error);
    return updated;
  }

  public deleteStudyPlan(id: string): boolean {
    const index = this.cache.studyPlans.findIndex((p) => p.id === id);
    if (index === -1) return false;

    this.cache.studyPlans = this.cache.studyPlans.filter((p) => p.id !== id);
    this.cache.studyPlanItems = this.cache.studyPlanItems.filter((item) => item.studyPlanId !== id);
    this.notify();

    saasRegistry.subjects.deleteStudyPlan(id).catch(console.error);
    return true;
  }

  // Study Plan Items
  public getStudyPlanItems(studyPlanId?: string): StudyPlanItem[] {
    if (studyPlanId) {
      return this.cache.studyPlanItems.filter((i) => i.studyPlanId === studyPlanId);
    }
    return this.cache.studyPlanItems;
  }

  public createStudyPlanItem(data: Omit<StudyPlanItem, 'id' | 'createdAt'>): StudyPlanItem {
    const tempId = `spi_temp_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newItem: StudyPlanItem = {
      ...data,
      id: tempId,
      createdAt: new Date().toISOString(),
    };

    this.cache.studyPlanItems = [...this.cache.studyPlanItems, newItem];
    this.notify();

    saasRegistry.subjects.createStudyPlanItem(this.currentWorkspaceId, this.currentUserId, data)
      .then((real) => {
        this.cache.studyPlanItems = this.cache.studyPlanItems.map((i) => (i.id === tempId ? real : i));
        this.notify();
      })
      .catch(console.error);

    return newItem;
  }

  public updateStudyPlanItem(id: string, updates: Partial<StudyPlanItem>): StudyPlanItem | null {
    const index = this.cache.studyPlanItems.findIndex((i) => i.id === id);
    if (index === -1) return null;

    const current = this.cache.studyPlanItems[index];
    const isDoneNow = updates.completed && !current.completed;

    const updated = {
      ...current,
      ...updates,
    };

    this.cache.studyPlanItems[index] = updated;
    this.notify();

    if (isDoneNow) {
      this.addXP(15);
    }

    saasRegistry.subjects.updateStudyPlanItem(id, updates).catch(console.error);
    return updated;
  }

  public deleteStudyPlanItem(id: string): boolean {
    const index = this.cache.studyPlanItems.findIndex((i) => i.id === id);
    if (index === -1) return false;

    this.cache.studyPlanItems = this.cache.studyPlanItems.filter((i) => i.id !== id);
    this.notify();

    saasRegistry.subjects.deleteStudyPlanItem(id).catch(console.error);
    return true;
  }

  /* --- Focus Sessions --- */

  public getFocusSessions(): FocusSession[] {
    return this.cache.focusSessions;
  }

  public logFocusSession(sessionData: Omit<FocusSession, 'id' | 'createdAt'>): FocusSession {
    const newSession: FocusSession = {
      ...sessionData,
      id: `focus_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    this.cache.focusSessions = [newSession, ...this.cache.focusSessions];
    
    const addedMinutes = sessionData.actualMinutes || sessionData.durationMinutes;

    if (sessionData.taskId) {
      const task = this.cache.tasks.find((t) => t.id === sessionData.taskId);
      if (task) {
        this.updateTask(task.id, {
          actualMinutes: (task.actualMinutes || 0) + addedMinutes,
        });
      }
    }

    const isStudy = Boolean(sessionData.subjectId || sessionData.topicId || sessionData.examId);
    this.cache.stats = {
      ...this.cache.stats,
      focusMinutesTotal: this.cache.stats.focusMinutesTotal + addedMinutes,
      studyMinutesTotal: isStudy ? this.cache.stats.studyMinutesTotal + addedMinutes : this.cache.stats.studyMinutesTotal,
    };

    this.addXP(sessionData.xpEarned || Math.round(addedMinutes * 2));
    this.notify();

    saasRegistry.focusSessions.createFocusSession(this.currentWorkspaceId, this.currentUserId, sessionData)
      .then((real) => {
        this.cache.focusSessions = this.cache.focusSessions.map((s) => s.id === newSession.id ? real : s);
        this.notify();
      })
      .catch(console.error);

    saasRegistry.users.updateStats(this.cache.stats).catch(console.error);

    return newSession;
  }

  /* --- Daily Reset System --- */

  public checkDailyReset(): { carriedOverCount: number; resetPerformed: boolean } {
    const todayStr = new Date().toISOString().split('T')[0];

    if (this.cache.stats.lastActiveDate === todayStr) {
      return { carriedOverCount: 0, resetPerformed: false };
    }

    let carriedOverCount = 0;
    const updatedTasks = this.cache.tasks.map((task) => {
      if (
        task.dueDate &&
        task.dueDate < todayStr &&
        task.status !== 'completed' &&
        task.status !== 'cancelled' &&
        task.status !== 'archived'
      ) {
        if (this.cache.settings.autoCarryOverUnfinished) {
          carriedOverCount++;
          // Persist async update
          saasRegistry.tasks.updateTask(task.id, { dueDate: todayStr }).catch(console.error);
          return {
            ...task,
            dueDate: todayStr,
            updatedAt: new Date().toISOString(),
          };
        }
      }
      return task;
    });

    if (carriedOverCount > 0) {
      this.cache.tasks = updatedTasks;
    }

    const lastDateObj = new Date(this.cache.stats.lastActiveDate);
    const todayDateObj = new Date(todayStr);
    const diffDays = Math.round(
      (todayDateObj.getTime() - lastDateObj.getTime()) / (1000 * 3600 * 24)
    );

    let newStreak = this.cache.stats.streakDays;
    if (diffDays === 1) {
      newStreak += 1;
    } else if (diffDays > 1) {
      newStreak = 1;
    }

    this.cache.stats = {
      ...this.cache.stats,
      lastActiveDate: todayStr,
      streakDays: newStreak,
    };

    saasRegistry.users.updateStats(this.cache.stats).catch(console.error);
    
    this.notify();

    return { carriedOverCount, resetPerformed: true };
  }

  /* --- Stats & Gamification --- */

  public getStats(): UserStats {
    return this.cache.stats;
  }

  public addXP(amount: number): UserStats {
    if (amount <= 0) return this.cache.stats;
    const newXp = this.cache.stats.xp + amount;
    const newLevel = Math.floor(newXp / 200) + 1;
    
    this.cache.stats = {
      ...this.cache.stats,
      xp: newXp,
      level: newLevel,
    };
    this.notify();

    saasRegistry.users.addXP(amount).catch(console.error);
    return this.cache.stats;
  }

  public getAchievements(): Achievement[] {
    return this.cache.achievements;
  }

  /* --- Rewards System --- */

  public getRewards(): UserReward[] {
    return this.cache.rewards;
  }

  public createReward(data: { title: string; description?: string; xpCost: number }): any {
    const tempId = `rew_temp_${Date.now()}`;
    const newRew = {
      ...data,
      id: tempId,
      isUnlocked: false,
      createdAt: new Date().toISOString(),
    };

    this.cache.rewards = [newRew, ...this.cache.rewards];
    this.notify();

    saasRegistry.users.createReward(data)
      .then((real) => {
        this.cache.rewards = this.cache.rewards.map((r) => (r.id === tempId ? real : r));
        this.notify();
      })
      .catch(console.error);

    return newRew;
  }

  public redeemReward(rewardId: string): boolean {
    const reward = this.cache.rewards.find((r) => r.id === rewardId);
    if (!reward || reward.isUnlocked || this.cache.stats.xp < reward.xpCost) return false;

    reward.isUnlocked = true;
    reward.unlockedAt = new Date().toISOString();
    
    this.cache.stats = {
      ...this.cache.stats,
      xp: this.cache.stats.xp - reward.xpCost,
    };
    this.notify();

    saasRegistry.users.redeemReward(rewardId).catch(console.error);
    return true;
  }

  /* --- Global Search --- */

  public globalSearch(query: string) {
    if (!query.trim()) return { tasks: [], projects: [], goals: [], subjects: [], topics: [], assignments: [], exams: [], studyPlans: [] };

    const q = query.toLowerCase().trim();

    const tasks = this.cache.tasks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.description && t.description.toLowerCase().includes(q)) ||
        t.tags.some((tag) => tag.toLowerCase().includes(q))
    );

    const projects = this.getProjects().filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.description && p.description.toLowerCase().includes(q))
    );

    const goals = this.getGoals().filter(
      (g) =>
        g.title.toLowerCase().includes(q) ||
        (g.description && g.description.toLowerCase().includes(q))
    );

    const subjects = this.cache.subjects.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.code && s.code.toLowerCase().includes(q)) ||
        (s.instructor && s.instructor.toLowerCase().includes(q))
    );

    const topics = this.cache.topics.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        (t.chapter && t.chapter.toLowerCase().includes(q)) ||
        (t.notes && t.notes.toLowerCase().includes(q))
    );

    const assignments = this.cache.assignments.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        (a.description && a.description.toLowerCase().includes(q))
    );

    const exams = this.cache.exams.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        (e.description && e.description.toLowerCase().includes(q)) ||
        (e.location && e.location.toLowerCase().includes(q))
    );

    const studyPlans = this.cache.studyPlans.filter(
      (sp) => sp.title.toLowerCase().includes(q)
    );

    return { tasks, projects, goals, subjects, topics, assignments, exams, studyPlans };
  }

  /* --- Quick Capture Helper --- */

  public addTask(taskData: Partial<Task>): Task {
    return this.createTask({
      title: taskData.title || 'مهمة جديدة',
      status: taskData.status || 'inbox',
      priority: taskData.priority || 'medium',
      subtasks: taskData.subtasks || [],
      tags: taskData.tags || [],
      ...taskData,
    } as any);
  }

  public addBrainNode(nodeData: any): any {
    return this.saveNote(nodeData);
  }

  /* --- Notes & Second Brain --- */

  public getNotes(): any[] {
    return this.cache.notes;
  }

  public saveNote(note: any): any {
    const tempId = note.id || `note_temp_${Date.now()}`;
    const now = new Date().toISOString();

    const newNote = {
      ...note,
      id: tempId,
      createdAt: note.createdAt || now,
      updatedAt: now,
    };

    if (note.id) {
      this.cache.notes = this.cache.notes.map((n) => (n.id === note.id ? newNote : n));
    } else {
      this.cache.notes = [newNote, ...this.cache.notes];
    }
    
    this.notify();

    saasRegistry.notes.saveNote(this.currentWorkspaceId, this.currentUserId, note)
      .then((real) => {
        this.cache.notes = this.cache.notes.map((n) => (n.id === tempId ? real : n));
        this.notify();
      })
      .catch(console.error);

    return newNote;
  }

  public deleteNote(id: string): void {
    this.cache.notes = this.cache.notes.filter((n) => n.id !== id);
    this.notify();

    saasRegistry.notes.deleteNote(id).catch(console.error);
  }

  public handleQuickCapture(data: QuickCaptureData): Task {
    return this.createTask({
      title: data.title,
      description: data.category !== 'task' ? `Captured as ${data.category}` : undefined,
      status: 'inbox',
      priority: data.priority || 'medium',
      dueDate: data.dueDate,
      tags: [data.category],
      subtasks: [],
      projectId: data.projectId,
      goalId: data.goalId,
      subjectId: data.subjectId,
    } as any);
  }
}

// Private local key helper
const SAAS_KEYS = {
  STATS: 'saas_stats',
};

export const storageService = new StorageService();
