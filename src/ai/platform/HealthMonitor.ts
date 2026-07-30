import { skillRegistry } from '../registry/SkillRegistry';
import { toolRegistry } from './ToolRegistry';

export interface HealthStatusReport {
  timestamp: number;
  overallStatus: 'nominal' | 'degraded' | 'critical';
  systemMemoryUsageMb: number;
  services: {
    providers: { id: string; status: 'online' | 'degraded' | 'offline'; latencyMs: number }[];
    skills: { id: string; status: 'healthy' | 'degraded' | 'offline' }[];
    tools: { id: string; status: 'nominal' | 'failing'; failureRate: number }[];
  };
}

export class HealthMonitor {
  private static instance: HealthMonitor;

  private constructor() {}

  public static getInstance(): HealthMonitor {
    if (!HealthMonitor.instance) {
      HealthMonitor.instance = new HealthMonitor();
    }
    return HealthMonitor.instance;
  }

  /**
   * Evaluates and compiles comprehensive system diagnostic statuses
   */
  public compileReport(): HealthStatusReport {
    // Collect skill statuses
    const skills = skillRegistry.getAllSkills().map((s) => ({
      id: s.id,
      status: ((s as any).metadata?.healthStatus as any) || 'healthy',
    }));

    // Collect tool statuses
    const tools = toolRegistry.getAllTools().map((t) => {
      const exec = t.metrics?.executionCount || 0;
      const fail = t.metrics?.failureCount || 0;
      const rate = exec > 0 ? (fail / exec) * 100 : 0;

      return {
        id: t.id,
        status: (rate > 20 ? 'failing' : 'nominal') as 'nominal' | 'failing',
        failureRate: rate,
      };
    });

    // Simulated provider diagnostics
    const providers = [
      { id: 'gemini', status: 'online' as const, latencyMs: 310 },
      { id: 'openai', status: 'online' as const, latencyMs: 450 },
      { id: 'claude', status: 'online' as const, latencyMs: 520 },
      { id: 'ollama', status: 'offline' as const, latencyMs: 0 },
    ];

    // Determine overall status
    let overallStatus: HealthStatusReport['overallStatus'] = 'nominal';
    const isMajorOffline = providers.find((p) => p.id === 'gemini')?.status === 'offline';
    const totalFailingTools = tools.filter((t) => t.status === 'failing').length;

    if (isMajorOffline) {
      overallStatus = 'critical';
    } else if (totalFailingTools > 1 || skills.find((s) => s.status === 'offline')) {
      overallStatus = 'degraded';
    }

    // Measure memory usage
    let memoryUsage = 22.4; // typical fallback default in MBs
    if (typeof window !== 'undefined' && (window.performance as any)?.memory) {
      memoryUsage = Math.round((window.performance as any).memory.usedJSHeapSize / (1024 * 1024));
    }

    return {
      timestamp: Date.now(),
      overallStatus,
      systemMemoryUsageMb: memoryUsage,
      services: {
        providers,
        skills,
        tools,
      },
    };
  }
}

export const healthMonitor = HealthMonitor.getInstance();
export const performanceProfiler = {
  profileExecution(tag: string, durationMs: number): void {
    console.debug(`[Profiler] [${tag}] Execution completed in ${durationMs}ms.`);
  }
};
