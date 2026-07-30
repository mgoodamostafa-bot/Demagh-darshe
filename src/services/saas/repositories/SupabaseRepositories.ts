import { SupabaseClient } from '@supabase/supabase-js';
import { LocalStorageProvider } from '../LocalStorageProvider';
import {
  LocalUserRepository,
  LocalTaskRepository,
  LocalProjectRepository,
  LocalGoalRepository,
  LocalSubjectRepository,
  LocalNoteRepository,
  LocalAIRepository,
  LocalCalendarRepository,
  LocalFocusSessionRepository,
} from './LocalRepositories';
import {
  IUserRepository,
  ITaskRepository,
  IProjectRepository,
  IGoalRepository,
  ISubjectRepository,
  INoteRepository,
  IAIRepository,
  ICalendarRepository,
  IFocusSessionRepository,
  CalendarEvent,
} from './interfaces';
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
  FocusSession,
  UserStats,
  UserReward,
  Achievement,
  WorkspaceAIConfig,
} from '../../../types';
import {
  TaskMapper,
  ProjectMapper,
  GoalMapper,
  SubjectMapper,
  TopicMapper,
  AssignmentMapper,
  ExamMapper,
  StudyPlanMapper,
  StudyPlanItemMapper,
  FocusSessionMapper,
  UserStatsMapper,
  UserRewardMapper,
} from '../mappers';

const localFallbackStorage = new LocalStorageProvider();
const localUserFallback = new LocalUserRepository(localFallbackStorage);
const localTaskFallback = new LocalTaskRepository(localFallbackStorage);
const localProjectFallback = new LocalProjectRepository(localFallbackStorage);
const localGoalFallback = new LocalGoalRepository(localFallbackStorage);
const localSubjectFallback = new LocalSubjectRepository(localFallbackStorage);
const localNoteFallback = new LocalNoteRepository(localFallbackStorage);
const localCalendarFallback = new LocalCalendarRepository(localFallbackStorage);
const localFocusSessionFallback = new LocalFocusSessionRepository(localFallbackStorage);

const isGuestWorkspace = (wsId: string): boolean => {
  if (!wsId) return true;
  return (
    wsId.startsWith('ws_guest') ||
    wsId.startsWith('usr_guest') ||
    wsId === 'guest' ||
    wsId === 'local' ||
    wsId.startsWith('ws_')
  );
};

/**
 * 1. Supabase User & Stats Repository
 */
export class SupabaseUserRepository implements IUserRepository {
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  public async getCurrentUser(): Promise<SaaSUser | null> {
    const { data: { user }, error } = await this.client.auth.getUser();
    if (error || !user) return null;

    return {
      id: user.id,
      email: user.email || '',
      displayName: user.user_metadata?.nickname || user.user_metadata?.full_name || user.email?.split('@')[0] || '',
      avatarUrl: user.user_metadata?.avatar_url,
      createdAt: user.created_at,
      updatedAt: user.updated_at || user.created_at,
    };
  }

  public async getCurrentProfile(): Promise<SaaSProfile | null> {
    const user = await this.getCurrentUser();
    if (!user) return null;

    const { data, error } = await this.client
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error || !data) return null;

    return {
      id: data.id,
      userId: data.user_id,
      fullName: data.full_name,
      nickname: data.nickname || undefined,
      avatarUrl: data.avatar_url || undefined,
      bio: data.bio || undefined,
      subscriptionTier: data.subscription_tier,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
  }

  public async updateProfile(updates: Partial<SaaSProfile>): Promise<SaaSProfile> {
    const user = await this.getCurrentUser();
    if (!user) {
      console.warn('[SupabaseUserRepository] No active session during updateProfile, using local/fallback profile');
      return {
        id: 'guest',
        userId: 'guest',
        fullName: updates.fullName || 'Guest',
        nickname: updates.nickname,
        avatarUrl: updates.avatarUrl,
        bio: updates.bio,
        subscriptionTier: 'free',
        onboarded: updates.onboarded !== undefined ? updates.onboarded : true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    }

    const dbUpdates: any = {};
    if (updates.fullName !== undefined) dbUpdates.full_name = updates.fullName;
    if (updates.nickname !== undefined) dbUpdates.nickname = updates.nickname || null;
    if (updates.avatarUrl !== undefined) dbUpdates.avatar_url = updates.avatarUrl || null;
    if (updates.bio !== undefined) dbUpdates.bio = updates.bio || null;
    dbUpdates.updated_at = new Date().toISOString();

    const { data, error } = await this.client
      .from('profiles')
      .update(dbUpdates)
      .eq('user_id', user.id)
      .select()
      .maybeSingle();

    if (error || !data) {
      console.warn(`Profile update in DB failed or empty, using fallback:`, error?.message);
      return {
        id: user.id,
        userId: user.id,
        fullName: updates.fullName || user.displayName || 'User',
        nickname: updates.nickname,
        avatarUrl: updates.avatarUrl,
        bio: updates.bio,
        subscriptionTier: 'free',
        onboarded: true,
        createdAt: user.createdAt,
        updatedAt: new Date().toISOString(),
      };
    }

    return {
      id: data.id,
      userId: data.user_id,
      fullName: data.full_name,
      nickname: data.nickname || undefined,
      avatarUrl: data.avatar_url || undefined,
      bio: data.bio || undefined,
      subscriptionTier: data.subscription_tier,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };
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

    const user = await this.getCurrentUser();
    if (!user) {
      console.warn('[SupabaseUserRepository] No active session, returning default stats fallback');
      return defaultStats;
    }

    const { data, error } = await this.client
      .from('user_stats')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error || !data) {
      // Seed default stats
      const insertData = UserStatsMapper.toInsertOrUpdate(user.id, defaultStats);
      const { data: inserted, error: insErr } = await this.client
        .from('user_stats')
        .insert(insertData)
        .select()
        .single();

      if (insErr) {
        console.warn('Stats seeding in DB failed, using fallback:', insErr?.message);
        return defaultStats;
      }
      return UserStatsMapper.toDomain(inserted);
    }

    return UserStatsMapper.toDomain(data);
  }

