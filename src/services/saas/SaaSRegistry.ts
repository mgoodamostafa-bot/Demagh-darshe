import { IStorageProvider } from './IStorageProvider';
import { LocalStorageProvider } from './LocalStorageProvider';
import { IAuthService, getAuthService } from '../auth';
import { getSupabaseClient } from '../../lib/supabase/client';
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
} from './repositories/interfaces';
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
} from './repositories/LocalRepositories';
import {
  SupabaseUserRepository,
  SupabaseTaskRepository,
  SupabaseProjectRepository,
  SupabaseGoalRepository,
  SupabaseSubjectRepository,
  SupabaseNoteRepository,
  SupabaseAIRepository,
  SupabaseCalendarRepository,
  SupabaseFocusSessionRepository,
} from './repositories/SupabaseRepositories';

export interface ISyncService {
  sync(): Promise<void>;
  getPendingSyncCount(): Promise<number>;
  getSyncStatus(): 'synced' | 'syncing' | 'error' | 'offline';
}

export class MockSyncService implements ISyncService {
  public async sync(): Promise<void> {
    console.log('SaaS Cloud Sync initialized... (Design Ready for Future Sync Engine)');
  }
  public async getPendingSyncCount(): Promise<number> {
    return 0;
  }
  public getSyncStatus(): 'synced' | 'syncing' | 'error' | 'offline' {
    return 'synced';
  }
}

class SaaSRegistry {
  private activeStorage: IStorageProvider;
  private activeAuth: IAuthService;
  private activeSync: ISyncService;

  public users: IUserRepository;
  public tasks: ITaskRepository;
  public projects: IProjectRepository;
  public goals: IGoalRepository;
  public subjects: ISubjectRepository;
  public notes: INoteRepository;
  public ai: IAIRepository;
  public calendar: ICalendarRepository;
  public focusSessions: IFocusSessionRepository;

  constructor() {
    this.activeStorage = new LocalStorageProvider();
    this.activeAuth = getAuthService();
    this.activeSync = new MockSyncService();

    const supabase = getSupabaseClient();
    if (supabase) {
      console.log('[SaaSRegistry] Supabase client available. Loading Supabase Cloud Repositories.');
      this.users = new SupabaseUserRepository(supabase);
      this.tasks = new SupabaseTaskRepository(supabase);
      this.projects = new SupabaseProjectRepository(supabase);
      this.goals = new SupabaseGoalRepository(supabase);
      this.subjects = new SupabaseSubjectRepository(supabase);
      this.notes = new SupabaseNoteRepository(supabase);
      this.ai = new SupabaseAIRepository(supabase);
      this.calendar = new SupabaseCalendarRepository(supabase);
      this.focusSessions = new SupabaseFocusSessionRepository(supabase);
    } else {
      console.log('[SaaSRegistry] Supabase client unavailable. Falling back to Local Repositories.');
      this.users = new LocalUserRepository(this.activeStorage);
      this.tasks = new LocalTaskRepository(this.activeStorage);
      this.projects = new LocalProjectRepository(this.activeStorage);
      this.goals = new LocalGoalRepository(this.activeStorage);
      this.subjects = new LocalSubjectRepository(this.activeStorage);
      this.notes = new LocalNoteRepository(this.activeStorage);
      this.ai = new LocalAIRepository(this.activeStorage);
      this.calendar = new LocalCalendarRepository(this.activeStorage);
      this.focusSessions = new LocalFocusSessionRepository(this.activeStorage);
    }
  }

  public getStorageProvider(): IStorageProvider {
    return this.activeStorage;
  }

  public getAuthService(): IAuthService {
    return this.activeAuth;
  }

  public getSyncService(): ISyncService {
    return this.activeSync;
  }

  /**
   * Switching providers enables switching database backend.
   */
  public switchProvider(
    customStorage: IStorageProvider,
    customAuth: IAuthService,
    customSync: ISyncService
  ) {
    this.activeStorage = customStorage;
    this.activeAuth = customAuth;
    this.activeSync = customSync;

    const supabase = getSupabaseClient();
    if (supabase && customStorage.name !== 'LocalStorage') {
      console.log('[SaaSRegistry] Switching to Supabase Repositories.');
      this.users = new SupabaseUserRepository(supabase);
      this.tasks = new SupabaseTaskRepository(supabase);
      this.projects = new SupabaseProjectRepository(supabase);
      this.goals = new SupabaseGoalRepository(supabase);
      this.subjects = new SupabaseSubjectRepository(supabase);
      this.notes = new SupabaseNoteRepository(supabase);
      this.ai = new SupabaseAIRepository(supabase);
      this.calendar = new SupabaseCalendarRepository(supabase);
      this.focusSessions = new SupabaseFocusSessionRepository(supabase);
    } else {
      console.log('[SaaSRegistry] Switching to Local Repositories.');
      this.users = new LocalUserRepository(customStorage);
      this.tasks = new LocalTaskRepository(customStorage);
      this.projects = new LocalProjectRepository(customStorage);
      this.goals = new LocalGoalRepository(customStorage);
      this.subjects = new LocalSubjectRepository(customStorage);
      this.notes = new LocalNoteRepository(customStorage);
      this.ai = new LocalAIRepository(customStorage);
      this.calendar = new LocalCalendarRepository(customStorage);
      this.focusSessions = new LocalFocusSessionRepository(customStorage);
    }

    console.log(`SaaSRegistry successfully switched provider engine to: ${customStorage.name}`);
  }
}

export const saasRegistry = new SaaSRegistry();
