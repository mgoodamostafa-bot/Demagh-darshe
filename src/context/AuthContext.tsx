import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { getAuthService, IAuthService } from '../services/auth';
import { getSupabaseClient } from '../lib/supabase/client';
import { storageService } from '../services/storage';
import { SaaSUser, SaaSProfile, SaaSWorkspace } from '../types';

export type AuthBootstrapState =
  | 'idle'
  | 'initializing'
  | 'authenticated'
  | 'unauthenticated'
  | 'error';

export interface AuthErrorDetails {
  message: string;
  details?: string;
  code?: string;
}

interface AuthContextType {
  user: SaaSUser | null;
  session: any | null;
  profile: SaaSProfile | null;
  activeWorkspace: SaaSWorkspace | null;
  workspaces: SaaSWorkspace[];
  isAuthenticated: boolean;
  isLoading: boolean;
  bootstrapState: AuthBootstrapState;
  authError: AuthErrorDetails | null;
  authMode: 'supabase' | 'local';
  signUp: (email: string, password: string, fullName: string, nickname?: string) => Promise<{ user: SaaSUser | null; profile: SaaSProfile | null; confirmationRequired?: boolean }>;
  signIn: (email: string, password: string) => Promise<{ user: SaaSUser | null; profile: SaaSProfile | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  resendConfirmationEmail: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  updateProfile: (updates: Partial<SaaSProfile>) => Promise<void>;
  switchWorkspace: (workspaceId: string) => Promise<void>;
  retryBootstrap: () => Promise<void>;
  startGuestSession: (fullName?: string, nickname?: string, avatarUrl?: string, preference?: 'study' | 'work') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<SaaSUser | null>(null);
  const [session, setSession] = useState<any | null>(null);
  const [profile, setProfile] = useState<SaaSProfile | null>(null);
  const [activeWorkspace, setActiveWorkspace] = useState<SaaSWorkspace | null>(null);
  const [workspaces, setWorkspaces] = useState<SaaSWorkspace[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [bootstrapState, setBootstrapState] = useState<AuthBootstrapState>('initializing');
  const [authError, setAuthError] = useState<AuthErrorDetails | null>(null);
  const [authMode, setAuthMode] = useState<'supabase' | 'local'>('local');

  const inFlightBootstrapRef = useRef<Promise<void> | null>(null);
  const authService: IAuthService = getAuthService();

  // 30-second hard timeout safeguard for bootstrap process
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    if (bootstrapState === 'initializing') {
      timer = setTimeout(() => {
        if (bootstrapState === 'initializing') {
          console.error('[AUTH] bootstrap timeout exceeded (30s)');
          setAuthError({
            message: 'تعذر تهيئة مساحة العمل - استغرقت التهيئة وقتاً أطول من المتوقع',
            details: 'Timeout of 30000ms exceeded while initializing authentication & tenant database services.',
            code: 'BOOTSTRAP_TIMEOUT',
          });
          setBootstrapState('error');
          setIsLoading(false);
        }
      }, 30000);
    }
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [bootstrapState]);

  // Load profile and workspace details idempotently
  const loadUserAndTenantData = useCallback(async (currUser: SaaSUser | null, currSession: any | null) => {
    if (!currUser) {
      console.log('[AUTH] unauthenticated session state detected');
      setUser(null);
      setSession(null);
      setProfile(null);
      setActiveWorkspace(null);
      setWorkspaces([]);
      setAuthError(null);
      setBootstrapState('unauthenticated');
      setIsLoading(false);
      return;
    }

    if (inFlightBootstrapRef.current) {
      console.log('[AUTH] bootstrap already in progress, deduplicating concurrent operation');
      return inFlightBootstrapRef.current;
    }

    const bootstrapTask = (async () => {
      console.log(`[AUTH] starting bootstrap for user: ${currUser.id} (${currUser.email})`);
      setBootstrapState('initializing');
      setIsLoading(true);
      setAuthError(null);

      try {
        setUser(currUser);
        setSession(currSession);

        // Fetch / Bootstrap profile
        console.log(`[AUTH] loading profile for user: ${currUser.id}`);
        const userProfile = await authService.getCurrentProfile();
        console.log(`[AUTH] profile loaded: ${userProfile?.id || 'none'}`);
        setProfile(userProfile);

        // Fetch / Bootstrap workspace
        console.log(`[WORKSPACE] loading active workspace for user: ${currUser.id}`);
        const userWorkspace = await authService.getCurrentWorkspace();
        console.log(`[WORKSPACE] active workspace selected: ${userWorkspace?.id || 'none'}`);
        setActiveWorkspace(userWorkspace);

        // Fetch workspaces
        console.log(`[WORKSPACE] loading workspace memberships for user: ${currUser.id}`);
        const userWorkspaces = await authService.getUserWorkspaces();
        console.log(`[WORKSPACE] workspace memberships loaded: ${userWorkspaces.length} workspaces found`);
        setWorkspaces(userWorkspaces);

        // Synchronize tenant data with storage service
        if (userWorkspace) {
          console.log(`[STORAGE] initializing tenant storage for user: ${currUser.id}, workspace: ${userWorkspace.id}`);
          await storageService.setTenant(currUser.id, userWorkspace.id, userProfile);
          console.log(`[STORAGE] tenant storage initialization completed`);
        }

        console.log(`[AUTH] bootstrap completed successfully`);
        setBootstrapState('authenticated');
        setAuthError(null);
      } catch (err: any) {
        const errorObj = {
          message: err?.message || 'تعذر تهيئة مساحة العمل',
          details: err?.stack || String(err),
          code: err?.code || 'BOOTSTRAP_ERROR',
        };
        console.error('[AUTH] bootstrap failed:', errorObj);
        setAuthError(errorObj);
        setBootstrapState('error');
      } finally {
        setIsLoading(false);
        inFlightBootstrapRef.current = null;
      }
    })();

    inFlightBootstrapRef.current = bootstrapTask;
    return bootstrapTask;
  }, [authService]);

  // Sync auth state and mode on mount
  useEffect(() => {
    let isMounted = true;
    const isSupabase = getSupabaseClient() !== null;
    setAuthMode(isSupabase ? 'supabase' : 'local');

    const initializeAuth = async () => {
      console.log('[AUTH] Starting AuthContext initialization sequence');
      setBootstrapState('initializing');
      setIsLoading(true);

      let initialSession: any = null;
      let callbackErr: string | null = null;

      if (isSupabase && 'handleAuthCallbackIfNeeded' in authService) {
        const res = await (authService as any).handleAuthCallbackIfNeeded();
        initialSession = res.session;
        callbackErr = res.error;
      } else {
        initialSession = await authService.getCurrentSession();
      }

      if (!isMounted) return;

      if (callbackErr) {
        console.warn('[AUTH] Auth callback returned error:', callbackErr);
        setAuthError({
          message: callbackErr,
          code: 'AUTH_CALLBACK_ERROR',
        });
        setBootstrapState('error');
        setIsLoading(false);
        return;
      }

      if (initialSession) {
        try {
          const currUser = await authService.getCurrentUser();
          console.log('[EMAIL_CONFIRMATION] Session detected:', initialSession.user?.id || initialSession.user?.email);
          console.log('[EMAIL_CONFIRMATION] User detected:', currUser?.email || 'unknown');
          console.log('[EMAIL_CONFIRMATION] Email confirmed:', Boolean(initialSession.user?.email_confirmed_at || initialSession.user?.confirmed_at));
          
          if (currUser) {
            console.log('[EMAIL_CONFIRMATION] Profile bootstrap started');
            console.log('[EMAIL_CONFIRMATION] Workspace bootstrap started');
            await loadUserAndTenantData(currUser, initialSession);
            console.log('[EMAIL_CONFIRMATION] Authentication bootstrap completed');
            
            localStorage.setItem('demagh_darsh_logged_in', 'true');
            localStorage.setItem('demagh_darsh_username', currUser.displayName || currUser.email);
          } else {
            setBootstrapState('unauthenticated');
            setIsLoading(false);
          }
        } catch (err: any) {
          console.error('[AUTH] Error during initial session bootstrap:', err);
          setAuthError({
            message: err?.message || 'تعذر استكمال التهيئة',
            details: err?.stack || String(err),
            code: 'BOOTSTRAP_INIT_FAILED',
          });
          setBootstrapState('error');
          setIsLoading(false);
        }
      } else {
        console.log('[AUTH] No active Supabase session found. Checking for local/guest session...');
        try {
          const currUser = await authService.getCurrentUser();
          if (currUser) {
            console.log('[AUTH] Local/Guest session detected for user:', currUser.id);
            await loadUserAndTenantData(currUser, null);
          } else {
            setUser(null);
            setSession(null);
            setProfile(null);
            setActiveWorkspace(null);
            setWorkspaces([]);
            setAuthError(null);
            setBootstrapState('unauthenticated');
            setIsLoading(false);
          }
        } catch (guestErr) {
          console.warn('[AUTH] Error checking local/guest user:', guestErr);
          setUser(null);
          setSession(null);
          setProfile(null);
          setActiveWorkspace(null);
          setWorkspaces([]);
          setAuthError(null);
          setBootstrapState('unauthenticated');
          setIsLoading(false);
        }
      }
    };

    initializeAuth();

    const unsubscribe = authService.onAuthStateChange(async (event, currentSession) => {
      console.log(`[AUTH] auth state change event: ${event}`);
      if (event === 'INITIAL_SESSION') {
        // Handled by initializeAuth sequence above
        return;
      }

      if (currentSession) {
        try {
          const currUser = await authService.getCurrentUser();
          console.log(`[AUTH] active session updated for user: ${currUser?.email || 'unknown'}`);
          if (currUser) {
            await loadUserAndTenantData(currUser, currentSession);
            localStorage.setItem('demagh_darsh_logged_in', 'true');
            localStorage.setItem('demagh_darsh_username', currUser.displayName || currUser.email);
          }
        } catch (err) {
          console.error('[AUTH] error processing signed-in session event:', err);
          setIsLoading(false);
        }
      } else if (event === 'SIGNED_OUT') {
        console.log('[AUTH] signed-out event received');
        setUser(null);
        setSession(null);
        setProfile(null);
        setActiveWorkspace(null);
        setWorkspaces([]);
        setAuthError(null);
        setBootstrapState('unauthenticated');
        setIsLoading(false);
      }
    });

    return () => {
      isMounted = false;
      if (unsubscribe) unsubscribe();
    };
  }, [authService, loadUserAndTenantData]);

  const retryBootstrap = async () => {
    console.log('[AUTH] retryBootstrap triggered by user');
    try {
      const currSession = await authService.getCurrentSession();
      const currUser = await authService.getCurrentUser();
      if (currUser) {
        await loadUserAndTenantData(currUser, currSession);
      } else {
        setBootstrapState('unauthenticated');
        setIsLoading(false);
      }
    } catch (err: any) {
      console.error('[AUTH] retryBootstrap failed:', err);
      setAuthError({
        message: err?.message || 'تعذر إعادة المحاولة',
        details: err?.stack || String(err),
        code: err?.code || 'RETRY_FAILED',
      });
      setBootstrapState('error');
      setIsLoading(false);
    }
  };

  const signUp = async (email: string, password: string, fullName: string, nickname?: string) => {
    console.log(`[AUTH] signUp started for: ${email}`);
    setBootstrapState('initializing');
    setIsLoading(true);
    try {
      const result = await authService.signUp(email, password, fullName, nickname);
      console.log(`[AUTH] signUp completed for: ${email}, confirmationRequired: ${result.confirmationRequired}`);
      if (result.user && !result.confirmationRequired) {
        const currSession = await authService.getCurrentSession();
        await loadUserAndTenantData(result.user, currSession);
      } else {
        setBootstrapState('unauthenticated');
        setIsLoading(false);
      }
      return result;
    } catch (err: any) {
      console.error(`[AUTH] signUp failed for ${email}:`, err);
      setBootstrapState('unauthenticated');
      setIsLoading(false);
      throw err;
    }
  };

  const signIn = async (email: string, password: string) => {
    console.log(`[AUTH] signIn started for: ${email}`);
    setBootstrapState('initializing');
    setIsLoading(true);
    try {
      const result = await authService.signIn(email, password);
      console.log(`[AUTH] signIn completed for: ${email}`);
      if (result.user) {
        const currSession = await authService.getCurrentSession();
        await loadUserAndTenantData(result.user, currSession);
      } else {
        setBootstrapState('unauthenticated');
        setIsLoading(false);
      }
      return result;
    } catch (err: any) {
      console.error(`[AUTH] signIn failed for ${email}:`, err);
      setBootstrapState('unauthenticated');
      setIsLoading(false);
      throw err;
    }
  };

  const signOut = async () => {
    console.log('[AUTH] signing out user');
    setBootstrapState('initializing');
    setIsLoading(true);
    try {
      await authService.signOut();
      
      localStorage.removeItem('demagh_darsh_logged_in');
      localStorage.removeItem('demagh_darsh_username');
      localStorage.removeItem('demagh_darsh_settings');
      
      if (user) {
        localStorage.removeItem(`demagh_darsh_active_ws_${user.id}`);
      }

      await storageService.clearTenant();
      
      setUser(null);
      setSession(null);
      setProfile(null);
      setActiveWorkspace(null);
      setWorkspaces([]);
      setAuthError(null);
      setBootstrapState('unauthenticated');
    } catch (err: any) {
      console.error('[AUTH] logout error:', err);
      // Force clear local state even if server signOut errored
      setUser(null);
      setSession(null);
      setProfile(null);
      setActiveWorkspace(null);
      setWorkspaces([]);
      setAuthError(null);
      setBootstrapState('unauthenticated');
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    await authService.resetPassword(email);
  };

  const updatePassword = async (password: string) => {
    await authService.updatePassword(password);
  };

  const resendConfirmationEmail = async (email: string) => {
    await authService.resendConfirmationEmail(email);
  };

  const refreshProfile = async () => {
    try {
      const updatedProfile = await authService.getCurrentProfile();
      if (updatedProfile) {
        setProfile(updatedProfile);
      }
    } catch (err) {
      console.error('[AUTH] Error refreshing profile:', err);
    }
  };

  const updateProfile = async (updates: Partial<SaaSProfile>) => {
    try {
      const updated = await authService.updateProfile(updates);
      if (updated) {
        setProfile(updated);
        if (user && activeWorkspace) {
          await storageService.setTenant(user.id, activeWorkspace.id, updated);
        }
      }
    } catch (err) {
      console.error('[AUTH] Error updating profile in AuthContext:', err);
    }
  };

  const switchWorkspace = async (workspaceId: string) => {
    try {
      const switched = await authService.switchWorkspace(workspaceId);
      setActiveWorkspace(switched);
    } catch (err) {
      console.error('[WORKSPACE] Error switching workspace:', err);
      throw err;
    }
  };

  const startGuestSession = async (
    fullName?: string,
    nickname?: string,
    avatarUrl?: string,
    preference?: 'study' | 'work'
  ) => {
    console.log('[AUTH] startGuestSession initiated');
    setBootstrapState('initializing');
    setIsLoading(true);
    try {
      const res = await authService.startGuestSession(fullName, nickname, avatarUrl, preference);
      if (res.user) {
        setUser(res.user);
        setProfile(res.profile);
        setActiveWorkspace(res.workspace);
        setWorkspaces(res.workspaces || [res.workspace]);
        await storageService.setTenant(res.user.id, res.workspace.id, res.profile);
        localStorage.setItem('demagh_darsh_logged_in', 'true');
        localStorage.setItem('demagh_darsh_username', res.user.displayName || 'مستخدم درش');
        setBootstrapState('authenticated');
        setAuthError(null);
      }
    } catch (err: any) {
      console.error('[AUTH] startGuestSession failed:', err);
      setAuthError({
        message: err?.message || 'تعذر بدء الجلسة المحلية',
        code: 'GUEST_SESSION_ERROR',
      });
      setBootstrapState('error');
    } finally {
      setIsLoading(false);
    }
  };

  const value = {
    user,
    session,
    profile,
    activeWorkspace,
    workspaces,
    isAuthenticated: !!user,
    isLoading,
    bootstrapState,
    authError,
    authMode,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
    resendConfirmationEmail,
    refreshProfile,
    updateProfile,
    switchWorkspace,
    retryBootstrap,
    startGuestSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

