import { SkillContext, SkillResult } from '../shared/types';

export interface SandboxConfig {
  timeoutMs: number;
  memoryLimitMb: number;
}

export class SkillSandbox {
  private static defaultConfig: SandboxConfig = {
    timeoutMs: 15000,
    memoryLimitMb: 50,
  };

  /**
   * Run a skill execute function inside a safe sandbox wrapper
   */
  public static async executeSafe<T = any>(
    skillId: string,
    executeFn: () => Promise<SkillResult<T>>,
    config: Partial<SandboxConfig> = {}
  ): Promise<SkillResult<T>> {
    const finalConfig = { ...this.defaultConfig, ...config };
    const abortController = new AbortController();

    const timeoutPromise = new Promise<never>((_, reject) => {
      const id = setTimeout(() => {
        abortController.abort();
        reject(new Error(`[SkillSandbox] Timeout exceeded: Skill ${skillId} took longer than ${finalConfig.timeoutMs}ms.`));
      }, finalConfig.timeoutMs);

      // Clean up timer when aborted
      abortController.signal.addEventListener('abort', () => clearTimeout(id));
    });

    try {
      // Execute skill alongside timeout race
      const result = await Promise.race([
        executeFn(),
        timeoutPromise as Promise<SkillResult<T>>,
      ]);

      return result;
    } catch (err: any) {
      console.error(`[SkillSandbox] Caught exception during execution of Skill "${skillId}":`, err);

      return {
        success: false,
        skillId,
        error: `Sandbox execution failed: ${err?.message || 'Unknown runtime error'}`,
        message: 'The execution was terminated to protect host application thread.',
      };
    }
  }
}
