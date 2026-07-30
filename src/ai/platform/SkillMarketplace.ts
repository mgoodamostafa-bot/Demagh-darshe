import { SkillManifest } from './SkillManifest';
import { skillRegistry } from '../registry/SkillRegistry';

export interface MarketplaceSkill {
  manifest: SkillManifest;
  rating: number; // 0 - 5.0
  installs: number;
  priceUsd: number; // 0 for free
  digitalSignatureVerified: boolean;
}

export class SkillMarketplace {
  private static instance: SkillMarketplace;
  private catalog: Map<string, MarketplaceSkill> = new Map();
  private installedSkillIds: Set<string> = new Set(['study_skill', 'planning_skill', 'task_skill']);

  private constructor() {
    this.seedCatalog();
  }

  public static getInstance(): SkillMarketplace {
    if (!SkillMarketplace.instance) {
      SkillMarketplace.instance = new SkillMarketplace();
    }
    return SkillMarketplace.instance;
  }

  private seedCatalog() {
    // 1. YouTube Academic Search Skill
    this.catalog.set('youtube_skill', {
      manifest: {
        id: 'youtube_skill',
        name: 'YouTube Video Lectures Search',
        version: '1.2.0',
        author: 'Demagh Darsh Labs',
        description: 'Searches and indexes academic videos, study guides, and visual walkthroughs directly on YouTube.',
        category: 'academic',
        capabilities: ['search', 'learning'],
        requiredContext: ['subjects'],
        requiredPermissions: ['read:subjects', 'write:notes'],
        requiredModels: ['fast'],
        requiredProviders: ['gemini'],
        estimatedCost: 0,
        estimatedTokens: 300,
        supportsStreaming: false,
        supportsOffline: false,
        supportsVision: false,
        supportsVoice: false,
        supportsToolCalling: true,
        supportsAutomation: false,
        priority: 7,
        dependencies: [],
        healthStatus: 'healthy',
        digitalSignature: 'sig_yt_09x21',
      },
      rating: 4.8,
      installs: 1420,
      priceUsd: 0,
      digitalSignatureVerified: true,
    });

    // 2. Automated Smart Mind Mapper
    this.catalog.set('mindmap_skill', {
      manifest: {
        id: 'mindmap_skill',
        name: 'Auto-Mind Map Architect',
        version: '2.0.1',
        author: 'BrainySystems',
        description: 'Transforms unstructured academic notes into fully mapped interactive nodes and topological layouts.',
        category: 'brain',
        capabilities: ['mind_maps', 'knowledge'],
        requiredContext: ['notes'],
        requiredPermissions: ['read:notes', 'write:notes'],
        requiredModels: ['pro'],
        requiredProviders: ['gemini', 'claude'],
        estimatedCost: 1,
        estimatedTokens: 1200,
        supportsStreaming: true,
        supportsOffline: true,
        supportsVision: false,
        supportsVoice: false,
        supportsToolCalling: true,
        supportsAutomation: true,
        priority: 8,
        dependencies: [],
        healthStatus: 'healthy',
        digitalSignature: 'sig_mm_51c88',
      },
      rating: 4.9,
      installs: 890,
      priceUsd: 0,
      digitalSignatureVerified: true,
    });
  }

  public getCatalog(): MarketplaceSkill[] {
    return Array.from(this.catalog.values());
  }

  public getInstalledIds(): string[] {
    return Array.from(this.installedSkillIds);
  }

  /**
   * Verifies, validates, and registers a marketplace skill onto the platform (Installer Engine)
   */
  public installSkill(skillId: string): { success: boolean; error?: string } {
    const item = this.catalog.get(skillId);
    if (!item) return { success: false, error: 'Skill not found in Marketplace catalog.' };

    // Security scanning: verify signature
    if (!item.digitalSignatureVerified || !item.manifest.digitalSignature) {
      return { success: false, error: 'Signature Verification Failed: Unsigned skills cannot be loaded into safe sandbox.' };
    }

    // Dependency resolution
    for (const depId of item.manifest.dependencies) {
      if (!this.installedSkillIds.has(depId)) {
        return { success: false, error: `Unresolved Dependency: This skill requires "${depId}" to be installed first.` };
      }
    }

    this.installedSkillIds.add(skillId);
    return { success: true };
  }

  /**
   * Removes a skill from active list (Uninstall Engine)
   */
  public uninstallSkill(skillId: string): boolean {
    if (skillId === 'study_skill' || skillId === 'planning_skill' || skillId === 'task_skill') {
      return false; // Prevent removal of platform core skills
    }
    return this.installedSkillIds.delete(skillId);
  }

  /**
   * Updates skill version safely (Update Engine)
   */
  public updateSkill(skillId: string, targetVersion: string): { success: boolean; currentVersion?: string } {
    const item = this.catalog.get(skillId);
    if (!item) return { success: false };

    item.manifest.version = targetVersion;
    return { success: true, currentVersion: targetVersion };
  }
}

export const skillMarketplace = SkillMarketplace.getInstance();
export const skillInstaller = skillMarketplace; // Alias
export const skillUpdater = skillMarketplace; // Alias
export const skillVersionManager = skillMarketplace; // Alias
export const providerCapabilityMatrix = {
  getProvidersForModelCategory(category: string): string[] {
    return category === 'local' ? ['ollama', 'lmstudio'] : ['gemini', 'openai', 'claude'];
  }
};
