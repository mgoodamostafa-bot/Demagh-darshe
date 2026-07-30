import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { AIProviderId, ConnectionTestResult, ConnectionTestStep } from '../types/ai';
import { connectionTester } from '../services/ConnectionTester';
import { AISettingsStorage } from '../storage/AISettingsStorage';
import {
  Activity,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  Zap,
  X,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

interface AIConnectionDialogProps {
  isOpen: boolean;
  onClose: () => void;
  providerId: AIProviderId;
  aiSettingsStorage: AISettingsStorage;
}

export const AIConnectionDialog: React.FC<AIConnectionDialogProps> = ({
  isOpen,
  onClose,
  providerId,
  aiSettingsStorage,
}) => {
  const { language } = useLanguage();
  const [testResult, setTestResult] = useState<ConnectionTestResult | null>(null);
  const [steps, setSteps] = useState<ConnectionTestStep[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  useEffect(() => {
    if (isOpen) {
      runDiagnostic();
    }
  }, [isOpen, providerId]);

  const runDiagnostic = async () => {
    setIsRunning(true);
    setTestResult(null);

    const settings = aiSettingsStorage.getSettings();
    const config = settings.providerConfigs[providerId];

    const result = await connectionTester.testProvider(providerId, config, (stepIndex, updatedSteps) => {
      setSteps(updatedSteps);
    });

    setTestResult(result);
    setIsRunning(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-6 space-y-6 relative text-start animate-scaleUp">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                {language === 'ar' ? 'فحص تشخيصي للاتصال' : 'Connection Diagnostic Test'}
              </h3>
              <p className="text-xs text-slate-500 uppercase tracking-widest font-mono">
                Provider: {providerId}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Steps List */}
        <div className="space-y-3">
          {steps.map((step) => (
            <div
              key={step.id}
              className={`p-3 rounded-2xl border flex items-center justify-between transition-all text-xs font-bold ${
                step.status === 'success'
                  ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                  : step.status === 'failed'
                  ? 'bg-rose-500/5 border-rose-500/20 text-rose-700 dark:text-rose-300'
                  : step.status === 'running'
                  ? 'bg-indigo-500/5 border-indigo-500/20 text-indigo-700 dark:text-indigo-300 animate-pulse'
                  : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200/60 dark:border-slate-800 text-slate-400'
              }`}
            >
              <div className="flex items-center gap-2.5">
                {step.status === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />}
                {step.status === 'failed' && <XCircle className="w-4 h-4 text-rose-500 shrink-0" />}
                {step.status === 'running' && <Loader2 className="w-4 h-4 text-indigo-500 animate-spin shrink-0" />}
                {step.status === 'pending' && <Clock className="w-4 h-4 text-slate-400 shrink-0" />}
                <span>{language === 'ar' ? step.nameAr : step.nameEn}</span>
              </div>

              {(step.messageEn || step.messageAr) && (
                <span className="text-[11px] font-normal opacity-80 truncate max-w-[200px]">
                  {language === 'ar' ? step.messageAr : step.messageEn}
                </span>
              )}
            </div>
          ))}
        </div>

        {/* Diagnostic Outcome Badge */}
        {testResult && (
          <div
            className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
              testResult.success
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              <div>
                <span className="text-xs font-black block">
                  {testResult.success
                    ? language === 'ar'
                      ? 'الاتصال بالمزود ممتاز ومتكامل! 🎉'
                      : 'Connection Verified Successfully! 🎉'
                    : language === 'ar'
                    ? 'فشل الاتصال بالمزود'
                    : 'Connection Diagnostic Failed'}
                </span>
                <span className="text-[11px] font-mono opacity-80">
                  Status: {testResult.status.toUpperCase()} • Ping: {testResult.latencyMs}ms
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={runDiagnostic}
            disabled={isRunning}
            className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold shadow-lg shadow-indigo-600/20 disabled:opacity-50 transition-all"
          >
            {language === 'ar' ? 'إعادة الاختبار' : 'Re-test Connection'}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold hover:bg-slate-200 transition-colors"
          >
            {language === 'ar' ? 'إغلاق' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
