import { SupabaseClient } from '@supabase/supabase-js';
import { IAuthService } from './AuthService';
import { storageService } from '../storage';
import { saasRegistry } from '../saas/SaaSRegistry';
import { SaaSUser, SaaSProfile, SaaSWorkspace } from '../../types';

export class SupabaseAuthService implements IAuthService {
  private client: SupabaseClient;
  private listeners: Set<(event: string, session: any | null) => void> = new Set();
  private authStateListenerUnsubscribe: (() => void) | null = null;
  private inFlightBootstrap: Map<string, Promise<{ profile: SaaSProfile; workspace: SaaSWorkspace }>> = new Map();
  private cachedProfileMap: Map<string, SaaSProfile> = new Map();
  private cachedWorkspacesMap: Map<string, SaaSWorkspace[]> = new Map();

  constructor(client: SupabaseClient) {
    this.client = client;
    this.setupAuthStateListener();
  }

  private setupAuthStateListener() {
    const { data: { subscription } } = this.client.auth.onAuthStateChange(async (event, session) => {
      console.log(`[AUTH] Supabase Auth Event: ${event}`);
      // Notify custom listeners
      this.listeners.forEach((listener) => {
        try {
          listener(event, session);
        } catch (err) {
          console.error('[AUTH] Error in auth state change listener:', err);
        }
      });
    });
    this.authStateListenerUnsubscribe = () => subscription.unsubscribe();
  }

  public onAuthStateChange(callback: (event: string, session: any | null) => void): () => void {
    this.listeners.add(callback);
    
    // Initial trigger with current session
    this.client.auth.getSession().then(({ data: { session } }) => {
      callback('INITIAL_SESSION', session);
    });

    return () => {
      this.listeners.delete(callback);
    };
  }