  public async addXP(amount: number): Promise<UserStats> {
    const user = await this.getCurrentUser();
    const stats = await this.getStats();
    const newXp = stats.xp + amount;
    const newLevel = Math.floor(newXp / 200) + 1;

    const updatedStats: UserStats = {
      ...stats,
      xp: newXp,
      level: newLevel,
    };

    if (!user) {
      console.warn('[SupabaseUserRepository] No active session during addXP, updating local stats');
      return updatedStats;
    }

    const insertData = UserStatsMapper.toInsertOrUpdate(user.id, updatedStats);
    const { data, error } = await this.client
      .from('user_stats')
      .upsert(insertData)
      .select()
      .maybeSingle();

    if (error || !data) {
      console.warn(`Failed to update XP in DB, returning updated stats fallback:`, error?.message);
      return updatedStats;
    }

    // Lazy achievements unlock check
    try {
      await this.checkAchievementsUnlocks(user.id, updatedStats);
    } catch (err) {
      console.warn('Non-blocking achievements check note:', err);
    }

    return UserStatsMapper.toDomain(data);
  }

  public async updateStats(stats: UserStats): Promise<UserStats> {
    const user = await this.getCurrentUser();
    if (!user) {
      console.warn('[SupabaseUserRepository] No active session during updateStats, returning stats fallback');
      return stats;
    }

    const insertData = UserStatsMapper.toInsertOrUpdate(user.id, stats);
    const { data, error } = await this.client
      .from('user_stats')
      .upsert(insertData)
      .select()
      .maybeSingle();

    if (error || !data) {
      console.warn(`Failed to update stats in DB, returning fallback:`, error?.message);
      return stats;
    }

    // Lazy achievements unlock check
    try {
      await this.checkAchievementsUnlocks(user.id, stats);
    } catch (err) {
      console.warn('Non-blocking achievements check note:', err);
    }

    return UserStatsMapper.toDomain(data);
  }

  private async checkAchievementsUnlocks(userId: string, stats: UserStats): Promise<void> {
    // Standard achievements rules based on stats values
    const possibleAchievements = [
      { id: 'ach_first_task', condition: stats.tasksCompletedTotal >= 1 },
      { id: 'ach_focus_master', condition: stats.focusMinutesTotal >= 60 },
      { id: 'ach_streak_3', condition: stats.streakDays >= 3 },
    ];

    for (const ach of possibleAchievements) {
      if (ach.condition) {
        // Attempt insert. UNIQUE constraint (user_id, achievement_id) prevents duplicates
        await this.client.from('user_achievements').insert({
          user_id: userId,
          achievement_id: ach.id,
        });
      }
    }
  }

  public async getAchievements(): Promise<Achievement[]> {
    const user = await this.getCurrentUser();
    if (!user) return [];

    const { data: unlockedRows, error } = await this.client
      .from('user_achievements')
      .select('*')
      .eq('user_id', user.id);

    const unlockedMap = new Map<string, string>();
    if (!error && unlockedRows) {
      unlockedRows.forEach((row: any) => {
        unlockedMap.set(row.achievement_id, row.unlocked_at);
      });
    }

    // Blend default static achievements with unlocked state
    const staticAchievements: Achievement[] = [
      {
        id: 'ach_first_task',
        titleAr: 'أول خطوة في الطريق',
        titleEn: 'First Step Forward',
        descAr: 'أكملت أول مهمة لك على نظام دماغ درش.',
        descEn: 'Completed your first task on Demagh Darsh.',
        icon: 'CheckCircle2',
        xpReward: 50,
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
        category: 'streak',
      },
    ];

    return staticAchievements.map((ach) => {
      if (unlockedMap.has(ach.id)) {
        return { ...ach, unlockedAt: unlockedMap.get(ach.id) };
      }
      return ach;
    });
  }

  public async getRewards(): Promise<UserReward[]> {
    const user = await this.getCurrentUser();
    if (!user) return [];

    const { data, error } = await this.client
      .from('user_rewards')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      // Seed default rewards if empty
      const defaultRewards = [
        {
          title: 'استراحة قهوة 15 دقيقة ☕',
          description: 'خذ استراحة بدون أي شعور بالذنب.',
          xp_cost: 100,
          is_unlocked: false,
          user_id: user.id,
        },
        {
          title: 'مشاهدة حلقة من مسلسل مفضل 🎬',
          description: 'مكافأة بعد إنجاز مشروع أو جلسة تركيز طويـلة.',
          xp_cost: 300,
          is_unlocked: false,
          user_id: user.id,
        },
      ];

      const { data: inserted, error: insErr } = await this.client
        .from('user_rewards')
        .insert(defaultRewards)
        .select();

      if (insErr || !inserted) {
        return [];
      }
      return inserted.map(UserRewardMapper.toDomain);
    }

    return data.map(UserRewardMapper.toDomain);
  }

  public async createReward(data: { title: string; description?: string; xpCost: number }): Promise<UserReward> {
    const user = await this.getCurrentUser();
    if (!user) {
      console.warn('[SupabaseUserRepository] No active session during createReward, returning mock reward');
      return {
        id: crypto.randomUUID(),
        title: data.title,
        description: data.description,
        xpCost: data.xpCost,
        isUnlocked: false,
        createdAt: new Date().toISOString(),
      };
    }

    const { data: inserted, error } = await this.client
      .from('user_rewards')
      .insert({
        user_id: user.id,
        title: data.title,
        description: data.description || null,
        xp_cost: data.xpCost,
        is_unlocked: false,
      })
      .select()
      .maybeSingle();

    if (error || !inserted) {
      console.warn(`Reward creation in DB failed, returning mock reward fallback:`, error?.message);
      return {
        id: crypto.randomUUID(),
        title: data.title,
        description: data.description,
        xpCost: data.xpCost,
        isUnlocked: false,
        createdAt: new Date().toISOString(),
      };
    }
    return UserRewardMapper.toDomain(inserted);
  }

  public async redeemReward(rewardId: string): Promise<boolean> {
    const user = await this.getCurrentUser();
    if (!user) return false;

    // Fetch the reward details
    const { data: reward, error: rErr } = await this.client
      .from('user_rewards')
      .select('*')
      .eq('id', rewardId)
      .eq('user_id', user.id)
      .maybeSingle();

    if (rErr || !reward || reward.is_unlocked) return false;

    // Fetch stats to verify XP
    const stats = await this.getStats();
    if (stats.xp < reward.xp_cost) return false;

    // Perform validation and transactional updates:
    // Deduct XP and unlock reward
    const newXp = stats.xp - reward.xp_cost;
    const newLevel = Math.floor(newXp / 200) + 1;

    const statsUpdate = UserStatsMapper.toInsertOrUpdate(user.id, {
      ...stats,
      xp: newXp,
      level: newLevel,
    });

    const { error: updStatsErr } = await this.client
      .from('user_stats')
      .upsert(statsUpdate);

    if (updStatsErr) return false;

    const { error: updRewardErr } = await this.client
      .from('user_rewards')
      .update({
        is_unlocked: true,
        unlocked_at: new Date().toISOString(),
      })
      .eq('id', rewardId);

    return !updRewardErr;
  }
}

