import { KnowledgeResource } from './types';

export class ResourceValidator {
  /**
   * Validates resource structure and ensures real valid URLs
   */
  public static validate(resource: KnowledgeResource): boolean {
    if (!resource || !resource.title || !resource.url) {
      return false;
    }

    if (!ResourceValidator.isValidUrl(resource.url)) {
      return false;
    }

    if (!resource.description || resource.description.length < 5) {
      return false;
    }

    // Filter out common hallucinated dummy hostnames or placeholders
    const urlLower = resource.url.toLowerCase();
    if (
      urlLower.includes('example.com') ||
      urlLower.includes('placeholder') ||
      urlLower.includes('fake-link') ||
      urlLower.includes('todo.com')
    ) {
      return false;
    }

    return true;
  }

  /**
   * Filters a list of resources to keep only valid ones
   */
  public static validateBatch(resources: KnowledgeResource[]): KnowledgeResource[] {
    const seen = new Set<string>();
    const valid: KnowledgeResource[] = [];

    for (const r of resources) {
      if (this.validate(r) && !seen.has(r.url)) {
        seen.add(r.url);
        valid.push(r);
      }
    }

    return valid;
  }

  public static isValidUrl(urlString: string): boolean {
    try {
      const url = new URL(urlString);
      return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
      return false;
    }
  }
}
