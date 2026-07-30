import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Server-side environment variables via Node process.env (isolated from browser)
const supabaseUrl = typeof process !== 'undefined' ? process.env.SUPABASE_URL : undefined;
const supabaseAnonKey = typeof process !== 'undefined' ? process.env.SUPABASE_ANON_KEY : undefined;

let supabaseServer: SupabaseClient | null = null;

const isValidUrl = (url?: string) => {
  if (!url) return false;
  return url.startsWith('http') && !url.includes('your-supabase-project-url') && !url.includes('your_supabase_project_url');
};

if (isValidUrl(supabaseUrl) && supabaseAnonKey) {
  try {
    supabaseServer = createClient(supabaseUrl!, supabaseAnonKey);
  } catch (err) {
    console.error('Failed to initialize server-side Supabase client:', err);
  }
}

export function getServerSupabaseClient(): SupabaseClient | null {
  return supabaseServer;
}