/**
 * 2. Supabase Task Repository
 */
export class SupabaseTaskRepository implements ITaskRepository {
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  public async getTasks(workspaceId: string): Promise<Task[]> {
    if (isGuestWorkspace(workspaceId)) {
      return localTaskFallback.getTasks(workspaceId);
    }
    try {
      const { data, error } = await this.client
        .from('tasks')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });

      if (error || !data) {
        console.warn('[SupabaseTaskRepo] Notice fetching tasks, using local storage fallback:', error?.message);
        return localTaskFallback.getTasks(workspaceId);
      }
      return data.map(TaskMapper.toDomain);
    } catch (e) {
      return localTaskFallback.getTasks(workspaceId);
    }
  }

  public async createTask(
    workspaceId: string,
    userId: string,
    taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Task> {
    if (isGuestWorkspace(workspaceId)) {
      return localTaskFallback.createTask(workspaceId, userId, taskData);
    }
    try {
      const insertRow = TaskMapper.toInsert(workspaceId, userId, taskData);

      const { data, error } = await this.client
        .from('tasks')
        .insert(insertRow)
        .select()
        .single();

      if (error || !data) {
        console.warn('[SupabaseTaskRepo] Task creation in DB failed, using local storage fallback:', error?.message);
        return localTaskFallback.createTask(workspaceId, userId, taskData);
      }
      return TaskMapper.toDomain(data);
    } catch (e) {
      return localTaskFallback.createTask(workspaceId, userId, taskData);
    }
  }

  public async updateTask(taskId: string, updates: Partial<Task>): Promise<Task | null> {
    try {
      const updateRow = TaskMapper.toUpdate(updates);

      const { data, error } = await this.client
        .from('tasks')
        .update(updateRow)
        .eq('id', taskId)
        .select()
        .maybeSingle();

      if (error || !data) {
        console.warn(`[SupabaseTaskRepo] Task update in DB failed for ${taskId}, using local fallback:`, error?.message);
        return localTaskFallback.updateTask(taskId, updates);
      }
      return TaskMapper.toDomain(data);
    } catch (e) {
      return localTaskFallback.updateTask(taskId, updates);
    }
  }

  public async deleteTask(taskId: string): Promise<boolean> {
    try {
      const { error } = await this.client
        .from('tasks')
        .delete()
        .eq('id', taskId);

      if (error) {
        console.warn(`[SupabaseTaskRepo] Task deletion in DB failed for ${taskId}, using local fallback:`, error.message);
        return localTaskFallback.deleteTask(taskId);
      }
      return true;
    } catch (e) {
      return localTaskFallback.deleteTask(taskId);
    }
  }

  public async addSubtask(taskId: string, title: string): Promise<Task | null> {
    const { data: task, error: getErr } = await this.client
      .from('tasks')
      .select('subtasks')
      .eq('id', taskId)
      .maybeSingle();

    if (getErr || !task) return null;

    const subtasks = task.subtasks || [];
    const newSubtask = {
      id: `st_${Date.now()}_${Math.random().toString(36).substring(2, 5)}`,
      title,
      completed: false,
    };

    const updatedSubtasks = [...subtasks, newSubtask];

    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }

  public async toggleSubtask(taskId: string, subtaskId: string): Promise<Task | null> {
    const { data: task, error: getErr } = await this.client
      .from('tasks')
      .select('subtasks')
      .eq('id', taskId)
      .maybeSingle();

    if (getErr || !task) return null;

    const subtasks = (task.subtasks as any[]) || [];
    const updatedSubtasks = subtasks.map((st) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );

    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }

  public async deleteSubtask(taskId: string, subtaskId: string): Promise<Task | null> {
    const { data: task, error: getErr } = await this.client
      .from('tasks')
      .select('subtasks')
      .eq('id', taskId)
      .maybeSingle();

    if (getErr || !task) return null;

    const subtasks = (task.subtasks as any[]) || [];
    const updatedSubtasks = subtasks.filter((st) => st.id !== subtaskId);

    return this.updateTask(taskId, { subtasks: updatedSubtasks });
  }
}

/**
 * 3. Supabase Project Repository
 */
export class SupabaseProjectRepository implements IProjectRepository {
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  public async getProjects(workspaceId: string): Promise<Project[]> {
    if (isGuestWorkspace(workspaceId)) {
      return localProjectFallback.getProjects(workspaceId);
    }
    try {
      const { data, error } = await this.client
        .from('projects')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });

      if (error || !data) {
        console.warn('[SupabaseProjectRepo] Notice fetching projects, falling back to local storage:', error?.message);
        return localProjectFallback.getProjects(workspaceId);
      }
      return data.map(ProjectMapper.toDomain);
    } catch (e) {
      return localProjectFallback.getProjects(workspaceId);
    }
  }

  public async createProject(
    workspaceId: string,
    userId: string,
    projectData: Omit<Project, 'id' | 'createdAt' | 'updatedAt' | 'progressPercent'>
  ): Promise<Project> {
    if (isGuestWorkspace(workspaceId)) {
      return localProjectFallback.createProject(workspaceId, userId, projectData);
    }
    try {
      const insertRow = ProjectMapper.toInsert(workspaceId, userId, projectData);

      const { data, error } = await this.client
        .from('projects')
        .insert(insertRow)
        .select()
        .single();

      if (error || !data) {
        console.warn('[SupabaseProjectRepo] Project creation in DB failed, using local fallback:', error?.message);
        return localProjectFallback.createProject(workspaceId, userId, projectData);
      }
      return ProjectMapper.toDomain(data);
    } catch (e) {
      return localProjectFallback.createProject(workspaceId, userId, projectData);
    }
  }

  public async updateProject(projectId: string, updates: Partial<Project>): Promise<Project | null> {
    try {
      const updateRow = ProjectMapper.toUpdate(updates);

      const { data, error } = await this.client
        .from('projects')
        .update(updateRow)
        .eq('id', projectId)
        .select()
        .maybeSingle();

      if (error || !data) {
        console.warn(`[SupabaseProjectRepo] Project update failed for ${projectId}, using local fallback:`, error?.message);
        return localProjectFallback.updateProject(projectId, updates);
      }
      return ProjectMapper.toDomain(data);
    } catch (e) {
      return localProjectFallback.updateProject(projectId, updates);
    }
  }

  public async deleteProject(projectId: string): Promise<boolean> {
    try {
      const { error } = await this.client
        .from('projects')
        .delete()
        .eq('id', projectId);

      if (error) {
        console.warn(`[SupabaseProjectRepo] Project deletion failed for ${projectId}, using local fallback:`, error.message);
        return localProjectFallback.deleteProject(projectId);
      }
      return true;
    } catch (e) {
      return localProjectFallback.deleteProject(projectId);
    }
  }
}

