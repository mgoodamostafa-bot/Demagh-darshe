/**
 * Second Brain - Master Workspace Hub Component
 * Demagh Darsh Knowledge Management Engine
 */

import React, { useState, useEffect } from 'react';
import {
  Brain,
  Plus,
  Search,
  Share2,
  BarChart2,
  Sliders,
  Download,
  Upload,
  Pin,
  Star,
  Clock,
  Tag as TagIcon,
  Folder,
  FileText,
  Grid,
  List as ListIcon,
  Trash2,
  Sparkles,
  BookOpen,
  GraduationCap,
  Users,
  Code,
  Archive,
  Wand2,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { Note, NoteType, SmartCollection, BrainSearchResult } from '../../brain/BrainTypes';
import { SecondBrainEngine } from '../../brain/SecondBrainEngine';
import { BrainEditor } from './BrainEditor';
import { BrainGraphCanvas } from './BrainGraphCanvas';
import { BrainAnalyticsView } from './BrainAnalyticsView';
import { GlobalBrainSearchModal } from './GlobalBrainSearchModal';

export const SecondBrainView: React.FC = () => {
  const { isRTL } = useLanguage();
  const brain = SecondBrainEngine.getInstance();

  // State
  const [notes, setNotes] = useState<Note[]>(brain.noteEngine.getAllNotes());
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(notes[0]?.id || null);
  const [activeViewMode, setActiveViewMode] = useState<'editor' | 'graph' | 'analytics'>('editor');
  const [activeCollectionId, setActiveCollectionId] = useState<string>('col_recent');
  const [activeTagFilter, setActiveTagFilter] = useState<string | null>(null);
  const [searchFilter, setSearchFilter] = useState('');

  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [showImportExportModal, setShowImportExportModal] = useState(false);
  const [importText, setImportText] = useState('');

  // Subscribe to changes
  useEffect(() => {
    const unsubscribe = brain.subscribe(() => {
      setNotes(brain.noteEngine.getAllNotes());
    });
    return unsubscribe;
  }, [brain]);

  const activeNote = notes.find((n) => n.id === selectedNoteId);

  // Filter notes based on collection, tag, and inline search
  const collections = brain.collectionsEngine.getSmartCollections();
  const activeCollection = collections.find((c) => c.id === activeCollectionId) || collections[2];

  const filteredNotes = notes.filter((note) => {
    // Collection Filter
    if (activeCollection && !activeCollection.filter(note)) return false;
    // Tag Filter
    if (activeTagFilter && !note.tags.includes(activeTagFilter)) return false;
    // Search Query
    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      return note.title.toLowerCase().includes(q) || note.content.toLowerCase().includes(q);
    }
    return true;
  });

  const handleCreateNewNote = (type: NoteType = 'rich', templateContent?: string, templateTitle?: string) => {
    const newNote = brain.noteEngine.createNote({
      title: templateTitle || 'Untitled Note',
      content: templateContent || '',
      type,
    });
    setNotes(brain.noteEngine.getAllNotes());
    setSelectedNoteId(newNote.id);
    setActiveViewMode('editor');
  };

  const handleDeleteNote = (id: string) => {
    brain.noteEngine.moveToRecycleBin(id);
    setNotes(brain.noteEngine.getAllNotes());
    const remaining = notes.filter((n) => n.id !== id && !n.isDeleted);
    if (remaining.length > 0) {
      setSelectedNoteId(remaining[0].id);
    } else {
      setSelectedNoteId(null);
    }
  };

  const handleSelectSearchResult = (res: BrainSearchResult) => {
    if (res.type === 'note') {
      setSelectedNoteId(res.id);
      setActiveViewMode('editor');
    }
  };

  const handleExportAll = () => {
    const json = brain.exporter.exportToJson(notes);
    brain.exporter.downloadFile(`demagh_second_brain_${new Date().toISOString().split('T')[0]}.json`, json, 'application/json');
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const imported = brain.importer.importFromJson(importText);
    if (imported.length > 0) {
      const existing = brain.noteEngine.getAllNotes();
      const updated = [...imported, ...existing];
      brain.storage.saveNotes(updated);
      setNotes(updated);
      setSelectedNoteId(imported[0].id);
      setShowImportExportModal(false);
      setImportText('');
    } else {
      alert('Invalid JSON format.');
    }
  };

  const systemTemplates = brain.templateEngine.getSystemTemplates();
  const tagCloud = brain.tagEngine.getTagCloud(notes.filter((n) => !n.isDeleted)).slice(0, 8);

  return (
    <div className={`p-4 md:p-8 max-w-7xl mx-auto space-y-6 ${isRTL ? 'rtl' : 'ltr'}`}>
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-900/90 via-indigo-900/80 to-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl border border-purple-500/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-semibold">
              <Brain className="w-3.5 h-3.5" />
              <span>Demagh Darsh Second Brain Engine</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Interconnected Knowledge System</h1>
            <p className="text-sm text-purple-200/80 max-w-2xl leading-relaxed">
              Your external brain. Every note seamlessly connects with your Tasks, Projects, Exams, Subjects, Flashcards, and AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Global Search Trigger */}
            <button
              onClick={() => setIsSearchModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-semibold flex items-center space-x-2 transition"
            >
              <Search className="w-4 h-4" />
              <span>Search Brain (Cmd+K)</span>
            </button>

            {/* Quick Note Creation */}
            <button
              onClick={() => handleCreateNewNote('rich')}
              className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center space-x-2 shadow-lg shadow-purple-600/30 transition"
            >
              <Plus className="w-4 h-4" />
              <span>New Note</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main View Mode Selector */}
      <div className="flex items-center justify-between border-b border-gray-200 dark:border-gray-800 pb-3">
        <div className="flex items-center space-x-2 overflow-x-auto">
          {[
            { id: 'editor', label: 'Notes & Workspace', icon: <FileText className="w-4 h-4" /> },
            { id: 'graph', label: 'Knowledge Graph', icon: <Share2 className="w-4 h-4 text-purple-500" /> },
            { id: 'analytics', label: 'Brain Analytics', icon: <BarChart2 className="w-4 h-4 text-emerald-500" /> },
          ].map((mode) => (
            <button
              key={mode.id}
              onClick={() => setActiveViewMode(mode.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition ${
                activeViewMode === mode.id
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {mode.icon}
              <span>{mode.label}</span>
            </button>
          ))}
        </div>

        {/* Import / Export Controls */}
        <button
          onClick={() => setShowImportExportModal(true)}
          className="px-3 py-1.5 rounded-xl border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-semibold flex items-center space-x-1.5 transition"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>Portability</span>
        </button>
      </div>

      {/* VIEW MODE 1: NOTES & WORKSPACE */}
      {activeViewMode === 'editor' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-[600px]">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-3 space-y-6">
            {/* Smart Collections */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 space-y-2 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-2">Smart Collections</span>
              <div className="space-y-1">
                {collections.map((col) => (
                  <button
                    key={col.id}
                    onClick={() => {
                      setActiveCollectionId(col.id);
                      setActiveTagFilter(null);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                      activeCollectionId === col.id && !activeTagFilter
                        ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 font-bold'
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    <span>{col.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Smart Tag Cloud */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 space-y-3 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-2">Knowledge Tags</span>
              <div className="flex flex-wrap gap-1.5">
                {tagCloud.map((t) => (
                  <button
                    key={t.tag}
                    onClick={() => setActiveTagFilter(activeTagFilter === t.tag ? null : t.tag)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition ${
                      activeTagFilter === t.tag
                        ? 'bg-purple-600 text-white font-bold'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200'
                    }`}
                  >
                    #{t.tag} ({t.count})
                  </button>
                ))}
              </div>
            </div>

            {/* System Templates */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4 space-y-3 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-2">Quick Templates</span>
              <div className="space-y-1.5">
                {systemTemplates.slice(0, 3).map((tmpl) => (
                  <button
                    key={tmpl.id}
                    onClick={() => handleCreateNewNote(tmpl.type, tmpl.content, tmpl.title)}
                    className="w-full text-left p-2.5 rounded-xl border border-gray-100 dark:border-gray-800 hover:border-purple-300 dark:hover:border-purple-700 bg-gray-50/50 dark:bg-gray-800/30 transition space-y-0.5"
                  >
                    <h4 className="text-xs font-bold text-gray-900 dark:text-white">{tmpl.title}</h4>
                    <p className="text-[10px] text-gray-400 line-clamp-1">{tmpl.description}</p>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Middle: Note List / Grid */}
          <div className="lg:col-span-4 space-y-3">
            {/* Search Filter Box */}
            <div className="p-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm flex items-center space-x-2">
              <Search className="w-4 h-4 text-gray-400 ml-2" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Filter notes..."
                className="w-full text-xs bg-transparent border-none outline-none text-gray-900 dark:text-white placeholder:text-gray-400"
              />
            </div>

            {/* Notes List */}
            <div className="space-y-2 max-h-[620px] overflow-y-auto pr-1">
              {filteredNotes.length === 0 ? (
                <div className="p-8 text-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl space-y-2">
                  <FileText className="w-8 h-8 text-gray-300 mx-auto" />
                  <p className="text-xs text-gray-400">No notes found matching selected filters.</p>
                </div>
              ) : (
                filteredNotes.map((note) => {
                  const isSelected = note.id === selectedNoteId;
                  return (
                    <div
                      key={note.id}
                      onClick={() => setSelectedNoteId(note.id)}
                      className={`p-4 rounded-2xl border transition cursor-pointer space-y-2 ${
                        isSelected
                          ? 'bg-purple-500/10 border-purple-500/50 shadow-sm'
                          : 'bg-white dark:bg-gray-900 border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white line-clamp-1">{note.title}</h3>
                        {note.isPinned && <Pin className="w-3.5 h-3.5 text-amber-500 fill-amber-500 shrink-0" />}
                      </div>

                      <p className="text-xs text-gray-500 line-clamp-2">{note.content.replace(/#+\s/g, '').replace(/```[\s\S]*?```/g, '')}</p>

                      <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1">
                        <span className="uppercase font-bold text-purple-600 dark:text-purple-400">{note.type}</span>
                        <span>{new Date(note.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right: Active Note Editor */}
          <div className="lg:col-span-5 h-[650px]">
            {activeNote ? (
              <BrainEditor
                key={activeNote.id}
                note={activeNote}
                onUpdate={(updated) => {
                  setNotes(brain.noteEngine.getAllNotes());
                }}
                onDelete={handleDeleteNote}
              />
            ) : (
              <div className="h-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-3">
                <Brain className="w-12 h-12 text-purple-400 opacity-50" />
                <h3 className="text-base font-bold text-gray-900 dark:text-white">No Note Selected</h3>
                <p className="text-xs text-gray-400 max-w-xs">Select a note from the list or create a new note to start building your Second Brain.</p>
                <button
                  onClick={() => handleCreateNewNote('rich')}
                  className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold shadow hover:bg-purple-700"
                >
                  Create Note
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW MODE 2: KNOWLEDGE GRAPH */}
      {activeViewMode === 'graph' && <BrainGraphCanvas notes={notes} />}

      {/* VIEW MODE 3: BRAIN ANALYTICS */}
      {activeViewMode === 'analytics' && <BrainAnalyticsView notes={notes} />}

      {/* Global Brain Search Modal */}
      <GlobalBrainSearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        notes={notes}
        onSelectResult={handleSelectSearchResult}
      />

      {/* Portability Modal */}
      {showImportExportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Second Brain Data Portability</h3>
            <div className="space-y-4">
              <div className="flex space-x-3">
                <button
                  onClick={handleExportAll}
                  className="w-1/2 p-3 rounded-xl border border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs font-semibold flex items-center justify-center space-x-2"
                >
                  <Download className="w-4 h-4 text-blue-500" />
                  <span>Export Brain JSON</span>
                </button>
              </div>

              <form onSubmit={handleImportSubmit} className="space-y-3 pt-2 border-t border-gray-100 dark:border-gray-800">
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300">Import Notes JSON (Notion / Obsidian / Demagh)</label>
                <textarea
                  rows={6}
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="Paste JSON exported from Obsidian or Notion..."
                  className="w-full p-3 text-xs font-mono rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
                />
                <div className="flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setShowImportExportModal(false)}
                    className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="px-5 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700">
                    Import
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
