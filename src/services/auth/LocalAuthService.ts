import { IAuthService } from './AuthService';
import { IStorageProvider } from '../saas/IStorageProvider';
import { SaaSUser, SaaSProfile, SaaSWorkspace } from '../../types';

export class LocalAuthService implements IAuthService {
  private storage: IStorageProvider;
  private listeners: Set<(event: string, session: any | null) => void> = new Set();
  
  private readonly KEYS = {
    USER: 'demagh_darsh_auth_user',
    PROFILE: 'demagh_darsh_auth_profile',
    WORKSPACE: 'demagh_darsh_auth_workspace',
    ALL_WORKSPACES: 'demagh_darsh_auth_all_workspaces',
  };

  constructor(storage: IStorageProvider) {
    this.storage = storage;
  }

  private async ensureSeeded(): Promise<void> {
    const user = await this.storage.getItem<SaaSUser | null>(this.KEYS.USER, null);
    if (!user) {
      const defaultUser: SaaSUser = {
        id: 'user_dynamic_' + Math.random().toString(36).substring(2, 7),
        email: 'user@demaghdarsh.os',
        displayName: 'مستخدم دماغ درش',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const defaultProfile: SaaSProfile = {
        id: defaultUser.id,
        userId: defaultUser.id,
        fullName: defaultUser.displayName,
        subscriptionTier: 'free',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const defaultWorkspace: SaaSWorkspace = {
        id: 'ws_default_' + Math.random().toString(36).substring(2, 7),
        name: 'مساحة العمل الشخصية',
        ownerId: defaultUser.id,
        subscriptionTier: 'free',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await this.storage.setItem(this.KEYS.USER, defaultUser);
      await this.storage.setItem(this.KEYS.PROFILE, defaultProfile);
      await this.storage.setItem(this.KEYS.WORKSPACE, defaultWorkspace);
      await this.storage.setItem(this.KEYS.ALL_WORKSPACES, [defaultWorkspace]);
    }
  }

  public async getCurrentUser(): Promise<SaaSUser | null> {
    await this.ensureSeeded();
    return this.storage.getItem<SaaSUser | null>(this.KEYS.USER, null);
  }

  public async getCurrentProfile(): Promise<SaaSProfile | null> {
    await this.ensureSeeded();
    return this.storage.getItem<SaaSProfile | null>(this.KEYS.PROFILE, null);
  }

  public async getCurrentWorkspace(): Promise<SaaSWorkspace | null> {
    await this.ensureSeeded();
    return this.storage.getItem<SaaSWorkspace | null>(this.KEYS.WORKSPACE, null);
  }

  public async updateProfile(updates: Partial<SaaSProfile>): Promise<SaaSProfile | null> {
    const current = await this.getCurrentProfile();
    if (!current) return null;
    const updated: SaaSProfile = {
      ...current,
      ...updates,
      onboarded: true,
      updatedAt: new Date().toISOString(),
    };
    await this.storage.setItem(this.KEYS.PROFILE, updated);
    return updated;
  }

  public async getCurrentSession(): Promise<any | null> {
    const user = await this.getCurrentUser();
    if (user) {
      return {
        access_token: 'local-demo-token',
        user: {
          id: user.id,
          email: user.email,
        },
      };
    }
    return null;
  }

  public onAuthStateChange(callback: (event: string, session: any | null) => void): () => void {
    this.listeners.add(callback);
    
    // Initial trigger
    this.getCurrentSession().then((session) => {
      callback('INITIAL_SESSION', session);
    });

    return () => {
      this.listeners.delete(callback);
    };
  }

  private notify(event: string, session: any | null) {
    this.listeners.forEach((listener) => {
      try {
        listener(event, session);
      } catch (err) {
        console.error('Error in auth state listener:', err);
      }
    });
  }

  public async signUp(
    email: string,
    password: string,
    fullName: string,
    nickname?: string
  ): Promise<{ user: SaaSUser | null; profile: SaaSProfile | null }> {
    const user: SaaSUser = {
      id: 'usr_' + Math.random().toString(36).substring(2, 9),
      email: email,
      displayName: nickname || fullName || email.split('@')[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const profile: SaaSProfile = {
      id: user.id,
      userId: user.id,
      fullName: fullName,
      nickname: nickname,
      subscriptionTier: 'free',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const defaultWorkspace: SaaSWorkspace = {
      id: 'ws_' + Math.random().toString(36).substring(2, 9),
      name: `مساحة ${nickname || fullName}`,
      ownerId: user.id,
      subscriptionTier: 'free',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await this.storage.setItem(this.KEYS.USER, user);
    await this.storage.setItem(this.KEYS.PROFILE, profile);
    await this.storage.setItem(this.KEYS.WORKSPACE, defaultWorkspace);
    await this.storage.setItem(this.KEYS.ALL_WORKSPACES, [defaultWorkspace]);

    const session = { access_token: 'local-demo-token', user: { id: user.id, email } };
    this.notify('SIGNED_IN', session);

    return { user, profile };
  }

  public async signIn(email: string, password: string): Promise<{ user: SaaSUser | null; profile: SaaSProfile | null }> {
    // Generate a clean session on demand if they login locally
    const user: SaaSUser = {
      id: 'usr_' + Math.random().toString(36).substring(2, 9),
      email: email,
      displayName: email.split('@')[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const profile: SaaSProfile = {
      id: user.id,
      userId: user.id,
      fullName: user.displayName,
      subscriptionTier: 'free',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const defaultWorkspace: SaaSWorkspace = {
      id: 'ws_' + Math.random().toString(36).substring(2, 9),
      name: `مساحة عمل ${user.displayName}`,
      ownerId: user.id,
      subscriptionTier: 'free',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await this.storage.setItem(this.KEYS.USER, user);
    await this.storage.setItem(this.KEYS.PROFILE, profile);
    await this.storage.setItem(this.KEYS.WORKSPACE, defaultWorkspace);
    await this.storage.setItem(this.KEYS.ALL_WORKSPACES, [defaultWorkspace]);

    const session = { access_token: 'local-demo-token', user: { id: user.id, email } };
    this.notify('SIGNED_IN', session);

    return { user, profile };
  }

  public async signOut(): Promise<void> {
    await this.storage.removeItem(this.KEYS.USER);
    await this.storage.removeItem(this.KEYS.PROFILE);
    await this.storage.removeItem(this.KEYS.WORKSPACE);
    await this.storage.removeItem(this.KEYS.ALL_WORKSPACES);
    
    this.notify('SIGNED_OUT', null);
  }

  public async resetPassword(email: string): Promise<void> {
    console.log(`Local mode password reset requested for ${email}`);
    return Promise.resolve();
  }

  public async updatePassword(password: string): Promise<void> {
    console.log('Local mode password update requested');
    return Promise.resolve();
  }

  public async resendConfirmationEmail(email: string): Promise<void> {
    console.log('Local mode resend confirmation email requested for:', email);
    return Promise.resolve();
  }

  // Backward compatibility methods
  public async loginWithEmail(email: string, password: string): Promise<{ user: SaaSUser; profile: SaaSProfile }> {
    const res = await this.signIn(email, password);
    return { user: res.user!, profile: res.profile! };
  }

  public async registerWithEmail(email: string, password: string, displayName: string): Promise<{ user: SaaSUser; profile: SaaSProfile }> {
    const res = await this.signUp(email, password, displayName);
    return { user: res.user!, profile: res.profile! };
  }

  public async loginWithProvider(provider: 'google' | 'apple' | 'microsoft'): Promise<{ user: SaaSUser; profile: SaaSProfile }> {
    return this.loginWithEmail(`${provider}@demaghdarsh.os`, 'oauth-sso');
  }

  public async logout(): Promise<void> {
    return this.signOut();
  }

  public async switchWorkspace(workspaceId: string): Promise<SaaSWorkspace> {
    const workspaces = await this.getUserWorkspaces();
    const found = workspaces.find((w) => w.id === workspaceId);
    if (!found) throw new Error('Workspace not found or unauthorized');
    await this.storage.setItem(this.KEYS.WORKSPACE, found);
    return found;
  }

  public async getUserWorkspaces(): Promise<SaaSWorkspace[]> {
    await this.ensureSeeded();
    return this.storage.getItem<SaaSWorkspace[]>(this.KEYS.ALL_WORKSPACES, []);
  }

  public async startGuestSession(
    fullName?: string,
    nickname?: string,
    avatarUrl?: string,
    preference?: 'study' | 'work'
  ): Promise<{ user: SaaSUser; profile: SaaSProfile; workspace: SaaSWorkspace; workspaces: SaaSWorkspace[] }> {
    let user = await this.storage.getItem<SaaSUser | null>(this.KEYS.USER, null);
    let profile = await this.storage.getItem<SaaSProfile | null>(this.KEYS.PROFILE, null);
    let workspace = await this.storage.getItem<SaaSWorkspace | null>(this.KEYS.WORKSPACE, null);
    let allWorkspaces = await this.storage.getItem<SaaSWorkspace[] | null>(this.KEYS.ALL_WORKSPACES, null);

    const now = new Date().toISOString();

    if (!user) {
      user = {
        id: 'usr_guest_' + Math.random().toString(36).substring(2, 9),
        email: 'user@demaghdarsh.os',
        displayName: nickname || fullName || 'مستخدم دماغ درش',
        createdAt: now,
        updatedAt: now,
      };
    } else if (fullName || nickname) {
      user = {
        ...user,
        displayName: nickname || fullName || user.displayName,
        updatedAt: now,
      };
    }

    if (!profile) {
      profile = {
        id: user.id,
        userId: user.id,
        fullName: fullName || user.displayName,
        nickname: nickname,
        avatarUrl: avatarUrl,
        subscriptionTier: 'free',
        onboarded: true,
        createdAt: now,
        updatedAt: now,
      };
    } else {
      profile = {
        ...profile,
        fullName: fullName || profile.fullName || user.displayName,
        nickname: nickname !== undefined ? nickname : profile.nickname,
        avatarUrl: avatarUrl !== undefined ? avatarUrl : profile.avatarUrl,
        onboarded: true,
        updatedAt: now,
      };
    }

    if (!workspace) {
      workspace = {
        id: 'ws_' + Math.random().toString(36).substring(2, 9),
        name: 'مساحة العمل الشخصية',
        ownerId: user.id,
        subscriptionTier: 'free',
        createdAt: now,
        updatedAt: now,
      };
    }

    if (!allWorkspaces || allWorkspaces.length === 0) {
      allWorkspaces = [workspace];
    }

    await this.storage.setItem(this.KEYS.USER, user);
    await this.storage.setItem(this.KEYS.PROFILE, profile);
    await this.storage.setItem(this.KEYS.WORKSPACE, workspace);
    await this.storage.setItem(this.KEYS.ALL_WORKSPACES, allWorkspaces);

    const session = { access_token: 'local-demo-token', user: { id: user.id, email: user.email } };
    this.notify('GUEST_SESSION', session);

    return { user, profile, workspace, workspaces: allWorkspaces };
  }
}
