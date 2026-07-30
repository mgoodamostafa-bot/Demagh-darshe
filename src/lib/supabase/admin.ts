import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Server-only administrative key (NEVER expose to client with public prefix)
const supabaseUrl = typeof process !== 'undefined' ? process.env.SUPABASE_URL : undefined;
const supabaseServiceRoleKey = typeof process !== 'undefined' ? process.env.SUPABASE_SERVICE_ROLE_KEY : undefined;

let supabaseAdmin: SupabaseClient | null = null;

export function getAdminSupabaseClient(): SupabaseClient | null {
  // Hard security barrier: Throw explicit error if run in the browser environment
  if (typeof window !== 'undefined') {
    throw new Error('SECURITY CRITICAL: Attempted to instantiate admin Supabase client in browser context!');
  }
  
  if (!supabaseUrl || !supabaseServiceRoleKey) {
    return null;
  }

  if (!supabaseAdmin) {
    try {
      supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        }
      });
    } catch (err) {
      console.error('Failed to initialize admin Supabase client:', err);
    }
  }

  return supabaseAdmin;
}