/**
 * 4. Supabase Goal Repository
 */
export class SupabaseGoalRepository implements IGoalRepository {
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  public async getGoals(workspaceId: string): Promise<Goal[]> {
    if (isGuestWorkspace(workspaceId)) {
      return localGoalFallback.getGoals(workspaceId);
    }
    try {
      const { data, error } = await this.client
        .from('goals')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });

      if (error || !data) {
        console.warn('[SupabaseGoalRepo] Notice fetching goals, falling back to local storage:', error?.message);
        return localGoalFallback.getGoals(workspaceId);
      }
      return data.map(GoalMapper.toDomain);
    } catch (e) {
      return localGoalFallback.getGoals(workspaceId);
    }
  }

  public async createGoal(
    workspaceId: string,
    userId: string,
    goalData: Omit<Goal, 'id' | 'createdAt' | 'updatedAt' | 'progressPercent'>
  ): Promise<Goal> {
    if (isGuestWorkspace(workspaceId)) {
      return localGoalFallback.createGoal(workspaceId, userId, goalData);
    }
    try {
      const insertRow = GoalMapper.toInsert(workspaceId, userId, goalData);

      const { data, error } = await this.client
        .from('goals')
        .insert(insertRow)
        .select()
        .single();

      if (error || !data) {
        console.warn('[SupabaseGoalRepo] Goal creation in DB failed, using local fallback:', error?.message);
        return localGoalFallback.createGoal(workspaceId, userId, goalData);
      }
      return GoalMapper.toDomain(data);
    } catch (e) {
      return localGoalFallback.createGoal(workspaceId, userId, goalData);
    }
  }

  public async updateGoal(goalId: string, updates: Partial<Goal>): Promise<Goal | null> {
    try {
      const updateRow = GoalMapper.toUpdate(updates);

      const { data, error } = await this.client
        .from('goals')
        .update(updateRow)
        .eq('id', goalId)
        .select()
        .maybeSingle();

      if (error || !data) {
        console.warn(`[SupabaseGoalRepo] Goal update failed for ${goalId}, using local fallback:`, error?.message);
        return localGoalFallback.updateGoal(goalId, updates);
      }
      return GoalMapper.toDomain(data);
    } catch (e) {
      return localGoalFallback.updateGoal(goalId, updates);
    }
  }

  public async deleteGoal(goalId: string): Promise<boolean> {
    try {
      const { error } = await this.client
        .from('goals')
        .delete()
        .eq('id', goalId);

      if (error) {
        console.warn(`[SupabaseGoalRepo] Goal deletion failed for ${goalId}, using local fallback:`, error.message);
        return localGoalFallback.deleteGoal(goalId);
      }
      return true;
    } catch (e) {
      return localGoalFallback.deleteGoal(goalId);
    }
  }
}



/**
 * 5. Supabase Academic/Subject Repository
 */
export class SupabaseSubjectRepository implements ISubjectRepository {
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  // 5a. Subjects
  public async getSubjects(workspaceId: string): Promise<Subject[]> {
    if (isGuestWorkspace(workspaceId)) {
      return localSubjectFallback.getSubjects(workspaceId);
    }
    try {
      const { data, error } = await this.client
        .from('subjects')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });

