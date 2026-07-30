import { KnowledgeResource, RankingMetrics, SearchQuery } from './types';

export class ResourceRanking {
  /**
   * Ranks an array of knowledge resources by officiality, verification, rating, and relevance
   */
  public static rankResources(resources: KnowledgeResource[], query?: SearchQuery): KnowledgeResource[] {
    const scored = resources.map((resource) => {
      const metrics = ResourceRanking.calculateMetrics(resource, query);
      return { resource, score: metrics.totalScore };
    });

    // Sort descending by score
    scored.sort((a, b) => b.score - a.score);

    return scored.map((item) => item.resource);
  }

  /**
   * Calculates deterministic quality and relevance metrics for a resource
   */
  public static calculateMetrics(resource: KnowledgeResource, query?: SearchQuery): RankingMetrics {
    // 1. Officiality Weight (0 - 35)
    let officialityWeight = 0;
    if (resource.isOfficial || resource.type === 'official_docs') {
      officialityWeight = 35;
    } else if (resource.isVerified) {
      officialityWeight = 20;
    }

    // 2. University & Verified Educator (0 - 25)
    let universityVerification = 0;
    const author = (resource.authorChannel || '').toLowerCase();
    if (
      author.includes('mit') ||
      author.includes('harvard') ||
      author.includes('stanford') ||
      author.includes('cs50') ||
      author.includes('university')
    ) {
      universityVerification = 25;
    } else if (resource.isVerified) {
      universityVerification = 18;
    }

    // 3. Community Rating & Reviews (0 - 20)
    let communityRating = 0;
    if (resource.rating) {
      communityRating = Math.min(20, Math.round((resource.rating / 5.0) * 20));
    } else {
      communityRating = 12;
    }

    // 4. Freshness & Recency (0 - 10)
    let freshness = 10;
    if (resource.publishedYear) {
      const year = typeof resource.publishedYear === 'number' ? resource.publishedYear : parseInt(resource.publishedYear);
      if (!isNaN(year)) {
        const currentYear = new Date().getFullYear();
        const diff = currentYear - year;
        freshness = Math.max(2, 10 - diff);
      }
    }

    // 5. License Purity (0 - 10)
    let licensePurity = 5;
    if (resource.license) {
      if (/mit|cc|gpl|apache|free|open/i.test(resource.license)) {
        licensePurity = 10;
      }
    }

    const totalScore = officialityWeight + universityVerification + communityRating + freshness + licensePurity;

    return {
      officialityWeight,
      communityRating,
      universityVerification,
      freshness,
      licensePurity,
      totalScore,
    };
  }
}
