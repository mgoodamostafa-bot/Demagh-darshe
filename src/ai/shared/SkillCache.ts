export class SkillCache {
  private static instance: SkillCache;
  private cache = new Map<string, { value: any; expiry: number }>();

  private constructor() {}

  public static getInstance(): SkillCache {
    if (!SkillCache.instance) {
      SkillCache.instance = new SkillCache();
    }
    return SkillCache.instance;
  }

  public get<T = any>(key: string): T | null {
    const item = this.cache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiry) {
      this.cache.delete(key);
      return null;
    }
    return item.value as T;
  }

  public set(key: string, value: any, ttlMs: number = 300000): void {
    const expiry = Date.now() + ttlMs;
    this.cache.set(key, { value, expiry });
  }

  public has(key: string): boolean {
    return this.get(key) !== null;
  }

  public clear(): void {
    this.cache.clear();
  }
}

export const skillCache = SkillCache.getInstance();
