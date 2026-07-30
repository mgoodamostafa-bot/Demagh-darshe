import { ExamStudyPlan, KnowledgeResource, LearningRoadmap, ProjectLearningPlan } from './types';

export class LearningPathGenerator {
  /**
   * Generates a full career/skill Learning Roadmap (e.g., "Full Stack Developer", "AI Engineer")
   */
  public generateRoadmap(targetGoal: string): LearningRoadmap {
    const isFullStack = /full stack|web dev|frontend|backend/i.test(targetGoal);
    const isERP = /erp|enterprise|system/i.test(targetGoal);

    const goalTitle = targetGoal.trim().charAt(0).toUpperCase() + targetGoal.trim().slice(1);

    const milestones = [
      {
        id: 'ms_1',
        weekRange: 'Weeks 1 - 3',
        title: 'Foundational Core & Syntax Mastery',
        description: 'Master core programming fundamentals, type safety, version control, and initial project setup.',
        topics: ['HTML5 & CSS3 Flex/Grid', 'Modern JavaScript (ES6+) & TypeScript', 'Git & GitHub Workflows'],
        keyProjects: ['Personal Portfolio Site', 'Task Management App'],
        recommendedResources: [
          {
            id: 'r_ms1_1',
            title: 'MDN Web Docs: JavaScript Fundamentals',
            url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript',
            type: 'official_docs' as const,
            provider: 'mdn' as const,
            description: 'Official Mozilla guide to modern JS.',
            difficulty: 'beginner' as const,
            isOfficial: true,
            isVerified: true,
            whyRecommended: 'Gold standard documentation.',
          }
        ],
      },
      {
        id: 'ms_2',
        weekRange: 'Weeks 4 - 7',
        title: 'Frontend Architecture & Frameworks',
        description: 'Build complex reactive component layouts with state management, routing, and styling frameworks.',
        topics: ['React.js Hooks & Context API', 'Tailwind CSS Layout Systems', 'Vite & Build Optimization'],
        keyProjects: ['E-Commerce Dashboard', 'Real-time Interactive Kanban Board'],
        recommendedResources: [
          {
            id: 'r_ms2_1',
            title: 'React Official Documentation',
            url: 'https://react.dev/learn',
            type: 'official_docs' as const,
            provider: 'react_docs' as const,
            description: 'Official React guide to hooks and state.',
            difficulty: 'beginner' as const,
            isOfficial: true,
            isVerified: true,
            whyRecommended: 'Official React docs.',
          }
        ],
      },
      {
        id: 'ms_3',
        weekRange: 'Weeks 8 - 11',
        title: 'Backend Systems, Databases & APIs',
        description: 'Develop secure REST & GraphQL APIs, manage database schemas, authentication, and server actions.',
        topics: ['Node.js & Express / ASP.NET Core', 'SQL Databases (PostgreSQL / SQLite)', 'Authentication & OAuth2'],
        keyProjects: ['Full-Stack SaaS Platform with Authentication', 'REST API Engine'],
        recommendedResources: [],
      },
      {
        id: 'ms_4',
        weekRange: 'Weeks 12 - 14',
        title: 'DevOps, Testing & Production Deployment',
        description: 'Containerize applications, implement automated CI/CD pipelines, and deploy to cloud platforms.',
        topics: ['Docker & Containerization', 'Cloud Deployment (Vercel / Cloud Run)', 'Unit & Integration Testing'],
        keyProjects: ['Production ERP / OS App with Automated Deployment'],
        recommendedResources: [],
      }
    ];

    const weeklyPlan = [
      {
        week: 1,
        focusTopic: 'HTML, CSS & Git Workflow',
        dailyTasks: [
          'Day 1: Learn semantic HTML tags and CSS Flexbox layout',
          'Day 2: Master CSS Grid and responsive breakpoint design',
          'Day 3: Practice Git init, commits, branching, and GitHub PRs',
          'Day 4: Build a clean responsive single-page resume',
          'Day 5: Review week 1 concepts and take a quiz',
        ],
      },
      {
        week: 2,
        focusTopic: 'JavaScript Fundamentals & Async Programming',
        dailyTasks: [
          'Day 1: Variables, closure, scope, array methods (map, filter, reduce)',
          'Day 2: Promises, async/await, and Fetch API integrations',
          'Day 3: DOM manipulation and event delegation',
          'Day 4: Build a weather dashboard fetching live weather API',
          'Day 5: Flashcard review session',
        ],
      },
      {
        week: 3,
        focusTopic: 'TypeScript & Type Safety',
        dailyTasks: [
          'Day 1: Interfaces, types, generics, and union types',
          'Day 2: Configuring tsconfig.json and strict mode',
          'Day 3: Migrating JS scripts to TypeScript safely',
          'Day 4: Solving 5 TypeScript coding challenges',
          'Day 5: Weekly roadmap milestone check-in',
        ],
      }
    ];

    return {
      id: `roadmap_${Date.now()}`,
      targetGoal: goalTitle,
      totalEstimatedWeeks: 14,
      summary: `Complete 14-week structured curriculum to transform into a high-caliber ${goalTitle}. Includes hands-on projects, books, videos, and daily task schedules.`,
      milestones,
      weeklyPlan,
      recommendedProjects: [
        'Full Stack SaaS App with Real-time Database',
        'Personal Operating System / Productivity Dashboard',
        'Enterprise ERP Module (Inventory + Billing)',
      ],
    };
  }