  /**
   * Helper to handle Supabase auth callbacks (PKCE code exchange, OTP verify, hash fragment parsing)
   * logged with [EMAIL_CONFIRMATION] prefix as required by production diagnostics.
   */
  public async handleAuthCallbackIfNeeded(): Promise<{ session: any | null; error: string | null }> {
    if (typeof window === 'undefined') return { session: null, error: null };

    console.log('[EMAIL_CONFIRMATION] Application started after confirmation');
    console.log('[EMAIL_CONFIRMATION] Current URL detected:', window.location.href);
    console.log('[EMAIL_CONFIRMATION] URL hash detected:', window.location.hash);
    console.log('[EMAIL_CONFIRMATION] URL query detected:', window.location.search);

    const url = new URL(window.location.href);
    const searchParams = url.searchParams;
    const rawHash = window.location.hash.startsWith('#') ? window.location.hash.substring(1) : window.location.hash;
    const hashParams = new URLSearchParams(rawHash);

    const errorCode = searchParams.get('error_code') || hashParams.get('error_code');
    const errorDesc = searchParams.get('error_description') || hashParams.get('error_description') || searchParams.get('error') || hashParams.get('error');

    if (errorCode || errorDesc) {
      console.error(`[EMAIL_CONFIRMATION] Supabase error in URL callback: ${errorCode} - ${errorDesc}`);
      let userMsg = 'تعذر تأكيد البريد الإلكتروني';
      if (errorCode === 'otp_expired' || /expired/i.test(errorDesc || '')) {
        userMsg = 'رابط تأكيد البريد الإلكتروني انتهت صلاحيته.';
      } else if (/invalid/i.test(errorDesc || '')) {
        userMsg = 'رابط التأكيد غير صالح.';
      }
      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (_) {}
      return { session: null, error: userMsg };
    }

    // 1. Check PKCE code exchange
    const code = searchParams.get('code');
    if (code) {
      console.log('[EMAIL_CONFIRMATION] PKCE code detected in URL query, exchanging for session...');
      try {
        const { data, error } = await this.client.auth.exchangeCodeForSession(code);
        if (error) {
          console.error('[EMAIL_CONFIRMATION] exchangeCodeForSession failed:', error);
          try {
            window.history.replaceState({}, document.title, window.location.pathname);
          } catch (_) {}
          return { session: null, error: 'تم تأكيد البريد الإلكتروني، لكن تعذر استعادة جلسة الدخول.' };
        }
        console.log('[EMAIL_CONFIRMATION] exchangeCodeForSession succeeded, session acquired:', data.session?.user?.id);
        try {
          window.history.replaceState({}, document.title, window.location.pathname);
        } catch (_) {}
        return { session: data.session, error: null };
      } catch (err: any) {
        console.error('[EMAIL_CONFIRMATION] PKCE exchange exception:', err);
        try {
          window.history.replaceState({}, document.title, window.location.pathname);
        } catch (_) {}
        return { session: null, error: err?.message || 'تعذر استعادة الجلسة' };
      }
    }

    // 2. Check token_hash / OTP verify
    const tokenHash = searchParams.get('token_hash');
    const type = searchParams.get('type') as any;
    if (tokenHash && type) {
      console.log(`[EMAIL_CONFIRMATION] token_hash detected in URL query (type: ${type}), verifying OTP...`);
      try {
        const { data, error } = await this.client.auth.verifyOtp({ token_hash: tokenHash, type });
        if (error) {
          console.error('[EMAIL_CONFIRMATION] verifyOtp failed:', error);
          try {
            window.history.replaceState({}, document.title, window.location.pathname);
          } catch (_) {}
          return { session: null, error: 'رابط تأكيد البريد الإلكتروني انتهت صلاحيته أو غير صالح.' };
        }
        console.log('[EMAIL_CONFIRMATION] verifyOtp succeeded, session acquired:', data.session?.user?.id);
        try {
          window.history.replaceState({}, document.title, window.location.pathname);
        } catch (_) {}
        return { session: data.session, error: null };
      } catch (err: any) {
        console.error('[EMAIL_CONFIRMATION] verifyOtp exception:', err);
        try {
          window.history.replaceState({}, document.title, window.location.pathname);
        } catch (_) {}
        return { session: null, error: err?.message };
      }
    }

    // 3. Implicit flow hash fragment detection
    if (hashParams.get('access_token')) {
      console.log('[EMAIL_CONFIRMATION] Implicit hash fragment detected, restoring session...');
      await new Promise((r) => setTimeout(r, 100));
      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch (_) {}
    }

    const { data: { session } } = await this.client.auth.getSession();
    return { session, error: null };
  }

