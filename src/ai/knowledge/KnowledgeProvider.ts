import { KnowledgeProviderId, KnowledgeResource, SearchQuery } from './types';

export interface IKnowledgeProvider {
  readonly id: KnowledgeProviderId;
  readonly name: string;
  readonly supportedTypes: string[];
  search(query: SearchQuery): Promise<KnowledgeResource[]>;
  getFeaturedResources?(topic: string): Promise<KnowledgeResource[]>;
}

export abstract class BaseKnowledgeProvider implements IKnowledgeProvider {
  abstract readonly id: KnowledgeProviderId;
  abstract readonly name: string;
  abstract readonly supportedTypes: string[];

  abstract search(query: SearchQuery): Promise<KnowledgeResource[]>;

  protected sanitizeQuery(q: string): string {
    return q.trim().toLowerCase();
  }

  protected createId(prefix: string): string {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
  }
}

export class KnowledgeProviderRegistry {
  private static instance: KnowledgeProviderRegistry;
  private providers: Map<KnowledgeProviderId, IKnowledgeProvider> = new Map();

  private constructor() {}

  public static getInstance(): KnowledgeProviderRegistry {
    if (!KnowledgeProviderRegistry.instance) {
      KnowledgeProviderRegistry.instance = new KnowledgeProviderRegistry();
    }
    return KnowledgeProviderRegistry.instance;
  }

  public register(provider: IKnowledgeProvider): void {
    this.providers.set(provider.id, provider);
  }

  public get(id: KnowledgeProviderId): IKnowledgeProvider | undefined {
    return this.providers.get(id);
  }

  public getAll(): IKnowledgeProvider[] {
    return Array.from(this.providers.values());
  }

  public getByTypes(types: string[]): IKnowledgeProvider[] {
    return this.getAll().filter(p => p.supportedTypes.some(t => types.includes(t)));
  }
}
