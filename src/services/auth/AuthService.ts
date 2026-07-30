import { SaaSUser, SaaSProfile, SaaSWorkspace } from '../../types';

export interface IAuthService {
  signUp(email: string, password: string, fullName: string, nickname?: string): Promise<{ user: SaaSUser | null; profile: SaaSProfile | null; confirmationRequired?: boolean }>;
  signIn(email: string, password: string): Promise<{ user: SaaSUser | null; profile: SaaSProfile | null }>;
  signOut(): Promise<void>;
  getCurrentSession(): Promise<any | null>;
  getCurrentUser(): Promise<SaaSUser | null>;
  getCurrentProfile(): Promise<SaaSProfile | null>;
  getCurrentWorkspace(): Promise<SaaSWorkspace | null>;
  updateProfile(updates: Partial<SaaSProfile>): Promise<SaaSProfile | null>;
  onAuthStateChange(callback: (event: string, session: any | null) => void): () => void;
  resetPassword(email: string): Promise<void>;
  updatePassword(password: string): Promise<void>;
  resendConfirmationEmail(email: string): Promise<void>;
  
  // Backward compatibility with Phase 6.0
  loginWithEmail(email: string, password: string): Promise<{ user: SaaSUser; profile: SaaSProfile }>;
  registerWithEmail(email: string, password: string, displayName: string): Promise<{ user: SaaSUser; profile: SaaSProfile }>;
  loginWithProvider(provider: 'google' | 'apple' | 'microsoft'): Promise<{ user: SaaSUser; profile: SaaSProfile }>;
  logout(): Promise<void>;
  
  switchWorkspace(workspaceId: string): Promise<SaaSWorkspace>;
  getUserWorkspaces(): Promise<SaaSWorkspace[]>;
  
  startGuestSession(
    fullName?: string,
    nickname?: string,
    avatarUrl?: string,
    preference?: 'study' | 'work'
  ): Promise<{ user: SaaSUser; profile: SaaSProfile; workspace: SaaSWorkspace; workspaces: SaaSWorkspace[] }>;
}
