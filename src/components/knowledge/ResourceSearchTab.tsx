import React, { useState, useEffect } from 'react';
import { KnowledgeEngine } from '../../ai/knowledge/KnowledgeEngine';
import { KnowledgeProviderId, KnowledgeResource } from '../../ai/knowledge/types';
import {
  Search,
  Video,
  FileText,
  GitBranch,
  BookOpen,
  Award,
  Globe,
  ExternalLink,
  Star,
  CheckCircle,
  Play,
  RotateCcw,
  Sparkles,
  HelpCircle,
  Filter,
} from 'lucide-react';

interface ResourceSearchTabProps {
  engine: KnowledgeEngine;
  initialQuery?: string;
  onNavigateTab: (tab: string, topic?: string) => void;
}

export const ResourceSearchTab: React.FC<ResourceSearchTabProps> = ({
  engine,
  initialQuery = 'React App Router',
  onNavigateTab,
}) => {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [activeProviderFilter, setActiveProviderFilter] = useState<string>('all');
  const [loading, setLoading] = useState(false);
  const [resources, setResources] = useState<KnowledgeResource[]>([]);

  const handleSearch = async (q?: string) => {
    const term = q || searchQuery;
    if (!term.trim()) return;

    setLoading(true);
    try {
      const selectedProviders: KnowledgeProviderId[] =
        activeProviderFilter === 'all'
          ? []
          : [activeProviderFilter as KnowledgeProviderId];

      const results = await engine.findResources({
        query: term,
        providers: selectedProviders,
        limit: 12,
      });

      setResources(results);
    } catch {
      // Handled
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSearch(initialQuery);
  }, [initialQuery, activeProviderFilter]);

  const providerFilters = [
    { id: 'all', label: 'All Resources', icon: <Globe className="w-3.5 h-3.5" /> },
    { id: 'youtube', label: 'YouTube Videos', icon: <Video className="w-3.5 h-3.5 text-rose-500" /> },
    { id: 'official_docs', label: 'Official Docs', icon: <FileText className="w-3.5 h-3.5 text-blue-500" /> },
    { id: 'github', label: 'GitHub Repos', icon: <GitBranch className="w-3.5 h-3.5" /> },
    { id: 'free_courses', label: 'Free Courses', icon: <Award className="w-3.5 h-3.5 text-emerald-500" /> },
    { id: 'google_books', label: 'Books', icon: <BookOpen className="w-3.5 h-3.5 text-orange-500" /> },
    { id: 'research_papers', label: 'Research Papers', icon: <Sparkles className="w-3.5 h-3.5 text-purple-500" /> },
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Search Bar & Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-sm space-y-4">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search real verified learning resources (Videos, Official Docs, GitHub, Books)..."
            className="w-full ps-11 pe-24 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/30 text-slate-900 dark:text-slate-100"
          />
          <Search className="w-5 h-5 text-slate-400 absolute start-3.5 top-3.5" />
          <button
            onClick={() => handleSearch()}
            disabled={loading}
            className="absolute end-2 top-2 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-all flex items-center gap-1.5 shadow-sm shadow-indigo-600/20 active:scale-97 disabled:opacity-50"
          >
            {loading ? <RotateCcw className="w-3.5 h-3.5 animate-spin" /> : <span>Find Real Resources</span>}
          </button>
        </div>

        {/* Provider Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <span className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 flex items-center gap-1 me-1">
            <Filter className="w-3 h-3" /> Provider:
          </span>
          {providerFilters.map((pf) => (
            <button
              key={pf.id}
              onClick={() => setActiveProviderFilter(pf.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border ${
                activeProviderFilter === pf.id
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200/60 dark:border-slate-700'
              }`}
            >
              {pf.icon}
              <span>{pf.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Results Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-48 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : resources.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 border border-slate-200/80 dark:border-slate-800 text-center">
          <HelpCircle className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            No resources retrieved for "{searchQuery}"
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Try adjusting your search terms or choosing "All Resources".
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map((res) => {
            const isYouTube = res.type === 'youtube' || res.provider === 'youtube';
            const isDoc = res.type === 'official_docs';
            const isGitHub = res.type === 'github';

            return (
              <div
                key={res.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-700 transition-all shadow-xs group"
              >
                <div>
                  {/* Thumbnail / Header Banner */}
                  {isYouTube && res.thumbnailUrl ? (
                    <div className="relative w-full h-36 rounded-xl overflow-hidden mb-3 bg-slate-950 group">
                      <img
                        src={res.thumbnailUrl}
                        alt={res.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {res.duration && (
                        <span className="absolute bottom-2 end-2 bg-black/80 text-white font-mono text-[10px] font-bold px-1.5 py-0.5 rounded">
                          {res.duration}
                        </span>
                      )}
                      <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-10 h-10 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-lg">
                          <Play className="w-5 h-5 fill-current ms-0.5" />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                        {res.provider.replace('_', ' ')}
                      </span>
                      {res.isOfficial && (
                        <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                          <CheckCircle className="w-3 h-3" /> Official
                        </span>
                      )}
                    </div>
                  )}

                  {/* Title & Author */}
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {res.title}
                  </h3>

                  {res.authorChannel && (
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                      <span>By {res.authorChannel}</span>
                      {res.stars !== undefined && (
                        <span className="flex items-center gap-0.5 text-amber-500 ms-auto">
                          <Star className="w-3 h-3 fill-current" />
                          {res.stars.toLocaleString()}
                        </span>
                      )}
                    </p>
                  )}

                  {/* Description */}
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                    {res.description}
                  </p>

                  {/* Why Recommended */}
                  <div className="mt-3 p-2 rounded-lg bg-indigo-50/50 dark:bg-indigo-950/30 text-[11px] text-indigo-900 dark:text-indigo-200 font-medium">
                    <span className="font-bold">Why recommended:</span> {res.whyRecommended}
                  </div>
                </div>

                {/* Footer Action */}
                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold text-slate-400 capitalize">
                    {res.difficulty}
                  </span>

                  <a
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs transition-all shadow-2xs"
                  >
                    <span>{isYouTube ? 'Watch Video' : 'Open Resource'}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
