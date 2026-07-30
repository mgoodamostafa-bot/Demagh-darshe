import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import { motion } from 'motion/react';
import { DemaghDarshLogo } from '../../design/components/DemaghDarshLogo';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { storageService } from '../../services/storage';
import { saasRegistry } from '../../services/saas/SaaSRegistry';
import { ambientAudioService, AMBIENT_TRACKS, AmbientType } from '../../services/ambientAudio';
import { Language, Theme, AppMode, FocusTheme, SaaSUser, SaaSProfile, SaaSWorkspace } from '../../types';
import { FocusThemeSelector } from '../focus/FocusThemeSelector';
import { AISettings } from '../../ai/components/AISettings';
import {
  Settings,
  Globe,
  Sun,
  Moon,
  Monitor,
  User,
  Clock,
  Sparkles,
  CheckCircle2,
  Bell,
  Volume2,
  Music,
  Play,
  Pause,
  Cpu,
  Sliders,
  Briefcase,
  Shield,
  Activity,
  RefreshCw,
  Crown,
  Plus,
  Key,
  Users,
  Database,
  Server,
} from 'lucide-react';
import { SupabaseHealthService } from '../../services/saas/SupabaseHealthService';


export const SettingsView: React.FC = () => {
  const { profile, settings, refreshData } = useApp();
  const { t, language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();

  const [activeTab, setActiveTab] = useState<'general' | 'ai' | 'saas'>('saas');

  const [name, setName] = useState(profile.name);
  const [email, setEmail] = useState(profile.email);
  const [dailyResetTime, setDailyResetTime] = useState(settings.dailyResetTime || '04:00');
  const [autoCarryOver, setAutoCarryOver] = useState(settings.autoCarryOverUnfinished);
  const [gamificationEnabled, setGamificationEnabled] = useState(settings.gamificationEnabled);
  const [focusTheme, setFocusTheme] = useState<FocusTheme>(settings.focusTheme || 'apple_ring');

  // Ambient sound settings state
  const [ambientVolume, setAmbientVolume] = useState(ambientAudioService.getVolume());
  const [isPlayingAmbient, setIsPlayingAmbient] = useState(ambientAudioService.isAudioPlaying());
  const [activeTrack, setActiveTrack] = useState<AmbientType>(ambientAudioService.getCurrentTrack() || 'rain');

  const [savedSuccess, setSavedSuccess] = useState(false);

  // SaaS and Workspace state
  const [currentUser, setCurrentUser] = useState<SaaSUser | null>(null);
  const [currentProfile, setCurrentProfile] = useState<SaaSProfile | null>(null);
  const [currentWorkspace, setCurrentWorkspace] = useState<SaaSWorkspace | null>(null);
  const [allWorkspaces, setAllWorkspaces] = useState<SaaSWorkspace[]>([]);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [isCreatingWorkspace, setIsCreatingWorkspace] = useState(false);
  const [selectedTier, setSelectedTier] = useState<string>('free');

  // Supabase Database diagnostics state
  const [dbHealth, setDbHealth] = useState<any>(null);

  const runDbHealthCheck = async () => {
    try {
      const status = await SupabaseHealthService.checkHealth();
      setDbHealth(status);
    } catch (err) {
      console.error('Failed to check database health:', err);
    }
  };

  const loadSaaSData = async () => {
    const auth = saasRegistry.getAuthService();
    const u = await auth.getCurrentUser();
    const p = await auth.getCurrentProfile();
    const w = await auth.getCurrentWorkspace();
    const wsList = await auth.getUserWorkspaces();

    setCurrentUser(u);
    setCurrentProfile(p);
    setCurrentWorkspace(w);
    setAllWorkspaces(wsList);
    if (w) {
      setSelectedTier(w.subscriptionTier);
    }

    // Trigger the Supabase diagnostics check automatically
    await runDbHealthCheck();
  };

  useEffect(() => {
    loadSaaSData();
  }, [activeTab]);

  const handleSwitchWorkspace = async (wsId: string) => {
    try {
      await saasRegistry.getAuthService().switchWorkspace(wsId);
      // Reload the backend sync cache to filter items safely
      await (storageService as any).initializeTenantAndCache();
      refreshData();
      await loadSaaSData();
    } catch (err) {
      console.error('Failed to switch workspace:', err);
    }
  };

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName.trim() || !currentUser) return;
    try {
      setIsCreatingWorkspace(true);
      const storage = saasRegistry.getStorageProvider();
      const allWS = await storage.getItem<SaaSWorkspace[]>('demagh_darsh_auth_all_workspaces', []);
      
      const newWS: SaaSWorkspace = {
        id: 'ws_' + Math.random().toString(36).substring(2, 9),
        name: newWorkspaceName.trim(),
        ownerId: currentUser.id,
        subscriptionTier: 'free',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await storage.setItem('demagh_darsh_auth_all_workspaces', [...allWS, newWS]);
      setNewWorkspaceName('');
      await handleSwitchWorkspace(newWS.id);
    } catch (err) {
      console.error('Failed to create workspace:', err);
    } finally {
      setIsCreatingWorkspace(false);
    }
  };

  const handleUpdateWorkspaceTier = async (tier: any) => {
    if (!currentWorkspace) return;
    try {
      const storage = saasRegistry.getStorageProvider();
      const allWS = await storage.getItem<SaaSWorkspace[]>('demagh_darsh_auth_all_workspaces', []);
      const updatedList = allWS.map((w) =>
        w.id === currentWorkspace.id ? { ...w, subscriptionTier: tier } : w
      );
      await storage.setItem('demagh_darsh_auth_all_workspaces', updatedList);
      
      // Update current workspace too
      const updatedWS = { ...currentWorkspace, subscriptionTier: tier };
      await storage.setItem('demagh_darsh_auth_workspace', updatedWS);
      
      setSelectedTier(tier);
      await loadSaaSData();
    } catch (err) {
      console.error('Failed to update workspace tier:', err);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    storageService.updateProfile({ name, email });
    storageService.updateSettings({
      dailyResetTime,
      autoCarryOverUnfinished: autoCarryOver,
      gamificationEnabled,
      focusTheme,
    });
    refreshData();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleAmbientVolumeChange = (val: number) => {
    setAmbientVolume(val);
    ambientAudioService.setVolume(val);
  };

  const handleToggleAmbientTrack = (trackId: AmbientType) => {
    setActiveTrack(trackId);
    ambientAudioService.play(trackId);
    setIsPlayingAmbient(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-20 md:pb-10 animate-fadeIn">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100">
              {t.settings.title}
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {t.appName} Enterprise Settings & AI Architecture
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center p-1 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800">
        <button
          onClick={() => setActiveTab('saas')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${
            activeTab === 'saas'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <Briefcase className="w-4 h-4 text-emerald-400" />
          <span>{language === 'ar' ? 'مساحات العمل والاشتراكات' : 'Workspaces & SaaS Tiers'}</span>
        </button>

        <button
          onClick={() => setActiveTab('ai')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${
            activeTab === 'ai'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <Cpu className="w-4 h-4 text-amber-300" />
          <span>{language === 'ar' ? 'نظام الذكاء الاصطناعي (AI)' : 'AI Engine'}</span>
        </button>

        <button
          onClick={() => setActiveTab('general')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-2 ${
            activeTab === 'general'
              ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>{language === 'ar' ? 'التفضيلات العامة والمظهر' : 'Appearance'}</span>
        </button>
      </div>

      {/* Tab Content: SaaS Workspaces & Subscriptions */}
      {activeTab === 'saas' && (
        <div className="space-y-6">
          {/* Identity & Workspaces Overview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* User Profile SaaS Identity Card */}
            <Card className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
                <User className="w-4 h-4 text-indigo-500" />
                <span>{language === 'ar' ? 'هوية المستخدم الرقمية' : 'Digital User Identity'}</span>
              </h3>
              
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 font-extrabold text-sm border border-slate-200/40 dark:border-slate-700/40">
                    {currentUser?.displayName ? currentUser.displayName[0] : 'U'}
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">
                      {currentUser?.displayName || 'مستكشف دائم'}
                    </h4>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold font-mono">
                      ID: {currentUser?.id || 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="w-full h-[1px] bg-slate-100 dark:bg-slate-800/60" />

                <div className="grid grid-cols-2 gap-y-2 text-[11px] font-semibold">
                  <span className="text-slate-400">{language === 'ar' ? 'البريد الإلكتروني:' : 'Email:'}</span>
                  <span className="text-slate-700 dark:text-slate-300 text-end font-mono truncate">{currentUser?.email}</span>

                  <span className="text-slate-400">{language === 'ar' ? 'تاريخ الانضمام:' : 'Joined At:'}</span>
                  <span className="text-slate-700 dark:text-slate-300 text-end font-mono">
                    {currentUser?.createdAt ? new Date(currentUser.createdAt).toLocaleDateString() : 'N/A'}
                  </span>

                  <span className="text-slate-400">{language === 'ar' ? 'الرتبة في النظام:' : 'System Authority:'}</span>
                  <span className="text-indigo-600 dark:text-indigo-400 text-end font-black uppercase">
                    {currentProfile?.subscriptionTier} User
                  </span>
                </div>
              </div>
            </Card>

            {/* Active Workspace Selector & Creator */}
            <Card className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
                <Briefcase className="w-4 h-4 text-emerald-500" />
                <span>{language === 'ar' ? 'مساحات العمل النشطة' : 'Active Workspace Engine'}</span>
              </h3>

              <div className="space-y-3">
                {/* Switcher Dropdown */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
                    {language === 'ar' ? 'اختر مساحة العمل الحالية:' : 'Current Active Sandbox:'}
                  </label>
                  <select
                    value={currentWorkspace?.id || ''}
                    onChange={(e) => handleSwitchWorkspace(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 font-black focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    {allWorkspaces.map((ws) => (
                      <option key={ws.id} value={ws.id}>
                        {ws.name} ({ws.subscriptionTier.toUpperCase()})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="w-full h-[1px] bg-slate-100 dark:bg-slate-800/60" />

                {/* Create New Workspace */}
                <form onSubmit={handleCreateWorkspace} className="space-y-2">
                  <label className="text-[11px] font-extrabold text-slate-500 dark:text-slate-400">
                    {language === 'ar' ? 'إنشاء مساحة عمل جديدة مستقلة:' : 'Create Independent Workspace:'}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder={language === 'ar' ? 'اسم مساحة العمل... مثل "دراسة الحساب"' : 'Workspace Name... e.g., "SaaS Startups"'}
                      value={newWorkspaceName}
                      onChange={(e) => setNewWorkspaceName(e.target.value)}
                      className="flex-1 h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                    <Button
                      type="submit"
                      variant="outline"
                      size="sm"
                      disabled={isCreatingWorkspace || !newWorkspaceName.trim()}
                      className="h-9 font-black"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </form>
              </div>
            </Card>
          </div>

          {/* Supabase Database Foundation Diagnostics */}
          <Card className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
              <span className="flex items-center gap-2">
                <Database className="w-4 h-4 text-indigo-500" />
                <span>{language === 'ar' ? 'البنية التحتية والمزامنة (Supabase)' : 'Supabase Backend Infrastructure'}</span>
              </span>
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-[10px] font-black"
                onClick={runDbHealthCheck}
              >
                <RefreshCw className="w-3 h-3 mr-1" />
                {language === 'ar' ? 'فحص الاتصال' : 'Run Diagnostics'}
              </Button>
            </h3>

            <div className="space-y-3 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                  <span className="text-[10px] text-slate-400 font-bold block mb-1">
                    {language === 'ar' ? 'حالة التكوين:' : 'Config Status:'}
                  </span>
                  {dbHealth?.isConfigured ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {language === 'ar' ? 'مُكون كامل' : 'Configured'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-amber-600 dark:text-amber-400">
                      <Sliders className="w-3.5 h-3.5" />
                      {language === 'ar' ? 'محلي فقط' : 'Local Only'}
                    </span>
                  )}
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                  <span className="text-[10px] text-slate-400 font-bold block mb-1">
                    {language === 'ar' ? 'عميل Supabase:' : 'Client Instance:'}
                  </span>
                  {dbHealth?.isClientInitialized ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {language === 'ar' ? 'مُنطلق' : 'Initialized'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-slate-400 dark:text-slate-500">
                      <Activity className="w-3.5 h-3.5" />
                      {language === 'ar' ? 'غير متوفر' : 'Offline Mode'}
                    </span>
                  )}
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                  <span className="text-[10px] text-slate-400 font-bold block mb-1">
                    {language === 'ar' ? 'اتصال قاعدة البيانات:' : 'DB Connectivity:'}
                  </span>
                  {dbHealth?.connectionStatus === 'connected' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-emerald-600 dark:text-emerald-400">
                      <Server className="w-3.5 h-3.5" />
                      {language === 'ar' ? 'متصل' : 'Connected'}
                    </span>
                  ) : dbHealth?.connectionStatus === 'disconnected' ? (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-rose-600 dark:text-rose-400 animate-pulse">
                      <Activity className="w-3.5 h-3.5" />
                      {language === 'ar' ? 'منقطع' : 'Disconnected'}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-black text-slate-400 dark:text-slate-500">
                      <Sliders className="w-3.5 h-3.5" />
                      {language === 'ar' ? 'وضع الاستعداد' : 'Standby'}
                    </span>
                  )}
                </div>
              </div>

              {dbHealth?.errorMessage && (
                <div className="p-3 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400 leading-relaxed font-mono">
                  {dbHealth.errorMessage}
                </div>
              )}

              <div className="p-3.5 bg-indigo-500/5 rounded-2xl border border-indigo-500/10 text-xs text-indigo-900 dark:text-indigo-200/80 leading-relaxed">
                <span className="font-bold flex items-center gap-1.5 text-indigo-700 dark:text-indigo-400 mb-1">
                  <Shield className="w-3.5 h-3.5" />
                  {language === 'ar' ? 'جاهز للمرحلة القادمة' : 'Infrastructure Blueprint Active'}
                </span>
                {language === 'ar'
                  ? 'تم تجهيز الهيكل وإعداد الجداول (profiles, workspaces, workspace_members) وجاهزية محرك المزامنة في السحابة مع الحفاظ على البيانات المحلية آمنة بالكامل.'
                  : 'PostgreSQL architecture and schemas are prepared. Safe local-fallback mechanism protects user experience while offline or without credentials.'}
              </div>
            </div>
          </Card>

          {/* Cloud Sync Status Sandbox display */}
          <Card className="flex items-center justify-between p-4 bg-slate-50/50 dark:bg-slate-900/10 border border-slate-200/60 dark:border-slate-800/50 rounded-2xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <RefreshCw className="w-5 h-5 animate-spin" style={{ animationDuration: '6s' }} />
              </div>
              <div>
                <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">
                  {language === 'ar' ? 'جاهز للمزامنة السحابية الفورية' : 'Cloud Synchronization Engine Ready'}
                </h4>
                <p className="text-[11px] text-slate-400 dark:text-slate-500 font-bold">
                  {language === 'ar'
                    ? 'البيانات مفصولة بالكامل ومحفوظة محلياً، وجاهزة للمزامنة تلقائياً عند ربط قاعدة البيانات.'
                    : 'Workspace database architecture is decoupled, local sandboxed, and ready for instant Cloud Sync.'}
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 text-[10px] font-black tracking-wider uppercase rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400">
              STANDBY
            </span>
          </Card>

          {/* Multi-Tenant Premium SaaS Subscriptions Grid */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Crown className="w-4 h-4 text-amber-500" />
              <h3 className="text-xs font-black text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                {language === 'ar' ? 'فئات الاشتراكات ومستويات الترخيص' : 'Subscription Tiers & Licensing'}
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              {/* Free Tier */}
              <Card
                className={`p-4 relative transition-all cursor-pointer border ${
                  selectedTier === 'free'
                    ? 'border-indigo-500 ring-2 ring-indigo-500/10 bg-indigo-500/5'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
                onClick={() => handleUpdateWorkspaceTier('free')}
              >
                <div className="flex justify-between items-start pb-2">
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">
                    {language === 'ar' ? 'الخطة المجانية' : 'Free Tier'}
                  </h4>
                  {selectedTier === 'free' && (
                    <span className="bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                      {language === 'ar' ? 'نشط' : 'Active'}
                    </span>
                  )}
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-slate-100 pb-2">
                  $0 <span className="text-[10px] text-slate-400 font-bold">/ {language === 'ar' ? 'أبدياً' : 'forever'}</span>
                </div>
                <ul className="text-[10px] space-y-1 text-slate-500 dark:text-slate-400 font-bold list-disc pl-3">
                  <li>{language === 'ar' ? 'مساحة عمل واحدة' : '1 Workspace'}</li>
                  <li>{language === 'ar' ? 'نظام ذكاء اصطناعي محدود' : 'Standard AI usage'}</li>
                  <li>{language === 'ar' ? 'تخزين محلي آمن' : 'Local Sandbox storage'}</li>
                </ul>
              </Card>

              {/* Pro Tier */}
              <Card
                className={`p-4 relative transition-all cursor-pointer border ${
                  selectedTier === 'pro'
                    ? 'border-indigo-500 ring-2 ring-indigo-500/10 bg-indigo-500/5'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
                onClick={() => handleUpdateWorkspaceTier('pro')}
              >
                <div className="flex justify-between items-start pb-2">
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">
                    {language === 'ar' ? 'خطة المحترفين' : 'Pro Tier'}
                  </h4>
                  {selectedTier === 'pro' && (
                    <span className="bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                      {language === 'ar' ? 'نشط' : 'Active'}
                    </span>
                  )}
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-slate-100 pb-2">
                  $9 <span className="text-[10px] text-slate-400 font-bold">/ {language === 'ar' ? 'شهرياً' : 'month'}</span>
                </div>
                <ul className="text-[10px] space-y-1 text-slate-500 dark:text-slate-400 font-bold list-disc pl-3">
                  <li>{language === 'ar' ? 'مساحات عمل غير محدودة' : 'Unlimited Workspaces'}</li>
                  <li>{language === 'ar' ? 'أولوية معالجة الذكاء الاصطناعي' : 'Priority AI Engine'}</li>
                  <li>{language === 'ar' ? 'إحصائيات متقدمة جداً' : 'Deep cognitive analytics'}</li>
                </ul>
              </Card>

              {/* Business Tier */}
              <Card
                className={`p-4 relative transition-all cursor-pointer border ${
                  selectedTier === 'business'
                    ? 'border-indigo-500 ring-2 ring-indigo-500/10 bg-indigo-500/5'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
                onClick={() => handleUpdateWorkspaceTier('business')}
              >
                <div className="flex justify-between items-start pb-2">
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">
                    {language === 'ar' ? 'خطة الأعمال' : 'Business Tier'}
                  </h4>
                  {selectedTier === 'business' && (
                    <span className="bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                      {language === 'ar' ? 'نشط' : 'Active'}
                    </span>
                  )}
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-slate-100 pb-2">
                  $29 <span className="text-[10px] text-slate-400 font-bold">/ {language === 'ar' ? 'شهرياً' : 'month'}</span>
                </div>
                <ul className="text-[10px] space-y-1 text-slate-500 dark:text-slate-400 font-bold list-disc pl-3">
                  <li>{language === 'ar' ? 'مشاركة جماعية حية' : 'Team live collaboration'}</li>
                  <li>{language === 'ar' ? 'مفاتيح API مخصصة بالكامل' : 'Custom workspace keys'}</li>
                  <li>{language === 'ar' ? 'مزامنة في السحابة فورية' : 'Instant SQL DB cloud sync'}</li>
                </ul>
              </Card>

              {/* Enterprise Tier */}
              <Card
                className={`p-4 relative transition-all cursor-pointer border ${
                  selectedTier === 'enterprise'
                    ? 'border-indigo-500 ring-2 ring-indigo-500/10 bg-indigo-500/5'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
                onClick={() => handleUpdateWorkspaceTier('enterprise')}
              >
                <div className="flex justify-between items-start pb-2">
                  <h4 className="text-xs font-black text-slate-800 dark:text-slate-200">
                    {language === 'ar' ? 'خطة الشركات' : 'Enterprise Tier'}
                  </h4>
                  {selectedTier === 'enterprise' && (
                    <span className="bg-indigo-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                      {language === 'ar' ? 'نشط' : 'Active'}
                    </span>
                  )}
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-slate-100 pb-2">
                  Custom <span className="text-[10px] text-slate-400 font-bold">/ {language === 'ar' ? 'سنوياً' : 'yearly'}</span>
                </div>
                <ul className="text-[10px] space-y-1 text-slate-500 dark:text-slate-400 font-bold list-disc pl-3">
                  <li>{language === 'ar' ? 'استضافة سحابية خاصة' : 'Dedicated Private Cloud'}</li>
                  <li>{language === 'ar' ? 'نماذج لغوية مستقلة' : 'Isolated LLM deployments'}</li>
                  <li>{language === 'ar' ? 'اتفاقية مستوى الخدمة' : 'Custom corporate SLAs'}</li>
                </ul>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content: AI OS Engine */}
      {activeTab === 'ai' && <AISettings />}


      {/* Tab Content: General Settings */}
      {activeTab === 'general' && (
        <form onSubmit={handleSave} className="space-y-6">
          {savedSuccess && (
            <div className="flex items-center gap-2 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{t.settings.saveSuccess}</span>
            </div>
          )}

          {/* Appearance & Language */}
          <Card className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
              <Sun className="w-4 h-4 text-indigo-500" />
              <span>{t.settings.appearance}</span>
            </h3>

            {/* Theme Switcher */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.settings.themeLabel}
              </label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
                    theme === 'light'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  <span>{t.settings.themeLight}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
                    theme === 'dark'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  <span>{t.settings.themeDark}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme('system')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
                    theme === 'system'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <Monitor className="w-4 h-4" />
                  <span>{t.settings.themeSystem}</span>
                </button>
              </div>
            </div>

            {/* Language Switcher */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.settings.languageLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setLanguage('ar')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
                    language === 'ar'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                  <span>{t.settings.langArabic}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
                    language === 'en'
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <Globe className="w-4 h-4" />
                  <span>{t.settings.langEnglish}</span>
                </button>
              </div>
            </div>
          </Card>

          {/* Focus Appearance Engine Card */}
          <Card className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
              <Sparkles className="w-4 h-4 text-indigo-500" />
              <span>{language === 'ar' ? 'مظهر وبث مؤقت التركيز (Focus Appearance Engine)' : 'Focus Timer Appearance Engine'}</span>
            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'ar'
                ? 'اختر المظهر البصري المفضل لجلسات التركيز. يتوفر 10 ثيمات فاخرة مصممة بعناية.'
                : 'Select your preferred visual style for focus sessions. 10 premium themes available.'}
            </p>

            <FocusThemeSelector
              selectedTheme={focusTheme}
              onSelectTheme={(th) => {
                setFocusTheme(th);
                storageService.updateSettings({ focusTheme: th });
                refreshData();
              }}
            />
          </Card>

          {/* Ambient Soundscapes Card */}
          <Card className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <Volume2 className="w-4 h-4 text-indigo-500" />
                <span>{language === 'ar' ? 'الأصوات المحيطية وأجواء التركيز (Ambient Engine)' : 'Ambient Soundscapes & Focus Engine'}</span>
              </div>
              {isPlayingAmbient && (
                <button
                  type="button"
                  onClick={() => {
                    ambientAudioService.stop();
                    setIsPlayingAmbient(false);
                  }}
                  className="text-xs font-semibold text-rose-500 hover:underline flex items-center gap-1"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>{language === 'ar' ? 'إيقاف الصوت' : 'Stop Sound'}</span>
                </button>
              )}
            </h3>

            <p className="text-xs text-slate-500 dark:text-slate-400">
              {language === 'ar'
                ? 'موسيقى وأصوات طبيعية حية مولدة برمجياً للمساعدة على التركيز الهادئ أثناء المذاكرة والعمل العميق.'
                : 'Procedural ambient soundscapes designed for calm focus during study and deep work.'}
            </p>

            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <span>{language === 'ar' ? 'مستوى الصوت' : 'Master Volume'}</span>
                  <span className="text-indigo-600 dark:text-indigo-400 font-mono text-[11px]">
                    {Math.round(ambientVolume * 100)}%
                  </span>
                </label>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={ambientVolume}
                onChange={(e) => handleAmbientVolumeChange(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2">
                {AMBIENT_TRACKS.map((track) => {
                  const isSelected = activeTrack === track.id && isPlayingAmbient;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => handleToggleAmbientTrack(track.id)}
                      className={`p-3 rounded-2xl text-start transition-all border flex flex-col justify-between gap-2 ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20'
                          : 'bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-800 hover:border-indigo-500/50'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xl">{track.icon}</span>
                        {isSelected ? (
                          <Pause className="w-4 h-4 fill-white shrink-0" />
                        ) : (
                          <Play className="w-4 h-4 opacity-50 shrink-0" />
                        )}
                      </div>
                      <span className="text-xs font-bold block">
                        {language === 'ar' ? track.nameAr : track.nameEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Card>

          {/* Daily Reset & System Philosophy */}
          <Card className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
              <Clock className="w-4 h-4 text-indigo-500" />
              <span>Daily Reset & Logic</span>
            </h3>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  {t.settings.resetTimeLabel}
                </span>
                <span className="text-[11px] text-slate-500">
                  وقت التصفير اليومي المفضل لبداية يوم جديد.
                </span>
              </div>
              <input
                type="time"
                value={dailyResetTime}
                onChange={(e) => setDailyResetTime(e.target.value)}
                className="h-9 px-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  {t.settings.carryOverLabel}
                </span>
                <span className="text-[11px] text-slate-500">
                  {t.settings.carryOverDesc}
                </span>
              </div>
              <input
                type="checkbox"
                checked={autoCarryOver}
                onChange={(e) => setAutoCarryOver(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
              />
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <div>
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                  {t.settings.gamificationLabel}
                </span>
                <span className="text-[11px] text-slate-500">
                  {t.settings.gamificationDesc}
                </span>
              </div>
              <input
                type="checkbox"
                checked={gamificationEnabled}
                onChange={(e) => setGamificationEnabled(e.target.checked)}
                className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500"
              />
            </div>
          </Card>

          {/* Profile Details */}
          <Card className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2 border-b border-slate-200/80 dark:border-slate-800/80 pb-3">
              <User className="w-4 h-4 text-indigo-500" />
              <span>{t.settings.profileInfo}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="الاسم الكامل"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label="البريد الإلكتروني"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </Card>

          {/* Premium About Section */}
          <Card className="p-6 flex flex-col items-center justify-center text-center space-y-4 bg-slate-50/50 dark:bg-slate-900/20 border border-slate-200/50 dark:border-slate-800/40 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 dark:bg-purple-500/2 rounded-full filter blur-xl pointer-events-none" />
            
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="relative group cursor-pointer"
            >
              <div className="absolute inset-0 bg-purple-500/10 rounded-full filter blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />
              <DemaghDarshLogo className="w-14 h-14 drop-shadow-[0_0_8px_rgba(168,85,247,0.3)] group-hover:drop-shadow-[0_0_12px_rgba(168,85,247,0.5)] transition-all duration-300" />
            </motion.div>

            <div className="space-y-1.5 max-w-sm">
              <h4 className="text-xs font-black text-slate-800 dark:text-slate-200 tracking-wider uppercase font-sans">
                {language === 'ar' ? 'دماغ درش | النظام والبيانات' : 'Demagh Darsh Personal AI OS'}
              </h4>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-bold leading-relaxed">
                {language === 'ar'
                  ? 'منصة الإنتاجية والتحصيل العلمي المتكاملة الموجهة للطلاب ورواد الأعمال.'
                  : 'Enterprise-grade cognitive workspace engine and knowledge compiler.'}
              </p>
            </div>

            <div className="w-full h-[1px] bg-slate-200/50 dark:bg-slate-800/50 my-2" />

            <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-start max-w-xs mx-auto text-[11px] w-full">
              <div className="text-slate-400 dark:text-slate-500 font-bold">
                {language === 'ar' ? 'إصدار النظام' : 'System Version'}
              </div>
              <div className="text-slate-700 dark:text-slate-300 font-extrabold text-end font-mono">
                v2.4.0-Enterprise
              </div>

              <div className="text-slate-400 dark:text-slate-500 font-bold">
                {language === 'ar' ? 'رقم البناء' : 'Build Number'}
              </div>
              <div className="text-slate-700 dark:text-slate-300 font-extrabold text-end font-mono">
                2026.07.29-A
              </div>

              <div className="text-slate-400 dark:text-slate-500 font-bold">
                {language === 'ar' ? 'المطور' : 'Developer'}
              </div>
              <div className="text-slate-700 dark:text-slate-300 font-extrabold text-end">
                Demagh Darsh Team
              </div>

              <div className="text-slate-400 dark:text-slate-500 font-bold">
                {language === 'ar' ? 'التراخيص' : 'Licensing'}
              </div>
              <div className="text-slate-700 dark:text-slate-300 font-extrabold text-end text-emerald-600 dark:text-emerald-400">
                Active Sandbox
              </div>
            </div>

            <p className="text-[10px] font-bold text-slate-400 dark:text-slate-600 pt-2 uppercase tracking-wide">
              {language === 'ar'
                ? 'حقوق النشر © ٢٠٢٦ دماغ درش. جميع الحقوق محفوظة.'
                : 'Copyright © 2026 Demagh Darsh Personal OS. All rights reserved.'}
            </p>
          </Card>

          <div className="flex justify-end">
            <Button variant="primary" type="submit" size="md">
              {t.common.save}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};
