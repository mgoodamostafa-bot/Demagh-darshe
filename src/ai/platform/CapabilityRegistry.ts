export type CapabilityType =
  | 'planning'
  | 'learning'
  | 'teaching'
  | 'research'
  | 'scheduling'
  | 'task_management'
  | 'projects'
  | 'goals'
  | 'notes'
  | 'knowledge'
  | 'search'
  | 'exam_planning'
  | 'revision'
  | 'focus'
  | 'analytics'
  | 'automation'
  | 'memory'
  | 'vision'
  | 'voice'
  | 'pdf'
  | 'ocr'
  | 'summarization'
  | 'translation'
  | 'flashcards'
  | 'quiz'
  | 'mind_maps'
  | 'notifications'
  | 'calendar'
  | 'email'
  | 'cloud'
  | 'future_capabilities';

export interface CapabilityInfo {
  id: CapabilityType;
  name: string;
  description: string;
  category: 'core' | 'cognitive' | 'utility' | 'integration' | 'experimental';
  status: 'active' | 'beta' | 'deprecated' | 'planned';
}

export class CapabilityRegistry {
  private static instance: CapabilityRegistry;
  private capabilities = new Map<CapabilityType, CapabilityInfo>();

  private constructor() {
    this.registerDefaultCapabilities();
  }

  public static getInstance(): CapabilityRegistry {
    if (!CapabilityRegistry.instance) {
      CapabilityRegistry.instance = new CapabilityRegistry();
    }
    return CapabilityRegistry.instance;
  }

  private registerDefaultCapabilities() {
    const defaults: CapabilityInfo[] = [
      { id: 'planning', name: 'Strategic Planning', description: 'Deconstruct goals into actionable items', category: 'cognitive', status: 'active' },
      { id: 'learning', name: 'Adaptive Learning', description: 'Personalized study and educational tracks', category: 'cognitive', status: 'active' },
      { id: 'teaching', name: 'Tutor Mentorship', description: 'Interactive guidance and teaching feedback', category: 'cognitive', status: 'active' },
      { id: 'research', name: 'Deep Web Research', description: 'Autonomous knowledge retrieval and synthesis', category: 'cognitive', status: 'beta' },
      { id: 'scheduling', name: 'Time Orchestration', description: 'Dynamic schedule and calendar optimization', category: 'core', status: 'active' },
      { id: 'task_management', name: 'Task Management', description: 'Create, structure, and prioritize daily tasks', category: 'core', status: 'active' },
      { id: 'projects', name: 'Project Workspace', description: 'Multi-tiered project and epic organizing', category: 'core', status: 'active' },
      { id: 'goals', name: 'Goal Setting', description: 'Long-term milestone tracking', category: 'core', status: 'active' },
      { id: 'notes', name: 'Second Brain Notes', description: 'Capturing, linking, and storing structured notes', category: 'core', status: 'active' },
      { id: 'knowledge', name: 'Knowledge Graphing', description: 'Semantic linking of notes, subjects, and concepts', category: 'cognitive', status: 'active' },
      { id: 'search', name: 'Hybrid Vector Search', description: 'Semantic search across local databases', category: 'core', status: 'active' },
      { id: 'exam_planning', name: 'Exam Readiness', description: 'Optimized timelines leading to exams', category: 'cognitive', status: 'active' },
      { id: 'revision', name: 'Smart Revision', description: 'Active recall and spaced repetition loops', category: 'cognitive', status: 'active' },
      { id: 'focus', name: 'Focus Dynamics', description: 'Productivity state tracking and focus sessions', category: 'core', status: 'active' },
      { id: 'analytics', name: 'Cognitive Analytics', description: 'Insight generation across habits and studies', category: 'cognitive', status: 'active' },
      { id: 'automation', name: 'Trigger Automations', description: 'Rule-based execution of platform triggers', category: 'utility', status: 'beta' },
      { id: 'memory', name: 'Episodic Memory', description: 'Continuous recording of preferences and user facts', category: 'core', status: 'active' },
      { id: 'vision', name: 'Multimodal Vision', description: 'Document interpretation and diagrams reading', category: 'cognitive', status: 'active' },
      { id: 'voice', name: 'Conversational Voice', description: 'Speech interaction and high-fidelity output', category: 'experimental', status: 'beta' },
      { id: 'pdf', name: 'Document Parser', description: 'Parsing and chunking academic PDF files', category: 'utility', status: 'active' },
      { id: 'ocr', name: 'Optical Character Recognition', description: 'Extracting text from photos or lecture slides', category: 'utility', status: 'active' },
      { id: 'summarization', name: 'Squeeze-to-Point Summarization', description: 'Boiling articles or chapters down to core bullet points', category: 'cognitive', status: 'active' },
      { id: 'translation', name: 'Bilingual Translation', description: 'Arabic/English context-preserving translation', category: 'cognitive', status: 'active' },
      { id: 'flashcards', name: 'Flashcard Slicing', description: 'Generating flashcards from notes or uploads', category: 'cognitive', status: 'active' },
      { id: 'quiz', name: 'Self-Testing engine', description: 'Interactive quizzes with feedback and scores', category: 'cognitive', status: 'active' },
      { id: 'mind_maps', name: 'Visual Mind Mapping', description: 'Generative nodes and hierarchies', category: 'cognitive', status: 'beta' },
      { id: 'notifications', name: 'System Alarms', description: 'Notification triggers across device frames', category: 'utility', status: 'active' },
      { id: 'calendar', name: 'Calendar Integration', description: 'Read/write bindings with platform calendar', category: 'integration', status: 'active' },
      { id: 'email', name: 'Email Assistant', description: 'Email drafting and smart mail categorization', category: 'integration', status: 'planned' },
      { id: 'cloud', name: 'Cloud Vault Syncing', description: 'Cloud backups and database migrations', category: 'integration', status: 'planned' },
    ];

    for (const cap of defaults) {
      this.capabilities.set(cap.id, cap);
    }
  }

  public registerCapability(info: CapabilityInfo): void {
    this.capabilities.set(info.id, info);
  }

  public getCapability(id: CapabilityType): CapabilityInfo | undefined {
    return this.capabilities.get(id);
  }

  public getAllCapabilities(): CapabilityInfo[] {
    return Array.from(this.capabilities.values());
  }

  public isCapabilityActive(id: CapabilityType): boolean {
    const cap = this.capabilities.get(id);
    return cap ? cap.status === 'active' || cap.status === 'beta' : false;
  }
}

export const capabilityRegistry = CapabilityRegistry.getInstance();