      if (error || !data) {
        console.warn('[SupabaseSubjectRepo] Notice fetching subjects, falling back to local storage:', error?.message);
        return localSubjectFallback.getSubjects(workspaceId);
      }
      return data.map(SubjectMapper.toDomain);
    } catch (e) {
      return localSubjectFallback.getSubjects(workspaceId);
    }
  }

  public async createSubject(
    workspaceId: string,
    userId: string,
    subjectData: Omit<Subject, 'id' | 'createdAt'>
  ): Promise<Subject> {
    if (isGuestWorkspace(workspaceId)) {
      return localSubjectFallback.createSubject(workspaceId, userId, subjectData);
    }
    try {
      const insertRow = SubjectMapper.toInsert(workspaceId, userId, subjectData);

      const { data, error } = await this.client
        .from('subjects')
        .insert(insertRow)
        .select()
        .single();

      if (error || !data) {
        console.warn('[SupabaseSubjectRepo] Subject creation in DB failed, using local fallback:', error?.message);
        return localSubjectFallback.createSubject(workspaceId, userId, subjectData);
      }
      return SubjectMapper.toDomain(data);
    } catch (e) {
      return localSubjectFallback.createSubject(workspaceId, userId, subjectData);
    }
  }

  public async updateSubject(subjectId: string, updates: Partial<Subject>): Promise<Subject | null> {
    try {
      const updateRow = SubjectMapper.toUpdate(updates);

      const { data, error } = await this.client
        .from('subjects')
        .update(updateRow)
        .eq('id', subjectId)
        .select()
        .maybeSingle();

      if (error || !data) {
        console.warn(`[SupabaseSubjectRepo] Subject update failed for ${subjectId}, using local fallback:`, error?.message);
        return localSubjectFallback.updateSubject(subjectId, updates);
      }
      return SubjectMapper.toDomain(data);
    } catch (e) {
      return localSubjectFallback.updateSubject(subjectId, updates);
    }
  }

  public async deleteSubject(subjectId: string): Promise<boolean> {
    try {
      const { error } = await this.client
        .from('subjects')
        .delete()
        .eq('id', subjectId);

      if (error) {
        console.warn(`[SupabaseSubjectRepo] Subject deletion failed for ${subjectId}, using local fallback:`, error.message);
        return localSubjectFallback.deleteSubject(subjectId);
      }
      return true;
    } catch (e) {
      return localSubjectFallback.deleteSubject(subjectId);
    }
  }

  // 5b. Topics
  public async getTopics(workspaceId: string): Promise<Topic[]> {
    if (isGuestWorkspace(workspaceId)) {
      return localSubjectFallback.getTopics(workspaceId);
    }
    try {
      const { data, error } = await this.client
        .from('topics')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: true });

      if (error || !data) {
        console.warn('[SupabaseSubjectRepo] Notice fetching topics, falling back to local storage:', error?.message);
        return localSubjectFallback.getTopics(workspaceId);
      }
      return data.map(TopicMapper.toDomain);
    } catch (e) {
      return localSubjectFallback.getTopics(workspaceId);
    }
  }

  public async createTopic(
    workspaceId: string,
    userId: string,
    topicData: Omit<Topic, 'id' | 'createdAt'>
  ): Promise<Topic> {
    if (isGuestWorkspace(workspaceId)) {
      return localSubjectFallback.createTopic(workspaceId, userId, topicData);
    }
    try {
      const insertRow = TopicMapper.toInsert(workspaceId, userId, topicData);

      const { data, error } = await this.client
        .from('topics')
        .insert(insertRow)
        .select()
        .single();

      if (error || !data) {
        console.warn('[SupabaseSubjectRepo] Topic creation in DB failed, using local fallback:', error?.message);
        return localSubjectFallback.createTopic(workspaceId, userId, topicData);
      }
      return TopicMapper.toDomain(data);
    } catch (e) {
      return localSubjectFallback.createTopic(workspaceId, userId, topicData);
    }
  }

  public async updateTopic(topicId: string, updates: Partial<Topic>): Promise<Topic | null> {
    try {
      const updateRow = TopicMapper.toUpdate(updates);

      const { data, error } = await this.client
        .from('topics')
        .update(updateRow)
        .eq('id', topicId)
        .select()
        .maybeSingle();

      if (error || !data) {
        console.warn(`[SupabaseSubjectRepo] Topic update failed for ${topicId}, using local fallback:`, error?.message);
        return localSubjectFallback.updateTopic(topicId, updates);
      }
      return TopicMapper.toDomain(data);
    } catch (e) {
      return localSubjectFallback.updateTopic(topicId, updates);
    }
  }

  public async deleteTopic(topicId: string): Promise<boolean> {
    try {
      const { error } = await this.client
        .from('topics')
        .delete()
        .eq('id', topicId);

      if (error) {
        console.warn(`[SupabaseSubjectRepo] Topic deletion failed for ${topicId}, using local fallback:`, error.message);
        return localSubjectFallback.deleteTopic(topicId);
      }
      return true;
    } catch (e) {
      return localSubjectFallback.deleteTopic(topicId);
    }
  }

  // 5c. Assignments
  public async getAssignments(workspaceId: string): Promise<Assignment[]> {
    if (isGuestWorkspace(workspaceId)) {
      return localSubjectFallback.getAssignments(workspaceId);
    }
    try {
      const { data, error } = await this.client
        .from('assignments')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('deadline', { ascending: true });

      if (error || !data) {
        console.warn('[SupabaseSubjectRepo] Notice fetching assignments, falling back to local storage:', error?.message);
        return localSubjectFallback.getAssignments(workspaceId);
      }
      return data.map(AssignmentMapper.toDomain);
    } catch (e) {
      return localSubjectFallback.getAssignments(workspaceId);
    }
  }

  public async createAssignment(
    workspaceId: string,
    userId: string,
    data: Omit<Assignment, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Assignment> {
    if (isGuestWorkspace(workspaceId)) {
      return localSubjectFallback.createAssignment(workspaceId, userId, data);
    }
    try {
      const insertRow = AssignmentMapper.toInsert(workspaceId, userId, data);

      const { data: inserted, error } = await this.client
        .from('assignments')
        .insert(insertRow)
        .select()
        .single();

      if (error || !inserted) {
        console.warn('[SupabaseSubjectRepo] Assignment creation in DB failed, using local fallback:', error?.message);
        return localSubjectFallback.createAssignment(workspaceId, userId, data);
      }
      return AssignmentMapper.toDomain(inserted);
    } catch (e) {
      return localSubjectFallback.createAssignment(workspaceId, userId, data);
    }
  }

  public async updateAssignment(assignmentId: string, updates: Partial<Assignment>): Promise<Assignment | null> {
    try {
      const updateRow = AssignmentMapper.toUpdate(updates);

      const { data, error } = await this.client
        .from('assignments')
        .update(updateRow)
        .eq('id', assignmentId)
        .select()
        .maybeSingle();

      if (error || !data) {
        console.warn(`[SupabaseSubjectRepo] Assignment update failed for ${assignmentId}, using local fallback:`, error?.message);
        return localSubjectFallback.updateAssignment(assignmentId, updates);
      }
      return AssignmentMapper.toDomain(data);
    } catch (e) {
      return localSubjectFallback.updateAssignment(assignmentId, updates);
    }
  }

  public async deleteAssignment(assignmentId: string): Promise<boolean> {
    try {
      const { error } = await this.client
        .from('assignments')
        .delete()
        .eq('id', assignmentId);

      if (error) {
        console.warn(`[SupabaseSubjectRepo] Assignment deletion failed for ${assignmentId}, using local fallback:`, error.message);
        return localSubjectFallback.deleteAssignment(assignmentId);
      }
      return true;
    } catch (e) {
      return localSubjectFallback.deleteAssignment(assignmentId);
    }
  }

  // 5d. Exams
  public async getExams(workspaceId: string): Promise<Exam[]> {
    if (isGuestWorkspace(workspaceId)) {
      return localSubjectFallback.getExams(workspaceId);
    }
    try {
      const { data, error } = await this.client
        .from('exams')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('exam_date', { ascending: true });

      if (error || !data) {
        console.warn('[SupabaseSubjectRepo] Notice fetching exams, falling back to local storage:', error?.message);
        return localSubjectFallback.getExams(workspaceId);
      }
      return data.map(ExamMapper.toDomain);
    } catch (e) {
      return localSubjectFallback.getExams(workspaceId);
    }
  }

  public async createExam(
    workspaceId: string,
    userId: string,
    data: Omit<Exam, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Exam> {
    if (isGuestWorkspace(workspaceId)) {
      return localSubjectFallback.createExam(workspaceId, userId, data);
    }
    try {
      const insertRow = ExamMapper.toInsert(workspaceId, userId, data);

      const { data: inserted, error } = await this.client
        .from('exams')
        .insert(insertRow)
        .select()
        .single();

      if (error || !inserted) {
        console.warn('[SupabaseSubjectRepo] Exam creation in DB failed, using local fallback:', error?.message);
        return localSubjectFallback.createExam(workspaceId, userId, data);
      }
      return ExamMapper.toDomain(inserted);
    } catch (e) {
      return localSubjectFallback.createExam(workspaceId, userId, data);
    }
  }

  public async updateExam(examId: string, updates: Partial<Exam>): Promise<Exam | null> {
    try {
      const updateRow = ExamMapper.toUpdate(updates);

      const { data, error } = await this.client
        .from('exams')
        .update(updateRow)
        .eq('id', examId)
        .select()
        .maybeSingle();

      if (error || !data) {
        console.warn(`[SupabaseSubjectRepo] Exam update failed for ${examId}, using local fallback:`, error?.message);
        return localSubjectFallback.updateExam(examId, updates);
      }
      return ExamMapper.toDomain(data);
    } catch (e) {
      return localSubjectFallback.updateExam(examId, updates);
    }
  }

  public async deleteExam(examId: string): Promise<boolean> {
    try {
      const { error } = await this.client
        .from('exams')
        .delete()
        .eq('id', examId);

      if (error) {
        console.warn(`[SupabaseSubjectRepo] Exam deletion failed for ${examId}, using local fallback:`, error.message);
        return localSubjectFallback.deleteExam(examId);
      }
      return true;
    } catch (e) {
      return localSubjectFallback.deleteExam(examId);
    }
  }

  // 5e. Study Plans
  public async getStudyPlans(workspaceId: string): Promise<StudyPlan[]> {
    if (isGuestWorkspace(workspaceId)) {
      return localSubjectFallback.getStudyPlans(workspaceId);
    }
    try {
      const { data, error } = await this.client
        .from('study_plans')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });

      if (error || !data) {
        console.warn('[SupabaseSubjectRepo] Notice fetching study plans, falling back to local storage:', error?.message);
        return localSubjectFallback.getStudyPlans(workspaceId);
      }
      return data.map(StudyPlanMapper.toDomain);
    } catch (e) {
      return localSubjectFallback.getStudyPlans(workspaceId);
    }
  }

  public async createStudyPlan(
    workspaceId: string,
    userId: string,
    data: Omit<StudyPlan, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<StudyPlan> {
    if (isGuestWorkspace(workspaceId)) {
      return localSubjectFallback.createStudyPlan(workspaceId, userId, data);
    }
    try {
      const insertRow = StudyPlanMapper.toInsert(workspaceId, userId, data);

      const { data: inserted, error } = await this.client
        .from('study_plans')
        .insert(insertRow)
        .select()
        .single();

      if (error || !inserted) {
        console.warn('[SupabaseSubjectRepo] Study plan creation in DB failed, using local fallback:', error?.message);
        return localSubjectFallback.createStudyPlan(workspaceId, userId, data);
      }
      return StudyPlanMapper.toDomain(inserted);
    } catch (e) {
      return localSubjectFallback.createStudyPlan(workspaceId, userId, data);
    }
  }

  public async updateStudyPlan(planId: string, updates: Partial<StudyPlan>): Promise<StudyPlan | null> {
    try {
      const updateRow = StudyPlanMapper.toUpdate(updates);

      const { data, error } = await this.client
        .from('study_plans')
        .update(updateRow)
        .eq('id', planId)
        .select()
        .maybeSingle();

      if (error || !data) {
        console.warn(`[SupabaseSubjectRepo] Study plan update failed for ${planId}, using local fallback:`, error?.message);
        return localSubjectFallback.updateStudyPlan(planId, updates);
      }
      return StudyPlanMapper.toDomain(data);
    } catch (e) {
      return localSubjectFallback.updateStudyPlan(planId, updates);
    }
  }

  public async deleteStudyPlan(planId: string): Promise<boolean> {
    try {
      const { error } = await this.client
        .from('study_plans')
        .delete()
        .eq('id', planId);

      if (error) {
        console.warn(`[SupabaseSubjectRepo] Study plan deletion failed for ${planId}, using local fallback:`, error.message);
        return localSubjectFallback.deleteStudyPlan(planId);
      }
      return true;
    } catch (e) {
      return localSubjectFallback.deleteStudyPlan(planId);
    }
  }

  // 5f. Study Plan Items
  public async getStudyPlanItems(workspaceId: string, studyPlanId?: string): Promise<StudyPlanItem[]> {
    if (isGuestWorkspace(workspaceId)) {
      return localSubjectFallback.getStudyPlanItems(workspaceId, studyPlanId);
    }
    try {
      let query = this.client
        .from('study_plan_items')
        .select('*')
        .eq('workspace_id', workspaceId);

      if (studyPlanId) {
        query = query.eq('study_plan_id', studyPlanId);
      }

      const { data, error } = await query.order('date', { ascending: true });

      if (error || !data) {
        console.warn('[SupabaseSubjectRepo] Notice fetching study plan items, falling back to local storage:', error?.message);
        return localSubjectFallback.getStudyPlanItems(workspaceId, studyPlanId);
      }
      return data.map(StudyPlanItemMapper.toDomain);
    } catch (e) {
      return localSubjectFallback.getStudyPlanItems(workspaceId, studyPlanId);
    }
  }

  public async createStudyPlanItem(
    workspaceId: string,
    userId: string,
    data: Omit<StudyPlanItem, 'id' | 'createdAt'>
  ): Promise<StudyPlanItem> {
    if (isGuestWorkspace(workspaceId)) {
      return localSubjectFallback.createStudyPlanItem(workspaceId, userId, data);
    }
    try {
      const insertRow = StudyPlanItemMapper.toInsert(workspaceId, userId, data);

      const { data: inserted, error } = await this.client
        .from('study_plan_items')
        .insert(insertRow)
        .select()
        .single();

      if (error || !inserted) {
        console.warn('[SupabaseSubjectRepo] Study plan item creation in DB failed, using local fallback:', error?.message);
        return localSubjectFallback.createStudyPlanItem(workspaceId, userId, data);
      }
      return StudyPlanItemMapper.toDomain(inserted);
    } catch (e) {
      return localSubjectFallback.createStudyPlanItem(workspaceId, userId, data);
    }
  }

  public async updateStudyPlanItem(itemId: string, updates: Partial<StudyPlanItem>): Promise<StudyPlanItem | null> {
    try {
      const updateRow = StudyPlanItemMapper.toUpdate(updates);

      const { data, error } = await this.client
        .from('study_plan_items')
        .update(updateRow)
        .eq('id', itemId)
        .select()
        .maybeSingle();

      if (error || !data) {
        console.warn(`[SupabaseSubjectRepo] Study plan item update failed for ${itemId}, using local fallback:`, error?.message);
        return localSubjectFallback.updateStudyPlanItem(itemId, updates);
      }
      return StudyPlanItemMapper.toDomain(data);
    } catch (e) {
      return localSubjectFallback.updateStudyPlanItem(itemId, updates);
    }
  }

  public async deleteStudyPlanItem(itemId: string): Promise<boolean> {
    try {
      const { error } = await this.client
        .from('study_plan_items')
        .delete()
        .eq('id', itemId);

      if (error) {
        console.warn(`[SupabaseSubjectRepo] Study plan item deletion failed for ${itemId}, using local fallback:`, error.message);
        return localSubjectFallback.deleteStudyPlanItem(itemId);
      }
      return true;
    } catch (e) {
      return localSubjectFallback.deleteStudyPlanItem(itemId);
    }
  }
}

