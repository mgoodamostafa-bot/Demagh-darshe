import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { AIProviderId } from '../types/ai';
import { Check, Sparkles, Cpu, Shield, Globe, Terminal, Server } from 'lucide-react';

interface AIProviderOption {
  id: AIProviderId;
  name: string;
  badgeEn: string;
  badgeAr: string;
  descriptionEn: string;
  descriptionAr: string;
  icon: React.ReactNode;
}

const PROVIDER_OPTIONS: AIProviderOption[] = [
  {
    id: 'gemini',
    name: 'Google Gemini',
    badgeEn: 'Recommended',
    badgeAr: 'موصى به',
    descriptionEn: 'High-speed, 1M+ token context window, natively integrated.',
    descriptionAr: 'سرعة فائقة وسياق أفكار يتجاوز 1 مليون رمز مدمج.',
    icon: <Sparkles className="w-5 h-5 text-indigo-500" />,
  },
  {
    id: 'openai',
    name: 'OpenAI (GPT-4o)',
    badgeEn: 'Industry Standard',
    badgeAr: 'معيار صناعي',
    descriptionEn: 'GPT-4o & o3-mini models for versatile intelligence.',
    descriptionAr: 'نماذج جي بي تي 4o وo3 ميني لذكاء شامل.',
    icon: <Cpu className="w-5 h-5 text-emerald-500" />,
  },
  {
    id: 'claude',
    name: 'Anthropic Claude',
    badgeEn: 'Reasoning Leader',
    badgeAr: 'رائد الاستدلال',
    descriptionEn: 'Claude 3.5 Sonnet & Haiku for pristine writing and code.',
    descriptionAr: 'كلاود 3.5 لكتابة ممتازة ودقة برمجية عالية.',
    icon: <Shield className="w-5 h-5 text-amber-500" />,
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    badgeEn: 'Multi-Model',
    badgeAr: 'متعدد النماذج',
    descriptionEn: 'Access Llama 3.3, DeepSeek R1, and 200+ open models.',
    descriptionAr: 'وصول لأكثر من 200 نموذج مفتوح ومتقدم.',
    icon: <Globe className="w-5 h-5 text-cyan-500" />,
  },
  {
    id: 'ollama',
    name: 'Ollama (Local)',
    badgeEn: '100% Private',
    badgeAr: '100% محلي وخاص',
    descriptionEn: 'Zero internet required, runs entirely on your hardware.',
    descriptionAr: 'يعمل بالكامل بدون إنترنت وبخصوصية مطلقة.',
    icon: <Terminal className="w-5 h-5 text-purple-500" />,
  },
  {
    id: 'lmstudio',
    name: 'LM Studio',
    badgeEn: 'Local Server',
    badgeAr: 'خادم محلي',
    descriptionEn: 'Connect to local LLMs loaded in LM Studio desktop app.',
    descriptionAr: 'ربط مباشر مع النماذج المحملة بتطبيق LM Studio.',
    icon: <Server className="w-5 h-5 text-rose-500" />,
  },
  {
    id: 'azure_openai',
    name: 'Azure OpenAI',
    badgeEn: 'Enterprise',
    badgeAr: 'للمؤسسات',
    descriptionEn: 'Enterprise cloud hosting for Azure GPT-4 deployments.',
    descriptionAr: 'استضافة سحابية مخصصة للمؤسسات والشركات.',
    icon: <Cpu className="w-5 h-5 text-blue-500" />,
  },
];

interface AIProviderSelectorProps {
  selectedProvider: AIProviderId;
  onSelectProvider: (provider: AIProviderId) => void;
}

export const AIProviderSelector: React.FC<AIProviderSelectorProps> = ({
  selectedProvider,
  onSelectProvider,
}) => {
  const { language } = useLanguage();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {PROVIDER_OPTIONS.map((opt) => {
        const isSelected = selectedProvider === opt.id;
        return (
          <div
            key={opt.id}
            onClick={() => onSelectProvider(opt.id)}
            className={`p-4 rounded-3xl border cursor-pointer transition-all flex flex-col justify-between gap-3 text-start ${
              isSelected
                ? 'bg-indigo-50/80 dark:bg-indigo-950/40 border-indigo-500 shadow-xl shadow-indigo-500/10 ring-2 ring-indigo-500/30'
                : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-2xl bg-slate-100 dark:bg-slate-800">{opt.icon}</div>
                <span className="text-xs font-black text-slate-900 dark:text-slate-100">
                  {opt.name}
                </span>
              </div>
              {isSelected ? (
                <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
                  {language === 'ar' ? opt.badgeAr : opt.badgeEn}
                </span>
              )}
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2">
              {language === 'ar' ? opt.descriptionAr : opt.descriptionEn}
            </p>
          </div>
        );
      })}
    </div>
  );
};
