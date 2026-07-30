import React, { useState, useEffect } from 'react';
import {
  Bot,
  Brain,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Play,
  RotateCcw,
  Zap,
  ShieldCheck,
  Clock,
  ArrowRight,
  FileText,
  Activity,
  Calendar,
  Layers,
  Search,
  Check,
  X,
  Plus,
  Trash2,
  History,
  Target,
} from 'lucide-react';
import { AgentEngine } from '../../ai/agent/AgentEngine';
import { WorkflowState } from '../../ai/agent/WorkflowEngine';
import { AutomationRule, HistoryEntry } from '../../ai/agent/types';
import { useLanguage } from '../../context/LanguageContext';
import { useApp } from '../../context/AppContext';

export const AgentWorkspaceView: React.FC = () => {
  const { isRTL } = useLanguage();
  const { refreshData, stats, tasks, exams, projects, focusSessions } = useApp();
  const agentEngine = AgentEngine.getInstance();

  const [activeTab, setActiveTab] = useState<'workspace' | 'history' | 'memory'>('workspace');
  const [queryInput, setQueryInput] = useState('');
  const [userNotes, setUserNotes] = useState('');
  const [workflowState, setWorkflowState] = useState<WorkflowState>(() => agentEngine.getState());
  const [proactiveRules, setProactiveRules] = useState<AutomationRule[]>([]);
  const [auditHistory, setAuditHistory] = useState<HistoryEntry[]>([]);
  const [newMemoryFact, setNewMemoryFact] = useState('');
  const [memoryCategory, setMemoryCategory] = useState<'preference' | 'academic' | 'workflow' | 'habit'>('workflow');

  const updateStateAndData = () => {
    setWorkflowState(agentEngine.getState());
    setProactiveRules(agentEngine.getProactiveAutomations());
    setAuditHistory(agentEngine.getAuditHistory());
    refreshData();
  };

  useEffect(() => {
    updateStateAndData();
  }, []);

  const handleRunQuery = async (queryText: string) => {
    if (!queryText.trim()) return;
    setQueryInput(queryText);
    const newState = await agentEngine.processQuery(queryText);
    setWorkflowState(newState);
  };

  const handleApproveAndExecute = async () => {
    const newState = await agentEngine.approveAndExecute(userNotes, (current, total, title) => {
      setWorkflowState(agentEngine.getState());
    });
    setWorkflowState(newState);
    updateStateAndData();
  };

  const handleRejectPlan = () => {
    const newState = agentEngine.rejectPlan('Rejected by user in UI.');
    setWorkflowState(newState);
    updateStateAndData();
  };

  const handleRollbackRun = async (historyId: string) => {
    const success = await agentEngine.rollbackRun(historyId);
    if (success) {
      updateStateAndData();
    }
  };

  const handleAddMemoryFact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemoryFact.trim()) return;
    agentEngine.addMemoryFact(memoryCategory, newMemoryFact.trim());
    setNewMemoryFact('');
    updateStateAndData();
  };

  const quickPrompts = isRTL
    ? [
        { label: 'امتحان خلال 5 أيام (خطة مكثفة)', query: 'I have an exam in 5 days, build intensive study plan' },
        { label: 'تفكيك مشروع إلى مهام إنجاز', query: 'Break project down into tasks and sprint milestones' },
        { label: 'إعادة جدولة المهام المتأخرة', query: 'Reschedule my overdue tasks to available focus slots' },
        { label: 'تجهيز جلسات تركيز للفرز', query: 'Schedule a 25 minute focus block for top priority task' },
        { label: 'تحليل إنتاجية اليوم', query: 'Analyze my productivity and recommend next steps' },
      ]
    : [
        { label: 'Exam in 5 days (Intensive Prep)', query: 'I have an exam in 5 days, build intensive study plan' },
        { label: 'Decompose project into tasks', query: 'Break project down into tasks and sprint milestones' },
        { label: 'Reschedule overdue tasks', query: 'Reschedule my overdue tasks to available focus slots' },
        { label: 'Schedule Pomodoro focus block', query: 'Schedule a 25 minute focus block for top priority task' },
        { label: 'Analyze daily productivity', query: 'Analyze my productivity and recommend next steps' },
      ];

  const pendingTasksCount = tasks.filter((t) => t.status !== 'completed' && t.status !== 'archived').length;
  const overdueTasksCount = tasks.filter((t) => t.dueDate && t.dueDate < new Date().toISOString().split('T')[0] && t.status !== 'completed').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 border border-indigo-500/20 p-6 md:p-8 shadow-xl text-white">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              {isRTL ? 'المساعد الذكي لنظام التشغيل' : 'Enterprise OS Autonomous Agent'}
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
              {isRTL ? 'المساعد الذكي لدماغ درش' : 'Demagh Darsh Enterprise Agent'}
            </h1>
            <p className="text-sm md:text-base text-indigo-200/80 max-w-2xl leading-relaxed">
              {isRTL
                ? 'يفهم سياق عملك، يحلل الأهداف، يخطط خطوات دقيقة، ويعرض المعاينة للموافقة قبل التنفيذ الآمن.'
                : 'Understands your context, plans multi-step actions, seeks explicit approval, executes safely, and maintains full undo history.'}
            </p>
          </div>

          {/* OS Context Quick Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-900/60 p-3 rounded-xl border border-white/10 backdrop-blur-sm">
            <div className="p-2 text-center">
              <span className="text-xs text-slate-400 block">{isRTL ? 'سلسلة الإنجاز' : 'Streak'}</span>
              <span className="text-lg font-bold text-amber-400">{stats.streakDays || 1} 🔥</span>
            </div>
            <div className="p-2 text-center">
              <span className="text-xs text-slate-400 block">{isRTL ? 'المهام المعلقة' : 'Pending'}</span>
              <span className="text-lg font-bold text-indigo-400">{pendingTasksCount}</span>
            </div>
            <div className="p-2 text-center">
              <span className="text-xs text-slate-400 block">{isRTL ? 'المهام المتأخرة' : 'Overdue'}</span>
              <span className={`text-lg font-bold ${overdueTasksCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                {overdueTasksCount}
              </span>
            </div>
            <div className="p-2 text-center">
              <span className="text-xs text-slate-400 block">{isRTL ? 'نقاط الخبرة' : 'Total XP'}</span>
              <span className="text-lg font-bold text-cyan-400">{stats.xp || 0}</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <div className="relative z-10 flex items-center gap-2 mt-6 border-t border-white/10 pt-4">
          <button
            onClick={() => setActiveTab('workspace')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'workspace'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Bot className="w-4 h-4" />
            {isRTL ? 'مساحة عمل Agent' : 'Agent Workspace'}
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <History className="w-4 h-4" />
            {isRTL ? 'سجل العمليات والتراجع' : 'Audit History & Undo'}
            {auditHistory.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-indigo-400/30 text-indigo-200 text-[10px]">
                {auditHistory.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('memory')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              activeTab === 'memory'
                ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                : 'bg-white/5 text-slate-300 hover:bg-white/10'
            }`}
          >
            <Brain className="w-4 h-4" />
            {isRTL ? 'ذاكرة المستخدم' : 'Agent Memory'}
          </button>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'workspace' && (
        <div className="space-y-6">
          {/* Proactive Automations Bar */}
          {proactiveRules.length > 0 && (
            <div className="p-4 rounded-xl bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-500" />
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    {isRTL ? 'توصيات الاستباقية للنظام (Proactive Automations)' : 'System Proactive Triggers'}
                  </span>
                </div>
                <span className="text-[10px] text-amber-700/80 dark:text-amber-300/80 font-medium">
                  {isRTL ? 'تتطلب موافقتك دائماً' : 'Requires Approval'}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {proactiveRules.map((rule) => (
                  <div
                    key={rule.id}
                    className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-amber-500/30 shadow-sm space-y-2 text-left rtl:text-right"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-xs font-bold text-slate-900 dark:text-slate-100">{rule.title}</h4>
                      <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-700 dark:text-amber-300">
                        Proactive
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 line-clamp-2">{rule.description}</p>
                    <button
                      onClick={() => handleRunQuery(rule.actionPrompt)}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold transition-all"
                    >
                      <Play className="w-3 h-3" />
                      {isRTL ? 'إنشاء الخطة والمراجعة' : 'Generate Plan & Preview'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Natural Language Command Bar */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Brain className="w-4 h-4 text-indigo-500" />
                {isRTL ? 'اطلب من المساعد التخطيط أو التنفيذ' : 'Command AI Agent'}
              </label>
              {workflowState.step !== 'idle' && (
                <button
                  onClick={() => {
                    agentEngine.resetState();
                    setWorkflowState(agentEngine.getState());
                  }}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  {isRTL ? 'إعادة تعيين' : 'Reset Pipeline'}
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleRunQuery(queryInput)}
                placeholder={
                  isRTL
                    ? 'مثال: "عندي امتحان بعد 5 أيام سو لي خطة مذاكرة مكثفة" أو "فكك مشروع التطبيق إلى مهام"'
                    : 'e.g. "I have an exam in 5 days build intensive study plan" or "Decompose app project into tasks"'
                }
                className="flex-1 px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={() => handleRunQuery(queryInput)}
                disabled={!queryInput.trim() || workflowState.step === 'executing'}
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                {isRTL ? 'تخطيط وتحليل' : 'Plan & Reason'}
              </button>
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-slate-400">{isRTL ? 'مقترحات سريعة:' : 'Quick Prompts:'}</span>
              {quickPrompts.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleRunQuery(chip.query)}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-slate-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 text-xs font-medium border border-slate-200 dark:border-slate-700 transition-all"
                >
                  {chip.label}
                </button>
              ))}
            </div>
          </div>

          {/* Stepper Flow Cards */}
          {workflowState.step !== 'idle' && (
            <div className="space-y-6">
              {/* Step 1 & 2: Intent & Reasoning */}
              {workflowState.intent && workflowState.reasoning && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Intent Card */}
                  <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-indigo-500" />
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {isRTL ? '1. كشف النية والكيانات' : '1. Intent & Entities Detected'}
                        </h3>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                        {workflowState.intent.confidence}% Confidence
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300">
                      <div>
                        <span className="font-semibold text-slate-500">{isRTL ? 'النية الرئيسية:' : 'Primary Intent:'}</span>{' '}
                        <span className="font-mono bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 px-1.5 py-0.5 rounded">
                          {workflowState.intent.primaryIntent}
                        </span>
                      </div>
                      {workflowState.intent.secondaryIntents.length > 0 && (
                        <div>
                          <span className="font-semibold text-slate-500">{isRTL ? 'النوايا الثانوية:' : 'Secondary:'}</span>{' '}
                          {workflowState.intent.secondaryIntents.join(', ')}
                        </div>
                      )}
                      <p className="text-slate-500 dark:text-slate-400 italic pt-1">{workflowState.intent.explanation}</p>
                    </div>
                  </div>

                  {/* Reasoning Card */}
                  <div className="p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                      <div className="flex items-center gap-2">
                        <Brain className="w-4 h-4 text-purple-500" />
                        <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                          {isRTL ? '2. التبرير والأدلة (Reasoning)' : '2. Decision Reasoning & Evidence'}
                        </h3>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                          workflowState.reasoning.riskAnalysis.level === 'high'
                            ? 'bg-rose-500/10 text-rose-600'
                            : workflowState.reasoning.riskAnalysis.level === 'medium'
                            ? 'bg-amber-500/10 text-amber-600'
                            : 'bg-emerald-500/10 text-emerald-600'
                        }`}
                      >
                        Risk: {workflowState.reasoning.riskAnalysis.level.toUpperCase()}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      {workflowState.reasoning.whyRecommendation}
                    </p>

                    <div className="space-y-1">
                      <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                        {isRTL ? 'الأسباب الرئيسية:' : 'Key Reasons:'}
                      </span>
                      <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-400 space-y-0.5">
                        {workflowState.reasoning.keyReasons.map((r, i) => (
                          <li key={i}>{r}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {/* Step 3 & 4: Plan & Approval */}
              {workflowState.plan && workflowState.approvalRequest && (
                <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border-2 border-indigo-500/30 shadow-xl space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-5 h-5 text-indigo-500" />
                        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                          {workflowState.plan.goal}
                        </h3>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{workflowState.plan.summary}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right rtl:text-left text-xs">
                        <span className="text-slate-400 block">{isRTL ? 'الوقت التقديري' : 'Est. Duration'}</span>
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">
                          {workflowState.plan.estimatedTimeMinutes} {isRTL ? 'دقيقة' : 'min'}
                        </span>
                      </div>
                      <div className="text-right rtl:text-left text-xs border-l border-slate-200 dark:border-slate-800 pl-3 rtl:pr-3 rtl:pl-0">
                        <span className="text-slate-400 block">{isRTL ? 'الخطوات' : 'Actions'}</span>
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          {workflowState.plan.requiredActions.length}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Proposed Actions Table / List */}
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      {isRTL ? 'جدول العمليات المقترحة للمعاينة:' : 'Proposed Action List For Approval:'}
                    </h4>
                    <div className="space-y-2">
                      {workflowState.plan.requiredActions.map((action, idx) => (
                        <div
                          key={action.id}
                          className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-6 h-6 rounded-full bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold flex items-center justify-center text-xs">
                              {idx + 1}
                            </span>
                            <div>
                              <span className="font-bold text-slate-900 dark:text-slate-100 block">{action.title}</span>
                              <span className="text-[11px] text-slate-500">{action.description}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                action.riskLevel === 'high'
                                  ? 'bg-rose-500/10 text-rose-600'
                                  : action.riskLevel === 'medium'
                                  ? 'bg-amber-500/10 text-amber-600'
                                  : 'bg-emerald-500/10 text-emerald-600'
                              }`}
                            >
                              {action.riskLevel.toUpperCase()}
                            </span>
                            <span className="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[10px] font-mono">
                              {action.status}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Execution Progress Bar if executing */}
                  {workflowState.step === 'executing' && (
                    <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-2">
                      <div className="flex items-center justify-between text-xs font-bold text-indigo-700 dark:text-indigo-300">
                        <span className="flex items-center gap-2">
                          <Activity className="w-4 h-4 animate-spin text-indigo-600" />
                          {isRTL ? 'جاري تنفيذ العمليات بآمان...' : 'Executing Actions Safely...'}
                        </span>
                        <span>
                          {workflowState.progress?.current || 0} / {workflowState.progress?.total || 0}
                        </span>
                      </div>
                      <div className="w-full bg-indigo-200 dark:bg-indigo-900 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-indigo-600 h-full transition-all duration-300"
                          style={{
                            width: `${
                              ((workflowState.progress?.current || 0) / (workflowState.progress?.total || 1)) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Approval Decision Controls */}
                  {workflowState.step === 'awaiting_approval' && (
                    <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-4">
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          {isRTL ? 'ملاحظات المستخدم (اختياري):' : 'Optional User Directives / Notes:'}
                        </label>
                        <input
                          type="text"
                          value={userNotes}
                          onChange={(e) => setUserNotes(e.target.value)}
                          placeholder={isRTL ? 'إضافة توجيه خاص للتنفيذ...' : 'Add custom directives before execution...'}
                          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-end gap-3">
                        <button
                          onClick={handleRejectPlan}
                          className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-rose-300 dark:border-rose-800 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-xs font-semibold flex items-center justify-center gap-2 transition-all"
                        >
                          <X className="w-4 h-4" />
                          {isRTL ? 'رفض الخطة' : 'Reject Plan'}
                        </button>
                        <button
                          onClick={handleApproveAndExecute}
                          className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all"
                        >
                          <Check className="w-4 h-4" />
                          {isRTL ? 'اعتماد وتنفيذ الخطة' : 'Approve & Execute Safely'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Execution Post-Mortem Report */}
              {workflowState.executionReport && (
                <div className="p-6 rounded-2xl bg-emerald-500/10 border-2 border-emerald-500/30 shadow-lg space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                      <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                          {isRTL ? 'تم تنفيذ الخطة بنجاح والتحقق منها' : 'Execution Completed & Verified'}
                        </h3>
                        <span className="text-xs text-slate-500">
                          Duration: {workflowState.executionReport.durationMs}ms | Total Actions:{' '}
                          {workflowState.executionReport.totalActions}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleRollbackRun(workflowState.executionReport!.id)}
                      className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-1.5 transition-all"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      {isRTL ? 'تراجع عن العملية (Undo)' : 'Rollback / Undo'}
                    </button>
                  </div>

                  {workflowState.executionReport.recommendations.length > 0 && (
                    <div className="p-3 rounded-xl bg-white/60 dark:bg-slate-900/60 border border-emerald-500/20 text-xs space-y-1">
                      <span className="font-bold text-emerald-700 dark:text-emerald-400 block">
                        {isRTL ? 'التوصيات والخطوات القادمة:' : 'Recommendations & Next Steps:'}
                      </span>
                      <ul className="list-disc list-inside text-slate-700 dark:text-slate-300 space-y-0.5">
                        {workflowState.executionReport.recommendations.map((rec, i) => (
                          <li key={i}>{rec}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* History & Rollback Tab */}
      {activeTab === 'history' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <History className="w-5 h-5 text-indigo-500" />
              {isRTL ? 'سجل التدقيق للعمليات وإمكانية التراجع' : 'Agent Audit History & Rollback Ledger'}
            </h3>
            <span className="text-xs text-slate-400">Total Runs: {auditHistory.length}</span>
          </div>

          {auditHistory.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-sm">
              {isRTL ? 'لا توجد عمليات سابقة في السجل حتى الآن.' : 'No previous agent executions recorded yet.'}
            </div>
          ) : (
            <div className="space-y-3">
              {auditHistory.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-slate-100">"{item.userRequest}"</span>
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-600">
                        {item.intents.join(', ')}
                      </span>
                    </div>
                    <p className="text-slate-500 dark:text-slate-400">{item.planSummary}</p>
                    <span className="text-[10px] text-slate-400 block">
                      {new Date(item.timestamp).toLocaleString()} | Actions: {item.actionsCount}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {item.rolledBack ? (
                      <span className="px-3 py-1 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-500 text-xs font-semibold">
                        {isRTL ? 'تم التراجع عن العملية' : 'Rolled Back'}
                      </span>
                    ) : item.canRollback ? (
                      <button
                        onClick={() => handleRollbackRun(item.id)}
                        className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold flex items-center gap-1.5 transition-all"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        {isRTL ? 'تراجع (Undo)' : 'Rollback'}
                      </button>
                    ) : (
                      <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 text-xs font-semibold">
                        {item.approvalStatus}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Memory Tab */}
      {activeTab === 'memory' && (
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Brain className="w-5 h-5 text-purple-500" />
              {isRTL ? 'ذاكرة وتفضيلات المساعد الذكي' : 'Agent User Memory Facts'}
            </h3>
          </div>

          {/* Add Fact Form */}
          <form onSubmit={handleAddMemoryFact} className="flex flex-col sm:flex-row gap-3">
            <select
              value={memoryCategory}
              onChange={(e) => setMemoryCategory(e.target.value as any)}
              className="px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
            >
              <option value="workflow">Workflow</option>
              <option value="academic">Academic</option>
              <option value="preference">Preference</option>
              <option value="habit">Habit</option>
            </select>
            <input
              type="text"
              value={newMemoryFact}
              onChange={(e) => setNewMemoryFact(e.target.value)}
              placeholder={isRTL ? 'إضافة حقيقة أو تفضيل يحفظه المساعد...' : 'Add a user memory fact or preference...'}
              className="flex-1 px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!newMemoryFact.trim()}
              className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
            >
              <Plus className="w-4 h-4" />
              {isRTL ? 'إضافة للذاكرة' : 'Save Fact'}
            </button>
          </form>

          {/* Fact List */}
          <div className="space-y-2">
            {agentEngine.getMemoryFacts().map((mem) => (
              <div
                key={mem.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs"
              >
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-600 dark:text-purple-400 font-mono text-[10px]">
                    {mem.category}
                  </span>
                  <span className="text-slate-800 dark:text-slate-200">{mem.fact}</span>
                </div>
                <span className="text-[10px] text-slate-400">{new Date(mem.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