/**
 * 6. Supabase Note Repository
 */
export class SupabaseNoteRepository implements INoteRepository {
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  public async getNotes(workspaceId: string): Promise<any[]> {
    if (isGuestWorkspace(workspaceId)) {
      return localNoteFallback.getNotes(workspaceId);
    }
    try {
      const { data, error } = await this.client
        .from('notes')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('updated_at', { ascending: false });

      if (error || !data) {
        console.warn('[SupabaseNoteRepo] Notice fetching notes, falling back to local storage:', error?.message);
        return localNoteFallback.getNotes(workspaceId);
      }

      return data.map((row) => ({
        id: row.id,
        title: row.title,
        content: row.content || '',
        tags: row.tags || [],
        subjectId: row.subject_id || undefined,
        folderId: row.folder_id || undefined,
        isFavorite: row.is_favorite,
        isArchived: row.is_archived,
        metadata: row.metadata || {},
        createdAt: row.created_at,
        updatedAt: row.updated_at,
        workspaceId: row.workspace_id,
        createdBy: row.created_by,
      }));
    } catch (e) {
      return localNoteFallback.getNotes(workspaceId);
    }
  }

  public async saveNote(workspaceId: string, userId: string, noteData: any): Promise<any> {
    if (isGuestWorkspace(workspaceId)) {
      return localNoteFallback.saveNote(workspaceId, userId, noteData);
    }
    try {
      const dbNote: any = {
        workspace_id: workspaceId,
        created_by: userId,
        title: noteData.title || 'ملاحظة بدون عنوان',
        content: noteData.content || null,
        tags: noteData.tags || [],
        subject_id: noteData.subjectId || null,
        folder_id: noteData.folderId || null,
        is_favorite: noteData.isFavorite || false,
        is_archived: noteData.isArchived || false,
        metadata: noteData.metadata || {},
      };

      if (noteData.id && !noteData.id.startsWith('note_temp_')) {
        dbNote.updated_at = new Date().toISOString();
        const { data, error } = await this.client
          .from('notes')
          .update(dbNote)
          .eq('id', noteData.id)
          .select()
          .maybeSingle();

        if (error || !data) {
          console.warn('[SupabaseNoteRepo] Note update in DB failed, using local fallback:', error?.message);
          return localNoteFallback.saveNote(workspaceId, userId, noteData);
        }
        return {
          ...noteData,
          updatedAt: data.updated_at,
        };
      }

      // Insert note
      const { data: inserted, error } = await this.client
        .from('notes')
        .insert(dbNote)
        .select()
        .single();

      if (error || !inserted) {
        console.warn('[SupabaseNoteRepo] Note insertion in DB failed, using local fallback:', error?.message);
        return localNoteFallback.saveNote(workspaceId, userId, noteData);
      }

      return {
        id: inserted.id,
        title: inserted.title,
        content: inserted.content || '',
        tags: inserted.tags || [],
        subjectId: inserted.subject_id || undefined,
        folderId: inserted.folder_id || undefined,
        isFavorite: inserted.is_favorite,
        isArchived: inserted.is_archived,
        metadata: inserted.metadata || {},
        createdAt: inserted.created_at,
        updatedAt: inserted.updated_at,
        workspaceId: inserted.workspace_id,
        createdBy: inserted.created_by,
      };
    } catch (e) {
      return localNoteFallback.saveNote(workspaceId, userId, noteData);
    }
  }