  /**
   * Generates an Exam Mode study plan (e.g. "My exam is in 7 days")
   */
  public generateExamPlan(examName: string, subjectName: string, daysRemaining = 7): ExamStudyPlan {
    const cleanExam = examName.trim();
    const cleanSubject = subjectName.trim();

    const days = Math.max(1, Math.min(30, daysRemaining));

    const dailyPlan = [];

    for (let day = 1; day <= days; day++) {
      let practiceType: 'theory_review' | 'mock_questions' | 'deep_dive' | 'final_revision' = 'theory_review';
      let focusSessionMinutes = 60;

      if (day === 1) {
        practiceType = 'theory_review';
        focusSessionMinutes = 60;
      } else if (day === days) {
        practiceType = 'final_revision';
        focusSessionMinutes = 45;
      } else if (day % 2 === 0) {
        practiceType = 'mock_questions';
        focusSessionMinutes = 90;
      } else {
        practiceType = 'deep_dive';
        focusSessionMinutes = 75;
      }

      dailyPlan.push({
        dayNumber: day,
        dateStr: `Day ${day} (${days - day + 1} days until exam)`,
        focusTopics: [
          `Topic ${day}: Key formulas, definitions, and theorems in ${cleanSubject}`,
          `Practice set ${day}: Solving 10 past exam questions`,
        ],
        practiceType,
        focusSessionMinutes,
      });
    }

    return {
      id: `exam_plan_${Date.now()}`,
      examName: cleanExam,
      subjectName: cleanSubject,
      daysRemaining: days,
      dailyPlan,
      revisionNotesSummary: [
        `Summary 1: Prioritize high-weightage topics first.`,
        `Summary 2: Review flashcards every morning for 15 minutes.`,
        `Summary 3: Take 1 full mock exam 2 days before the actual exam date.`,
      ],
      mockExamPrompts: [
        `Mock Test 1: Multiple choice section (20 questions, 30 mins)`,
        `Mock Test 2: Problem-solving essay / coding questions (3 questions, 45 mins)`,
      ],
    };
  }

  /**
   * Generates a Project Learning Plan (e.g., "I want to build ERP")
   */
  public generateProjectPlan(projectTitle: string): ProjectLearningPlan {
    const cleanTitle = projectTitle.trim();

    return {
      id: `proj_plan_${Date.now()}`,
      projectTitle: cleanTitle,
      techStack: ['React + TypeScript', 'Tailwind CSS', 'Node.js / Express', 'PostgreSQL / SQLite'],
      estimatedHours: 40,
      learningSequence: [
        {
          step: 1,
          title: 'System Requirements & Database Schema Modeling',
          objective: 'Define entities, relationships, ER diagrams, and relational schema normalization.',
          topicsToMaster: ['Relational Database Normalization (3NF)', 'Entity Relationship Diagrams (ERD)'],
          resources: [],
        },
        {
          step: 2,
          title: 'Backend API Service & Authentication Layer',
          objective: 'Create secure REST endpoints, JWT auth middleware, and database access layer.',
          topicsToMaster: ['Express API Middleware', 'JWT Token Security', 'Database ORM/Querying'],
          resources: [],
        },
        {
          step: 3,
          title: 'Frontend UI Dashboard & State Management',
          objective: 'Build responsive UI components, forms, validation, and real-time data sync.',
          topicsToMaster: ['React State & Context', 'Tailwind Component Design', 'Form Validation'],
          resources: [],
        },
        {
          step: 4,
          title: 'Testing, Hardening & Deployment',
          objective: 'Write integration tests, fix security vulnerabilities, and launch live on Cloud Run/Vercel.',
          topicsToMaster: ['End-to-End Testing', 'Security Headers', 'Containerization with Docker'],
          resources: [],
        },
      ],
    };
  }
}
