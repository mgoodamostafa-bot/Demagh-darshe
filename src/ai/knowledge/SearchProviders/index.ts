import { KnowledgeProviderRegistry } from '../KnowledgeProvider';
import { YouTubeSearchProvider } from './YouTubeSearchProvider';
import { OfficialDocsSearchProvider } from './OfficialDocsSearchProvider';
import { GitHubSearchProvider } from './GitHubSearchProvider';
import { FreeCoursesSearchProvider } from './FreeCoursesSearchProvider';
import { BookSearchProvider } from './BookSearchProvider';
import { ResearchPaperSearchProvider } from './ResearchPaperSearchProvider';
import { WikipediaSearchProvider } from './WikipediaSearchProvider';
import { StackOverflowSearchProvider } from './StackOverflowSearchProvider';

export * from './BaseSearchProvider';
export * from './YouTubeSearchProvider';
export * from './OfficialDocsSearchProvider';
export * from './GitHubSearchProvider';
export * from './FreeCoursesSearchProvider';
export * from './BookSearchProvider';
export * from './ResearchPaperSearchProvider';
export * from './WikipediaSearchProvider';
export * from './StackOverflowSearchProvider';

/**
 * Register default search providers into KnowledgeProviderRegistry
 */
export function registerAllProviders(): void {
  const registry = KnowledgeProviderRegistry.getInstance();
  
  registry.register(new YouTubeSearchProvider());
  registry.register(new OfficialDocsSearchProvider());
  registry.register(new GitHubSearchProvider());
  registry.register(new FreeCoursesSearchProvider());
  registry.register(new BookSearchProvider());
  registry.register(new ResearchPaperSearchProvider());
  registry.register(new WikipediaSearchProvider());
  registry.register(new StackOverflowSearchProvider());
}
