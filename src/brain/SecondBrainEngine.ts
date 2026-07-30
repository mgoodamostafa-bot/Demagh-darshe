/**
 * Second Brain - Master Operating Engine
 * Demagh Darsh Knowledge Management Engine
 */

import { NoteEngine } from './NoteEngine';
import { TagEngine } from './TagEngine';
import { BacklinkEngine } from './BacklinkEngine';
import { KnowledgeGraph } from './KnowledgeGraph';
import { KnowledgeIndex } from './KnowledgeIndex';
import { SearchEngine } from './SearchEngine';
import { MarkdownEngine } from './MarkdownEngine';
import { TemplateEngine } from './TemplateEngine';
import { SnippetEngine } from './SnippetEngine';
import { CollectionsEngine } from './CollectionsEngine';
import { BrainAnalytics } from './BrainAnalytics';
import { BrainStorage } from './BrainStorage';
import { BrainImporter } from './BrainImporter';
import { BrainExporter } from './BrainExporter';
import { BrainHistory } from './BrainHistory';
import { BrainAIBridge } from './BrainAIBridge';

export class SecondBrainEngine {
  private static instance: SecondBrainEngine;

  public noteEngine = NoteEngine.getInstance();
  public tagEngine = TagEngine.getInstance();
  public backlinkEngine = BacklinkEngine.getInstance();
  public knowledgeGraph = KnowledgeGraph.getInstance();
  public knowledgeIndex = KnowledgeIndex.getInstance();
  public searchEngine = SearchEngine.getInstance();
  public markdownEngine = MarkdownEngine.getInstance();
  public templateEngine = TemplateEngine.getInstance();
  public snippetEngine = SnippetEngine.getInstance();
  public collectionsEngine = CollectionsEngine.getInstance();
  public analytics = BrainAnalytics.getInstance();
  public storage = BrainStorage.getInstance();
  public importer = BrainImporter.getInstance();
  public exporter = BrainExporter.getInstance();
  public history = BrainHistory.getInstance();
  public aiBridge = BrainAIBridge.getInstance();

  private listeners: (() => void)[] = [];

  private constructor() {}

  public static getInstance(): SecondBrainEngine {
    if (!SecondBrainEngine.instance) {
      SecondBrainEngine.instance = new SecondBrainEngine();
    }
    return SecondBrainEngine.instance;
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public notify(): void {
    this.listeners.forEach((listener) => listener());
  }
}
