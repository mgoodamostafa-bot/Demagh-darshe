import { storageService } from '../../services/storage';

export interface ToolMetrics {
  executionCount: number;
  failureCount: number;
  avgDurationMs: number;
}

export interface ITool<P = any, R = any> {
  id: string;
  name: string;
  description: string;
  schema: Record<string, any>;
  permissions: string[];
  metrics: ToolMetrics;

  validate(params: P): boolean;
  execute(params: P, context?: any): Promise<R>;
  rollback?(params: P, context?: any): Promise<void>;
}

// 1. Task Creation Tool
export class CreateTaskTool implements ITool {
  id = 'create_task';
  name = 'Create Task Tool';
  description = 'Adds a new task to the user’s to-do list with a given title, priority, status, and due date.';
  permissions = ['write:tasks'];
  metrics = { executionCount: 0, failureCount: 0, avgDurationMs: 0 };
  schema = {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'The title of the task.' },
      priority: { type: 'string', enum: ['low', 'medium', 'high'], description: 'Task priority tier.' },
      dueDate: { type: 'string', format: 'date', description: 'Expected completion date.' },
      subjectId: { type: 'string', description: 'Optional subject reference ID.' },
    },
    required: ['title'],
  };

  validate(params: any): boolean {
    return typeof params?.title === 'string' && params.title.trim().length > 0;
  }

  async execute(params: any): Promise<any> {
    const task = {
      id: `task_${Date.now()}`,
      title: params.title.trim(),
      priority: (params.priority || 'medium') as any,
      status: 'planned' as const,
      dueDate: params.dueDate || new Date().toISOString().split('T')[0],
      subjectId: params.subjectId || undefined,
      tags: [],
      subtasks: [],
    };
    storageService.addTask(task);
    return { success: true, task };
  }

  async rollback(params: any, context?: any): Promise<void> {
    const tasks = storageService.getTasks();
    const created = tasks.find((t) => t.title === params.title);
    if (created) {
      storageService.deleteTask ? storageService.deleteTask(created.id) : null;
    }
  }
}

// 2. Start Focus Session Tool
export class StartFocusSessionTool implements ITool {
  id = 'start_focus_session';
  name = 'Start Focus Session';
  description = 'Triggers a Pomodoro productivity session with set duration.';
  permissions = ['write:focus'];
  metrics = { executionCount: 0, failureCount: 0, avgDurationMs: 0 };
  schema = {
    type: 'object',
    properties: {
      durationMinutes: { type: 'number', minimum: 5, maximum: 120, description: 'Duration of focus block.' },
    },
    required: ['durationMinutes'],
  };

  validate(params: any): boolean {
    return typeof params?.durationMinutes === 'number' && params.durationMinutes > 0;
  }

  async execute(params: any): Promise<any> {
    const session = storageService.logFocusSession ? storageService.logFocusSession({
      type: 'pomodoro',
      durationMinutes: params.durationMinutes,
      actualMinutes: params.durationMinutes,
      completed: true,
      xpEarned: params.durationMinutes * 2,
    }) : null;
    return { success: true, session, message: `Started ${params.durationMinutes} minutes focus block.` };
  }
}

// 3. Save Note Tool (Second Brain)
export class SaveNoteTool implements ITool {
  id = 'save_note';
  name = 'Save Brain Note';
  description = 'Creates or updates a note inside the user’s Second Brain context.';
  permissions = ['write:notes'];
  metrics = { executionCount: 0, failureCount: 0, avgDurationMs: 0 };
  schema = {
    type: 'object',
    properties: {
      title: { type: 'string', description: 'Headline of the concept note.' },
      content: { type: 'string', description: 'Rich markdown body content of the note.' },
      tags: { type: 'array', items: { type: 'string' }, description: 'Categorization tags.' },
    },
    required: ['title', 'content'],
  };

  validate(params: any): boolean {
    return (
      typeof params?.title === 'string' &&
      params.title.trim().length > 0 &&
      typeof params?.content === 'string'
    );
  }

  async execute(params: any): Promise<any> {
    const note = {
      title: params.title.trim(),
      content: params.content,
      tags: params.tags || [],
    };
    const saved = storageService.saveNote ? storageService.saveNote(note) : null;
    return { success: true, note: saved };
  }
}

// 4. Generate Study Plan Tool
export class CreateStudyPlanTool implements ITool {
  id = 'create_study_plan';
  name = 'Create Study Plan';
  description = 'Builds an organized list of milestones to cover a specific subject.';
  permissions = ['write:projects'];
  metrics = { executionCount: 0, failureCount: 0, avgDurationMs: 0 };
  schema = {
    type: 'object',
    properties: {
      subjectName: { type: 'string', description: 'The subject or topic name.' },
      milestones: { type: 'array', items: { type: 'string' }, description: 'List of milestones to finish.' },
    },
    required: ['subjectName', 'milestones'],
  };

  validate(params: any): boolean {
    return (
      typeof params?.subjectName === 'string' &&
      params.subjectName.trim().length > 0 &&
      Array.isArray(params?.milestones)
    );
  }