  /**
   * Helper to bootstrap the user profile and workspace in Supabase
   * Made public and idempotent with single-flight locking so concurrent calls reuse the same promise.
   */
  public async bootstrapProfileAndWorkspace(
    userId: string,
    email: string,
    fullName?: string,
    nickname?: string
  ): Promise<{ profile: SaaSProfile; workspace: SaaSWorkspace }> {
    if (this.inFlightBootstrap.has(userId)) {
      console.log(`[AUTH] bootstrap deduplication lock active for user ${userId}, awaiting in-flight promise`);
      return this.inFlightBootstrap.get(userId)!;
    }

    const task = (async () => {
      // Auto-extract user metadata from Supabase auth user if fullName is not provided
      let effectiveFullName = fullName || '';
      let effectiveNickname = nickname || '';

      if (!effectiveFullName) {
        try {
          const { data: { user: rawAuthUser } } = await this.client.auth.getUser();
          if (rawAuthUser?.user_metadata) {
            effectiveFullName = rawAuthUser.user_metadata.full_name || rawAuthUser.user_metadata.name || '';
            effectiveNickname = rawAuthUser.user_metadata.nickname || '';
          }
        } catch (e) {
          console.warn('[AUTH] could not fetch raw auth user metadata:', e);
        }
      }
      if (!effectiveFullName) {
        effectiveFullName = email ? email.split('@')[0] : 'User';
      }

      const fallbackProfile: SaaSProfile = {
        id: userId,
        userId: userId,
        fullName: effectiveFullName,
        nickname: effectiveNickname || undefined,
        subscriptionTier: 'free',
        onboarded: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const isArabic = /[\u0600-\u06FF]/.test(effectiveFullName);
      const wsName = isArabic 
        ? `مساحة ${effectiveNickname || effectiveFullName}`
        : `${effectiveNickname || effectiveFullName}'s Workspace`;

      const fallbackWorkspace: SaaSWorkspace = {
        id: `ws-${userId}`,
        name: wsName,
        ownerId: userId,
        subscriptionTier: 'free',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      let profile: SaaSProfile = fallbackProfile;
      let workspace: SaaSWorkspace = fallbackWorkspace;

      // 1. Ensure Profile exists idempotently
      try {
        console.log(`[AUTH] querying profiles table for user_id: ${userId}`);
        const { data: existingProfile, error: profileErr } = await this.client
          .from('profiles')
          .select('*')
          .eq('user_id', userId)
          .maybeSingle();

        if (profileErr) {
          console.warn(`[AUTH] profile query code/message: ${profileErr.code} - ${profileErr.message}`);
        }

        if (!profileErr && existingProfile) {
          console.log(`[AUTH] profile row found in DB for user_id: ${userId}`);
          profile = {
            id: existingProfile.id,
            userId: existingProfile.user_id,
            fullName: existingProfile.full_name,
            nickname: existingProfile.nickname,
            avatarUrl: existingProfile.avatar_url,
            bio: existingProfile.bio,
            subscriptionTier: existingProfile.subscription_tier,
            onboarded: true,
            createdAt: existingProfile.created_at,
            updatedAt: existingProfile.updated_at,
          };
        } else {
          console.log(`[AUTH] profile row missing, inserting new profile for user_id: ${userId}`);
          const newProfileId = crypto.randomUUID();
          const now = new Date().toISOString();
          
          const { data: insertedProfile, error: insertErr } = await this.client
            .from('profiles')
            .insert({
              id: newProfileId,
              user_id: userId,
              full_name: effectiveFullName,
              nickname: effectiveNickname || null,
              subscription_tier: 'free',
              created_at: now,
              updated_at: now,
            })
            .select()
            .maybeSingle();

          if (!insertErr && insertedProfile) {
            console.log(`[AUTH] profile created successfully in DB: ${insertedProfile.id}`);
            profile = {
              id: insertedProfile.id,
              userId: insertedProfile.user_id,
              fullName: insertedProfile.full_name,
              nickname: insertedProfile.nickname,
              avatarUrl: insertedProfile.avatar_url,
              bio: insertedProfile.bio,
              subscriptionTier: insertedProfile.subscription_tier,
              onboarded: true,
              createdAt: insertedProfile.created_at,
              updatedAt: insertedProfile.updated_at,
            };
          } else if (insertErr) {
            console.warn(`[AUTH] profile table insert warning: ${insertErr.message} (code: ${insertErr.code})`);
          }
        }
      } catch (err: any) {
        console.warn('[AUTH] Profile bootstrap error (fallback used):', err?.message || err);
      }

      // 2. Ensure Workspace & Workspace Member exist idempotently
      try {
        console.log(`[WORKSPACE] querying workspaces for owner_id: ${userId}`);
        const { data: existingWorkspace, error: wsErr } = await this.client
          .from('workspaces')
          .select('*')
          .eq('owner_id', userId)
          .limit(1)
          .maybeSingle();

        if (wsErr) {
          console.warn(`[WORKSPACE] workspace query code/message: ${wsErr.code} - ${wsErr.message}`);
        }

        if (!wsErr && existingWorkspace) {
          console.log(`[WORKSPACE] workspace found in DB: ${existingWorkspace.id} (${existingWorkspace.name})`);
          workspace = {
            id: existingWorkspace.id,
            name: existingWorkspace.name,
            description: existingWorkspace.description,
            ownerId: existingWorkspace.owner_id,
            subscriptionTier: existingWorkspace.subscription_tier,
            createdAt: existingWorkspace.created_at,
            updatedAt: existingWorkspace.updated_at,
          };
        } else {
          console.log(`[WORKSPACE] workspace missing, creating default workspace for owner_id: ${userId}`);
          const newWsId = crypto.randomUUID();
          const now = new Date().toISOString();

          const { data: insertedWs, error: insertWsErr } = await this.client
            .from('workspaces')
            .insert({
              id: newWsId,
              name: wsName,
              owner_id: userId,
              subscription_tier: 'free',
              created_at: now,
              updated_at: now,
            })
            .select()
            .maybeSingle();

          if (!insertWsErr && insertedWs) {
            console.log(`[WORKSPACE] default workspace created successfully: ${insertedWs.id}`);
            workspace = {
              id: insertedWs.id,
              name: insertedWs.name,
              description: insertedWs.description,
              ownerId: insertedWs.owner_id,
              subscriptionTier: insertedWs.subscription_tier,
              createdAt: insertedWs.created_at,
              updatedAt: insertedWs.updated_at,
            };

            // Create Workspace Member Record
            try {
              console.log(`[WORKSPACE] creating workspace_members record for ws: ${workspace.id}, user: ${userId}`);
              const { error: memErr } = await this.client
                .from('workspace_members')
                .insert({
                  id: crypto.randomUUID(),
                  workspace_id: workspace.id,
                  user_id: userId,
                  role: 'owner',
                  joined_at: now,
                });

              if (memErr) {
                console.warn(`[WORKSPACE] workspace_members insert warning: ${memErr.message} (code: ${memErr.code})`);
              } else {
                console.log(`[WORKSPACE] workspace_members record created successfully`);
              }
            } catch (mErr: any) {
              console.warn('[WORKSPACE] workspace_members exception caught:', mErr?.message || mErr);
            }
          } else if (insertWsErr) {
            console.warn(`[WORKSPACE] workspace table insert warning: ${insertWsErr.message} (code: ${insertWsErr.code})`);
          }
        }
      } catch (err: any) {
        console.warn('[WORKSPACE] workspace bootstrap error (fallback used):', err?.message || err);
      }

      this.cachedProfileMap.set(userId, profile);
      this.cachedWorkspacesMap.set(userId, [workspace]);

      return { profile, workspace };
    })();

    this.inFlightBootstrap.set(userId, task);
    try {
      return await task;
    } finally {
      this.inFlightBootstrap.delete(userId);
    }
  }

  public async signUp(
    email: string,
    password: string,
    fullName: string,
    nickname?: string
  ): Promise<{ user: SaaSUser | null; profile: SaaSProfile | null; confirmationRequired?: boolean }> {
    const redirectUrl = typeof window !== 'undefined' ? `${window.location.origin}/` : undefined;
    console.log(`[AUTH] signUp initiating with emailRedirectTo: ${redirectUrl}`);

    let data;
    let error;

    try {
      const res = await this.client.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: redirectUrl,
          data: {
            full_name: fullName,
            nickname: nickname,
          }
        }
      });
      data = res.data;
      error = res.error;
    } catch (err: any) {
      console.warn('[AUTH] signUp network exception, retrying once after 600ms:', err?.message || err);
      await new Promise((r) => setTimeout(r, 600));
      try {
        const retryRes = await this.client.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: redirectUrl,
            data: {
              full_name: fullName,
              nickname: nickname,
            }
          }
        });
        data = retryRes.data;
        error = retryRes.error;
      } catch (retryErr: any) {
        const msg = retryErr?.message || String(retryErr);
        if (/load failed|failed to fetch|network error|fetch failed/i.test(msg)) {
          throw new Error('Load failed');
        }
        throw new Error(msg);
      }
    }

    if (error) {
      throw new Error(error.message);
    }

    const authUser = data?.user;
    if (!authUser) {
      return { user: null, profile: null };
    }

    const user: SaaSUser = {
      id: authUser.id,
      email: authUser.email || email,
      displayName: nickname || fullName,
      createdAt: authUser.created_at,
      updatedAt: authUser.updated_at || authUser.created_at,
    };

    const res = await this.bootstrapProfileAndWorkspace(authUser.id, user.email, fullName, nickname);
    const profile = res.profile;
    const confirmationRequired = !data.session;

    return { user, profile, confirmationRequired };
  }

  public async signIn(email: string, password: string): Promise<{ user: SaaSUser | null; profile: SaaSProfile | null }> {
    let data;
    let error;

    try {
      const res = await this.client.auth.signInWithPassword({
        email,
        password,
      });
      data = res.data;
      error = res.error;
    } catch (err: any) {
      console.warn('[AUTH] signIn network exception, retrying once after 600ms:', err?.message || err);
      await new Promise((r) => setTimeout(r, 600));
      try {
        const retryRes = await this.client.auth.signInWithPassword({
          email,
          password,
        });
        data = retryRes.data;
        error = retryRes.error;
      } catch (retryErr: any) {
        const msg = retryErr?.message || String(retryErr);
        if (/load failed|failed to fetch|network error|fetch failed/i.test(msg)) {
          throw new Error('Load failed');
        }
        throw new Error(msg);
      }
    }

    if (error) {
      throw new Error(error.message);
    }

    const authUser = data?.user;
    if (!authUser) {
      return { user: null, profile: null };
    }

    const user: SaaSUser = {
      id: authUser.id,
      email: authUser.email || email,
      displayName: authUser.user_metadata?.full_name || authUser.user_metadata?.nickname || email.split('@')[0],
      createdAt: authUser.created_at,
      updatedAt: authUser.updated_at || authUser.created_at,
    };

    // Bootstrap/Verify profile & workspace
    const fullName = authUser.user_metadata?.full_name || user.displayName;
    const nickname = authUser.user_metadata?.nickname;
    const { profile } = await this.bootstrapProfileAndWorkspace(authUser.id, user.email, fullName, nickname);

    return { user, profile };
  }

  public async signOut(): Promise<void> {
    this.cachedProfileMap.clear();
    this.cachedWorkspacesMap.clear();
    try {
      const storageProvider = saasRegistry.getStorageProvider();
      await storageProvider.removeItem('demagh_darsh_auth_user');
      await storageProvider.removeItem('demagh_darsh_auth_profile');
      await storageProvider.removeItem('demagh_darsh_auth_workspace');
      await storageProvider.removeItem('demagh_darsh_auth_all_workspaces');
      localStorage.removeItem('demagh_darsh_logged_in');
      localStorage.removeItem('demagh_darsh_username');
    } catch (_) {}
    const { error } = await this.client.auth.signOut();
    if (error) {
      console.warn('[AUTH] Supabase signOut warning:', error.message);
    }
  }

  public async getCurrentSession(): Promise<any | null> {
    const { data: { session }, error } = await this.client.auth.getSession();
    if (error) {
      console.error('Error getting current session:', error);
      return null;
    }
    return session;
  }

  public async getCurrentUser(): Promise<SaaSUser | null> {
    try {
      const { data: { user }, error } = await this.client.auth.getUser();
      if (!error && user) {
        return {
          id: user.id,
          email: user.email || '',
          displayName: user.user_metadata?.nickname || user.user_metadata?.full_name || user.email?.split('@')[0] || '',
          avatarUrl: user.user_metadata?.avatar_url,
          createdAt: user.created_at,
          updatedAt: user.updated_at || user.created_at,
        };
      }
    } catch (e) {
      console.warn('[AUTH] Supabase getUser exception, checking local guest fallback:', e);
    }

    // Check if local guest user exists in storage
    const storageProvider = saasRegistry.getStorageProvider();
    const guestUser = await storageProvider.getItem<SaaSUser | null>('demagh_darsh_auth_user', null);
    if (guestUser) {
      return guestUser;
    }

    return null;
  }

  public async getCurrentProfile(): Promise<SaaSProfile | null> {
    const user = await this.getCurrentUser();
    if (!user) return null;

    if (this.cachedProfileMap.has(user.id)) {
      return this.cachedProfileMap.get(user.id)!;
    }

    if (user.id.startsWith('usr_guest_') || user.id.startsWith('usr_') || user.id.startsWith('guest_')) {
      const storageProvider = saasRegistry.getStorageProvider();
      const guestProfile = await storageProvider.getItem<SaaSProfile | null>('demagh_darsh_auth_profile', null);
      if (guestProfile) {
        this.cachedProfileMap.set(user.id, guestProfile);
        return guestProfile;
      }
    }

    const { data, error } = await this.client
      .from('profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error || !data) {
      // Lazy self-healing: if auth user exists but profile table record was missed, bootstrap it
      try {
        const { data: { user: rawUser } } = await this.client.auth.getUser();
        const metaFullName = rawUser?.user_metadata?.full_name || user.displayName;
        const metaNickname = rawUser?.user_metadata?.nickname;
        const res = await this.bootstrapProfileAndWorkspace(user.id, user.email, metaFullName, metaNickname);
        return res.profile;
      } catch (err) {
        console.error('Failed self-healing profile bootstrap:', err);
        return null;
      }
    }

    const profile: SaaSProfile = {
      id: data.id,
      userId: data.user_id,
      fullName: data.full_name,
      nickname: data.nickname,
      avatarUrl: data.avatar_url,
      bio: data.bio,
      subscriptionTier: data.subscription_tier || 'free',
      onboarded: true,
      createdAt: data.created_at,
      updatedAt: data.updated_at,
    };

    this.cachedProfileMap.set(user.id, profile);
    return profile;
  }

  public async updateProfile(updates: Partial<SaaSProfile>): Promise<SaaSProfile | null> {
    const user = await this.getCurrentUser();
    if (!user) return null;

    if (user.id.startsWith('usr_guest_') || user.id.startsWith('usr_') || user.id.startsWith('guest_')) {
      const storageProvider = saasRegistry.getStorageProvider();
      const current = await this.getCurrentProfile();
      if (current) {
        const updatedProf: SaaSProfile = {
          ...current,
          ...updates,
          onboarded: true,
          updatedAt: new Date().toISOString(),
        };
        await storageProvider.setItem('demagh_darsh_auth_profile', updatedProf);
        this.cachedProfileMap.set(user.id, updatedProf);
        return updatedProf;
      }
    }

    try {
      const dbUpdates: any = {
        updated_at: new Date().toISOString(),
      };
      if (updates.fullName !== undefined) dbUpdates.full_name = updates.fullName;
      if (updates.nickname !== undefined) dbUpdates.nickname = updates.nickname;
      if (updates.avatarUrl !== undefined) dbUpdates.avatar_url = updates.avatarUrl;
      if (updates.bio !== undefined) dbUpdates.bio = updates.bio;

      const { data, error } = await this.client
        .from('profiles')
        .upsert({
          user_id: user.id,
          full_name: updates.fullName || user.displayName,
          ...dbUpdates,
        }, { onConflict: 'user_id' })
        .select()
        .maybeSingle();

      if (!error && data) {
        const updatedProf: SaaSProfile = {
          id: data.id,
          userId: data.user_id,
          fullName: data.full_name,
          nickname: data.nickname,
          avatarUrl: data.avatar_url,
          bio: data.bio,
          subscriptionTier: data.subscription_tier || 'free',
          onboarded: true,
          createdAt: data.created_at,
          updatedAt: data.updated_at,
        };
        this.cachedProfileMap.set(user.id, updatedProf);
        return updatedProf;
      }
    } catch (err) {
      console.warn('Supabase updateProfile error (using fallback):', err);
    }

    const current = await this.getCurrentProfile();
    if (current) {
      const updatedProf: SaaSProfile = {
        ...current,
        ...updates,
        onboarded: true,
      };
      this.cachedProfileMap.set(user.id, updatedProf);
      return updatedProf;
    }
    return null;
  }

  public async getCurrentWorkspace(): Promise<SaaSWorkspace | null> {
    const user = await this.getCurrentUser();
    if (!user) return null;

    if (user.id.startsWith('usr_guest_') || user.id.startsWith('usr_') || user.id.startsWith('guest_')) {
      const storageProvider = saasRegistry.getStorageProvider();
      const guestWs = await storageProvider.getItem<SaaSWorkspace | null>('demagh_darsh_auth_workspace', null);
      if (guestWs) return guestWs;
    }

    // Load workspaces they own or belong to
    const workspaces = await this.getUserWorkspaces();
    if (workspaces.length === 0) {
      // Self-healing: Bootstrap first workspace
      try {
        const { data: { user: rawUser } } = await this.client.auth.getUser();
        const metaFullName = rawUser?.user_metadata?.full_name || user.displayName;
        const metaNickname = rawUser?.user_metadata?.nickname;
        const res = await this.bootstrapProfileAndWorkspace(user.id, user.email, metaFullName, metaNickname);
        return res.workspace;
      } catch (err) {
        console.error('Failed self-healing workspace bootstrap:', err);
        return null;
      }
    }

    // Try to restore last active workspace from localStorage
    const savedWsId = localStorage.getItem(`demagh_darsh_active_ws_${user.id}`);
    if (savedWsId) {
      const found = workspaces.find((w) => w.id === savedWsId);
      if (found) return found;
    }

    return workspaces[0];
  }

  public async resetPassword(email: string): Promise<void> {
    // Determine the origin so the password reset link points correctly
    const redirectUrl = window.location.origin;
    const { error } = await this.client.auth.resetPasswordForEmail(email, {
      redirectTo: `${redirectUrl}/#reset-password`,
    });
    if (error) {
      throw new Error(error.message);
    }
  }

  public async updatePassword(password: string): Promise<void> {
    const { error } = await this.client.auth.updateUser({
      password,
    });
    if (error) {
      throw new Error(error.message);
    }
  }

  public async resendConfirmationEmail(email: string): Promise<void> {
    const { error } = await this.client.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: window.location.origin,
      },
    });
    if (error) {
      throw new Error(error.message);
    }
  }

  // Backward compatibility support for older callers
  public async loginWithEmail(email: string, password: string): Promise<{ user: SaaSUser; profile: SaaSProfile }> {
    const res = await this.signIn(email, password);
    return { user: res.user!, profile: res.profile! };
  }

  public async registerWithEmail(email: string, password: string, displayName: string): Promise<{ user: SaaSUser; profile: SaaSProfile }> {
    const res = await this.signUp(email, password, displayName);
    return { user: res.user!, profile: res.profile! };
  }

  public async loginWithProvider(provider: 'google' | 'apple' | 'microsoft'): Promise<{ user: SaaSUser; profile: SaaSProfile }> {
    const oauthProvider = provider === 'microsoft' ? 'azure' : provider;
    const { data, error } = await this.client.auth.signInWithOAuth({
      provider: oauthProvider as any,
      options: {
        redirectTo: window.location.origin,
      }
    });

    if (error) {
      throw new Error(error.message);
    }

    // Since OAuth redirects, this is a placeholder/promise that resolves after redirect
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          user: { id: '', email: '', displayName: '', createdAt: '', updatedAt: '' },
          profile: { id: '', userId: '', fullName: '', subscriptionTier: 'free', createdAt: '', updatedAt: '' }
        });
      }, 5000);
    });
  }

  public async logout(): Promise<void> {
    return this.signOut();
  }

  public async switchWorkspace(workspaceId: string): Promise<SaaSWorkspace> {
    const user = await this.getCurrentUser();
    if (!user) throw new Error('Unauthenticated');

    const workspaces = await this.getUserWorkspaces();
    const found = workspaces.find((w) => w.id === workspaceId);
    if (!found) throw new Error('Workspace not found or unauthorized');

    localStorage.setItem(`demagh_darsh_active_ws_${user.id}`, workspaceId);
    return found;
  }

  public async getUserWorkspaces(): Promise<SaaSWorkspace[]> {
    const user = await this.getCurrentUser();
    if (!user) return [];

    if (user.id.startsWith('usr_guest_') || user.id.startsWith('usr_') || user.id.startsWith('guest_')) {
      const storageProvider = saasRegistry.getStorageProvider();
      const guestWorkspaces = await storageProvider.getItem<SaaSWorkspace[] | null>('demagh_darsh_auth_all_workspaces', null);
      if (guestWorkspaces && guestWorkspaces.length > 0) return guestWorkspaces;
      const singleWs = await storageProvider.getItem<SaaSWorkspace | null>('demagh_darsh_auth_workspace', null);
      return singleWs ? [singleWs] : [];
    }

    if (this.cachedWorkspacesMap.has(user.id)) {
      return this.cachedWorkspacesMap.get(user.id)!;
    }

    // Query workspaces where user is a member
    const { data: memberships, error: memErr } = await this.client
      .from('workspace_members')
      .select('workspace_id')
      .eq('user_id', user.id);

    if (memErr || !memberships || memberships.length === 0) {
      // Try to fallback on owned workspaces
      const { data: owned, error: ownErr } = await this.client
        .from('workspaces')
        .select('*')
        .eq('owner_id', user.id);

      if (ownErr || !owned) return [];
      const ownedWorkspaces = owned.map((w) => ({
        id: w.id,
        name: w.name,
        description: w.description,
        ownerId: w.owner_id,
        subscriptionTier: w.subscription_tier,
        createdAt: w.created_at,
        updatedAt: w.updated_at,
      }));
      this.cachedWorkspacesMap.set(user.id, ownedWorkspaces);
      return ownedWorkspaces;
    }

    const wsIds = memberships.map((m) => m.workspace_id);

    const { data: workspaces, error: wsErr } = await this.client
      .from('workspaces')
      .select('*')
      .in('id', wsIds);

    if (wsErr || !workspaces) return [];

    const userWorkspaces = workspaces.map((w) => ({
      id: w.id,
      name: w.name,
      description: w.description,
      ownerId: w.owner_id,
      subscriptionTier: w.subscription_tier,
      createdAt: w.created_at,
      updatedAt: w.updated_at,
    }));

    this.cachedWorkspacesMap.set(user.id, userWorkspaces);
    return userWorkspaces;
  }

  public async startGuestSession(
    fullName?: string,
    nickname?: string,
    avatarUrl?: string,
    preference?: 'study' | 'work'
  ): Promise<{ user: SaaSUser; profile: SaaSProfile; workspace: SaaSWorkspace; workspaces: SaaSWorkspace[] }> {
    console.log('[AUTH] Starting local/guest session in SupabaseAuthService...');
    
    const storageProvider = saasRegistry.getStorageProvider();
    let user = await storageProvider.getItem<SaaSUser | null>('demagh_darsh_auth_user', null);
    let profile = await storageProvider.getItem<SaaSProfile | null>('demagh_darsh_auth_profile', null);
    let workspace = await storageProvider.getItem<SaaSWorkspace | null>('demagh_darsh_auth_workspace', null);
    let allWorkspaces = await storageProvider.getItem<SaaSWorkspace[] | null>('demagh_darsh_auth_all_workspaces', null);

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

    await storageProvider.setItem('demagh_darsh_auth_user', user);
    await storageProvider.setItem('demagh_darsh_auth_profile', profile);
    await storageProvider.setItem('demagh_darsh_auth_workspace', workspace);
    await storageProvider.setItem('demagh_darsh_auth_all_workspaces', allWorkspaces);

    this.cachedProfileMap.set(user.id, profile);
    this.cachedWorkspacesMap.set(user.id, allWorkspaces);

    try {
      localStorage.setItem('demagh_darsh_logged_in', 'true');
      localStorage.setItem('demagh_darsh_username', user.displayName);
    } catch (_) {}

    this.listeners.forEach((listener) => {
      try {
        listener('GUEST_SESSION', { access_token: 'guest-local-token', user: { id: user!.id } });
      } catch (err) {
        console.error('Error in auth listener:', err);
      }
    });

    return { user, profile, workspace, workspaces: allWorkspaces };
  }

  public cleanup() {
    if (this.authStateListenerUnsubscribe) {
      this.authStateListenerUnsubscribe();
    }
  }
}
