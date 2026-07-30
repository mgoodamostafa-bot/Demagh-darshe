/**
 * Second Brain - Knowledge Analytics Dashboard
 * Demagh Darsh Knowledge Management Engine
 */

import React from 'react';
import { Brain, FileText, Share2, Tag, Flame, TrendingUp, Clock, Award } from 'lucide-react';
import { Note } from '../../brain/BrainTypes';
import { SecondBrainEngine } from '../../brain/SecondBrainEngine';

interface BrainAnalyticsViewProps {
  notes: Note[];
}

export const BrainAnalyticsView: React.FC<BrainAnalyticsViewProps> = ({ notes }) => {
  const brain = SecondBrainEngine.getInstance();
  const analytics = brain.analytics.computeAnalytics(notes);

  return (
    <div className="space-y-6">
      {/* Metrics Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-semibold uppercase">Total Notes</span>
            <FileText className="w-4 h-4 text-purple-500" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{analytics.totalNotes}</p>
          <span className="text-[11px] text-emerald-500 font-medium">Knowledge Active</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-semibold uppercase">Total Words Written</span>
            <Brain className="w-4 h-4 text-blue-500" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{analytics.totalWords.toLocaleString()}</p>
          <span className="text-[11px] text-gray-400 font-medium">Avg {analytics.avgReadingTimeMinutes}m read time</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-semibold uppercase">Knowledge Links</span>
            <Share2 className="w-4 h-4 text-indigo-500" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900 dark:text-white">{analytics.knowledgeGraphSize.linksCount}</p>
          <span className="text-[11px] text-indigo-500 font-medium">Interconnected Nodes</span>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm space-y-1">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-xs font-semibold uppercase">Top Topic Tag</span>
            <Tag className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-xl font-extrabold text-gray-900 dark:text-white truncate">
            #{analytics.topTags[0]?.tag || 'general'}
          </p>
          <span className="text-[11px] text-amber-500 font-medium">{analytics.topTags[0]?.count || 0} Notes Linked</span>
        </div>
      </div>

      {/* Learning & Writing Heatmap (Last 30 Days) */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Flame className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-gray-900 dark:text-white">Second Brain Activity Heatmap</h2>
          </div>
          <span className="text-xs text-gray-400">Past 30 Days</span>
        </div>

        <div className="grid grid-cols-10 gap-2 pt-2">
          {analytics.learningHeatmap.map((item, idx) => {
            const colors = ['bg-gray-100 dark:bg-gray-800', 'bg-purple-200 dark:bg-purple-950', 'bg-purple-400 dark:bg-purple-800', 'bg-purple-600 dark:bg-purple-600', 'bg-purple-800 dark:bg-purple-400'];
            return (
              <div
                key={idx}
                className={`h-8 rounded-lg ${colors[item.level]} flex items-center justify-center transition hover:scale-105`}
                title={`${item.date}: Activity level ${item.level}`}
              />
            );
          })}
        </div>
      </div>

      {/* Most Connected Notes */}
      <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm space-y-4">
        <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center space-x-2">
          <Award className="w-5 h-5 text-purple-500" />
          <span>Most Connected Knowledge Hub Notes</span>
        </h2>

        <div className="space-y-3">
          {analytics.mostConnectedNotes.map((item) => (
            <div key={item.id} className="flex items-center justify-between p-3.5 rounded-xl bg-gray-50 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
              <span className="text-xs font-bold text-gray-900 dark:text-white">{item.title}</span>
              <span className="px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 text-xs font-bold">
                {item.connectionsCount} Connections
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
