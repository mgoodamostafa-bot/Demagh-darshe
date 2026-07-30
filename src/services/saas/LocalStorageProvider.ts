import { IStorageProvider } from './IStorageProvider';

export class LocalStorageProvider implements IStorageProvider {
  public name = 'LocalStorage';

  public async getItem<T>(key: string, fallback: T): Promise<T> {
    try {
      const value = localStorage.getItem(key);
      if (value === null) return fallback;
      return JSON.parse(value) as T;
    } catch (error) {
      console.error(`LocalStorageProvider getItem error for key "${key}":`, error);
      return fallback;
    }
  }

  public async setItem<T>(key: string, value: T): Promise<void> {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error(`LocalStorageProvider setItem error for key "${key}":`, error);
    }
  }

  public async removeItem(key: string): Promise<void> {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error(`LocalStorageProvider removeItem error for key "${key}":`, error);
    }
  }

  public async clear(): Promise<void> {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('LocalStorageProvider clear error:', error);
    }
  }
}
