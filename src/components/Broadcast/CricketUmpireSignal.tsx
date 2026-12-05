import React from 'react';
import { AutoBallEventType } from '../../hooks/useAutoBallAnimation';

interface CricketUmpireSignalProps {
  signalType: AutoBallEventType | null;
  animationsEnabled?: boolean;
  size?: 'compact' | 'hero';
}

export const CricketUmpireSignal: React.FC<CricketUmpireSignalProps> = ({
  signalType,
  animationsEnabled = true,
  size = 'compact'
}) => {
  const activeType = animationsEnabled ? signalType : null;
  const isFour = activeType === 'four';
  const isSix = activeType === 'six';
  const isWicket = activeType === 'wicket';
  const isWide = activeType === 'wide';
  const isNoBall = activeType === 'no-ball';
  const isHero = size === 'hero';

  const statusText = isWicket
    ? 'OUT!'
    : isSix
    ? 'SIX!'
    : isFour
    ? 'FOUR!'
    : isWide
    ? 'WIDE'
    : isNoBall
    ? 'NO BALL'
    : 'UMPIRE';

  const statusTheme = isWicket
    ? 'bg-rose-600 text-white border-rose-300 shadow-[0_0_14px_rgba(244,63,94,0.8)]'
    : isSix
    ? 'bg-amber-400 text-slate-950 border-amber-200 shadow-[0_0_14px_rgba(251,191,36,0.85)]'
    : isFour
    ? 'bg-blue-600 text-white border-sky-300 shadow-[0_0_14px_rgba(56,189,248,0.8)]'
    : isWide || isNoBall
    ? 'bg-cyan-600 text-white border-cyan-300'
    : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40';

  const auraColor = isWicket
    ? 'rgba(244, 63, 94, 0.38)'
    : isSix
    ? 'rgba(251, 191, 36, 0.38)'
    : isFour
    ? 'rgba(56, 189, 248, 0.38)'
    : 'rgba(16, 185, 129, 0.16)';

  const bodyAnimClass = !activeType && animationsEnabled ? 'ump-body-idle' : '';

  const leftArmClass = isSix
    ? 'ump-arm-six-l'
    : isWide
    ? 'ump-arm-wide-l'
    : '';

  const rightArmClass = isWicket
    ? 'ump-arm-out-r'
    : isSix
    ? 'ump-arm-six-r'
    : isFour
    ? 'ump-arm-four-r'
    : isWide
    ? 'ump-arm-wide-r'
    : isNoBall
    ? 'ump-arm-noball-r'
    : '';

  return (
    <div className="relative flex flex-col items-center justify-between select-none">
      {/* Stadium Spotlight Aura Behind Umpire */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-1 rounded-full blur-md transition-colors duration-300"
        style={{ background: `radial-gradient(circle, ${auraColor} 0%, transparent 72%)` }}
      />

      <svg
        viewBox="0 0 120 125"
        className={`relative z-10 overflow-visible ${
          isHero ? 'w-28 h-28 sm:w-32 sm:h-32' : 'w-[84px] h-[86px] sm:w-[92px] sm:h-[94px]'
        }`}
        aria-label={`Cricket Umpire Signal: ${statusText}`}
      >
        <defs>
          <linearGradient id="umpCoatGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="65%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id="umpPantsGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1e293b" />
            <stop offset="100%" stopColor="#020617" />
          </linearGradient>
          <linearGradient id="umpHatGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
        </defs>

        {/* Ground Shadow */}
        <ellipse cx="60" cy="118" rx="26" ry="4.5" fill="rgba(0,0,0,0.45)" />

        {/* Signal Motion Arcs for FOUR wave */}
        {isFour && (
          <g opacity="0.9">
            <path d="M18,52 Q12,42 18,32" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M102,52 Q108,42 102,32" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {/* Signal Rays for SIX or OUT */}
        {(isSix || isWicket) && (
          <g opacity="0.95">
            <line
              x1="60"
              y1="6"
              x2="60"
              y2="0"
              stroke={isWicket ? '#fb7185' : '#fde047'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="44"
              y1="10"
              x2="39"
              y2="4"
              stroke={isWicket ? '#fb7185' : '#fde047'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="76"
              y1="10"
              x2="81"
              y2="4"
              stroke={isWicket ? '#fb7185' : '#fde047'}
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </g>
        )}

        {/* Umpire Full Figure */}
        <g className={bodyAnimClass}>
          {/* Trousers / Legs */}
          <rect x="46" y="76" width="12" height="36" rx="4" fill="url(#umpPantsGrad)" />
          <rect x="62" y="76" width="12" height="36" rx="4" fill="url(#umpPantsGrad)" />
          {/* Shoes */}
          <ellipse cx="51" cy="113" rx="7.5" ry="3.5" fill="#0f172a" stroke="#475569" strokeWidth="1" />
          <ellipse cx="69" cy="113" rx="7.5" ry="3.5" fill="#0f172a" stroke="#475569" strokeWidth="1" />

          {/* Umpire Left Arm (Viewer's Left) */}
          <g className={leftArmClass} style={{ transformOrigin: '43px 47px' }}>
            <rect x="33" y="44" width="10" height="28" rx="5" fill="url(#umpCoatGrad)" stroke="#94a3b8" strokeWidth="0.8" />
            <circle cx="38" cy="73" r="4.2" fill="#e5a97c" />
          </g>

          {/* Umpire Right Arm (Viewer's Right — Primary Signal Arm for FOUR / OUT / NO BALL) */}
          <g className={rightArmClass} style={{ transformOrigin: '77px 47px' }}>
            <rect x="77" y="44" width="10" height="28" rx="5" fill="url(#umpCoatGrad)" stroke="#94a3b8" strokeWidth="0.8" />
            <circle cx="82" cy="73" r="4.2" fill="#e5a97c" />
            {/* Extended Index Finger when signaling OUT / WICKET */}
            {isWicket && (
              <rect x="80.5" y="74" width="3" height="10" rx="1.5" fill="#f3be96" />
            )}
          </g>

          {/* White Umpire Coat Torso */}
          <path
            d="M42,42 C42,38 78,38 78,42 L80,79 C80,82 77,84 74,84 L46,84 C43,84 40,82 40,79 Z"
            fill="url(#umpCoatGrad)"
            stroke="#94a3b8"
            strokeWidth="1"
          />
          {/* Coat Lapels & Black Tie/Collar */}
          <polygon points="54,40 60,52 66,40" fill="#0f172a" />
          <polygon points="50,40 58,54 54,40" fill="#cbd5e1" />
          <polygon points="70,40 62,54 66,40" fill="#cbd5e1" />
          <circle cx="60" cy="58" r="1.4" fill="#334155" />
          <circle cx="60" cy="67" r="1.4" fill="#334155" />
          <circle cx="60" cy="76" r="1.4" fill="#334155" />

          {/* Neck & Head */}
          <rect x="56" y="34" width="8" height="7" rx="2" fill="#d99a6c" />
          <circle cx="60" cy="27" r="10.5" fill="#e5a97c" stroke="#c27d52" strokeWidth="0.7" />
          {/* Eyes & Expression */}
          <circle cx="56.5" cy="26.5" r="1.2" fill="#0f172a" />
          <circle cx="63.5" cy="26.5" r="1.2" fill="#0f172a" />
          <path d="M56.5,31.5 Q60,33 63.5,31.5" fill="none" stroke="#7c2d12" strokeWidth="1.2" strokeLinecap="round" />

          {/* Classic White Umpire Sun Hat */}
          <path d="M49,21 C49,13 71,13 71,21 Z" fill="url(#umpHatGrad)" stroke="#94a3b8" strokeWidth="0.8" />
          <rect x="49" y="18.5" width="22" height="2.6" fill="#0f172a" />
          <ellipse cx="60" cy="21" rx="17" ry="3.2" fill="#f8fafc" stroke="#94a3b8" strokeWidth="0.9" />
        </g>
      </svg>

      {/* Signal Label Pill */}
      <span
        className={`relative z-10 mt-0.5 px-2 py-0.5 rounded-md border font-score text-[9px] sm:text-[10px] font-black uppercase tracking-wider whitespace-nowrap ${
          activeType ? 'ump-signal-badge' : ''
        } ${statusTheme}`}
      >
        {statusText}
      </span>
    </div>
  );
};
