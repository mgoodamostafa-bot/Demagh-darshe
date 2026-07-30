/**
 * Second Brain - Global Search Command Palette Modal
 * Demagh Darsh Knowledge Management Engine
 */

import React, { useState, useEffect } from 'react';
import { Search, X, FileText, CheckSquare, Briefcase, GraduationCap, Calendar, Sparkles, ArrowRight } from 'lucide-react';
import { BrainSearchResult, Note } from '../../brain/BrainTypes';
import { SecondBrainEngine } from '../../brain/SecondBrainEngine';

interface GlobalBrainSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  notes: Note[];
  onSelectResult: (result: BrainSearchResult) => void;
}

export const GlobalBrainSearchModal: React.FC<GlobalBrainSearchModalProps> = ({
  isOpen,
  onClose,
  notes,
  onSelectResult,
}) => {
  const brain = SecondBrainEngine.getInstance();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<BrainSearchResult[]>([]);

  useEffect(() => {
    if (query.trim()) {
      const res = brain.searchEngine.searchAll(query, notes);
      setResults(res);
    } else {
      setResults([]);
    }
  }, [query, notes]);

  if (!isOpen) return null;

  const getEntityIcon = (type: string) => {
    switch (type) {
      case 'note': return <FileText className="w-4 h-4 text-purple-500" />;
      case 'task': return <CheckSquare className="w-4 h-4 text-amber-500" />;
      case 'project': return <Briefcase className="w-4 h-4 text-blue-500" />;
      case 'subject': return <GraduationCap className="w-4 h-4 text-indigo-500" />;
      case 'exam': return <Calendar className="w-4 h-4 text-rose-500" />;
      default: return <Sparkles className="w-4 h-4 text-emerald-500" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-start justify-center pt-20 p-4 animate-fade-in">
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col">
        {/* Search Bar */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 flex items-center space-x-3 bg-gray-50/50 dark:bg-gray-800/50">
          <Search className="w-5 h-5 text-purple-500" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes, tasks, projects, subjects, exams, and flashcards..."
            className="w-full text-sm font-medium bg-transparent border-none outline-none text-gray-900 dark:text-white placeholder:text-gray-400"
          />
          <button onClick={onClose} className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Results List */}
        <div className="p-4 max-h-[420px] overflow-y-auto space-y-2">
          {!query.trim() ? (
            <div className="text-center py-8 text-xs text-gray-400 space-y-2">
              <Sparkles className="w-8 h-8 text-purple-400 mx-auto opacity-50" />
              <p>Type keywords to search across your entire Second Brain ecosystem.</p>
            </div>
          ) : results.length === 0 ? (
            <p className="text-center py-8 text-xs text-gray-400">No matching notes or items found for "{query}".</p>
          ) : (
            results.map((res) => (
              <div
                key={res.id}
                onClick={() => {
                  onSelectResult(res);
                  onClose();
                }}
                className="p-3.5 rounded-2xl hover:bg-purple-500/10 dark:hover:bg-purple-900/20 border border-gray-100 dark:border-gray-800 transition cursor-pointer flex items-center justify-between group"
              >
                <div className="flex items-start space-x-3">
                  <div className="p-2 rounded-xl bg-gray-100 dark:bg-gray-800">{getEntityIcon(res.type)}</div>
                  <div>
                    <h3 className="text-xs font-bold text-gray-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition">
                      {res.title}
                    </h3>
                    <p className="text-[11px] text-gray-500 line-clamp-1">{res.snippet}</p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">
                    {res.type}
                  </span>
                  <ArrowRight className="w-4 h-4 text-purple-500 opacity-0 group-hover:opacity-100 transition" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
