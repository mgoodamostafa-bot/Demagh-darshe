import { BaseKnowledgeProvider } from '../KnowledgeProvider';
import { KnowledgeProviderId, KnowledgeResource, SearchQuery } from '../types';

export abstract class BaseSearchProvider extends BaseKnowledgeProvider {
  /**
   * Safe fetch with timeout and json error handling
   */
  protected async safeFetchJson<T>(url: string, options: RequestInit = {}, timeoutMs = 5000): Promise<T | null> {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), timeoutMs);

      const res = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(id);

      if (!res.ok) {
        return null;
      }

      return await res.json();
    } catch {
      return null;
    }
  }

  /**
   * Helper to normalize search keyword matching
   */
  protected matchesKeywords(text: string, query: string): boolean {
    const q = query.toLowerCase();
    const t = text.toLowerCase();
    const words = q.split(/\s+/).filter(w => w.length > 2);
    if (words.length === 0) return t.includes(q);
    return words.some(w => t.includes(w));
  }
}
