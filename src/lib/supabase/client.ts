import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase: SupabaseClient | null = null;

// Simple helper to detect boilerplate placeholders
const isValidUrl = (url?: string) => {
  if (!url) return false;
  return url.startsWith('http') && !url.includes('your-supabase-project-url') && !url.includes('your_supabase_project_url');
};

if (isValidUrl(supabaseUrl) && supabaseAnonKey) {
  try {
    supabase = createClient(supabaseUrl!, supabaseAnonKey);
    console.log('Supabase Browser Client initialized successfully.');
  } catch (err) {
    console.error('Failed to initialize client-side Supabase client:', err);
  }
} else {
  console.warn('Supabase URL/Key missing or using placeholder in client configuration. Running in Local Mode.');
}

export function getSupabaseClient(): SupabaseClient | null {
  return supabase;
}
