import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAI } from '../hooks/useAI';
import { AIProviderSelector } from './AIProviderSelector';
import { AIStatus } from './AIStatus';
import { AIConnectionDialog } from './AIConnectionDialog';
import { aiSettingsStorage } from '../storage/AISettingsStorage';
import { encryptionService } from '../services/EncryptionService';
import { ModelSelector } from '../services/ModelSelector';
import { AIProviderId } from '../types/ai';
import {
  Sparkles,
  Key,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  RefreshCw,
  Sliders,
  Cpu,
  Brain,
  MessageSquare,
  ShieldAlert,
  Download,
  Upload,
  RotateCcw,
  CheckCircle2,
  Zap,
} from 'lucide-react';

import { AIDeveloperConsole } from './AIDeveloperConsole';

export const AISettings: React.FC = () => {
  const { language } = useLanguage();
  const {
    settings,
    memory,
    activeProvider,
    activeModel,
    activeProviderConfig,
    connectionStatus,
    lastLatency,
    isTestingConnection,
    updateSettings,
    updateProviderConfig,
    resetSettings,
    resetMemory,
    exportMemory,
    importMemory,
  } = useAI();

  const [showKey, setShowKey] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [isTestDialogOpen, setIsTestDialogOpen] = useState(false);
  const [testTargetProvider, setTestTargetProvider] = useState<AIProviderId>(activeProvider);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleCopyKey = () => {
    if (activeProviderConfig?.apiKey) {
      navigator.clipboard.writeText(activeProviderConfig.apiKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    }
  };

  const handleDeleteKey = () => {
    updateProviderConfig(activeProvider, { apiKey: '' });
    triggerSaveNotice();
  };

  const triggerSaveNotice = () => {
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleImportMemoryFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        try {
          importMemory(text);
          triggerSaveNotice();
        } catch {
          alert('Invalid memory JSON file.');
        }
      };
      reader.readAsText(file);
    }
  };

  const availableModels = ModelSelector.getModelsForProvider(activeProvider);

  return (
    <div className="space-y-8 animate-fadeIn text-start">
      {/* Top AI Status Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-5 rounded-3xl bg-indigo-950/40 border border-indigo-500/30 backdrop-blur-xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 shrink-0">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-white flex items-center gap-2">
              <span>{language === 'ar' ? 'محرك الذكاء الاصطناعي المركزي (AI OS Engine)' : 'AI Operating System Engine'}</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                v1.0 Enterprise
              </span>
            </h3>
            <p className="text-xs text-indigo-200/80">
              {language === 'ar'
                ? 'إدارة متكاملة وموحدة لجميع مزودات ونماذج الذكاء الاصطناعي.'
                : 'Unified infrastructure connecting every app feature to AI.'}
            </p>
          </div>
        </div>

        {/* Global Enable AI Toggle */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <span className="text-xs font-bold text-indigo-200">
            {settings.enabled
              ? language === 'ar'
                ? 'مفعل'
                : 'AI Enabled'
              : language === 'ar'
              ? 'معطل'
              : 'AI Disabled'}
          </span>
          <button
            onClick={() => {
              updateSettings({ enabled: !settings.enabled });
              triggerSaveNotice();
            }}
            className={`w-12 h-6 rounded-full transition-colors relative ${
              settings.enabled ? 'bg-indigo-500' : 'bg-slate-700'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full bg-white absolute top-0.5 transition-transform ${
                settings.enabled ? 'right-0.5' : 'left-0.5'
              }`}
            />
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-bold flex items-center gap-2 animate-scaleUp">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>{language === 'ar' ? 'تم حفظ التعديلات تلقائياً.' : 'Settings saved successfully.'}</span>
        </div>
      )}

      {/* 1. PROVIDER SELECTION SECTION */}
      <div className="space-y-3">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
          <Cpu className="w-4 h-4 text-indigo-500" />
          <span>{language === 'ar' ? '1. اختيار مزود الخدمة (AI Provider)' : '1. AI Provider Selection'}</span>
        </h4>

        <AIProviderSelector
          selectedProvider={activeProvider}
          onSelectProvider={(p) => {
            updateSettings({ activeProvider: p });
            triggerSaveNotice();
          }}
        />
      </div>

      {/* ACTIVE PROVIDER STATUS & PING */}
      <div className="space-y-2">
        <h5 className="text-[11px] font-extrabold text-slate-500">
          {language === 'ar' ? 'حالة الاتصال والسرعة للمزود النشط' : 'Active Provider Connection & Latency'}
        </h5>
        <AIStatus
          status={connectionStatus}
          provider={activeProvider}
          modelName={activeModel.name}
          latencyMs={lastLatency}
          isTesting={isTestingConnection}
          onRunTest={() => {
            setTestTargetProvider(activeProvider);
            setIsTestDialogOpen(true);
          }}
        />
      </div>

      {/* 2. API KEY MANAGEMENT */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <Key className="w-4 h-4 text-indigo-500" />
            <span>
              {language === 'ar'
                ? `2. إدارة مفتاح API الخاص بـ ${activeProvider}`
                : `2. API Key Management (${activeProvider})`}
            </span>
          </h4>
          <span className="text-[10px] text-slate-400 font-mono">
            {language === 'ar' ? 'مشفّر محلياً' : 'Encrypted Locally'}
          </span>
        </div>

        <div className="space-y-3">
          <div className="relative flex items-center">
            <input
              type={showKey ? 'text' : 'password'}
              value={activeProviderConfig?.apiKey || ''}
              onChange={(e) => {
                updateProviderConfig(activeProvider, { apiKey: e.target.value });
                triggerSaveNotice();
              }}
              placeholder={
                activeProvider === 'ollama' || activeProvider === 'lmstudio'
                  ? language === 'ar'
                    ? 'غير مطلوب للخادم المحلي (اختياري)'
                    : 'Not required for local host (optional)'
                  : 'sk-...'
              }
              className="w-full h-11 px-4 pr-32 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-mono font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />

            <div className="absolute right-2 flex items-center gap-1">
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                title="Show / Hide Key"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={handleCopyKey}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                title="Copy Key"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleDeleteKey}
                className="p-1.5 rounded-xl text-rose-400 hover:text-rose-600 transition-colors"
                title="Delete Key"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {(activeProvider === 'openrouter' || activeProvider === 'ollama' || activeProvider === 'lmstudio' || activeProvider === 'azure_openai') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <div>
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
                  Base URL
                </label>
                <input
                  type="text"
                  value={activeProviderConfig?.baseUrl || ''}
                  onChange={(e) => {
                    updateProviderConfig(activeProvider, { baseUrl: e.target.value });
                    triggerSaveNotice();
                  }}
                  className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-slate-100"
                />
              </div>

              {activeProvider === 'azure_openai' && (
                <div>
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
                    API Version
                  </label>
                  <input
                    type="text"
                    value={activeProviderConfig?.apiVersion || ''}
                    onChange={(e) => {
                      updateProviderConfig(activeProvider, { apiVersion: e.target.value });
                      triggerSaveNotice();
                    }}
                    className="w-full h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-1">
            <span className="text-[11px] text-slate-400">
              {copiedKey && (language === 'ar' ? 'تم نسخ المفتاح!' : 'Key copied!')}
            </span>
            <button
              onClick={() => {
                setTestTargetProvider(activeProvider);
                setIsTestDialogOpen(true);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20"
            >
              {language === 'ar' ? 'فحص تشخيصي كامل' : 'Run Full Connection Test'}
            </button>
          </div>
        </div>
      </div>

      {/* 3. MODEL SELECTION */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4 shadow-sm">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Brain className="w-4 h-4 text-indigo-500" />
          <span>{language === 'ar' ? '3. اختيار وتعيين النموذج المفضل' : '3. Model Selection'}</span>
        </h4>

        <div className="space-y-3">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
            {language === 'ar' ? 'النموذج النشط حالياً:' : 'Active AI Model:'}
          </label>

          <select
            value={activeProviderConfig?.selectedModel || availableModels[0]?.id}
            onChange={(e) => {
              updateProviderConfig(activeProvider, { selectedModel: e.target.value });
              triggerSaveNotice();
            }}
            className="w-full h-11 px-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-900 dark:text-slate-100"
          >
            {availableModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({m.category.toUpperCase()}) - Max {m.contextWindow.toLocaleString()} tokens
              </option>
            ))}
          </select>

          {/* Active Model Capabilities Card */}
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black text-indigo-600 dark:text-indigo-400">
                {activeModel.name}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                {activeModel.category.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'ar' ? activeModel.descriptionAr : activeModel.descriptionEn}
            </p>
            <div className="flex flex-wrap gap-2 pt-1 text-[10px] font-bold text-slate-500">
              <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border">
                Context: {activeModel.contextWindow.toLocaleString()} tokens
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border">
                Streaming: {activeModel.supportsStreaming ? 'Supported' : 'No'}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border">
                Vision: {activeModel.supportsVision ? 'Supported' : 'No'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 4. ADVANCED AI HYPERPARAMETERS */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4 shadow-sm">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
          <Sliders className="w-4 h-4 text-indigo-500" />
          <span>{language === 'ar' ? '4. المعلمات والموجهات العالية (Hyperparameters)' : '4. AI Parameters & Controls'}</span>
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Temperature Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
              <span>{language === 'ar' ? 'درجة الابتكار (Temperature)' : 'Temperature'}</span>
              <span className="font-mono text-indigo-600">{settings.temperature}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.temperature}
              onChange={(e) => {
                updateSettings({ temperature: parseFloat(e.target.value) });
                triggerSaveNotice();
              }}
              className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
            <span className="text-[10px] text-slate-400 block">
              {language === 'ar' ? '0 = دقيق جداً ، 1 = إبداعي ومتنوع' : '0 = Precise, 1 = Creative'}
            </span>
          </div>

          {/* Top P Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
              <span>Top P</span>
              <span className="font-mono text-indigo-600">{settings.topP}</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={settings.topP}
              onChange={(e) => {
                updateSettings({ topP: parseFloat(e.target.value) });
                triggerSaveNotice();
              }}
              className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* Max Tokens */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
              {language === 'ar' ? 'الحد الأقصى للرموز (Max Output Tokens):' : 'Max Output Tokens:'}
            </label>
            <select
              value={settings.maxTokens}
              onChange={(e) => {
                updateSettings({ maxTokens: parseInt(e.target.value) });
                triggerSaveNotice();
              }}
              className="w-full h-10 px-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold"
            >
              <option value={1024}>1024 Tokens (Fast)</option>
              <option value={2048}>2048 Tokens (Balanced)</option>
              <option value={4096}>4096 Tokens (Detailed)</option>
              <option value={8192}>8192 Tokens (Max Depth)</option>
            </select>
          </div>

          {/* Streaming Toggle */}
          <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
            <div>
              <span className="text-xs font-bold text-slate-900 dark:text-slate-100 block">
                {language === 'ar' ? 'التدفق اللحظي (Streaming)' : 'Streaming Response'}
              </span>
              <span className="text-[10px] text-slate-400">
                {language === 'ar' ? 'عرض الكلمات فور توليدها' : 'Real-time response typing'}
              </span>
            </div>
            <button
              onClick={() => {
                updateSettings({ streaming: !settings.streaming });
                triggerSaveNotice();
              }}
              className={`w-10 h-5 rounded-full transition-colors relative ${
                settings.streaming ? 'bg-indigo-600' : 'bg-slate-400'
              }`}
            >
              <span
                className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${
                  settings.streaming ? 'right-0.5' : 'left-0.5'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Custom System Prompt Editor */}
        <div className="space-y-2 pt-2">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block">
            {language === 'ar' ? 'الموجه العام للنظام (Global System Prompt):' : 'Global System Prompt:'}
          </label>
          <textarea
            rows={3}
            value={settings.systemPrompt}
            onChange={(e) => {
              updateSettings({ systemPrompt: e.target.value });
              triggerSaveNotice();
            }}
            className="w-full p-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 custom-scrollbar"
          />
        </div>
      </div>

      {/* 5. LOCAL AI MEMORY ENGINE */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4 shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <h4 className="text-xs font-black uppercase tracking-wider text-slate-900 dark:text-slate-100 flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-indigo-500" />
            <span>{language === 'ar' ? '5. ذاكرة الذكاء الاصطناعية المحلية (AI Memory Engine)' : '5. Local AI Memory Engine'}</span>
          </h4>
          <span className="text-[10px] text-slate-400 font-mono">
            {language === 'ar' ? 'خاصة ومحفوظة بالجهاز' : 'Device Encrypted Memory'}
          </span>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          {language === 'ar'
            ? 'يتعلم النظام تفضيلاتك وأسلوب شرحك المفضل لضمان استجابات مخصصة ودقيقة دائماً.'
            : 'Remembers your learning preferences, explanation style, and planning habits locally.'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border text-xs space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Explanation Style</span>
            <p className="font-bold text-slate-800 dark:text-slate-200 capitalize">{memory.explanationStyle}</p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border text-xs space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase">Planning Style</span>
            <p className="font-bold text-slate-800 dark:text-slate-200 capitalize">{memory.planningStyle}</p>
          </div>
        </div>

        {/* Memory Import / Export / Reset Controls */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button
            onClick={exportMemory}
            className="px-3.5 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'تصدير الذاكرة (JSON)' : 'Export Memory'}</span>
          </button>

          <label className="px-3.5 py-2 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-800 dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'استيراد ذاكرة' : 'Import Memory'}</span>
            <input type="file" accept=".json" onChange={handleImportMemoryFile} className="hidden" />
          </label>

          <button
            onClick={() => {
              if (confirm(language === 'ar' ? 'هل أنت تأكد من مسح الذاكرة الاصطناعية؟' : 'Reset AI memory?')) {
                resetMemory();
                triggerSaveNotice();
              }
            }}
            className="px-3.5 py-2 rounded-2xl bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{language === 'ar' ? 'إعادة ضبط الذاكرة' : 'Reset Memory'}</span>
          </button>
        </div>
      </div>

      {/* AIDeveloperConsole (Enterprise AI Platform Monitor) */}
      <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 space-y-4 shadow-sm">
        <AIDeveloperConsole />
      </div>

      {/* Global Reset Settings */}
      <div className="flex items-center justify-between pt-4 border-t border-slate-200/80 dark:border-slate-800">
        <button
          onClick={() => {
            if (confirm(language === 'ar' ? 'إعادة ضبط جميع إعدادات الذكاء الاصطناعي؟' : 'Reset all AI settings?')) {
              resetSettings();
              triggerSaveNotice();
            }
          }}
          className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-rose-500 hover:text-white text-xs font-extrabold transition-all"
        >
          {language === 'ar' ? 'إعادة الإعدادات الافتراضية' : 'Reset All Settings'}
        </button>

        <span className="text-[11px] text-emerald-500 font-bold flex items-center gap-1">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'الحفظ التلقائي مفعل' : 'Auto-Save Active'}</span>
        </span>
      </div>

      {/* Connection Test Modal Dialog */}
      <AIConnectionDialog
        isOpen={isTestDialogOpen}
        onClose={() => setIsTestDialogOpen(false)}
        providerId={testTargetProvider}
        aiSettingsStorage={aiSettingsStorage}
      />
    </div>
  );
};
