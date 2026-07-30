import { CapabilityType } from './CapabilityRegistry';

export interface PlannedStep {
  id: string;
  type: 'skill' | 'tool';
  targetId: string;
  capabilities: CapabilityType[];
  params: Record<string, any>;
  status: 'pending' | 'running' | 'completed' | 'failed';
}

export interface ExecutionPlan {
  id: string;
  goal: string;
  steps: PlannedStep[];
  estimatedCostUsd: number;
  estimatedTimeMs: number;
}

export class SkillPlanner {
  private static instance: SkillPlanner;

  private constructor() {}

  public static getInstance(): SkillPlanner {
    if (!SkillPlanner.instance) {
      SkillPlanner.instance = new SkillPlanner();
    }
    return SkillPlanner.instance;
  }

  /**
   * Plans a complex, multi-step pipeline for executing a broad user intent
   */
  public plan(prompt: string): ExecutionPlan {
    const text = prompt.toLowerCase();
    const steps: PlannedStep[] = [];

    // Scenario A: Learning something new / Subject mastery (e.g. "master React")
    if (text.includes('learn') || text.includes('master') || text.includes('تعلم') || text.includes('أتقن') || text.includes('دراسة')) {
      const subject = text.includes('react') ? 'React JS' : 'مادة جديدة';
      
      steps.push({
        id: 'step_1_syllabus',
        type: 'skill',
        targetId: 'study_skill',
        capabilities: ['planning', 'learning'],
        params: { topic: subject, mode: 'syllabus' },
        status: 'pending',
      });

      steps.push({
        id: 'step_2_plan_tool',
        type: 'tool',
        targetId: 'create_study_plan',
        capabilities: ['projects'],
        params: {
          subjectName: subject,
          milestones: [
            'الأساسيات والمفاهيم الأولى (Basics)',
            'إدارة الحالة وخطاطات المكونات (State Management)',
            'بناء مشروع تطبيقي متكامل (Full App Project)',
          ],
        },
        status: 'pending',
      });

      steps.push({
        id: 'step_3_first_task',
        type: 'tool',
        targetId: 'create_task',
        capabilities: ['task_management'],
        params: {
          title: `مراجعة أول درس في مادة ${subject}`,
          priority: 'high',
        },
        status: 'pending',
      });
    }
    // Scenario B: Exam approaching (e.g. "exam in 5 days")
    else if (text.includes('exam') || text.includes('امتحان') || text.includes('كويز') || text.includes('اختبار')) {
      steps.push({
        id: 'step_1_syllabus',
        type: 'skill',
        targetId: 'study_skill',
        capabilities: ['exam_planning', 'revision'],
        params: { examContext: prompt, action: 'exam_readiness_plan' },
        status: 'pending',
      });

      steps.push({
        id: 'step_2_task',
        type: 'tool',
        targetId: 'create_task',
        capabilities: ['task_management'],
        params: {
          title: 'حل أسئلة امتحانات سابقة ونماذج تجريبية',
          priority: 'high',
        },
        status: 'pending',
      });

      steps.push({
        id: 'step_3_focus',
        type: 'tool',
        targetId: 'start_focus_session',
        capabilities: ['focus'],
        params: { durationMinutes: 45 },
        status: 'pending',
      });
    }
    // Standard / General planner fallback
    else {
      steps.push({
        id: 'step_1_general',
        type: 'skill',
        targetId: 'study_skill',
        capabilities: ['learning'],
        params: { prompt },
        status: 'pending',
      });
    }

    // Estimate execution and costing metrics
    const estimatedTimeMs = steps.reduce((sum, s) => sum + (s.type === 'skill' ? 1500 : 300), 0);
    const estimatedCostUsd = steps.reduce((sum, s) => sum + (s.type === 'skill' ? 0.00085 : 0.0), 0);

    return {
      id: `plan_${Date.now()}`,
      goal: prompt,
      steps,
      estimatedCostUsd,
      estimatedTimeMs,
    };
  }
}

export const skillPlanner = SkillPlanner.getInstance();
export const skillPipeline = {
  // Executor shim
  async executePlan(plan: ExecutionPlan, executeStepCallback: (step: PlannedStep) => Promise<any>): Promise<any[]> {
    const results = [];
    for (const step of plan.steps) {
      step.status = 'running';
      try {
        const res = await executeStepCallback(step);
        step.status = 'completed';
        results.push({ stepId: step.id, success: true, result: res });
      } catch (err: any) {
        step.status = 'failed';
        results.push({ stepId: step.id, success: false, error: err?.message });
      }
    }
    return results;
  }
};
