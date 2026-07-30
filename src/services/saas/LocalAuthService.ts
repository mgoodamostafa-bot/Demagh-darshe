import { IAuthService } from './IAuthService';
import { IStorageProvider } from './IStorageProvider';
import { SaaSUser, SaaSProfile, SaaSWorkspace } from '../../types';

export class LocalAuthService implements IAuthService {
  private storage: IStorageProvider;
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
      // Dynamic default seeding so we never hardcode a single user but dynamically initialize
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

  public async loginWithEmail(email: string, password: string): Promise<{ user: SaaSUser; profile: SaaSProfile }> {
    // Generate a clean session on demand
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

    return { user, profile };
  }

  public async registerWithEmail(email: string, password: string, displayName: string): Promise<{ user: SaaSUser; profile: SaaSProfile }> {
    return this.loginWithEmail(email, password); // reuse login/signup generation structure
  }

  public async loginWithProvider(provider: 'google' | 'apple' | 'microsoft'): Promise<{ user: SaaSUser; profile: SaaSProfile }> {
    return this.loginWithEmail(`${provider}@demaghdarsh.os`, 'oauth-sso');
  }

  public async logout(): Promise<void> {
    await this.storage.removeItem(this.KEYS.USER);
    await this.storage.removeItem(this.KEYS.PROFILE);
    await this.storage.removeItem(this.KEYS.WORKSPACE);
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
}
