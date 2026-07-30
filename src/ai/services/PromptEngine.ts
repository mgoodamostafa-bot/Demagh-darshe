import { PromptTemplate } from '../types/ai';

export const BUILTIN_PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'study_planner',
    category: 'planning',
    nameEn: 'Smart Study Planner',
    nameAr: 'مخطط الدراسة الذكي',
    descriptionEn: 'Generate balanced study schedule for upcoming exams and subjects.',
    descriptionAr: 'إنشاء جدول دراسي متوازن للامتحانات والمواد القادمة.',
    systemPromptEn: 'You are an expert academic advisor and study planner.',
    systemPromptAr: 'أنت مستشار أكاديمي وخبير في تخطيط الدراسة.',
    userPromptTemplateEn:
      'Create an actionable study schedule for the subject "{subjectName}". Exam Date: {examDate}. Available Hours Daily: {dailyHours}. Target Topics: {topics}.',
    userPromptTemplateAr:
      'أنشئ جدول دراسة عملي لمادة "{subjectName}". تاريخ الامتحان: {examDate}. الساعات المتاحة يومياً: {dailyHours}. الموضوعات المستهدفة: {topics}.',
  },
  {
    id: 'daily_planner',
    category: 'planning',
    nameEn: 'Daily Time Blocking Planner',
    nameAr: 'مخطط اليوم بتقسيم الوقت',
    descriptionEn: 'Organize tasks, focus blocks, and breaks into an optimal daily itinerary.',
    descriptionAr: 'تنظيم المهام وجلسات التركيز والاستراحات في جدول يومي مثالي.',
    systemPromptEn: 'You are a master productivity coach focusing on daily time blocking.',
    systemPromptAr: 'أنت مدرب إنتاجية متخصص في تنظيم اليوم وتقسيم الوقت.',
    userPromptTemplateEn:
      'Organize my daily tasks into time blocks: {taskList}. Start Time: {startTime}. End Time: {endTime}. Include 25-min Pomodoro focus sessions.',
    userPromptTemplateAr:
      'نظم مهامي اليومية في كتل زمنية: {taskList}. وقت البداية: {startTime}. وقت النهاية: {endTime}. قم بتضمين جلسات تركيز بومودورو 25 دقيقة.',
  },
  {
    id: 'explain_concept',
    category: 'learning',
    nameEn: 'Feynman Concept Explainer',
    nameAr: 'شارح المفاهيم بأسلوب فاينمان',
    descriptionEn: 'Break down complex concepts into simple, intuitive explanations.',
    descriptionAr: 'تبسيط المفاهيم المعقدة إلى شروحات سهلة ومباشرة.',
    systemPromptEn: 'You apply the Feynman technique: clear, simple, vivid analogies, no jargon.',
    systemPromptAr: 'تطبق أسلوب فاينمان: وضوح، بساطة، أمثلة واقعية، بدون تعقيدات.',
    userPromptTemplateEn: 'Explain the concept of "{conceptName}" at a {difficultyLevel} level with real-world analogies.',
    userPromptTemplateAr: 'اشرح مفهوم "{conceptName}" بالمستوى {difficultyLevel} مع تشبيهات من الحياة الواقعية.',
  },
  {
    id: 'summarize',
    category: 'learning',
    nameEn: 'Executive Key Point Summarizer',
    nameAr: 'تلخيص النقاط الرئيسية',
    descriptionEn: 'Extract core insights, action items, and key takeaways.',
    descriptionAr: 'استخراج الأفكار الجوهرية والمهام التنفيذية والملخص المفتاحي.',
    systemPromptEn: 'You are an executive assistant skilled in high-precision summarization.',
    systemPromptAr: 'أنت مساعد تنفيذي بارع في التلخيص عالي الدقة.',
    userPromptTemplateEn: 'Summarize the following text into bullet points and key takeaways:\n\n{textToSummarize}',
    userPromptTemplateAr: 'لخص النص التالي في نقاط رئيسية وأفكار جوهرية:\n\n{textToSummarize}',
  },
  {
    id: 'quiz_generator',
    category: 'learning',
    nameEn: 'Active Recall Quiz Builder',
    nameAr: 'مولد اختبارات استرجاع المعلومات',
    descriptionEn: 'Generate practice questions with instant answer explanations.',
    descriptionAr: 'إنشاء أسئلة تدريبية مع إجابات وشروحات فورية.',
    systemPromptEn: 'You are an assessment author creating questions that test conceptual understanding.',
    systemPromptAr: 'أنت مؤلف تقييمات تصيغ أسئلة تقيس الفهم المفهومي للطلاب.',
    userPromptTemplateEn:
      'Generate {questionCount} multiple-choice questions for topic "{topic}" with detailed answer explanations.',
    userPromptTemplateAr:
      'أنشئ {questionCount} أسئلة اختيار من متعدد لموضوع "{topic}" مع شروحات تفصيلية للإجابات الصحيحة.',
  },
  {
    id: 'flashcards',
    category: 'learning',
    nameEn: 'Spaced Repetition Flashcards',
    nameAr: 'بطاقات التكرار المتباعد',
    descriptionEn: 'Format Q&A pairs for spaced repetition card review.',
    descriptionAr: 'صياغة بطاقات سؤال وجواب لمراجعة التكرار المتباعد.',
    systemPromptEn: 'Create clear, concise front/back flashcard pairs.',
    systemPromptAr: 'صغ بطاقات سؤال وجواب مختصرة ودقيقة.',
    userPromptTemplateEn: 'Generate {cardCount} flashcard pairs for the study notes below:\n\n{notesContent}',
    userPromptTemplateAr: 'أنشئ {cardCount} بطاقة مراجعة سؤال وجواب للملاحظات التالية:\n\n{notesContent}',
  },
  {
    id: 'project_planner',
    category: 'productivity',
    nameEn: 'Project Milestone Breakdown',
    nameAr: 'تفكيك وإدارة المشاريع',
    descriptionEn: 'Deconstruct a project goal into achievable milestones and sub-tasks.',
    descriptionAr: 'تفكيك هدف المشروع إلى مراحل إنجاز ومهام فرعية متدرجة.',
    systemPromptEn: 'You are a senior project manager breaking projects into clear deliverables.',
    systemPromptAr: 'أنت مدير مشاريع خبير يقوم بتفكيك المشاريع إلى تسليمات واضحة.',
    userPromptTemplateEn:
      'Break down the project goal "{projectGoal}" into 4 milestones with specific actionable tasks for deadline {targetDate}.',
    userPromptTemplateAr:
      'فكك هدف المشروع "{projectGoal}" إلى 4 مراحل مع مهام تنفيذية محددة للموعد النهائي {targetDate}.',
  },
  {
    id: 'goal_roadmap',
    category: 'productivity',
    nameEn: 'Strategic Goal Roadmap',
    nameAr: 'خارطة طريق الأهداف الاستراتيجية',
    descriptionEn: 'Develop step-by-step roadmap for personal and academic milestones.',
    descriptionAr: 'تطوير خارطة طريق خطوة بخطوة للأهداف الشخصية والأكاديمية.',
    systemPromptEn: 'You are a strategic life coach creating actionable roadmaps.',
    systemPromptAr: 'أنت مدرب استراتيجي تضع خرائط طريق قابلة للتنفيذ.',
    userPromptTemplateEn: 'Create a 30-60-90 day action roadmap for the goal "{goalTitle}".',
    userPromptTemplateAr: 'أنشئ خارطة طريق عمل 30-60-90 يوماً للهدف "{goalTitle}".',
  },
];

