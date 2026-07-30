import { contextBuilder } from '../context/ContextBuilder';
import { skillRouter } from './SkillRouter';
import { executionPlanner } from '../planning/ExecutionPlanner';
import { skillRegistry } from '../registry/SkillRegistry';
import { SkillPipeline } from '../execution/SkillPipeline';
import { memorySystem } from '../memory/MemorySystem';
import { aiEngine } from '../core/AIEngine';
import { SkillContext, SkillResult } from '../shared/types';

export interface OrchestratorRequest {
  prompt: string;
  extraMeta?: Record<string, any>;
  onChunk?: (chunk: string) => void;
  signal?: AbortSignal;
}

export interface OrchestratorResponse {
  executionId: string;
  intent: string;
  output: string;
  skillResults: Record<string, SkillResult>;
  executionTimeMs: number;
}

export class AIOrchestrator {
  private static instance: AIOrchestrator;

  private constructor() {}

  public static getInstance(): AIOrchestrator {
    if (!AIOrchestrator.instance) {
      AIOrchestrator.instance = new AIOrchestrator();
    }
    return AIOrchestrator.instance;
  }

  public async execute(req: OrchestratorRequest): Promise<OrchestratorResponse> {
    const startTime = Date.now();
    const executionId = `exec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

    // 1. Build Smart Context
    const appData = contextBuilder.buildContext(req.extraMeta);
    const context: SkillContext = {
      executionId,
      userPrompt: req.prompt,
      appData,
      onChunk: req.onChunk,
      signal: req.signal,
    };

    // 2. Intent Detection & Skill Routing
    const { intent, selectedSkills } = skillRouter.routeRequest(context);
    context.intent = intent;

    // 3. Execution Plan & Dependency Resolution
    const availableSkillsMap = skillRegistry.getSkillsMap();
    const plan = executionPlanner.createPlan(
      intent,
      selectedSkills.map((s) => s.id),
      availableSkillsMap,
      context
    );

    // 4. Pipeline Execution
    const pipeline = new SkillPipeline(plan.pipelineConfig);
    const skillResults = await pipeline.execute(context);

    // 5. Aggregate Outputs or Stream via Core AI Engine
    let combinedOutput = '';
    const outputParts: string[] = [];

    for (const [skillId, result] of Object.entries(skillResults)) {
      if (result.success && result.output) {
        outputParts.push(result.output);
      }
    }

    if (outputParts.length > 0) {
      combinedOutput = outputParts.join('\n\n');
    } else {
      // Fallback: Use Core AI Engine with Full Smart Context
      const formattedContext = contextBuilder.formatPromptContext(appData);
      const memoryContext = memorySystem.formatMemoryPrompt();
      const systemInstruction = `أنت العقل الاصطناعي الموحد والذكي لمنظومة Demagh Darsh Personal OS.\nأنت تعامل المستخدم بأسلوب فائق الجودة والذكاء، وتملك قدرة مباشرة على تنظيم المذاكرة والمهام والملاحظات.\n${formattedContext}${memoryContext}`;

      if (req.onChunk) {
        const aiRes = await aiEngine.executeStream(
          {
            prompt: req.prompt,
            systemInstruction,
          },
          req.onChunk,
          appData
        );
        combinedOutput = aiRes.text || '';
      } else {
        const aiRes = await aiEngine.execute(
          {
            prompt: req.prompt,
            systemInstruction,
          },
          appData
        );
        combinedOutput = aiRes.text || '';
      }
    }

    // 6. Record interaction in AI Long-Term Memory if valuable
    if (req.prompt.length > 15) {
      memorySystem.addMemory(`user_interaction_${Date.now()}`, `User asked: ${req.prompt.substring(0, 60)}...`, 'interaction');
    }

    return {
      executionId,
      intent,
      output: combinedOutput,
      skillResults,
      executionTimeMs: Date.now() - startTime,
    };
  }
}

export const aiOrchestrator = AIOrchestrator.getInstance();
