import { CapabilityType } from './CapabilityRegistry';

export interface SkillManifest {
  id: string;
  name: string;
  version: string;
  author: string;
  description: string;
  category: 'academic' | 'productivity' | 'content' | 'coding' | 'brain' | 'utility' | 'automation' | 'media';
  capabilities: CapabilityType[];
  requiredContext: string[];
  requiredPermissions: string[];
  requiredModels: ('fast' | 'balanced' | 'pro' | 'reasoning' | 'local')[];
  requiredProviders: string[];
  estimatedCost: number; // custom rating or dollar cent estimate
  estimatedTokens: number;
  supportsStreaming: boolean;
  supportsOffline: boolean;
  supportsVision: boolean;
  supportsVoice: boolean;
  supportsToolCalling: boolean;
  supportsAutomation: boolean;
  priority: number;
  dependencies: string[];
  healthStatus: 'healthy' | 'degraded' | 'offline';
  digitalSignature?: string;
}

export class SkillManifestValidator {
  public static validate(manifest: Partial<SkillManifest>): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    const requiredFields: (keyof SkillManifest)[] = [
      'id',
      'name',
      'version',
      'author',
      'description',
      'category',
      'capabilities',
      'requiredContext',
      'requiredPermissions',
      'estimatedCost',
      'priority',
      'healthStatus',
    ];

    for (const field of requiredFields) {
      if (manifest[field] === undefined || manifest[field] === null) {
        errors.push(`Missing required field: ${field}`);
      }
    }

    if (manifest.id && !/^[a-z0-9_-]+$/.test(manifest.id)) {
      errors.push(`Invalid manifest id "${manifest.id}". Must be lowercase alphanumeric, dashes, or underscores.`);
    }

    if (manifest.version && !/^\d+\.\d+\.\d+$/.test(manifest.version)) {
      errors.push(`Invalid version format: "${manifest.version}". Must be semantic versioning (e.g. 1.0.0).`);
    }

    if (manifest.capabilities && !Array.isArray(manifest.capabilities)) {
      errors.push('Capabilities must be an array.');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }
}
