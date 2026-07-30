import { AISettings, AIProviderId, ProviderConfig } from '../types/ai';
import { encryptionService } from '../services/EncryptionService';

const STORAGE_KEY = 'demagh_darsh_ai_settings_v1';

export const DEFAULT_PROVIDER_CONFIGS: Record<AIProviderId, ProviderConfig> = {
  gemini: {
    apiKey: '',
    selectedModel: 'gemini-3.6-flash',
    enabled: true,
  },
  openai: {
    apiKey: '',
    selectedModel: 'gpt-4o-mini',
    enabled: true,
  },
  claude: {
    apiKey: '',
    selectedModel: 'claude-3-5-haiku-20241022',
    enabled: true,
  },
  openrouter: {
    apiKey: '',
    selectedModel: 'meta-llama/llama-3.3-70b-instruct',
    baseUrl: 'https://openrouter.ai/api/v1',
    enabled: true,
  },
  ollama: {
    apiKey: '',
    selectedModel: 'llama3.2',
    baseUrl: 'http://localhost:11434',
    enabled: true,
  },
  lmstudio: {
    apiKey: '',
    selectedModel: 'local-model',
    baseUrl: 'http://localhost:1234',
    enabled: true,
  },
  azure_openai: {
    apiKey: '',
    selectedModel: 'gpt-4o',
    baseUrl: 'https://my-resource.openai.azure.com',
    apiVersion: '2024-02-15-preview',
    enabled: false,
  },
};

export const DEFAULT_AI_SETTINGS: AISettings = {
  enabled: true,
  activeProvider: 'gemini',
  fallbackProvider: 'openrouter',
  providerConfigs: DEFAULT_PROVIDER_CONFIGS,
  temperature: 0.7,
  topP: 0.9,
  maxTokens: 2048,
  streaming: true,
  systemPrompt:
    'You are Demagh Darsh AI OS — an intelligent personal operating system assistant helping the user optimize productivity, study plans, focus sessions, habits, and knowledge retention.',
  preferredLanguage: 'auto',
  responseLength: 'balanced',
  reasoningLevel: 'medium',
  creativityLevel: 'balanced',
  autoSave: true,
};

export class AISettingsStorage {
  private listeners: Set<(settings: AISettings) => void> = new Set();

  public getSettings(): AISettings {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return DEFAULT_AI_SETTINGS;

      const parsed = JSON.parse(raw) as Partial<AISettings>;

      // Decrypt API keys in providerConfigs
      const providerConfigs = { ...DEFAULT_PROVIDER_CONFIGS, ...(parsed.providerConfigs || {}) };
      (Object.keys(providerConfigs) as AIProviderId[]).forEach((pid) => {
        if (providerConfigs[pid]?.apiKey) {
          providerConfigs[pid].apiKey = encryptionService.decrypt(providerConfigs[pid].apiKey);
        }
      });

      return {
        ...DEFAULT_AI_SETTINGS,
        ...parsed,
        providerConfigs,
      };
    } catch {
      return DEFAULT_AI_SETTINGS;
    }
  }

  public saveSettings(settings: AISettings): void {
    try {
      // Clone settings and encrypt API keys before stringifying
      const cloned = JSON.parse(JSON.stringify(settings)) as AISettings;
      (Object.keys(cloned.providerConfigs) as AIProviderId[]).forEach((pid) => {
        if (cloned.providerConfigs[pid]?.apiKey) {
          cloned.providerConfigs[pid].apiKey = encryptionService.encrypt(
            cloned.providerConfigs[pid].apiKey
          );
        }
      });

      localStorage.setItem(STORAGE_KEY, JSON.stringify(cloned));
      this.notify(settings);
    } catch (e) {
      console.error('Failed to save AI settings:', e);
    }
  }

  public updateSettings(partial: Partial<AISettings>): AISettings {
    const current = this.getSettings();
    const updated: AISettings = {
      ...current,
      ...partial,
      providerConfigs: {
        ...current.providerConfigs,
        ...(partial.providerConfigs || {}),
      },
    };
    this.saveSettings(updated);
    return updated;
  }

  public updateProviderConfig(provider: AIProviderId, config: Partial<ProviderConfig>): AISettings {
    const current = this.getSettings();
    const updatedProviderConfig = {
      ...current.providerConfigs[provider],
      ...config,
    };
    return this.updateSettings({
      providerConfigs: {
        ...current.providerConfigs,
        [provider]: updatedProviderConfig,
      },
    });
  }

  public resetSettings(): AISettings {
    this.saveSettings(DEFAULT_AI_SETTINGS);
    return DEFAULT_AI_SETTINGS;
  }

  public subscribe(listener: (settings: AISettings) => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(settings: AISettings) {
    this.listeners.forEach((l) => l(settings));
  }
}

export const aiSettingsStorage = new AISettingsStorage();
