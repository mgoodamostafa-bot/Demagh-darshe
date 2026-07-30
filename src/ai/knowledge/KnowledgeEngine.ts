import { KnowledgeService } from './KnowledgeService';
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

export class KnowledgeEngine {
  private service: KnowledgeService;
  private osContext: UserOSContext;

  constructor(context?: Partial<UserOSContext>) {
    this.service = KnowledgeService.getInstance();
    this.osContext = {
      language: 'en',
      ...context,
    };
  }

  /**
   * Updates Demagh Darsh Personal OS Context (active subject, task, exam, project, language, focus stats)
   */
  public updateContext(context: Partial<UserOSContext>): void {
    this.osContext = {
      ...this.osContext,
      ...context,
    };
  }

  public getContext(): UserOSContext {
    return { ...this.osContext };
  }

  /**
   * Teaches a concept deeply with mode, Feynman mode, step-by-step mode, and OS context adaptation
   */
  public async teach(
    topic: string,
    mode: ExplanationMode = 'intermediate',
    options: { feynman?: boolean; stepByStep?: boolean; apiKey?: string } = {}
  ): Promise<ExplanationResponse> {
    return this.service.explainConcept(topic, mode, {
      ...options,
      userContext: this.osContext,
    });
  }

  /**
   * Finds verified learning resources across YouTube, Docs, GitHub, Free Courses, Books, Papers, Wikipedia, Stack Overflow
   */
  public async findResources(query: string | SearchQuery): Promise<KnowledgeResource[]> {
    const searchQuery: SearchQuery = typeof query === 'string' ? { query } : query;
    return this.service.searchResources(searchQuery);
  }

  /**
   * Generates a quiz from topic or lesson context
   */
  public createQuiz(
    topic: string,
    difficulty: QuestionDifficulty = 'medium',
    questionCount = 4,
    sourceContext?: string
  ): Quiz {
    return this.service.generateQuiz(topic, difficulty, questionCount, sourceContext);
  }

  /**
   * Generates spaced repetition flashcards
   */
  public createFlashcards(
    topic: string,
    category = 'General Learning',
    difficulty: QuestionDifficulty = 'medium'
  ): Flashcard[] {
    return this.service.generateFlashcards(topic, category, difficulty);
  }

  /**
   * Generates concept mind map architecture
   */
  public createMindMap(topic: string): MindMap {
    return this.service.generateMindMap(topic);
  }

  /**
   * Generates career or technical skill roadmap
   */
  public createRoadmap(targetGoal: string): LearningRoadmap {
    return this.service.generateRoadmap(targetGoal);
  }

  /**
   * Generates exam countdown study plan
   */
  public createExamPlan(examName: string, subjectName: string, daysRemaining = 7): ExamStudyPlan {
    return this.service.generateExamPlan(examName, subjectName, daysRemaining);
  }

  /**
   * Generates project-based learning plan
   */
  public createProjectPlan(projectTitle: string): ProjectLearningPlan {
    return this.service.generateProjectPlan(projectTitle);
  }
}