  public async deleteNote(noteId: string): Promise<void> {
    try {
      const { error } = await this.client
        .from('notes')
        .delete()
        .eq('id', noteId);

      if (error) {
        console.warn(`[SupabaseNoteRepo] Note deletion in DB failed for ${noteId}, using local fallback:`, error.message);
        await localNoteFallback.deleteNote(noteId);
      }
    } catch (e) {
      await localNoteFallback.deleteNote(noteId);
    }
  }
}

/**
 * 7. Supabase AI Configuration Repository
 */
export class SupabaseAIRepository implements IAIRepository {
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  public async getAIConfig(workspaceId: string): Promise<WorkspaceAIConfig> {
    const { data, error } = await this.client
      .from('workspace_ai_configs')
      .select('*')
      .eq('workspace_id', workspaceId)
      .maybeSingle();

    const defaultVal: WorkspaceAIConfig = {
      workspaceId,
      provider: 'gemini',
      preferredModel: 'gemini-2.5-flash',
      systemPrompt: 'أنت مستشار درش للإنتاجية والتعلم الذكي.',
      updatedAt: new Date().toISOString(),
    };

    if (error || !data) {
      // Seed default config
      await this.client.from('workspace_ai_configs').insert({
        workspace_id: workspaceId,
        provider: 'gemini',
        preferred_model: 'gemini-2.5-flash',
        system_prompt: 'أنت مستشار درش للإنتاجية والتعلم الذكي.',
      });
      return defaultVal;
    }

    return {
      workspaceId: data.workspace_id,
      provider: data.provider as any,
      apiKey: data.api_key || undefined,
      preferredModel: data.preferred_model,
      systemPrompt: data.system_prompt || undefined,
      updatedAt: data.updated_at,
    };
  }

