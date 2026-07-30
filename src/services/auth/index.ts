import { getSupabaseClient } from '../../lib/supabase/client';
import { LocalStorageProvider } from '../saas/LocalStorageProvider';
import { IAuthService } from './AuthService';
import { LocalAuthService } from './LocalAuthService';
import { SupabaseAuthService } from './SupabaseAuthService';

export * from './AuthService';
export * from './LocalAuthService';
export * from './SupabaseAuthService';

let activeAuthServiceInstance: IAuthService | null = null;

export function getAuthService(): IAuthService {
  if (activeAuthServiceInstance) {
    return activeAuthServiceInstance;
  }

  const supabase = getSupabaseClient();
  if (supabase) {
    console.log('[AuthRegistry] Instantiating SupabaseAuthService...');
    activeAuthServiceInstance = new SupabaseAuthService(supabase);
  } else {
    console.log('[AuthRegistry] Supabase client unavailable. Falling back to LocalAuthService...');
    const storageProvider = new LocalStorageProvider();
    activeAuthServiceInstance = new LocalAuthService(storageProvider);
  }

  return activeAuthServiceInstance;
}
