export interface DetectedIntent {
  intent: string;
  confidence: number;
  recommendedSkillIds: string[];
  extractedEntities: Record<string, any>;
}

export class IntentDetector {
  private static instance: IntentDetector;

  private constructor() {}

  public static getInstance(): IntentDetector {
    if (!IntentDetector.instance) {
      IntentDetector.instance = new IntentDetector();
    }
    return IntentDetector.instance;
  }

  public detectIntent(prompt: string, contextModule?: string): DetectedIntent {
    const text = prompt.toLowerCase();
    const recommendedSkillIds: string[] = [];
    let intent = 'general_query';
    let confidence = 0.7;

    // Academic / Study / Exams
    if (text.includes('امتحان') || text.includes('اختبار') || text.includes('exam') || text.includes('quiz') || text.includes('كويز')) {
      intent = 'academic_exam_help';
      confidence = 0.9;
      recommendedSkillIds.push('study_skill', 'quiz_skill', 'flashcard_skill', 'exam_skill');
    }

    if (text.includes('دراسة') || text.includes('ذاكر') || text.includes('مادة') || text.includes('subject') || text.includes('study')) {
      intent = 'study_planning';
      confidence = 0.88;
      recommendedSkillIds.push('study_skill', 'planning_skill', 'revision_skill');
    }

    // Tasks & Projects
    if (text.includes('مهمة') || text.includes('مهام') || text.includes('task') || text.includes('todo')) {
      intent = 'task_management';
      confidence = 0.9;
      recommendedSkillIds.push('task_skill', 'planning_skill');
    }

    if (text.includes('مشروع') || text.includes('project')) {
      intent = 'project_management';
      confidence = 0.9;
      recommendedSkillIds.push('project_skill', 'task_skill', 'planning_skill');
    }

    // Second Brain & Notes
    if (text.includes('ملاحظة') || text.includes('note') || text.includes('عقل ثاني') || text.includes('second brain') || text.includes('فكرة')) {
      intent = 'knowledge_capture';
      confidence = 0.92;
      recommendedSkillIds.push('second_brain_skill', 'notes_skill', 'knowledge_skill');
    }

    // Summarization & Translation
    if (text.includes('لخص') || text.includes('ملخص') || text.includes('summarize') || text.includes('summary')) {
      intent = 'summarization';
      confidence = 0.95;
      recommendedSkillIds.push('summarization_skill', 'writing_skill');
    }

    if (text.includes('ترجم') || text.includes('ترجمة') || text.includes('translate')) {
      intent = 'translation';
      confidence = 0.95;
      recommendedSkillIds.push('translation_skill');
    }

    // Focus & Productivity
    if (text.includes('تركيز') || text.includes('focus') || text.includes('pomodoro') || text.includes('بومودورو')) {
      intent = 'focus_session';
      confidence = 0.9;
      recommendedSkillIds.push('focus_skill', 'analytics_skill');
    }

    // Coding & Technical
    if (text.includes('كود') || text.includes('برمجة') || text.includes('code') || text.includes('function') || text.includes('bug')) {
      intent = 'coding_help';
      confidence = 0.85;
      recommendedSkillIds.push('coding_skill', 'debug_skill');
    }

    // Fallback based on module
    if (recommendedSkillIds.length === 0) {
      if (contextModule === 'tasks') recommendedSkillIds.push('task_skill');
      else if (contextModule === 'projects') recommendedSkillIds.push('project_skill');
      else if (contextModule === 'subjects') recommendedSkillIds.push('study_skill');
      else if (contextModule === 'brain') recommendedSkillIds.push('second_brain_skill');
      else if (contextModule === 'focus') recommendedSkillIds.push('focus_skill');
      else recommendedSkillIds.push('study_skill', 'task_skill', 'second_brain_skill');
    }

    return {
      intent,
      confidence,
      recommendedSkillIds: Array.from(new Set(recommendedSkillIds)),
      extractedEntities: {
        rawPrompt: prompt,
      },
    };
  }
}

export const intentDetector = IntentDetector.getInstance();
