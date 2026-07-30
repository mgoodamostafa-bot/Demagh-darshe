/**
 * Second Brain - Premium Rich Markdown & LaTeX Editor
 * Demagh Darsh Knowledge Management System
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  Bold,
  Italic,
  Heading1,
  Heading2,
  Heading3,
  List,
  CheckSquare,
  Code,
  Quote,
  Sparkles,
  Save,
  Eye,
  Edit3,
  Maximize2,
  Minimize2,
  Link2,
  Tag as TagIcon,
  Clock,
  FileText,
  Pin,
  Star,
  Trash2,
  RotateCcw,
  BookOpen,
  Share2,
  ChevronDown,
  Wand2,
  HelpCircle,
  Plus,
} from 'lucide-react';
import { Note } from '../../brain/BrainTypes';
import { AIActionType } from '../../brain/BrainAIBridge';
import { SecondBrainEngine } from '../../brain/SecondBrainEngine';

interface BrainEditorProps {
  note: Note;
  onUpdate: (updatedNote: Note) => void;
  onDelete: (id: string) => void;
  onCloseFocusMode?: () => void;
}

export const BrainEditor: React.FC<BrainEditorProps> = ({ note, onUpdate, onDelete }) => {
  const brain = SecondBrainEngine.getInstance();

  const [title, setTitle] = useState(note.title);
  const [content, setContent] = useState(note.content);
  const [isPreview, setIsPreview] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [aiMenuOpen, setAiMenuOpen] = useState(false);
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [activeTabRight, setActiveTabRight] = useState<'backlinks' | 'references' | 'history'>('backlinks');

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Sync state when note selection changes
  useEffect(() => {
    setTitle(note.title);
    setContent(note.content);
  }, [note.id]);

  // Debounced Auto-Save
  useEffect(() => {
    const timer = setTimeout(() => {
      if (title !== note.title || content !== note.content) {
        setIsSaving(true);
        const updated = brain.noteEngine.updateNote(note.id, { title, content });
        if (updated) {
          onUpdate(updated);
        }
        setTimeout(() => setIsSaving(false), 600);
      }
    }, 800);

    return () => clearTimeout(timer);
  }, [title, content, note.id]);

  // Handle Text Snippets (:date, :todo, :math, etc.)
  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const val = e.target.value;
    const processed = brain.snippetEngine.processSnippets(val);
    setContent(processed.text);
  };

  // Formatting Toolbar Helper
  const insertFormatting = (prefix: string, suffix: string = '') => {
    if (!textareaRef.current) return;
    const start = textareaRef.current.selectionStart;
    const end = textareaRef.current.selectionEnd;
    const selected = content.substring(start, end);

    const replacement = prefix + (selected || 'text') + suffix;
    const newContent = content.substring(0, start) + replacement + content.substring(end);
    setContent(newContent);

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        textareaRef.current.setSelectionRange(start + prefix.length, end + prefix.length);
      }
    }, 50);
  };

  const handleSelection = () => {
    if (textareaRef.current) {
      const start = textareaRef.current.selectionStart;
      const end = textareaRef.current.selectionEnd;
      if (start !== end) {
        setSelectedText(content.substring(start, end));
      } else {
        setSelectedText('');
      }
    }
  };

  const handleRunAIAction = async (action: AIActionType) => {
    setAiMenuOpen(false);
    setIsAiProcessing(true);

    const result = await brain.aiBridge.executeAIAction(action, selectedText, content);

    if (selectedText) {
      // Replace selection
      const newContent = content.replace(selectedText, result);
      setContent(newContent);
    } else {
      // Append to note
      setContent((prev) => `${prev}\n\n${result}`);
    }

    setIsAiProcessing(false);
  };

  const handleAddTag = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      const clean = tagInput.trim().toLowerCase().replace(/^#/, '');
      if (!note.tags.includes(clean)) {
        const updatedTags = [...note.tags, clean];
        const updated = brain.noteEngine.updateNote(note.id, { tags: updatedTags });
        if (updated) onUpdate(updated);
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const updatedTags = note.tags.filter((t) => t !== tagToRemove);
    const updated = brain.noteEngine.updateNote(note.id, { tags: updatedTags });
    if (updated) onUpdate(updated);
  };

  const backlinks = brain.backlinkEngine.getBacklinksForNote(note, brain.noteEngine.getActiveNotes());

  return (
    <div
      className={`flex flex-col h-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden transition-all ${
        isFocusMode ? 'fixed inset-0 z-50 rounded-none border-none' : 'relative'
      }`}
    >
      {/* Editor Header Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
        <div className="flex items-center space-x-2">
          {/* Note Type Pill */}
          <span className="px-2.5 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
            {note.type}
          </span>

          {/* Auto Save Status Indicator */}
          <div className="flex items-center space-x-1 text-xs text-gray-400">
            <Save className={`w-3.5 h-3.5 ${isSaving ? 'text-amber-500 animate-pulse' : 'text-emerald-500'}`} />
            <span>{isSaving ? 'Saving...' : 'Saved'}</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-2">
          {/* AI Actions Dropdown */}
          <div className="relative">
            <button
              onClick={() => setAiMenuOpen(!aiMenuOpen)}
              className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-sm transition"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>AI Assistant</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {aiMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-xl py-2 z-50 text-xs">
                <div className="px-3 py-1 text-[10px] font-bold text-gray-400 uppercase tracking-wider">Note AI Actions</div>
                <button
                  onClick={() => handleRunAIAction('explain')}
                  className="w-full text-left px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2 text-gray-700 dark:text-gray-200"
                >
                  <Wand2 className="w-3.5 h-3.5 text-purple-500" />
                  <span>Explain Concept</span>
                </button>
                <button
                  onClick={() => handleRunAIAction('summarize')}
                  className="w-full text-left px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2 text-gray-700 dark:text-gray-200"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-500" />
                  <span>Summarize Content</span>
                </button>
                <button
                  onClick={() => handleRunAIAction('rewrite')}
                  className="w-full text-left px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2 text-gray-700 dark:text-gray-200"
                >
                  <Edit3 className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Improve & Rewrite</span>
                </button>
                <button
                  onClick={() => handleRunAIAction('generate_flashcards')}
                  className="w-full text-left px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2 text-gray-700 dark:text-gray-200"
                >
                  <BookOpen className="w-3.5 h-3.5 text-amber-500" />
                  <span>Generate Flashcards</span>
                </button>
                <button
                  onClick={() => handleRunAIAction('translate_ar')}
                  className="w-full text-left px-3 py-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-2 text-gray-700 dark:text-gray-200"
                >
                  <Share2 className="w-3.5 h-3.5 text-indigo-500" />
                  <span>Translate to Arabic</span>
                </button>
              </div>
            )}
          </div>

          {/* Edit / Preview Toggle */}
          <button
            onClick={() => setIsPreview(!isPreview)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            title={isPreview ? 'Edit Mode' : 'Preview Mode'}
          >
            {isPreview ? <Edit3 className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>

          {/* Pin & Favorite */}
          <button
            onClick={() => {
              const updated = brain.noteEngine.togglePin(note.id);
              if (updated) onUpdate(updated);
            }}
            className={`p-1.5 rounded-lg transition ${note.isPinned ? 'text-amber-500 bg-amber-500/10' : 'text-gray-400 hover:text-gray-700'}`}
          >
            <Pin className="w-4 h-4" />
          </button>

          <button
            onClick={() => {
              const updated = brain.noteEngine.toggleFavorite(note.id);
              if (updated) onUpdate(updated);
            }}
            className={`p-1.5 rounded-lg transition ${note.isFavorite ? 'text-rose-500 bg-rose-500/10' : 'text-gray-400 hover:text-gray-700'}`}
          >
            <Star className="w-4 h-4" />
          </button>

          {/* Focus Mode Toggle */}
          <button
            onClick={() => setIsFocusMode(!isFocusMode)}
            className="p-1.5 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition"
            title="Focus Mode"
          >
            {isFocusMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Delete Note */}
          <button
            onClick={() => onDelete(note.id)}
            className="p-1.5 rounded-lg text-gray-400 hover:text-rose-500 hover:bg-rose-500/10 transition"
            title="Move to Recycle Bin"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Formatting Options Bar (Visible in Edit Mode) */}
      {!isPreview && (
        <div className="flex items-center space-x-1 px-4 py-2 border-b border-gray-200 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-800/30 overflow-x-auto text-xs">
          <button onClick={() => insertFormatting('**', '**')} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 font-bold" title="Bold">
            <Bold className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => insertFormatting('*', '*')} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 italic" title="Italic">
            <Italic className="w-3.5 h-3.5" />
          </button>
          <div className="h-4 w-px bg-gray-300 dark:bg-gray-700 mx-1" />
          <button onClick={() => insertFormatting('# ')} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700" title="H1">
            <Heading1 className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => insertFormatting('## ')} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700" title="H2">
            <Heading2 className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => insertFormatting('### ')} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700" title="H3">
            <Heading3 className="w-3.5 h-3.5" />
          </button>
          <div className="h-4 w-px bg-gray-300 dark:bg-gray-700 mx-1" />
          <button onClick={() => insertFormatting('- ')} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700" title="Unordered List">
            <List className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => insertFormatting('- [ ] ')} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700" title="Checklist">
            <CheckSquare className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => insertFormatting('```typescript\n', '\n```')} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700" title="Code Block">
            <Code className="w-3.5 h-3.5" />
          </button>

          <span className="ml-auto text-[11px] text-gray-400 font-mono hidden md:inline">
            Use <code className="bg-gray-200 dark:bg-gray-700 px-1 py-0.5 rounded">:date</code> or <code className="bg-gray-200 dark:bg-gray-700 px-1 py-0.5 rounded">[[Note Title]]</code>
          </span>
        </div>
      )}

      {/* Editor Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Main Workspace */}
        <div className="flex-1 flex flex-col p-6 overflow-y-auto space-y-4">
          {/* Note Title Input */}
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Note Title..."
            className="w-full text-2xl md:text-3xl font-extrabold bg-transparent text-gray-900 dark:text-white border-none outline-none focus:ring-0 placeholder:text-gray-300 dark:placeholder:text-gray-700"
          />

          {/* Tags Display & Quick Add */}
          <div className="flex flex-wrap items-center gap-2">
            {note.tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs font-medium border border-gray-200 dark:border-gray-700"
              >
                <span>#{tag}</span>
                <button onClick={() => handleRemoveTag(tag)} className="hover:text-rose-500 ml-1">
                  ×
                </button>
              </span>
            ))}
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={handleAddTag}
              placeholder="+ Add tag (Press Enter)"
              className="text-xs bg-transparent border-none outline-none text-gray-500 placeholder:text-gray-400 w-36"
            />
          </div>

          {/* Content Area */}
          {isPreview ? (
            <div className="prose dark:prose-invert max-w-none text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
              {content || <em className="text-gray-400">Empty note content...</em>}
            </div>
          ) : (
            <textarea
              ref={textareaRef}
              value={content}
              onChange={handleContentChange}
              onSelect={handleSelection}
              placeholder="Start writing in Markdown... Use [[Note Title]] to link notes, or :math for LaTeX equations."
              className="w-full flex-1 min-h-[350px] bg-transparent border-none outline-none resize-none font-mono text-sm text-gray-800 dark:text-gray-200 leading-relaxed placeholder:text-gray-300 dark:placeholder:text-gray-700"
            />
          )}

          {/* Word Count & Reading Time Bar */}
          <div className="flex items-center justify-between text-[11px] text-gray-400 pt-4 border-t border-gray-100 dark:border-gray-800">
            <div className="flex items-center space-x-4">
              <span>{note.wordCount || 0} Words</span>
              <span>{note.readingTimeMinutes || 1} Min Read</span>
            </div>
            <span>Last edited: {new Date(note.updatedAt).toLocaleTimeString()}</span>
          </div>
        </div>

        {/* Right Sidebar: Backlinks & References */}
        {!isFocusMode && (
          <div className="w-72 border-l border-gray-200 dark:border-gray-800 p-4 bg-gray-50/40 dark:bg-gray-900/40 hidden lg:flex flex-col space-y-4">
            <div className="flex items-center space-x-2 border-b border-gray-200 dark:border-gray-800 pb-2">
              <button
                onClick={() => setActiveTabRight('backlinks')}
                className={`text-xs font-semibold pb-1 border-b-2 transition ${
                  activeTabRight === 'backlinks' ? 'border-purple-600 text-purple-600 dark:text-purple-400' : 'border-transparent text-gray-400'
                }`}
              >
                Backlinks ({backlinks.length})
              </button>
            </div>

            {/* Backlinks Panel */}
            {activeTabRight === 'backlinks' && (
              <div className="space-y-3 overflow-y-auto flex-1">
                {backlinks.length === 0 ? (
                  <p className="text-xs text-gray-400 italic">No notes currently link to this note. Use [[{note.title}]] in other notes to connect them.</p>
                ) : (
                  backlinks.map((b) => (
                    <div key={b.sourceNoteId} className="p-3 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800/40 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-900 dark:text-white">{b.sourceNoteTitle}</span>
                        <span className="text-[10px] text-purple-500 uppercase font-mono">{b.relationship}</span>
                      </div>
                      <p className="text-[11px] text-gray-500 line-clamp-2">{b.snippet}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
