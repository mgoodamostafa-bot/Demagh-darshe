import { SaaSUser, SaaSProfile, SaaSWorkspace } from '../../types';

export interface IAuthService {
  getCurrentUser(): Promise<SaaSUser | null>;
  getCurrentProfile(): Promise<SaaSProfile | null>;
  getCurrentWorkspace(): Promise<SaaSWorkspace | null>;
  
  loginWithEmail(email: string, password: string): Promise<{ user: SaaSUser; profile: SaaSProfile }>;
  registerWithEmail(email: string, password: string, displayName: string): Promise<{ user: SaaSUser; profile: SaaSProfile }>;
  loginWithProvider(provider: 'google' | 'apple' | 'microsoft'): Promise<{ user: SaaSUser; profile: SaaSProfile }>;
  logout(): Promise<void>;
  
  switchWorkspace(workspaceId: string): Promise<SaaSWorkspace>;
  getUserWorkspaces(): Promise<SaaSWorkspace[]>;
}
