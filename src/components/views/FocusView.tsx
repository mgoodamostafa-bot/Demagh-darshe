import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';
import { Button } from '../ui/Button';
import { storageService } from '../../services/storage';
import { ambientAudioService, AMBIENT_TRACKS, AmbientType } from '../../services/ambientAudio';
import { FocusThemeRenderer } from '../focus/FocusThemeRenderer';
import { FocusTheme } from '../../types';
import {
  Timer,
  Play,
  Pause,
  Square,
  Sparkles,
  Maximize2,
  Minimize2,
  Volume2,
  VolumeX,
  Palette,
  CheckCircle2,
  ChevronDown,
  RotateCcw,
} from 'lucide-react';

export const FocusView: React.FC = () => {
  const { tasks, subjects, settings, refreshData } = useApp();
  const { language } = useLanguage();

  // Mode and Timer state
  const [mode, setMode] = useState<'pomodoro' | 'shortBreak' | 'longBreak'>('pomodoro');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isDistractionFree, setIsDistractionFree] = useState(false);

  // Selected Theme override (defaults to user setting)
  const [currentTheme, setCurrentTheme] = useState<FocusTheme>(settings.focusTheme || 'apple_ring');
  const [isThemePickerOpen, setIsThemePickerOpen] = useState(false);

  // Focus Task/Subject link
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState('');
  const [sessionCompletedFeedback, setSessionCompletedFeedback] = useState<string | null>(null);

  // Ambient Audio Controls inside Focus Workspace
  const [isPlayingAmbient, setIsPlayingAmbient] = useState(ambientAudioService.isAudioPlaying());
  const [ambientTrack, setAmbientTrack] = useState<AmbientType>(ambientAudioService.getCurrentTrack() || 'rain');
  const [ambientVolume, setAmbientVolume] = useState(ambientAudioService.getVolume());
  const [isSoundSelectorOpen, setIsSoundSelectorOpen] = useState(false);

  // Auto-hide controls during active focus
  const [showControls, setShowControls] = useState(true);
  const inactivityTimerRef = useRef<any>(null);

  const durationMap = {
    pomodoro: (settings.defaultFocusDurationMinutes || 25) * 60,
    shortBreak: (settings.shortBreakMinutes || 5) * 60,
    longBreak: (settings.longBreakMinutes || 15) * 60,
  };

  const totalDuration = durationMap[mode];

  // Sync ambient audio service state
  useEffect(() => {
    const unsub = ambientAudioService.subscribe((playing, track) => {
      setIsPlayingAmbient(playing);
      if (track) setAmbientTrack(track);
    });
    setAmbientVolume(ambientAudioService.getVolume());
    return () => unsub();
  }, []);

  // Update theme if global settings change
  useEffect(() => {
    if (settings.focusTheme) {
      setCurrentTheme(settings.focusTheme);
    }
  }, [settings.focusTheme]);

  useEffect(() => {
    setTimeLeft(durationMap[mode]);
    setIsRunning(false);
  }, [mode]);

  useEffect(() => {
    let interval: any = null;
    if (isRunning && timeLeft > 0) {
      interval = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (timeLeft === 0 && isRunning) {
      handleFinishSession();
    }
    return () => clearInterval(interval);
  }, [isRunning, timeLeft, mode]);

  // Handle pointer activity to show controls & auto-hide after 4 seconds
  const resetInactivityTimer = () => {
    setShowControls(true);
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);

    if (isRunning) {
      inactivityTimerRef.current = setTimeout(() => {
        setShowControls(false);
        setIsSoundSelectorOpen(false);
        setIsThemePickerOpen(false);
      }, 4000);
    }
  };

  useEffect(() => {
    if (!isRunning) {
      setShowControls(true);
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    } else {
      resetInactivityTimer();
    }
  }, [isRunning]);

  const handleFinishSession = () => {
    setIsRunning(false);
    setShowControls(true);
    const minutes = Math.max(1, Math.round((totalDuration - timeLeft) / 60));
    const xpEarned = minutes * 2;

    storageService.logFocusSession({
      type: mode === 'pomodoro' ? 'pomodoro' : 'deep_work',
      durationMinutes: minutes,
      actualMinutes: minutes,
      completed: true,
      taskId: selectedTaskId || undefined,
      subjectId: selectedSubjectId || undefined,
      xpEarned,
    });

    if (selectedTaskId) {
      storageService.updateTask(selectedTaskId, { status: 'completed' });
    }

    refreshData();

    setSessionCompletedFeedback(
      language === 'ar'
        ? `أحسنت! أتممت جلسة التركيز وحصلت على +${xpEarned} XP 🎉`
        : `Session completed! Earned +${xpEarned} XP 🎉`
    );
    setTimeout(() => setSessionCompletedFeedback(null), 8000);
  };

  const handleToggleAmbient = (trackId?: AmbientType) => {
    const target = trackId || ambientTrack;
    ambientAudioService.toggle(target);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setAmbientVolume(val);
    ambientAudioService.setVolume(val);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  const progressPercent = Math.round(((totalDuration - timeLeft) / totalDuration) * 100);

  const activeTask = tasks.find((t) => t.id === selectedTaskId);
  const activeSubject = subjects.find((s) => s.id === selectedSubjectId);
  const activeTrackMeta = AMBIENT_TRACKS.find((t) => t.id === ambientTrack) || AMBIENT_TRACKS[0];

  return (
    <div
      onMouseMove={resetInactivityTimer}
      onClick={resetInactivityTimer}
      onTouchStart={resetInactivityTimer}
      className={
        isDistractionFree
          ? 'fixed inset-0 z-50 bg-slate-950 text-white flex flex-col justify-between p-6 sm:p-10 transition-all duration-700 animate-fadeIn overflow-hidden'
          : 'max-w-3xl mx-auto space-y-6 pb-20 md:pb-10 animate-fadeIn text-center relative'
      }
    >
      {/* Top Header & Distraction-Free Toggle Controls */}
      <div
        className={`w-full flex items-center justify-between transition-opacity duration-500 ${
          showControls ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {!isDistractionFree ? (
          <div className="space-y-1 text-start">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Timer className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
              <span>{language === 'ar' ? 'مساحة التركيز العميق (Focus Workspace)' : 'Focus Workspace'}</span>
            </h2>
            <p className="text-xs text-slate-500">
              {language === 'ar' ? 'تجربة تركيز فاخرة وخالية تماماً من التشتيت.' : 'Ultra-immersive focus environment.'}
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-xs font-mono font-extrabold text-slate-300 uppercase tracking-widest">
              {language === 'ar' ? 'وضع التركيز المطلق' : 'Absolute Focus'}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2">
          {/* Theme Quick Selector Trigger */}
          <button
            onClick={() => setIsThemePickerOpen(!isThemePickerOpen)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-sm hover:border-indigo-500 transition-all"
            title="Change Timer Theme"
          >
            <Palette className="w-4 h-4 text-indigo-500" />
            <span className="hidden sm:inline">{language === 'ar' ? 'الثيم' : 'Theme'}</span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            onClick={() => setIsDistractionFree(!isDistractionFree)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-slate-900 text-white dark:bg-slate-800 dark:text-slate-200 text-xs font-bold shadow-md hover:bg-slate-800 transition-all"
          >
            {isDistractionFree ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            <span className="hidden sm:inline">
              {isDistractionFree
                ? language === 'ar'
                  ? 'خروج'
                  : 'Exit'
                : language === 'ar'
                ? 'وضع عدم التشتيت'
                : 'Zero Distraction'}
            </span>
          </button>
        </div>
      </div>

      {/* Theme Picker Dropdown Sheet */}
      {isThemePickerOpen && showControls && (
        <div className="p-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl text-start animate-scaleUp z-20">
          <div className="flex items-center justify-between pb-2 mb-3 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-black text-slate-900 dark:text-slate-100">
              {language === 'ar' ? 'اختر مظهر المؤقت (10 ثيمات)' : 'Select Timer Theme (10 Themes)'}
            </span>
            <button
              onClick={() => setIsThemePickerOpen(false)}
              className="text-xs text-indigo-600 font-bold hover:underline"
            >
              {language === 'ar' ? 'إغلاق' : 'Close'}
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {[
              { id: 'apple_ring', name: 'Apple Ring' },
              { id: 'apple_vision', name: 'Vision OS' },
              { id: 'flip_clock', name: 'Flip Clock' },
              { id: 'liquid_ring', name: 'Liquid' },
              { id: 'glass_circle', name: 'Glass' },
              { id: 'cyber_hud', name: 'Cyber HUD' },
              { id: 'minimal', name: 'Minimal' },
              { id: 'dot_matrix', name: 'Dot Matrix' },
              { id: 'neumorphism', name: '3D Bevel' },
              { id: 'zen_enso', name: 'Zen Enso' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  setCurrentTheme(t.id as FocusTheme);
                  setIsThemePickerOpen(false);
                }}
                className={`py-2 px-3 rounded-2xl text-xs font-bold transition-all border ${
                  currentTheme === t.id
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-md'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Mode Switcher */}
      <div
        className={`inline-flex p-1.5 rounded-2xl bg-slate-100 dark:bg-slate-800/80 gap-1 border border-slate-200/80 dark:border-slate-700/60 justify-center transition-opacity duration-500 ${
          showControls ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          onClick={() => setMode('pomodoro')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            mode === 'pomodoro'
              ? 'bg-indigo-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          {language === 'ar' ? 'تركيز (25 د)' : 'Focus (25m)'}
        </button>
        <button
          onClick={() => setMode('shortBreak')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            mode === 'shortBreak'
              ? 'bg-emerald-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          {language === 'ar' ? 'راحة (5 د)' : 'Short Break (5m)'}
        </button>
        <button
          onClick={() => setMode('longBreak')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            mode === 'longBreak'
              ? 'bg-cyan-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
          }`}
        >
          {language === 'ar' ? 'استراحة طويلة (15 د)' : 'Long Break (15m)'}
        </button>
      </div>

      {sessionCompletedFeedback && (
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300 text-xs font-bold flex items-center justify-center gap-2 animate-scaleUp">
          <Sparkles className="w-4 h-4 text-emerald-500" />
          <span>{sessionCompletedFeedback}</span>
        </div>
      )}

      {/* MAIN THEME TIMER DISPLAY */}
      <div className="flex flex-col items-center justify-center py-2">
        <FocusThemeRenderer
          timeFormatted={formattedTime}
          progress={progressPercent}
          mode={mode === 'pomodoro' ? 'work' : 'break'}
          isRunning={isRunning}
          theme={currentTheme}
          onClick={() => setIsRunning(!isRunning)}
          size="lg"
        />
      </div>

      {/* Target Task & Subject Selection */}
      <div
        className={`w-full max-w-md space-y-2 mx-auto transition-opacity duration-500 ${
          showControls ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        {!isRunning ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-start">
            <div>
              <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
                {language === 'ar' ? 'المهمة المستهدفة' : 'Target Task'}
              </label>
              <select
                value={selectedTaskId}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                className="w-full h-10 px-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 font-medium"
              >
                <option value="">{language === 'ar' ? '-- اختر مهمة --' : '-- Select Task --'}</option>
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>

            {subjects.length > 0 && (
              <div>
                <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 block mb-1">
                  {language === 'ar' ? 'المادة الدراسية' : 'Academic Subject'}
                </label>
                <select
                  value={selectedSubjectId}
                  onChange={(e) => setSelectedSubjectId(e.target.value)}
                  className="w-full h-10 px-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 font-medium"
                >
                  <option value="">{language === 'ar' ? '-- اختر مادة --' : '-- Select Subject --'}</option>
                  {subjects.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-center space-y-0.5">
            <span className="text-xs text-indigo-400 font-black block">
              {activeTask ? activeTask.title : language === 'ar' ? 'عمل عميق بتركيز' : 'General Focus Session'}
            </span>
            {activeSubject && (
              <span className="text-[11px] text-indigo-300/80 block font-medium">
                📚 {activeSubject.name}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Timer Action Buttons */}
      <div
        className={`flex items-center justify-center gap-3 transition-opacity duration-500 ${
          showControls ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <Button
          variant="primary"
          size="lg"
          onClick={() => setIsRunning(!isRunning)}
          className="min-w-44 h-12 text-base font-extrabold bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl shadow-xl shadow-indigo-600/30"
          icon={isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 fill-white" />}
        >
          {isRunning
            ? language === 'ar'
              ? 'إيقاف مؤقت'
              : 'Pause'
            : language === 'ar'
            ? '▶ بدء التركيز'
            : '▶ Start Session'}
        </Button>

        {isRunning && (
          <Button
            variant="secondary"
            size="lg"
            onClick={handleFinishSession}
            icon={<Square className="w-4 h-4 fill-slate-700 dark:fill-slate-300" />}
            className="h-12 text-xs font-bold rounded-2xl"
          >
            {language === 'ar' ? 'إنهاء الجلسة' : 'Finish Session'}
          </Button>
        )}

        <button
          onClick={() => {
            setIsRunning(false);
            setTimeLeft(durationMap[mode]);
          }}
          className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-500 dark:text-slate-400 transition-colors"
          title="Reset Timer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* EMBEDDED AMBIENT SOUND CONTROLLER (ONLY IN FOCUS WORKSPACE) */}
      <div
        className={`w-full max-w-md mx-auto p-4 rounded-3xl bg-white/80 dark:bg-slate-900/80 border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-xl shadow-lg transition-all duration-500 space-y-3 ${
          showControls ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-base">{activeTrackMeta.icon}</span>
            <span className="text-xs font-black text-slate-900 dark:text-slate-100">
              {isPlayingAmbient
                ? language === 'ar'
                  ? activeTrackMeta.nameAr
                  : activeTrackMeta.nameEn
                : language === 'ar'
                ? 'الأصوات المحيطية (Ambience)'
                : 'Ambient Soundscape'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleToggleAmbient()}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                isPlayingAmbient
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              {isPlayingAmbient ? <Pause className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-current" />}
              <span>{isPlayingAmbient ? (language === 'ar' ? 'إيقاف' : 'Pause') : (language === 'ar' ? 'تشغيل' : 'Play')}</span>
            </button>

            <button
              onClick={() => setIsSoundSelectorOpen(!isSoundSelectorOpen)}
              className="p-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
            >
              <ChevronDown className={`w-4 h-4 transition-transform ${isSoundSelectorOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {/* Volume Slider */}
        <div className="flex items-center gap-3 pt-1">
          <button
            onClick={() => {
              const newVol = ambientVolume > 0 ? 0 : 0.5;
              setAmbientVolume(newVol);
              ambientAudioService.setVolume(newVol);
            }}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            {ambientVolume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={ambientVolume}
            onChange={handleVolumeChange}
            className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <span className="text-[10px] font-mono text-slate-400 w-8 text-end">
            {Math.round(ambientVolume * 100)}%
          </span>
        </div>

        {/* Ambient Sound Selector Grid */}
        {isSoundSelectorOpen && (
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 max-h-48 overflow-y-auto custom-scrollbar animate-fadeIn">
            {AMBIENT_TRACKS.map((t) => {
              const isSelected = ambientTrack === t.id && isPlayingAmbient;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setAmbientTrack(t.id);
                    handleToggleAmbient(t.id);
                  }}
                  className={`p-2 rounded-xl text-start flex items-center gap-2 border text-xs font-bold transition-all ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <span className="text-sm shrink-0">{t.icon}</span>
                  <span className="truncate">{language === 'ar' ? t.nameAr : t.nameEn}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
