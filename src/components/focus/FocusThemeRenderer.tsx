import React from 'react';
import { FocusTheme } from '../../types';

interface FocusThemeRendererProps {
  timeFormatted: string; // e.g. "25:00"
  progress: number; // 0 to 100
  mode: 'work' | 'break';
  isRunning: boolean;
  theme: FocusTheme;
  onClick?: () => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg'; // for preview in settings vs full view
}

export const FOCUS_THEMES_META: {
  id: FocusTheme;
  nameAr: string;
  nameEn: string;
  descriptionAr: string;
  descriptionEn: string;
}[] = [
  {
    id: 'apple_ring',
    nameAr: 'حلقة أبل (Apple Ring)',
    nameEn: 'Apple Ring',
    descriptionAr: 'تصميم حلقة النشاط السلس بأسلوب ساعات أبل الرقمية.',
    descriptionEn: 'Sleek activity ring inspired by Apple Watch ergonomics.',
  },
  {
    id: 'apple_vision',
    nameAr: 'أبل فيجن زجاجي (VisionOS)',
    nameEn: 'Apple Vision Pro',
    descriptionAr: 'مظهر مكاني ثنائي الأبعاد بإضاءة زجاجية خافتة وهالة ملونة.',
    descriptionEn: 'Spatial frosted glass aesthetic with floating depth glow.',
  },
  {
    id: 'flip_clock',
    nameAr: 'الساعة الميكانيكية (Flip Clock)',
    nameEn: 'Flip Clock',
    descriptionAr: 'بطاقات رقمية مقسومة بأسلوب الساعات الميكانيكية الكلاسيكية.',
    descriptionEn: 'Classic split-flap mechanical digit flip cards.',
  },
  {
    id: 'liquid_ring',
    nameAr: 'الحلقة السائلة (Liquid Wave)',
    nameEn: 'Liquid Ring',
    descriptionAr: 'تأثير السائل المتموج الذي يرتفع وينخفض حسب مستوى التقدم.',
    descriptionEn: 'Fluid wave animation filling inside a circular gauge.',
  },
  {
    id: 'glass_circle',
    nameAr: 'الدائرة الزجاجية (Glass Circle)',
    nameEn: 'Glass Circle',
    descriptionAr: 'قرص زجاجي متوهج بحواف معدنية مصقولة وإضاءة ناعمة.',
    descriptionEn: 'Refined frosted glass plate with metallic rim and inner glow.',
  },
  {
    id: 'cyber_hud',
    nameAr: 'واجهة السايبر (Cyber HUD)',
    nameEn: 'Cyber HUD',
    descriptionAr: 'مؤشرات مستقبلية وتقنية بأسلوب أجهزة التتبع التقني المتقدمة.',
    descriptionEn: 'Futuristic tech HUD with corner brackets and digital readouts.',
  },
  {
    id: 'minimal',
    nameAr: 'التبسيط الفائق (Minimal)',
    nameEn: 'Minimal',
    descriptionAr: 'خط عريض نقي بدون أي تشتيت بصري مع خط تقدم خفيف.',
    descriptionEn: 'Ultra-pure display typography with zero visual clutter.',
  },
  {
    id: 'dot_matrix',
    nameAr: 'مصفوفة النقاط (Dot Matrix)',
    nameEn: 'Dot Matrix',
    descriptionAr: 'نقاط ضوئية مصفوفة بأسلوب الأجهزة التقنية الحديثة (Nothing OS).',
    descriptionEn: 'Tactile LED dot array matrix inspired by modern tech gear.',
  },
  {
    id: 'neumorphism',
    nameAr: 'الملمس البروزي (Neumorphism)',
    nameEn: 'Neumorphism',
    descriptionAr: 'أزرار وحواف محفورة بظلال مجسمة وملمس ثلاثي الأبعاد.',
    descriptionEn: 'Soft extruded 3D bevels with inset shadow progress grooves.',
  },
  {
    id: 'zen_enso',
    nameAr: 'دائرة النينجا (Zen Enso)',
    nameEn: 'Zen Enso',
    descriptionAr: 'فرشاة حبر زن يابانية تتنفس بإيقاع هادئ يبعث على التأمل.',
    descriptionEn: 'Japanese ink brush Enso stroke with calming meditation rhythm.',
  },
];