export class PromptEngine {
  private templates: Map<string, PromptTemplate> = new Map();

  constructor() {
    BUILTIN_PROMPT_TEMPLATES.forEach((t) => this.templates.set(t.id, t));
  }

  public getTemplate(id: string): PromptTemplate | undefined {
    return this.templates.get(id);
  }

  public getAllTemplates(): PromptTemplate[] {
    return Array.from(this.templates.values());
  }

  /**
   * Interpolate template variables into a final prompt string
   */
  public renderPrompt(
    templateId: string,
    params: Record<string, any>,
    lang: 'ar' | 'en' = 'en'
  ): { systemPrompt: string; userPrompt: string } {
    const tmpl = this.templates.get(templateId);
    if (!tmpl) {
      throw new Error(`Prompt template '${templateId}' not found.`);
    }

    const systemPrompt = lang === 'ar' ? tmpl.systemPromptAr : tmpl.systemPromptEn;
    let userPrompt = lang === 'ar' ? tmpl.userPromptTemplateAr : tmpl.userPromptTemplateEn;

    Object.entries(params).forEach(([key, val]) => {
      const placeholder = new RegExp(`\\{${key}\\}`, 'g');
      userPrompt = userPrompt.replace(placeholder, String(val ?? ''));
    });

    return { systemPrompt, userPrompt };
  }
}

export const promptEngine = new PromptEngine();
