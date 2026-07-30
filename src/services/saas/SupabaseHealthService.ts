import { getSupabaseClient } from '../../lib/supabase/client';

export interface SupabaseHealthStatus {
  isConfigured: boolean;
  isClientInitialized: boolean;
  connectionStatus: 'connected' | 'disconnected' | 'unconfigured';
  errorMessage: string | null;
  checkedAt: string;
}

export class SupabaseHealthService {
  /**
   * Verifies if the Supabase client can be initialized and makes a lightweight
   * network roundtrip to check real database reachability.
   */
  public static async checkHealth(): Promise<SupabaseHealthStatus> {
    const client = getSupabaseClient();
    const url = import.meta.env.VITE_SUPABASE_URL;
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    const isConfigured = !!(url && anonKey && !url.includes('your-supabase-project-url') && !url.includes('your_supabase_project_url'));
    
    if (!isConfigured) {
      return {
        isConfigured: false,
        isClientInitialized: false,
        connectionStatus: 'unconfigured',
        errorMessage: 'VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables are missing or use placeholders.',
        checkedAt: new Date().toISOString()
      };
    }

    if (!client) {
      return {
        isConfigured: true,
        isClientInitialized: false,
        connectionStatus: 'unconfigured',
        errorMessage: 'Supabase client failed to initialize.',
        checkedAt: new Date().toISOString()
      };
    }

    try {
      // Attempt a safe, lightweight query on profiles to test database network connectivity.
      // We set a short timeout using Promise.race to prevent hanging forever if offline.
      const queryPromise = client.from('profiles').select('id').limit(1);
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Supabase request timed out after 3.5s')), 3500)
      );

      const response = await Promise.race([queryPromise, timeoutPromise]);
      const { error } = response as { error: any };

      if (error) {
        // If the error is network-related, we are disconnected
        if (
          error.message && 
          (error.message.includes('fetch') || 
           error.message.includes('Failed to fetch') || 
           error.message.includes('network') ||
           error.message.includes('Connection failed'))
        ) {
          throw new Error(error.message);
        }
        
        // Otherwise, any database error (like permissions, or table doesn't exist) is still a
        // successful network roundtrip verifying that the database itself is reachable!
        return {
          isConfigured: true,
          isClientInitialized: true,
          connectionStatus: 'connected',
          errorMessage: `Connected (Note: ${error.message})`,
          checkedAt: new Date().toISOString()
        };
      }

      return {
        isConfigured: true,
        isClientInitialized: true,
        connectionStatus: 'connected',
        errorMessage: null,
        checkedAt: new Date().toISOString()
      };
    } catch (err: any) {
      return {
        isConfigured: true,
        isClientInitialized: true,
        connectionStatus: 'disconnected',
        errorMessage: err.message || 'Database is unreachable. Network or connection failure.',
        checkedAt: new Date().toISOString()
      };
    }
  }
}
export default SupabaseHealthService;
