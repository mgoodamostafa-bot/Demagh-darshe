import { useState, useEffect, useCallback } from 'react';
import { aiEngine } from '../core/AIEngine';
import { aiSettingsStorage } from '../storage/AISettingsStorage';
import { memoryEngine } from '../services/MemoryEngine';
import { promptEngine } from '../services/PromptEngine';
import { ModelSelector } from '../services/ModelSelector';
import {
  AISettings,
  AIMemoryData,
  AIRequest,
  AIResponse,
  ConnectionStatus,
  ConnectionTestResult,
  AIProviderId,
  AIContextData,
  PromptTemplate,
} from '../types/ai';

export function useAI() {
  const [settings, setSettings] = useState<AISettings>(() => aiSettingsStorage.getSettings());
  const [memory, setMemory] = useState<AIMemoryData>(() => memoryEngine.getMemory());
  const [isExecuting, setIsExecuting] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>('disconnected');
  const [lastLatency, setLastLatency] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Subscribe to settings and memory changes
  useEffect(() => {
    const unsubSettings = aiSettingsStorage.subscribe((newSettings) => {
      setSettings(newSettings);
    });
    const unsubMemory = memoryEngine.subscribe((newMemory) => {
      setMemory(newMemory);
    });
    return () => {
      unsubSettings();
      unsubMemory();
    };
  }, []);

  const updateSettings = useCallback((partial: Partial<AISettings>) => {
    return aiSettingsStorage.updateSettings(partial);
  }, []);

  const updateProviderConfig = useCallback(
    (provider: AIProviderId, config: Partial<AISettings['providerConfigs'][AIProviderId]>) => {
      return aiSettingsStorage.updateProviderConfig(provider, config);
    },
    []
  );

  const resetSettings = useCallback(() => {
    return aiSettingsStorage.resetSettings();
  }, []);

  const updateMemory = useCallback((partial: Partial<AIMemoryData>) => {
    return memoryEngine.updateMemory(partial);
  }, []);

  const resetMemory = useCallback(() => {
    return memoryEngine.resetMemory();
  }, []);

  const exportMemory = useCallback(() => {
    memoryEngine.exportMemory();
  }, []);

  const importMemory = useCallback((jsonString: string) => {
    return memoryEngine.importMemory(jsonString);
  }, []);

  const testConnection = useCallback(
    async (providerId?: AIProviderId): Promise<ConnectionTestResult> => {
      setIsTestingConnection(true);
      setError(null);
      setConnectionStatus('testing');

      try {
        const result = await aiEngine.testConnection(providerId);
        setConnectionStatus(result.status);
        setLastLatency(result.latencyMs);
        if (!result.success) {
          setError(result.errorMessageEn || 'Connection failed.');
        }
        return result;
      } catch (err: any) {
        setConnectionStatus('red');
        const msg = err.message || 'Connection test error.';
        setError(msg);
        return {
          success: false,
          status: 'red',
          provider: providerId || settings.activeProvider,
          latencyMs: 0,
          availableModels: [],
          steps: [],
          errorMessageEn: msg,
        };
      } finally {
        setIsTestingConnection(false);
      }
    },
    [settings.activeProvider]
  );

  const executeAI = useCallback(
    async (
      promptOrRequest: string | Partial<AIRequest>,
      appContext?: AIContextData
    ): Promise<AIResponse> => {
      setIsExecuting(true);
      setError(null);
      const start = Date.now();

      try {
        const res = await aiEngine.execute(promptOrRequest, appContext);
        setLastLatency(res.latencyMs || Date.now() - start);
        setConnectionStatus('green');
        return res;
      } catch (err: any) {
        setConnectionStatus('red');
        setError(err.message || 'AI request failed.');
        throw err;
      } finally {
        setIsExecuting(false);
      }
    },
    []
  );

  const executeStreamAI = useCallback(
    async (
      promptOrRequest: string | Partial<AIRequest>,
      onChunk: (chunk: string) => void,
      appContext?: AIContextData
    ): Promise<AIResponse> => {
      setIsExecuting(true);
      setError(null);
      const start = Date.now();

      try {
        const res = await aiEngine.executeStream(promptOrRequest, onChunk, appContext);
        setLastLatency(res.latencyMs || Date.now() - start);
        setConnectionStatus('green');
        return res;
      } catch (err: any) {
        setConnectionStatus('red');
        setError(err.message || 'AI streaming request failed.');
        throw err;
      } finally {
        setIsExecuting(false);
      }
    },
    []
  );

  const cancelExecution = useCallback((requestId: string) => {
    aiEngine.cancel(requestId);
    setIsExecuting(false);
  }, []);

  const activeProviderConfig = settings.providerConfigs[settings.activeProvider];
  const activeModelObj = ModelSelector.getModelById(
    settings.activeProvider,
    activeProviderConfig?.selectedModel
  ) || ModelSelector.getDefaultModelForProvider(settings.activeProvider);

  return {
    settings,
    memory,
    isExecuting,
    isTestingConnection,
    connectionStatus,
    lastLatency,
    error,
    activeProvider: settings.activeProvider,
    activeModel: activeModelObj,
    activeProviderConfig,
    updateSettings,
    updateProviderConfig,
    resetSettings,
    updateMemory,
    resetMemory,
    exportMemory,
    importMemory,
    testConnection,
    executeAI,
    executeStreamAI,
    cancelExecution,
    getPromptTemplates: () => promptEngine.getAllTemplates(),
    renderPrompt: (id: string, params: Record<string, any>, lang: 'ar' | 'en') =>
      promptEngine.renderPrompt(id, params, lang),
  };
}
