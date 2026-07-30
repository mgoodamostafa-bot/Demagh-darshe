import { KnowledgeProviderRegistry } from './KnowledgeProvider';
import { registerAllProviders } from './SearchProviders';
import { ResourceRanking } from './ResourceRanking';
import { ResourceValidator } from './ResourceValidator';
import { ExplanationEngine } from './ExplanationEngine';
import { QuizEngine } from './QuizEngine';
import { FlashcardEngine } from './FlashcardEngine';
import { MindMapEngine } from './MindMapEngine';
import { LearningPathGenerator } from './LearningPathGenerator';
import {
  ExamStudyPlan,
  ExplanationMode,
  ExplanationResponse,
  Flashcard,
  KnowledgeResource,
  LearningRoadmap,
  MindMap,
  ProjectLearningPlan,
  QuestionDifficulty,
  Quiz,
  SearchQuery,
  UserOSContext,
} from './types';

export class KnowledgeService {
  private static instance: KnowledgeService;

  public explanationEngine: ExplanationEngine;
  public quizEngine: QuizEngine;
  public flashcardEngine: FlashcardEngine;
  public mindMapEngine: MindMapEngine;
  public learningPathGenerator: LearningPathGenerator;

  private constructor() {
    registerAllProviders();
    this.explanationEngine = new ExplanationEngine();
    this.quizEngine = new QuizEngine();
    this.flashcardEngine = new FlashcardEngine();
    this.mindMapEngine = new MindMapEngine();
    this.learningPathGenerator = new LearningPathGenerator();
  }

  public static getInstance(): KnowledgeService {
    if (!KnowledgeService.instance) {
      KnowledgeService.instance = new KnowledgeService();
    }
    return KnowledgeService.instance;
  }

  /**
   * Search for real resources across YouTube, Official Docs, GitHub, Free Courses, Books, Papers, Wikipedia, Stack Overflow
   */
  public async searchResources(query: SearchQuery): Promise<KnowledgeResource[]> {
    const registry = KnowledgeProviderRegistry.getInstance();
    let providers = registry.getAll();

    if (query.providers && query.providers.length > 0) {
      providers = providers.filter((p) => query.providers?.includes(p.id));
    }

    // Execute provider queries in parallel
    const rawResultsArrays = await Promise.all(
      providers.map((provider) =>
        provider.search(query).catch(() => [] as KnowledgeResource[])
      )
    );

    const flattened = rawResultsArrays.flat();

    // Validate URLs and structure
    const validResources = ResourceValidator.validateBatch(flattened);

    // Rank resources using ResourceRanking algorithm
    const rankedResources = ResourceRanking.rankResources(validResources, query);

    const limit = query.limit || 12;
    return rankedResources.slice(0, limit);
  }

  /**
   * Generates a pedagogical explanation with smart follow-ups
   */
  public async explainConcept(
    conceptTopic: string,
    mode: ExplanationMode = 'intermediate',
    options: {
      feynman?: boolean;
      stepByStep?: boolean;
      userContext?: UserOSContext;
      apiKey?: string;
    } = {}
  ): Promise<ExplanationResponse> {
    const response = await this.explanationEngine.explainConcept(conceptTopic, mode, options);

    // Fetch related verified resources in background to attach to explanation
    try {
      const resources = await this.searchResources({
        query: conceptTopic,
        difficulty: mode === 'beginner' ? 'beginner' : mode === 'advanced' ? 'advanced' : 'all_levels',
        limit: 4,
      });
      response.recommendedResources = resources;
    } catch {
      // Continue without breaking
    }

    return response;
  }

  /**
   * Generates interactive quiz
   */
  public generateQuiz(
    topic: string,
    difficulty: QuestionDifficulty = 'medium',
    questionCount = 4,
    sourceContext?: string
  ): Quiz {
    return this.quizEngine.generateQuiz(topic, difficulty, questionCount, sourceContext);
  }

  /**
   * Generates spaced repetition flashcard deck
   */
  public generateFlashcards(
    topic: string,
    category = 'General Learning',
    difficulty: QuestionDifficulty = 'medium'
  ): Flashcard[] {
    return this.flashcardEngine.generateFlashcards(topic, category, difficulty);
  }

  /**
   * Generates concept mind map graph
   */
  public generateMindMap(topic: string): MindMap {
    return this.mindMapEngine.generateMindMap(topic);
  }

  /**
   * Generates career/skill learning roadmap
   */
  public generateRoadmap(targetGoal: string): LearningRoadmap {
    return this.learningPathGenerator.generateRoadmap(targetGoal);
  }

  /**
   * Generates exam countdown study plan
   */
  public generateExamPlan(examName: string, subjectName: string, daysRemaining = 7): ExamStudyPlan {
    return this.learningPathGenerator.generateExamPlan(examName, subjectName, daysRemaining);
  }

  /**
   * Generates project-based learning plan
   */
  public generateProjectPlan(projectTitle: string): ProjectLearningPlan {
    return this.learningPathGenerator.generateProjectPlan(projectTitle);
  }
}
