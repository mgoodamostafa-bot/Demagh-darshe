import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { healthMonitor } from '../platform/HealthMonitor';
import { telemetryEngine, TelemetryRecord } from '../platform/TelemetryEngine';
import { toolRegistry } from '../platform/ToolRegistry';
import { skillMarketplace } from '../platform/SkillMarketplace';
import { featureFlags } from '../platform/FeatureFlags';
import { Card } from '../../components/ui/Card';
import { 
  Activity, 
  Terminal, 
  Sliders, 
  Package, 
  ShieldCheck, 
  RefreshCw, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Cpu, 
  Database,
  Lock,
  Download,
  Trash2,
  Clock,
  Coins
} from 'lucide-react';

export const AIDeveloperConsole: React.FC = () => {
  const { language } = useLanguage();
  
  // Real-time states
  const [report, setReport] = useState(healthMonitor.compileReport());
  const [logs, setLogs] = useState<TelemetryRecord[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'health' | 'telemetry' | 'tools' | 'marketplace' | 'flags'>('health');
  const [marketplaceSkills, setMarketplaceSkills] = useState(skillMarketplace.getCatalog());
  const [installedIds, setInstalledIds] = useState<string[]>(skillMarketplace.getInstalledIds());
  const [flags, setFlags] = useState(featureFlags.getFlags());

  // Reload diagnostics
  const reloadData = () => {
    setReport(healthMonitor.compileReport());
    setLogs(telemetryEngine.getRecords().reverse());
    setMarketplaceSkills(skillMarketplace.getCatalog());
    setInstalledIds(skillMarketplace.getInstalledIds());
    setFlags(featureFlags.getFlags());
  };

  useEffect(() => {
    reloadData();
    const interval = setInterval(reloadData, 3000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleFlag = (key: any) => {
    featureFlags.setFlag(key, !flags[key as keyof typeof flags]);
    setFlags(featureFlags.getFlags());
  };

  const handleInstallSkill = (id: string) => {
    const res = skillMarketplace.installSkill(id);
    if (res.success) {
      reloadData();
    } else {
      alert(res.error || 'Failed to install skill');
    }
  };

  const handleUninstallSkill = (id: string) => {
    const res = skillMarketplace.uninstallSkill(id);
    if (res) {
      reloadData();
    } else {
      alert('Cannot uninstall platform core skills');
    }
  };

  return (
    <div className="space-y-6">
      {/* Console Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h4 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wide flex items-center gap-2">
            <Activity className="w-4 h-4 text-indigo-500" />
            <span>{language === 'ar' ? 'لوحة تحكم المنصة المتقدمة (AI Platform Console)' : 'Enterprise AI Platform Console'}</span>
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            {language === 'ar' 
              ? 'مراقبة في الزمن الحقيقي، وتشخيص العمليات والمهارات التلقائية.' 
              : 'Real-time telemetry, orchestrations, sandboxed skills and capability matrices.'}
          </p>
        </div>
        <button
          onClick={reloadData}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'تحديث الآن' : 'Refresh'}</span>
        </button>
      </div>

      {/* Internal Navigation Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60">
        <button
          onClick={() => setActiveSubTab('health')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'health' 
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' 
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'مؤشرات الصحة' : 'System Health'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('telemetry')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'telemetry' 
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' 
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'سجلات التتبع' : 'Telemetry Logs'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('tools')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'tools' 
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' 
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Cpu className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'أدوات النظام' : 'Engine Tools'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('marketplace')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'marketplace' 
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' 
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'متجر المهارات' : 'Skill Marketplace'}</span>
        </button>

        <button
          onClick={() => setActiveSubTab('flags')}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
            activeSubTab === 'flags' 
              ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-sm' 
              : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>{language === 'ar' ? 'ميزات تجريبية' : 'Feature Flags'}</span>
        </button>
      </div>

      {/* SUB-TAB 1: HEALTH MONITOR */}
      {activeSubTab === 'health' && (
        <div className="space-y-6">
          {/* Status Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-4 space-y-1.5 border-l-4 border-l-emerald-500 rounded-none">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">Overall Status</span>
              <div className="flex items-center gap-2">
                {report.overallStatus === 'nominal' ? (
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                ) : (
                  <AlertTriangle className="w-5 h-5 text-amber-500" />
                )}
                <span className="text-base font-extrabold capitalize text-slate-800 dark:text-slate-100">
                  {report.overallStatus === 'nominal' ? 'Nominal (Healthy)' : 'Degraded'}
                </span>
              </div>
            </Card>

            <Card className="p-4 space-y-1.5 border-l-4 border-l-indigo-500 rounded-none">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">JS Heap Memory</span>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-indigo-500" />
                <span className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                  {report.systemMemoryUsageMb} MB
                </span>
              </div>
            </Card>

            <Card className="p-4 space-y-1.5 border-l-4 border-l-amber-500 rounded-none">
              <span className="text-[10px] text-slate-400 font-bold uppercase block">API Cost Balance</span>
              <div className="flex items-center gap-2">
                <Coins className="w-5 h-5 text-amber-500" />
                <span className="text-base font-extrabold text-slate-800 dark:text-slate-100">
                  ${telemetryEngine.getDiagnostics().accumulatedCostUsd.toFixed(4)}
                </span>
              </div>
            </Card>
          </div>

          {/* Providers Lists */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-5 space-y-4">
              <h5 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-indigo-500" />
                <span>AI Providers</span>
              </h5>
              <div className="space-y-3">
                {report.services.providers.map((p) => (
                  <div key={p.id} className="flex items-center justify-between text-xs font-bold p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/60">
                    <span className="capitalize">{p.id}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400">{p.latencyMs ? `${p.latencyMs}ms` : 'offline'}</span>
                      <span className={`w-2.5 h-2.5 rounded-full ${p.status === 'online' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-5 space-y-4">
              <h5 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-indigo-500" />
                <span>Installed Skills Status</span>
              </h5>
              <div className="space-y-3">
                {report.services.skills.map((s) => (
                  <div key={s.id} className="flex items-center justify-between text-xs font-bold p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800/60">
                    <span className="font-mono">{s.id}</span>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 text-[10px]">
                      {s.status}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: TELEMETRY LOGS */}
      {activeSubTab === 'telemetry' && (
        <Card className="p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h5 className="text-xs font-black uppercase text-slate-400 flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-indigo-500" />
              <span>Real-Time Operation Telemetry logs</span>
            </h5>
            <button
              onClick={() => telemetryEngine.clearLogs()}
              className="px-2.5 py-1 text-[10px] font-bold text-rose-500 hover:bg-rose-500/10 rounded-md transition-colors border border-rose-500/20"
            >
              Clear Logs
            </button>
          </div>

          <div className="overflow-x-auto max-h-[350px] custom-scrollbar">
            {logs.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No orchestration calls recorded yet.</p>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase text-[9px] tracking-wider">
                    <th className="py-2.5">Time</th>
                    <th className="py-2.5">Type</th>
                    <th className="py-2.5">Target</th>
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5">Duration</th>
                    <th className="py-2.5">Tokens (I/O)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium text-slate-700 dark:text-slate-300">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30">
                      <td className="py-2 font-mono text-[10px] text-slate-400">
                        {new Date(log.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-2">
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${
                          log.type === 'skill' ? 'bg-indigo-500/10 text-indigo-500' :
                          log.type === 'tool' ? 'bg-amber-500/10 text-amber-500' :
                          'bg-emerald-500/10 text-emerald-500'
                        }`}>
                          {log.type}
                        </span>
                      </td>
                      <td className="py-2 font-mono text-[10px]">{log.targetId}</td>
                      <td className="py-2">
                        <span className={`font-semibold ${log.status === 'success' ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {log.status}
                        </span>
                      </td>
                      <td className="py-2 font-mono text-[10px]">{log.durationMs}ms</td>
                      <td className="py-2 font-mono text-[10px] text-slate-400">
                        {log.inputTokens !== undefined ? `${log.inputTokens}/${log.outputTokens}` : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </Card>
      )}

      {/* SUB-TAB 3: ENGINE TOOLS */}
      {activeSubTab === 'tools' && (
        <div className="space-y-4">
          {toolRegistry.getAllTools().map((tool) => (
            <Card key={tool.id} className="p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-indigo-500" />
                  <span className="text-xs font-black text-slate-900 dark:text-slate-100">{tool.name}</span>
                  <span className="font-mono text-[9px] text-slate-400 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800">
                    id: {tool.id}
                  </span>
                </div>

                {/* Tool Metrics */}
                <div className="flex items-center gap-3 text-[10px] font-mono text-slate-400 font-bold">
                  <span>Execs: {tool.metrics.executionCount}</span>
                  <span>Fails: {tool.metrics.failureCount}</span>
                  <span>Avg: {Math.round(tool.metrics.avgDurationMs)}ms</span>
                </div>
              </div>

              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {tool.description}
              </p>

              {/* Scopes & Schemas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800/40 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                    <Lock className="w-3 h-3" /> Required Permissions
                  </span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {tool.permissions.map((p) => (
                      <span key={p} className="px-1.5 py-0.5 rounded bg-slate-200/55 dark:bg-slate-700/60 font-mono text-[9px] text-slate-600 dark:text-slate-300 font-bold">
                        {p}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/40 dark:border-slate-800/40 space-y-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Input Payload Schema</span>
                  <pre className="font-mono text-[10px] text-indigo-600 dark:text-indigo-400 bg-indigo-500/5 p-1.5 rounded mt-1 overflow-x-auto">
                    {JSON.stringify(tool.schema.properties, null, 2)}
                  </pre>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* SUB-TAB 4: SKILL MARKETPLACE */}
      {activeSubTab === 'marketplace' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {marketplaceSkills.map((sk) => {
              const isInstalled = installedIds.includes(sk.manifest.id);
              return (
                <Card key={sk.manifest.id} className="p-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                      <div>
                        <h5 className="text-xs font-black text-slate-900 dark:text-slate-100">
                          {sk.manifest.name}
                        </h5>
                        <span className="text-[9px] font-mono text-slate-400">
                          v{sk.manifest.version} • Author: {sk.manifest.author}
                        </span>
                      </div>
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 capitalize">
                        {sk.manifest.category}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {sk.manifest.description}
                    </p>

                    {/* Capabilities & Metadata */}
                    <div className="space-y-2 text-[10px] font-medium text-slate-600 dark:text-slate-300">
                      <div className="flex flex-wrap gap-1">
                        {sk.manifest.capabilities.map((c) => (
                          <span key={c} className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-400 font-bold uppercase text-[8px]">
                            {c}
                          </span>
                        ))}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-slate-400 text-[9px] font-bold pt-1.5">
                        <span className="flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-emerald-500" /> Digital Sig Verified
                        </span>
                        <span>Installs: {sk.installs}</span>
                        <span>⭐ {sk.rating}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-xs font-black text-indigo-500">
                      {sk.priceUsd === 0 ? 'FREE' : `$${sk.priceUsd}`}
                    </span>

                    {isInstalled ? (
                      <button
                        onClick={() => handleUninstallSkill(sk.manifest.id)}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/10 text-rose-600 hover:bg-rose-500/20 text-xs font-black transition-all flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Uninstall</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleInstallSkill(sk.manifest.id)}
                        className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/10 text-xs font-black transition-all flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Install Skill</span>
                      </button>
                    )}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* SUB-TAB 5: FEATURE FLAGS */}
      {activeSubTab === 'flags' && (
        <Card className="p-5 space-y-4">
          <h5 className="text-xs font-black uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800 pb-2">
            Experimental Platform Toggles
          </h5>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
            {Object.keys(flags).map((key) => {
              const flagKey = key as keyof typeof flags;
              return (
                <div key={flagKey} className="flex items-center justify-between py-3">
                  <div>
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100 capitalize block">
                      {String(flagKey).replace(/([A-Z])/g, ' $1')}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {flagKey === 'experimentalSkills' ? 'Activates dynamic developer marketplace skill loading.' :
                       flagKey === 'betaTools' ? 'Enables advanced OS tool callers and system rollbacks.' :
                       flagKey === 'offlineAiMode' ? 'Forces high-efficiency local model routing constraints.' :
                       'Activates future system capability registries.'}
                    </span>
                  </div>

                  <button
                    onClick={() => handleToggleFlag(flagKey)}
                    className={`w-10 h-5 rounded-full transition-colors relative ${
                      flags[flagKey] ? 'bg-indigo-600' : 'bg-slate-400'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${
                        flags[flagKey] ? 'right-0.5' : 'left-0.5'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
};