export const FocusThemeRenderer: React.FC<FocusThemeRendererProps> = ({
  timeFormatted,
  progress,
  mode,
  isRunning,
  theme,
  onClick,
  className = '',
  size = 'lg',
}) => {
  // Dimension scale based on size
  const outerSize = size === 'sm' ? 'w-44 h-44' : size === 'md' ? 'w-64 h-64' : 'w-72 sm:w-80 h-72 sm:h-80';
  const fontSize = size === 'sm' ? 'text-2xl font-bold' : size === 'md' ? 'text-4xl font-black' : 'text-5xl sm:text-6xl font-black';

  // SVG dimensions for rings
  const radius = 120;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  const modeColor = mode === 'work' ? '#6366f1' : '#10b981'; // Indigo or Emerald
  const modeGradient = mode === 'work' ? 'from-indigo-500 to-violet-600' : 'from-emerald-500 to-teal-600';

  // 1. APPLE RING
  if (theme === 'apple_ring') {
    return (
      <div
        onClick={onClick}
        className={`relative ${outerSize} rounded-full flex items-center justify-center cursor-pointer transition-all duration-500 hover:scale-[1.02] ${className}`}
      >
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 280 280">
          <defs>
            <linearGradient id="appleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={mode === 'work' ? '#818cf8' : '#34d399'} />
              <stop offset="100%" stopColor={mode === 'work' ? '#4f46e5' : '#059669'} />
            </linearGradient>
          </defs>
          {/* Track */}
          <circle
            cx="140"
            cy="140"
            r={radius}
            className="stroke-slate-200 dark:stroke-slate-800/80"
            strokeWidth="18"
            fill="transparent"
          />
          {/* Progress */}
          <circle
            cx="140"
            cy="140"
            r={radius}
            stroke="url(#appleGrad)"
            strokeWidth="18"
            strokeLinecap="round"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>

        {/* Center Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`${fontSize} text-slate-900 dark:text-slate-100 tracking-tight font-mono`}>
            {timeFormatted}
          </span>
          <span className="text-xs font-bold uppercase tracking-widest text-slate-400 mt-1">
            {mode === 'work' ? 'Focus Session' : 'Rest Break'}
          </span>
        </div>
      </div>
    );
  }

  // 2. APPLE VISION (Spatial Glass + Ambient Aura)
  if (theme === 'apple_vision') {
    return (
      <div
        onClick={onClick}
        className={`relative ${outerSize} rounded-full flex items-center justify-center cursor-pointer transition-all duration-500 hover:scale-[1.02] ${className}`}
      >
        {/* Soft Background Aura Glow */}
        <div
          className={`absolute inset-0 rounded-full bg-gradient-to-tr ${modeGradient} opacity-20 blur-2xl transition-all duration-1000 ${
            isRunning ? 'animate-pulse scale-105' : 'scale-95'
          }`}
        />

        {/* Frosted Glass Disc */}
        <div className="absolute inset-2 rounded-full bg-white/40 dark:bg-slate-900/40 backdrop-blur-2xl border border-white/60 dark:border-white/10 shadow-2xl flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90 p-3" viewBox="0 0 280 280">
            <circle
              cx="140"
              cy="140"
              r={radius - 8}
              className="stroke-white/20 dark:stroke-slate-800/50"
              strokeWidth="6"
              fill="transparent"
            />
            <circle
              cx="140"
              cy="140"
              r={radius - 8}
              stroke={modeColor}
              strokeWidth="10"
              strokeLinecap="round"
              fill="transparent"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700 ease-out filter drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]"
            />
          </svg>

          {/* Center Display */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className={`${fontSize} text-slate-900 dark:text-white font-mono tracking-tight drop-shadow-md`}>
              {timeFormatted}
            </span>
            <div className="flex items-center gap-1.5 mt-2 px-3 py-1 rounded-full bg-white/60 dark:bg-slate-800/60 backdrop-blur-md border border-white/40 dark:border-slate-700/50">
              <span className={`w-2 h-2 rounded-full ${isRunning ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'}`} />
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-700 dark:text-slate-300">
                {mode === 'work' ? 'Deep Work' : 'Rest'}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 3. FLIP CLOCK
  if (theme === 'flip_clock') {
    const [mins, secs] = timeFormatted.split(':');
    return (
      <div
        onClick={onClick}
        className={`relative ${outerSize} rounded-3xl p-6 bg-slate-900 dark:bg-slate-950 text-white shadow-2xl border border-slate-800 flex flex-col items-center justify-center cursor-pointer transition-all hover:scale-[1.02] ${className}`}
      >
        <div className="flex items-center gap-3">
          {/* Minutes Flip Card */}
          <div className="relative w-20 sm:w-24 h-24 sm:h-28 rounded-2xl bg-slate-800/90 border border-slate-700/80 flex items-center justify-center shadow-lg overflow-hidden">
            <div className="absolute inset-x-0 top-1/2 h-0.5 bg-slate-950/80 z-10" />
            <span className="text-4xl sm:text-5xl font-mono font-black tracking-widest text-white">
              {mins}
            </span>
          </div>

          <span className="text-3xl font-black text-indigo-400 animate-pulse">:</span>

          {/* Seconds Flip Card */}
          <div className="relative w-20 sm:w-24 h-24 sm:h-28 rounded-2xl bg-slate-800/90 border border-slate-700/80 flex items-center justify-center shadow-lg overflow-hidden">
            <div className="absolute inset-x-0 top-1/2 h-0.5 bg-slate-950/80 z-10" />
            <span className="text-4xl sm:text-5xl font-mono font-black tracking-widest text-indigo-300">
              {secs}
            </span>
          </div>
        </div>

        {/* Outer Linear Progress Bar */}
        <div className="w-full mt-6 space-y-1.5">
          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
            <span>{Math.round(progress)}% COMPLETE</span>
            <span>{mode.toUpperCase()}</span>
          </div>
        </div>
      </div>
    );
  }

  // 4. LIQUID RING
  if (theme === 'liquid_ring') {
    return (
      <div
        onClick={onClick}
        className={`relative ${outerSize} rounded-full flex items-center justify-center cursor-pointer transition-all duration-500 hover:scale-[1.02] overflow-hidden bg-slate-900 shadow-2xl border-4 border-indigo-500/30 ${className}`}
      >
        {/* Wave Water Container */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-indigo-600 to-indigo-400 opacity-80 transition-all duration-700"
          style={{ top: `${100 - progress}%` }}
        />
        <div
          className={`absolute inset-0 bg-indigo-300/30 transition-all duration-1000 ${
            isRunning ? 'animate-pulse' : ''
          }`}
          style={{ top: `${Math.max(0, 100 - progress - 5)}%` }}
        />

        {/* Ring Overlay */}
        <div className="absolute inset-0 rounded-full border-2 border-white/20 pointer-events-none" />

        {/* Center Display */}
        <div className="relative z-10 flex flex-col items-center justify-center text-center">
          <span className={`${fontSize} font-mono font-black text-white drop-shadow-lg`}>
            {timeFormatted}
          </span>
          <span className="text-xs font-black uppercase tracking-widest text-indigo-100 drop-shadow">
            {mode === 'work' ? 'FLOW SESSION' : 'REST WAVE'}
          </span>
        </div>
      </div>
    );
  }

  // 5. GLASS CIRCLE
  if (theme === 'glass_circle') {
    return (
      <div
        onClick={onClick}
        className={`relative ${outerSize} rounded-full flex items-center justify-center cursor-pointer transition-all duration-500 hover:scale-[1.02] bg-white/70 dark:bg-slate-900/80 backdrop-blur-2xl border-2 border-slate-200/80 dark:border-slate-800/80 shadow-2xl ${className}`}
      >
        <svg className="w-full h-full transform -rotate-90 p-2" viewBox="0 0 280 280">
          <circle
            cx="140"
            cy="140"
            r={radius}
            className="stroke-slate-200 dark:stroke-slate-800"
            strokeWidth="8"
            fill="transparent"
          />
          <circle
            cx="140"
            cy="140"
            r={radius}
            stroke={modeColor}
            strokeWidth="10"
            strokeLinecap="round"
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-700 ease-out"
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className={`${fontSize} font-mono font-black text-slate-900 dark:text-slate-100 tracking-tighter`}>
            {timeFormatted}
          </span>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mt-1">
            {mode === 'work' ? 'Focus Engine' : 'Rest Mode'}
          </span>
        </div>
      </div>
    );
  }

  // 6. CYBER HUD
  if (theme === 'cyber_hud') {
    return (
      <div
        onClick={onClick}
        className={`relative ${outerSize} rounded-3xl p-6 bg-slate-950 text-cyan-400 font-mono shadow-2xl border border-cyan-500/40 flex flex-col items-center justify-center cursor-pointer transition-all hover:scale-[1.02] ${className}`}
      >
        {/* HUD Brackets */}
        <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-cyan-400" />
        <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-cyan-400" />
        <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-cyan-400" />
        <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-cyan-400" />

        <div className="text-[10px] tracking-widest text-cyan-500/80 uppercase mb-2">
          SYS.FOCUS // {mode.toUpperCase()}
        </div>

        {/* Circular HUD Ring */}
        <div className="relative w-44 h-44 flex items-center justify-center">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
            <circle cx="100" cy="100" r="85" stroke="rgba(6, 182, 212, 0.15)" strokeWidth="4" fill="none" />
            <circle
              cx="100"
              cy="100"
              r="85"
              stroke="#06b6d4"
              strokeWidth="6"
              strokeDasharray={2 * Math.PI * 85}
              strokeDashoffset={2 * Math.PI * 85 * (1 - progress / 100)}
              strokeLinecap="square"
              fill="none"
              className="transition-all duration-500"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl sm:text-4xl font-black text-cyan-300 tracking-wider">
              {timeFormatted}
            </span>
            <span className="text-[10px] text-cyan-500 font-bold mt-1">
              PROG: {Math.round(progress)}%
            </span>
          </div>
        </div>

        <div className="mt-2 text-[9px] text-cyan-600 tracking-widest">
          STATUS: {isRunning ? 'RUNNING...' : 'STANDBY'}
        </div>
      </div>
    );
  }

  // 7. MINIMAL
  if (theme === 'minimal') {
    return (
      <div
        onClick={onClick}
        className={`relative ${outerSize} flex flex-col items-center justify-center cursor-pointer transition-all hover:scale-[1.02] ${className}`}
      >
        <span className="text-6xl sm:text-7xl font-black text-slate-900 dark:text-slate-100 tracking-tighter font-mono">
          {timeFormatted}
        </span>
        <div className="w-32 h-1 bg-slate-200 dark:bg-slate-800 rounded-full mt-4 overflow-hidden">
          <div
            className="h-full bg-slate-900 dark:bg-slate-100 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-[11px] font-medium text-slate-400 mt-2 tracking-wide uppercase">
          {mode}
        </span>
      </div>
    );
  }

  // 8. DOT MATRIX (Nothing OS style)
  if (theme === 'dot_matrix') {
    return (
      <div
        onClick={onClick}
        className={`relative ${outerSize} rounded-3xl p-6 bg-black text-white font-mono shadow-2xl border border-neutral-800 flex flex-col items-center justify-center cursor-pointer transition-all hover:scale-[1.02] ${className}`}
      >
        <div className="text-[10px] tracking-widest text-neutral-500 uppercase mb-3">
          ● DEMAGH MATRIX OS
        </div>

        <div className="relative w-44 h-44 flex items-center justify-center rounded-full border border-neutral-800 bg-neutral-950">
          <span className="text-4xl font-mono font-bold tracking-widest text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]">
            {timeFormatted}
          </span>
        </div>

        <div className="w-full mt-4 flex items-center justify-between text-[10px] text-neutral-400">
          <span>{mode.toUpperCase()}</span>
          <span className="font-bold text-red-500">● {Math.round(progress)}%</span>
        </div>
      </div>
    );
  }

  // 9. NEUMORPHISM
  if (theme === 'neumorphism') {
    return (
      <div
        onClick={onClick}
        className={`relative ${outerSize} rounded-full flex items-center justify-center cursor-pointer transition-all duration-500 hover:scale-[1.02] bg-slate-100 dark:bg-slate-900 shadow-[10px_10px_20px_#cbd5e1,-10px_-10px_20px_#ffffff] dark:shadow-[10px_10px_20px_#020617,-10px_-10px_20px_#1e293b] ${className}`}
      >
        <div className="w-56 h-56 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center shadow-[inset_6px_6px_12px_#cbd5e1,inset_-6px_-6px_12px_#ffffff] dark:shadow-[inset_6px_6px_12px_#020617,inset_-6px_-6px_12px_#1e293b]">
          <div className="flex flex-col items-center justify-center text-center">
            <span className={`${fontSize} font-mono font-black text-slate-800 dark:text-slate-200`}>
              {timeFormatted}
            </span>
            <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 mt-1 uppercase tracking-wider">
              {mode} ({Math.round(progress)}%)
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 10. ZEN ENSO (Hand-drawn ink brush meditation ring)
  return (
    <div
      onClick={onClick}
      className={`relative ${outerSize} rounded-full flex items-center justify-center cursor-pointer transition-all duration-500 hover:scale-[1.02] ${className}`}
    >
      <svg className="w-full h-full transform -rotate-90 p-4" viewBox="0 0 280 280">
        <circle
          cx="140"
          cy="140"
          r={radius}
          className="stroke-amber-900/10 dark:stroke-amber-100/10"
          strokeWidth="12"
          strokeDasharray="8 6"
          fill="transparent"
        />
        <circle
          cx="140"
          cy="140"
          r={radius}
          stroke={mode === 'work' ? '#d97706' : '#10b981'}
          strokeWidth="14"
          strokeLinecap="round"
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-1000 ease-out"
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className={`${fontSize} font-mono font-bold text-amber-950 dark:text-amber-100 tracking-tight`}>
          {timeFormatted}
        </span>
        <span className="text-xs font-medium text-amber-700 dark:text-amber-300 mt-1">
          {mode === 'work' ? '禅 Zen Focus' : '息 Tranquil Rest'}
        </span>
      </div>
    </div>
  );
};
