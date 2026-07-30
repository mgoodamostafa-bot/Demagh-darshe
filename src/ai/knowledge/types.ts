/**
 * Knowledge & Learning Engine Types for Demagh Darsh
 */

export type ExplanationMode = 'beginner' | 'intermediate' | 'advanced';
export type ExplanationStyle = 'standard' | 'feynman' | 'step_by_step';

export type ResourceType = 
  | 'youtube' 
  | 'official_docs' 
  | 'github' 
  | 'free_course' 
  | 'book' 
  | 'paper' 
  | 'wikipedia' 
  | 'stackoverflow' 
  | 'other';

export type KnowledgeProviderId = 
  | 'youtube'
  | 'official_docs'
  | 'github'
  | 'google_search'
  | 'wikipedia'
  | 'google_books'
  | 'open_library'
  | 'free_courses'
  | 'research_papers'
  | 'stackoverflow'
  | 'mdn'
  | 'microsoft_learn'
  | 'python_docs'
  | 'react_docs'
  | 'nextjs_docs'
  | 'nodejs_docs'
  | 'aspnet_docs'
  | 'firebase_docs'
  | 'supabase_docs'
  | 'future_providers';

export interface KnowledgeResource {
  id: string;
  title: string;
  url: string;
  type: ResourceType;
  provider: KnowledgeProviderId;
  description: string;
  authorChannel?: string;
  rating?: number; // 0 - 5
  reviewCount?: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced' | 'all_levels';
  isOfficial: boolean;
  isVerified: boolean;
  license?: string;
  thumbnailUrl?: string;
  duration?: string; // e.g. "12:45" or "4 hours"
  stars?: number; // for GitHub
  publishedYear?: number | string;
  whyRecommended: string;
  estimatedHours?: number;
}

export interface SearchQuery {
  query: string;
  topic?: string;
  category?: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced' | 'all_levels';
  providers?: KnowledgeProviderId[];
  limit?: number;
}

export interface RankingMetrics {
  officialityWeight: number;
  communityRating: number;
  universityVerification: number;
  freshness: number;
  licensePurity: number;
  totalScore: number;
}

export interface CodeExample {
  language: string;
  title?: string;
  code: string;
  description: string;
}

export interface FollowUpSuggestion {
  id: string;
  title: string;
  type: 'next_topic' | 'related_concept' | 'exercise' | 'project' | 'video' | 'documentation';
  actionPrompt: string;
}

export interface ExplanationResponse {
  conceptTitle: string;
  mode: ExplanationMode;
  feynmanEnabled: boolean;
  stepByStepEnabled: boolean;
  summary: string;
  detailedExplanation: string;
  analogy?: string; // For Feynman mode
  steps?: { stepNumber: number; title: string; content: string; difficulty: ExplanationMode }[];
  keyTakeaways: string[];
  codeExamples?: CodeExample[];
  recommendedResources: KnowledgeResource[];
  followUpSuggestions: FollowUpSuggestion[];
  confidenceScore: number; // 0 - 100
  estimatedLearningTimeMinutes: number;
}

/* --- Quizzes & Flashcards --- */

export type QuestionType = 'mcq' | 'true_false' | 'short_answer' | 'coding';
export type QuestionDifficulty = 'easy' | 'medium' | 'hard';

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  question: string;
  options?: string[]; // for MCQ
  correctAnswer: string;
  explanation: string;
  difficulty: QuestionDifficulty;
  codeSnippet?: string;
}

export interface Quiz {
  id: string;
  title: string;
  topic: string;
  difficulty: QuestionDifficulty;
  questions: QuizQuestion[];
  sourceContext?: string;
  createdAt: string;
}

export interface Flashcard {
  id: string;
  question: string;
  answer: string;
  hint?: string;
  category: string;
  difficulty: QuestionDifficulty;
  reviewSchedule: {
    intervalDays: number;
    easeFactor: number;
    repetitions: number;
    nextReviewDate: string;
  };
}

/* --- Mind Map --- */

export interface MindMapNode {
  id: string;
  title: string;
  description: string;
  childrenIds: string[];
  parentId: string | null;
  depth: number;
  resourceUrls?: string[];
  status: 'unlearned' | 'learning' | 'mastered';
}

export interface MindMap {
  id: string;
  topic: string;
  rootNodeId: string;
  nodes: Record<string, MindMapNode>;
  createdAt: string;
}

/* --- Learning Roadmaps & Exam Plans --- */

export interface RoadmapMilestone {
  id: string;
  weekRange: string;
  title: string;
  description: string;
  topics: string[];
  keyProjects: string[];
  recommendedResources: KnowledgeResource[];
  isCompleted?: boolean;
}

export interface RoadmapWeeklyTask {
  week: number;
  focusTopic: string;
  dailyTasks: string[];
}

export interface LearningRoadmap {
  id: string;
  targetGoal: string; // e.g. "Full Stack Developer", "ERP Builder"
  totalEstimatedWeeks: number;
  summary: string;
  milestones: RoadmapMilestone[];
  weeklyPlan: RoadmapWeeklyTask[];
  recommendedBooks?: KnowledgeResource[];
  recommendedCourses?: KnowledgeResource[];
  recommendedProjects?: string[];
}

export interface ExamDailyPlan {
  dayNumber: number;
  dateStr?: string;
  focusTopics: string[];
  practiceType: 'theory_review' | 'mock_questions' | 'deep_dive' | 'final_revision';
  focusSessionMinutes: number;
}

export interface ExamStudyPlan {
  id: string;
  examName: string;
  subjectName: string;
  daysRemaining: number;
  dailyPlan: ExamDailyPlan[];
  revisionNotesSummary: string[];
  mockExamPrompts: string[];
}

export interface ProjectLearningSequence {
  step: number;
  title: string;
  objective: string;
  topicsToMaster: string[];
  resources: KnowledgeResource[];
}

export interface ProjectLearningPlan {
  id: string;
  projectTitle: string;
  techStack: string[];
  estimatedHours: number;
  learningSequence: ProjectLearningSequence[];
}

/* --- Demagh Darsh OS Context --- */

export interface UserOSContext {
  currentSubject?: string;
  currentProject?: string;
  currentExam?: string;
  currentTask?: string;
  language: 'en' | 'ar';
  focusStats?: {
    totalHours: number;
    completedSessions: number;
    currentStreakDays: number;
  };
  studentLevel?: 'beginner' | 'intermediate' | 'advanced';
}