  public async updateAIConfig(workspaceId: string, updates: Partial<WorkspaceAIConfig>): Promise<WorkspaceAIConfig> {
    const dbUpdates: any = {};
    if (updates.provider !== undefined) dbUpdates.provider = updates.provider;
    if (updates.apiKey !== undefined) dbUpdates.api_key = updates.apiKey || null;
    if (updates.preferredModel !== undefined) dbUpdates.preferred_model = updates.preferredModel;
    if (updates.systemPrompt !== undefined) dbUpdates.system_prompt = updates.systemPrompt || null;
    dbUpdates.updated_at = new Date().toISOString();

    const { data, error } = await this.client
      .from('workspace_ai_configs')
      .upsert({
        workspace_id: workspaceId,
        ...dbUpdates,
      })
      .select()
      .single();

    if (error) throw new Error(`Failed to update AI config: ${error.message}`);

    return {
      workspaceId: data.workspace_id,
      provider: data.provider as any,
      apiKey: data.api_key || undefined,
      preferredModel: data.preferred_model,
      systemPrompt: data.system_prompt || undefined,
      updatedAt: data.updated_at,
    };
  }

  public async getAIMemory(workspaceId: string): Promise<string[]> {
    const { data, error } = await this.client
      .from('workspace_ai_memories')
      .select('memory_text')
      .eq('workspace_id', workspaceId)
      .order('created_at', { ascending: true });

    if (error || !data) return [];
    return data.map((row) => row.memory_text);
  }

  public async saveAIMemory(workspaceId: string, memory: string[]): Promise<void> {
    // Delete existing memories first to refresh list
    await this.client.from('workspace_ai_memories').delete().eq('workspace_id', workspaceId);

    if (memory.length === 0) return;

    const inserts = memory.map((text) => ({
      workspace_id: workspaceId,
      memory_text: text,
    }));

    await this.client.from('workspace_ai_memories').insert(inserts);
  }
}

/**
 * 8. Supabase Calendar Aggregator Repository
 */
export class SupabaseCalendarRepository implements ICalendarRepository {
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  public async getEvents(workspaceId: string, startDate: string, endDate: string): Promise<CalendarEvent[]> {
    // Perform parallel reads across tables for speed & multi-record retrieval
    const [tasksRes, examsRes, assignmentsRes, spiRes] = await Promise.all([
      this.client.from('tasks').select('*').eq('workspace_id', workspaceId).not('due_date', 'is', null),
      this.client.from('exams').select('*').eq('workspace_id', workspaceId),
      this.client.from('assignments').select('*').eq('workspace_id', workspaceId),
      this.client.from('study_plan_items').select('*').eq('workspace_id', workspaceId),
    ]);

    const events: CalendarEvent[] = [];

    // Map Tasks
    if (tasksRes.data) {
      tasksRes.data.forEach((t) => {
        events.push({
          id: `cal_task_${t.id}`,
          title: t.title,
          start: t.due_date,
          type: 'task',
          status: t.status,
          color: t.priority === 'urgent' ? '#ef4444' : (t.priority === 'high' ? '#f97316' : '#3b82f6'),
        });
      });
    }

    // Map Exams
    if (examsRes.data) {
      examsRes.data.forEach((e) => {
        events.push({
          id: `cal_exam_${e.id}`,
          title: `امتحان: ${e.title}`,
          start: e.exam_date,
          type: 'exam',
          status: e.status,
          color: '#f43f5e',
        });
      });
    }

    // Map Assignments
    if (assignmentsRes.data) {
      assignmentsRes.data.forEach((a) => {
        events.push({
          id: `cal_asgn_${a.id}`,
          title: `تكليف: ${a.title}`,
          start: a.deadline,
          type: 'assignment',
          status: a.status,
          color: '#10b981',
        });
      });
    }

    // Map Study Plan Items
    if (spiRes.data) {
      spiRes.data.forEach((spi) => {
        events.push({
          id: `cal_spi_${spi.id}`,
          title: spi.title || 'جلسة مذاكرة مخططة',
          start: spi.date,
          type: 'study_plan_item',
          status: spi.completed ? 'completed' : 'pending',
          color: '#8b5cf6',
        });
      });
    }

    return events.filter((evt) => evt.start >= startDate && evt.start <= endDate);
  }
}

/**
 * 9. Supabase Focus Session Repository
 */
export class SupabaseFocusSessionRepository implements IFocusSessionRepository {
  private client: SupabaseClient;

  constructor(client: SupabaseClient) {
    this.client = client;
  }

  public async getFocusSessions(workspaceId: string): Promise<FocusSession[]> {
    if (isGuestWorkspace(workspaceId)) {
      return localFocusSessionFallback.getFocusSessions(workspaceId);
    }
    try {
      const { data, error } = await this.client
        .from('focus_sessions')
        .select('*')
        .eq('workspace_id', workspaceId)
        .order('created_at', { ascending: false });

      if (error || !data) {
        console.warn('[SupabaseFocusSessionRepo] Notice fetching focus sessions, falling back to local storage:', error?.message);
        return localFocusSessionFallback.getFocusSessions(workspaceId);
      }
      return data.map(FocusSessionMapper.toDomain);
    } catch (e) {
      return localFocusSessionFallback.getFocusSessions(workspaceId);
    }
  }

  public async createFocusSession(
    workspaceId: string,
    userId: string,
    data: Omit<FocusSession, 'id' | 'createdAt'>
  ): Promise<FocusSession> {
    if (isGuestWorkspace(workspaceId)) {
      return localFocusSessionFallback.createFocusSession(workspaceId, userId, data);
    }
    try {
      const insertRow = FocusSessionMapper.toInsert(workspaceId, userId, data);

      const { data: inserted, error } = await this.client
        .from('focus_sessions')
        .insert(insertRow)
        .select()
        .single();

      if (error || !inserted) {
        console.warn('[SupabaseFocusSessionRepo] Logging focus session in DB failed, using local fallback:', error?.message);
        return localFocusSessionFallback.createFocusSession(workspaceId, userId, data);
      }
      return FocusSessionMapper.toDomain(inserted);
    } catch (e) {
      return localFocusSessionFallback.createFocusSession(workspaceId, userId, data);
    }
  }
}
