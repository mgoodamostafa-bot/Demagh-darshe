/**
 * Privacy & Personal Intelligence Dashboard
 * Demagh Darsh Personalization System
 */

import React, { useState, useEffect } from 'react';
import {
  Shield,
  Brain,
  Sliders,
  Sparkles,
  Clock,
  Eye,
  Trash2,
  Download,
  Upload,
  Pause,
  Play,
  CheckCircle,
  RefreshCw,
  Edit3,
  Lock,
  UserCheck,
  Zap,
  Info,
  ChevronRight,
  BookOpen,
  Award,
  BarChart2,
  FileText,
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { PersonalizationManager } from '../../ai/personalization/PersonalizationManager';
import {
  UserPreferences,
  PrivacyConsentSettings,
  BehavioralObservation,
  DetectedRoutine,
  FocusMetrics,
  LearningStyleProfile,
  ProductivityProfile,
  SmartInsight,
  AdaptiveRecommendation,
} from '../../ai/personalization/AdaptiveModels';

export const PrivacyDashboardView: React.FC = () => {
  const { isRTL, t } = useLanguage();
  const personalization = PersonalizationManager.getInstance();

  // State
  const [activeTab, setActiveTab] = useState<'privacy' | 'profile' | 'behavior' | 'insights' | 'memory'>('privacy');
  const [preferences, setPreferences] = useState<UserPreferences>(personalization.preferenceEngine.getPreferences());
  const [consent, setConsent] = useState<PrivacyConsentSettings>(personalization.consentManager.getConsent());
  const [observations, setObservations] = useState<BehavioralObservation[]>(personalization.behaviorAnalyzer.getObservations());
  const [routines, setRoutines] = useState<DetectedRoutine[]>(personalization.routineDetector.getRoutines());
  const [focusMetrics, setFocusMetrics] = useState<FocusMetrics>(personalization.focusAnalyzer.getMetrics());
  const [learningProfile, setLearningProfile] = useState<LearningStyleProfile>(personalization.learningStyleAnalyzer.getProfile());
  const [productivityProfile, setProductivityProfile] = useState<ProductivityProfile>(personalization.productivityProfiler.getProfile());
  const [insights, setInsights] = useState<SmartInsight[]>(personalization.insightGenerator.getInsights());
  const [recommendations, setRecommendations] = useState<AdaptiveRecommendation[]>(personalization.recommendationEngine.getRecommendations());

  // Edit Modals / Form State
  const [editingPref, setEditingPref] = useState<boolean>(false);
  const [importJsonText, setImportJsonText] = useState<string>('');
  const [showImportModal, setShowImportModal] = useState<boolean>(false);
  const [showConfirmWipe, setShowConfirmWipe] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Subscribe to changes
  useEffect(() => {
    const unsubscribe = personalization.subscribe(() => {
      setPreferences(personalization.preferenceEngine.getPreferences());
      setConsent(personalization.consentManager.getConsent());
      setObservations(personalization.behaviorAnalyzer.getObservations());
      setRoutines(personalization.routineDetector.getRoutines());
      setFocusMetrics(personalization.focusAnalyzer.getMetrics());
      setLearningProfile(personalization.learningStyleAnalyzer.getProfile());
      setProductivityProfile(personalization.productivityProfiler.getProfile());
      setInsights(personalization.insightGenerator.getInsights());
      setRecommendations(personalization.recommendationEngine.getRecommendations());
    });
    return unsubscribe;
  }, [personalization]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    personalization.preferenceEngine.updatePreferences(preferences);
    setEditingPref(false);
    showToast('Preferences updated successfully');
  };

  const handleTogglePersonalization = () => {
    if (consent.isPersonalizationEnabled) {
      personalization.consentManager.disablePersonalization();
      showToast('Personalization disabled');
    } else {
      personalization.consentManager.enablePersonalization();
      showToast('Personalization enabled');
    }
  };

  const handleTogglePause = () => {
    if (consent.isLearningPaused) {
      personalization.consentManager.resumeLearning();
      showToast('Learning resumed');
    } else {
      personalization.consentManager.pauseLearning();
      showToast('Learning paused');
    }
  };

  const handleExport = () => {
    const json = personalization.consentManager.exportProfileData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `demagh_darsh_personal_profile_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Profile exported as JSON');
  };

  const handleImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const success = personalization.consentManager.importProfileData(importJsonText);
    if (success) {
      showToast('Profile imported successfully');
      setShowImportModal(false);
      setImportJsonText('');
    } else {
      alert('Invalid JSON file format.');
    }
  };

  const handleWipeData = () => {
    personalization.consentManager.forgetEverything();
    setShowConfirmWipe(false);
    showToast('All personalization data forgotten & reset');
  };

  const handleDeleteObservation = (id: string) => {
    personalization.privacyManager.deleteItem('observation', id);
    showToast('Observation deleted');
  };

  const handleDeleteRoutine = (id: string) => {
    personalization.privacyManager.deleteItem('routine', id);
    showToast('Routine pattern deleted');
  };

  const handleDeleteInsight = (id: string) => {
    personalization.privacyManager.deleteItem('insight', id);
    showToast('Insight removed');
  };

  return (
    <div className={`p-4 md:p-8 max-w-7xl mx-auto space-y-6 ${isRTL ? 'rtl' : 'ltr'}`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-4 py-3 rounded-xl shadow-xl flex items-center space-x-3 text-sm font-medium animate-fade-in">
          <CheckCircle className="w-5 h-5 text-emerald-400 dark:text-emerald-600" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-900/90 via-indigo-900/80 to-slate-900 text-white rounded-3xl p-6 md:p-8 shadow-xl border border-purple-500/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-semibold">
              <Shield className="w-3.5 h-3.5" />
              <span>Personal Intelligence & Privacy Governance</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Adaptive Learning & Control Hub</h1>
            <p className="text-sm text-purple-200/80 max-w-2xl leading-relaxed">
              Your AI adapts to your unique study routines, focus thresholds, and work style.
              Everything remains transparent, editable, and completely under your control.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleTogglePause}
              className={`px-4 py-2.5 rounded-xl font-medium text-xs flex items-center space-x-2 transition ${
                consent.isLearningPaused
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30'
                  : 'bg-white/10 hover:bg-white/20 text-white border border-white/20'
              }`}
            >
              {consent.isLearningPaused ? (
                <>
                  <Play className="w-4 h-4 text-amber-400" />
                  <span>Resume Learning</span>
                </>
              ) : (
                <>
                  <Pause className="w-4 h-4" />
                  <span>Pause Learning</span>
                </>
              )}
            </button>

            <button
              onClick={handleTogglePersonalization}
              className={`px-4 py-2.5 rounded-xl font-medium text-xs flex items-center space-x-2 transition ${
                consent.isPersonalizationEnabled
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>{consent.isPersonalizationEnabled ? 'Engine Active' : 'Engine Disabled'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-gray-200 dark:border-gray-800 pb-2 overflow-x-auto">
        {[
          { id: 'privacy', label: 'Privacy & Governance', icon: <Shield className="w-4 h-4" /> },
          { id: 'profile', label: 'AI User Profile', icon: <Sliders className="w-4 h-4" /> },
          { id: 'behavior', label: 'Observed Routines', icon: <Clock className="w-4 h-4" /> },
          { id: 'insights', label: 'Smart Insights', icon: <Sparkles className="w-4 h-4 text-amber-500" /> },
          { id: 'memory', label: 'Stored Data Inspector', icon: <Brain className="w-4 h-4 text-purple-500" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center space-x-2 whitespace-nowrap transition-all ${
              activeTab === tab.id
                ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: PRIVACY & GOVERNANCE */}
      {activeTab === 'privacy' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            {/* Consent Controls */}
            <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-gray-900 dark:text-white">Privacy Controls & Transparency</h2>
                    <p className="text-xs text-gray-5-00 text-gray-500 dark:text-gray-400">
                      You are in full control of how Demagh Darsh learns from your activity.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Enable Adaptive Personalization</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Allows AI to adapt schedules and recommendations based on study patterns.</p>
                  </div>
                  <button
                    onClick={handleTogglePersonalization}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      consent.isPersonalizationEnabled ? 'bg-purple-600' : 'bg-gray-300 dark:bg-gray-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        consent.isPersonalizationEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800">
                  <div>
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">Pause Active Learning</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Temporarily suspend pattern detection without clearing existing preferences.</p>
                  </div>
                  <button
                    onClick={handleTogglePause}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                      consent.isLearningPaused ? 'bg-amber-500' : 'bg-gray-300 dark:bg-gray-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                        consent.isLearningPaused ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Data Import / Export / Forget */}
              <div className="border-t border-gray-100 dark:border-gray-800 pt-6 space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">Data Portability & Erasure</h3>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={handleExport}
                    className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-semibold flex items-center space-x-2 transition"
                  >
                    <Download className="w-4 h-4 text-blue-500" />
                    <span>Export Profile JSON</span>
                  </button>

                  <button
                    onClick={() => setShowImportModal(true)}
                    className="px-4 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-semibold flex items-center space-x-2 transition"
                  >
                    <Upload className="w-4 h-4 text-purple-500" />
                    <span>Import Profile JSON</span>
                  </button>

                  <button
                    onClick={() => setShowConfirmWipe(true)}
                    className="px-4 py-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/30 text-xs font-semibold flex items-center space-x-2 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Forget & Reset Everything</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Side Info Panel */}
          <div className="space-y-6">
            <div className="bg-gradient-to-b from-purple-500/10 to-indigo-500/5 border border-purple-500/20 rounded-2xl p-6 space-y-4">
              <div className="flex items-center space-x-2 text-purple-600 dark:text-purple-400 font-bold text-sm">
                <Lock className="w-4 h-4" />
                <span>Our Non-Creepy Privacy Guarantee</span>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
                We strictly adhere to complete user agency. Demagh Darsh never judgments your habits,
                sells data, or keeps invisible tracking logs. Every insight is backed by visible, inspectable evidence.
              </p>
              <div className="pt-2 border-t border-purple-500/20 text-[11px] text-gray-500 space-y-1">
                <div className="flex items-center justify-between">
                  <span>Engine Status:</span>
                  <span className="font-semibold text-emerald-500">{consent.isPersonalizationEnabled ? 'Active' : 'Disabled'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Learning Status:</span>
                  <span className="font-semibold text-indigo-500">{consent.isLearningPaused ? 'Paused' : 'Active'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: AI USER PROFILE */}
      {activeTab === 'profile' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm space-y-6">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                  <Sliders className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-gray-900 dark:text-white">AI Personalization Profile</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Configure explicitly preferred explanation, planning, and focus settings.</p>
                </div>
              </div>
              <button
                onClick={() => setEditingPref(!editingPref)}
                className="px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold flex items-center space-x-2 shadow hover:bg-purple-700 transition"
              >
                <Edit3 className="w-4 h-4" />
                <span>{editingPref ? 'Cancel' : 'Edit Profile'}</span>
              </button>
            </div>

            {editingPref ? (
              <form onSubmit={handleSavePreferences} className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Explanation Style</label>
                  <select
                    value={preferences.explanationStyle}
                    onChange={(e) => setPreferences({ ...preferences, explanationStyle: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    <option value="concise">Concise & Direct</option>
                    <option value="detailed">Detailed & Thorough</option>
                    <option value="step-by-step">Step-by-step Guided</option>
                    <option value="analogy-driven">Analogy Driven</option>
                    <option value="socratic">Socratic Questions</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Planning Method</label>
                  <select
                    value={preferences.planningStyle}
                    onChange={(e) => setPreferences({ ...preferences, planningStyle: e.target.value as any })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  >
                    <option value="adaptive">Adaptive Intelligent</option>
                    <option value="time-blocking">Time Blocking</option>
                    <option value="kanban">Kanban Columns</option>
                    <option value="list-based">Simple Task Lists</option>
                    <option value="milestone-driven">Milestone Centric</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Preferred Focus Duration (mins)</label>
                  <input
                    type="number"
                    value={preferences.preferredFocusDurationMinutes}
                    onChange={(e) => setPreferences({ ...preferences, preferredFocusDurationMinutes: parseInt(e.target.value, 10) || 25 })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Preferred Break Duration (mins)</label>
                  <input
                    type="number"
                    value={preferences.preferredBreakDurationMinutes}
                    onChange={(e) => setPreferences({ ...preferences, preferredBreakDurationMinutes: parseInt(e.target.value, 10) || 5 })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Work Hours Start / End</label>
                  <div className="flex space-x-2">
                    <input
                      type="time"
                      value={preferences.preferredWorkHoursStart}
                      onChange={(e) => setPreferences({ ...preferences, preferredWorkHoursStart: e.target.value })}
                      className="w-1/2 px-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                    <input
                      type="time"
                      value={preferences.preferredWorkHoursEnd}
                      onChange={(e) => setPreferences({ ...preferences, preferredWorkHoursEnd: e.target.value })}
                      className="w-1/2 px-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Study Hours Start / End</label>
                  <div className="flex space-x-2">
                    <input
                      type="time"
                      value={preferences.preferredStudyHoursStart}
                      onChange={(e) => setPreferences({ ...preferences, preferredStudyHoursStart: e.target.value })}
                      className="w-1/2 px-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                    <input
                      type="time"
                      value={preferences.preferredStudyHoursEnd}
                      onChange={(e) => setPreferences({ ...preferences, preferredStudyHoursEnd: e.target.value })}
                      className="w-1/2 px-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">Custom Notes / Guidance for AI Agent</label>
                  <textarea
                    rows={2}
                    value={preferences.customNotes || ''}
                    onChange={(e) => setPreferences({ ...preferences, customNotes: e.target.value })}
                    placeholder="e.g. Always remind me to take eye breaks; emphasize practical coding examples over theory..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                  />
                </div>

                <div className="md:col-span-2 flex justify-end space-x-3">
                  <button
                    type="button"
                    onClick={() => setEditingPref(false)}
                    className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold shadow hover:bg-purple-700"
                  >
                    Save Preferences
                  </button>
                </div>
              </form>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 space-y-1">
                  <span className="text-[11px] font-semibold text-gray-400 uppercase">Explanation Style</span>
                  <p className="text-sm font-bold text-gray-900 dark:text-white capitalize">{preferences.explanationStyle}</p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 space-y-1">
                  <span className="text-[11px] font-semibold text-gray-400 uppercase">Planning Method</span>
                  <p className="text-sm font-bold text-gray-900 dark:text-white capitalize">{preferences.planningStyle}</p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 space-y-1">
                  <span className="text-[11px] font-semibold text-gray-400 uppercase">Focus / Break Length</span>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">
                    {preferences.preferredFocusDurationMinutes}m Focus / {preferences.preferredBreakDurationMinutes}m Break
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 space-y-1">
                  <span className="text-[11px] font-semibold text-gray-400 uppercase">Work Hours Window</span>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">
                    {preferences.preferredWorkHoursStart} - {preferences.preferredWorkHoursEnd}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 space-y-1">
                  <span className="text-[11px] font-semibold text-gray-400 uppercase">Study Hours Window</span>
                  <p className="text-sm font-bold text-gray-900 dark:text-white">
                    {preferences.preferredStudyHoursStart} - {preferences.preferredStudyHoursEnd}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-800 space-y-1">
                  <span className="text-[11px] font-semibold text-gray-400 uppercase">Primary Archetype</span>
                  <p className="text-sm font-bold text-purple-600 dark:text-purple-400 capitalize">{productivityProfile.primaryArchetype}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: OBSERVED ROUTINES & BEHAVIORS */}
      {activeTab === 'behavior' && (
        <div className="space-y-6">
          {/* Detected Routines */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center space-x-2">
              <Clock className="w-5 h-5 text-indigo-500" />
              <span>Detected Study & Work Routines</span>
            </h2>

            {routines.length === 0 ? (
              <p className="text-xs text-gray-500">No routines detected yet. Complete focus sessions and tasks to build routine intelligence.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {routines.map((routine) => (
                  <div key={routine.id} className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/40 space-y-3 relative group">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white">{routine.patternName}</h3>
                        <span className="text-xs text-indigo-500 font-semibold">{routine.frequency}</span>
                      </div>
                      <button
                        onClick={() => handleDeleteRoutine(routine.id)}
                        className="text-gray-400 hover:text-rose-500 p-1 transition opacity-0 group-hover:opacity-100"
                        title="Delete routine"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1 text-xs text-gray-600 dark:text-gray-300">
                      <p className="font-semibold text-gray-500">Evidence:</p>
                      <ul className="list-disc list-inside space-y-0.5 text-[11px] text-gray-500">
                        {routine.evidence.map((ev, i) => (
                          <li key={i}>{ev}</li>
                        ))}
                      </ul>
                    </div>

                    {routine.suggestedAction && (
                      <div className="p-2.5 rounded-lg bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-medium border border-indigo-500/20">
                        {routine.suggestedAction}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Behavior Observations */}
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center space-x-2">
              <Eye className="w-5 h-5 text-purple-500" />
              <span>Behavioral Observations</span>
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {observations.map((obs) => (
                <div key={obs.id} className="p-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-800/20 space-y-2 relative group">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
                      {obs.category}
                    </span>
                    <button
                      onClick={() => handleDeleteObservation(obs.id)}
                      className="text-gray-400 hover:text-rose-500 p-1 transition opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h3 className="text-xs font-bold text-gray-900 dark:text-white">{obs.title}</h3>
                  <p className="text-xs text-gray-500">{obs.description}</p>
                  {obs.metricValue && (
                    <p className="text-sm font-extrabold text-purple-600 dark:text-purple-400">{obs.metricValue}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SMART INSIGHTS */}
      {activeTab === 'insights' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-gray-900 dark:text-white flex items-center space-x-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              <span>Evidence-Backed Smart Insights</span>
            </h2>

            {insights.length === 0 ? (
              <p className="text-xs text-gray-500">No active insights generated yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {insights.map((ins) => (
                  <div key={ins.id} className="p-5 rounded-2xl border border-amber-500/20 bg-gradient-to-br from-amber-500/5 to-transparent space-y-3 relative group">
                    <div className="flex items-start justify-between">
                      <h3 className="text-sm font-bold text-gray-900 dark:text-white">{ins.title}</h3>
                      <button
                        onClick={() => handleDeleteInsight(ins.id)}
                        className="text-gray-400 hover:text-rose-500 p-1 opacity-0 group-hover:opacity-100 transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <p className="text-xs text-gray-700 dark:text-gray-300 font-medium">{ins.observation}</p>
                    <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 text-xs text-gray-500 space-y-1 border border-gray-200/50 dark:border-gray-700/50">
                      <span className="font-semibold text-amber-600 dark:text-amber-400">Proof & Evidence:</span>
                      <p>{ins.evidence}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: STORED DATA INSPECTOR */}
      {activeTab === 'memory' && (
        <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-6 shadow-sm space-y-6">
          <div className="flex items-center space-x-3 border-b border-gray-100 dark:border-gray-800 pb-4">
            <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/40 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Brain className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-white">Stored Personalization Data Inspector</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">Complete raw visibility into all stored preference keys, routines, and metric snapshots.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-gray-900 text-gray-100 font-mono text-xs overflow-x-auto max-h-96 space-y-2">
              <div className="text-purple-400 font-bold">// Active Personalization State Dump</div>
              <pre>{JSON.stringify({ preferences, consent, routines, focusMetrics, learningProfile, productivityProfile }, null, 2)}</pre>
            </div>
          </div>
        </div>
      )}

      {/* Import Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-gray-900 dark:text-white">Import Personal Profile JSON</h3>
            <form onSubmit={handleImportSubmit} className="space-y-4">
              <textarea
                rows={8}
                value={importJsonText}
                onChange={(e) => setImportJsonText(e.target.value)}
                placeholder="Paste JSON exported from another Demagh Darsh session..."
                className="w-full p-3 text-xs font-mono rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
              />
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowImportModal(false)}
                  className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 text-white text-xs font-semibold hover:bg-purple-700"
                >
                  Import
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Wipe Modal */}
      {showConfirmWipe && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-rose-600 dark:text-rose-400">Forget & Reset Personalization Data?</h3>
            <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed">
              This will permanently delete all remembered preferences, detected routines, and behavior statistics.
              This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3 pt-2">
              <button
                onClick={() => setShowConfirmWipe(false)}
                className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleWipeData}
                className="px-5 py-2 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 shadow"
              >
                Yes, Forget Everything
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
