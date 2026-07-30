import { BaseSearchProvider } from './BaseSearchProvider';
import { KnowledgeProviderId, KnowledgeResource, SearchQuery } from '../types';

export class WikipediaSearchProvider extends BaseSearchProvider {
  readonly id: KnowledgeProviderId = 'wikipedia';
  readonly name = 'Wikipedia Encyclopedia';
  readonly supportedTypes = ['wikipedia'];

  public async search(query: SearchQuery): Promise<KnowledgeResource[]> {
    const q = this.sanitizeQuery(query.query);

    try {
      const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(q)}&format=json&origin=*`;
      const data = await this.safeFetchJson<any>(url, {}, 3000);

      if (data?.query?.search && Array.isArray(data.query.search) && data.query.search.length > 0) {
        return data.query.search.slice(0, 3).map((item: any) => ({
          id: `wiki_${item.pageid}`,
          title: `${item.title} (Wikipedia)`,
          url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title.replace(/\s+/g, '_'))}`,
          type: 'wikipedia',
          provider: 'wikipedia',
          description: item.snippet?.replace(/<[^>]+>/g, '') || `Wikipedia reference entry for ${item.title}.`,
          authorChannel: 'Wikipedia Contributors',
          rating: 4.7,
          difficulty: 'all_levels',
          isOfficial: false,
          isVerified: true,
          license: 'CC BY-SA 4.0',
          whyRecommended: 'Peer-edited global encyclopedia entry with extensive references and cross-links.',
        }));
      }
    } catch {
      // Fallback
    }

    return [
      {
        id: this.createId('wiki_gen'),
        title: `${q.charAt(0).toUpperCase() + q.slice(1)} - Wikipedia`,
        url: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(q)}`,
        type: 'wikipedia',
        provider: 'wikipedia',
        description: `Comprehensive free encyclopedia article providing historical context, technical definitions, and mathematical formulations for ${q}.`,
        authorChannel: 'Wikipedia',
        rating: 4.7,
        difficulty: 'all_levels',
        isOfficial: false,
        isVerified: true,
        whyRecommended: 'Trusted open reference encyclopedia.',
      }
    ];
  }
}