  async execute(params: any): Promise<any> {
    const project = storageService.createProject ? storageService.createProject({
      name: `دراسة: ${params.subjectName}`,
      description: `خطة دراسية ذكية لتغطية مادة ${params.subjectName}`,
      status: 'active',
      color: '#4F46E5',
    }) : null;

    // Save milestones as sub-tasks linked to this project
    if (storageService.addTask && project) {
      for (let i = 0; i < params.milestones.length; i++) {
        storageService.addTask({
          id: `task_milestone_${Date.now()}_${i}`,
          title: params.milestones[i],
          priority: 'high',
          status: 'planned',
          dueDate: new Date(Date.now() + i * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          projectId: project.id,
          tags: [],
          subtasks: [],
        });
      }
    }

    return { success: true, project, milestonesCount: params.milestones.length };
  }
}

// 5. Generate Mind Map Tool
export class GenerateMindMapTool implements ITool {
  id = 'generate_mind_map';
  name = 'Generate Mind Map';
  description = 'Generates hierarchical node data representing structural connections of ideas.';
  permissions = ['read:notes'];
  metrics = { executionCount: 0, failureCount: 0, avgDurationMs: 0 };
  schema = {
    type: 'object',
    properties: {
      topic: { type: 'string', description: 'Central theme of the mind map.' },
      depth: { type: 'number', minimum: 1, maximum: 3, description: 'Level of depth for branches.' },
    },
    required: ['topic'],
  };

  validate(params: any): boolean {
    return typeof params?.topic === 'string' && params.topic.trim().length > 0;
  }

  async execute(params: any): Promise<any> {
    // Generate hierarchical mind-map branches
    const map = {
      id: `map_${Date.now()}`,
      centralNode: params.topic,
      branches: [
        { name: 'المفهوم الأساسي (Core)', description: `مقدمة حول ${params.topic}` },
        { name: 'التطبيقات العملية (Applications)', description: `الفوائد العملية لـ ${params.topic}` },
        { name: 'التلخيص (Summary)', description: `أهم الخلاصات والأفكار` },
      ],
    };
    return { success: true, mindMap: map };
  }
}

// 6. Productivity Analyzer Tool
export class AnalyzeProductivityTool implements ITool {
  id = 'analyze_productivity';
  name = 'Productivity Analyzer';
  description = 'Gathers metrics on tasks completion, session loops, and academic progress.';
  permissions = ['read:analytics'];
  metrics = { executionCount: 0, failureCount: 0, avgDurationMs: 0 };
  schema = { type: 'object', properties: {} };

  validate(): boolean { return true; }

  async execute(): Promise<any> {
    const tasks = storageService.getTasks();
    const sessions = storageService.getFocusSessions ? storageService.getFocusSessions() : [];
    const subjects = storageService.getSubjects();

    const completed = tasks.filter((t) => t.status === 'completed').length;
    const focusMinutes = sessions.reduce((acc: number, s: any) => acc + (s.durationMinutes || 0), 0);

    return {
      success: true,
      analysis: {
        totalTasks: tasks.length,
        completedTasks: completed,
        completionRate: tasks.length > 0 ? (completed / tasks.length) * 100 : 0,
        subjectsCount: subjects.length,
        totalFocusMinutes: focusMinutes,
        productivityScore: Math.min(100, Math.round((completed * 10) + (focusMinutes / 10))),
      },
    };
  }
}

// Tool Registry singleton
export class ToolRegistry {
  private static instance: ToolRegistry;
  private tools = new Map<string, ITool>();

  private constructor() {
    this.registerDefaultTools();
  }

  public static getInstance(): ToolRegistry {
    if (!ToolRegistry.instance) {
      ToolRegistry.instance = new ToolRegistry();
    }
    return ToolRegistry.instance;
  }

  private registerDefaultTools() {
    this.registerTool(new CreateTaskTool());
    this.registerTool(new StartFocusSessionTool());
    this.registerTool(new SaveNoteTool());
    this.registerTool(new CreateStudyPlanTool());
    this.registerTool(new GenerateMindMapTool());
    this.registerTool(new AnalyzeProductivityTool());
  }

  public registerTool(tool: ITool): void {
    this.tools.set(tool.id, tool);
  }

  public getTool(id: string): ITool | undefined {
    return this.tools.get(id);
  }

  public getAllTools(): ITool[] {
    return Array.from(this.tools.values());
  }
}

export const toolRegistry = ToolRegistry.getInstance();
export const toolExecutor = {
  async executeTool(toolId: string, params: any, context?: any): Promise<any> {
    const tool = toolRegistry.getTool(toolId);
    if (!tool) throw new Error(`Tool ${toolId} not found in Platform Registry.`);
    
    const startTime = Date.now();
    tool.metrics.executionCount++;

    try {
      if (!tool.validate(params)) {
        throw new Error(`Validation failed for Tool call parameters: ${JSON.stringify(params)}`);
      }
      const result = await tool.execute(params, context);
      const duration = Date.now() - startTime;
      tool.metrics.avgDurationMs = (tool.metrics.avgDurationMs * (tool.metrics.executionCount - 1) + duration) / tool.metrics.executionCount;
      return result;
    } catch (e: any) {
      tool.metrics.failureCount++;
      throw e;
    }
  },
};
export const toolValidator = {
  validate(toolId: string, params: any): boolean {
    const tool = toolRegistry.getTool(toolId);
    return tool ? tool.validate(params) : false;
  }
};
export const toolPermissionManager = {
  hasPermission(toolId: string, userPermissions: string[]): boolean {
    const tool = toolRegistry.getTool(toolId);
    if (!tool) return false;
    return tool.permissions.every((p) => userPermissions.includes(p) || userPermissions.includes('*') || userPermissions.includes('write'));
  }
};
