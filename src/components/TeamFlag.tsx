import React, { useState, useEffect } from 'react';
import {
  getTeamFlagUrl,
  findNationalTeamEntry,
  getTeamBadgeSvg
} from '../utils/teamFlags';
import { getStoredTeamFlag, MEDIA_UPDATED_EVENT } from '../utils/mediaStorage';

interface TeamFlagProps {
  teamName: string;
  teamCode?: string;
  logoUrl?: string;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'rounded' | 'rect';
  alt?: string;
  animateWave?: boolean;
  waveDirection?: 'left' | 'right';
}

const LEFT_POLE_STRIPS = [
  { clip: 'inset(0 73.5% 0 0%)', anim: 'flag-strip-1' },
  { clip: 'inset(0 48.5% 0 24.5%)', anim: 'flag-strip-2' },
  { clip: 'inset(0 23.5% 0 49.5%)', anim: 'flag-strip-3' },
  { clip: 'inset(0 0% 0 74.5%)', anim: 'flag-strip-4' }
];

const RIGHT_POLE_STRIPS = [
  { clip: 'inset(0 0% 0 73.5%)', anim: 'flag-strip-1' },
  { clip: 'inset(0 24.5% 0 48.5%)', anim: 'flag-strip-2' },
  { clip: 'inset(0 49.5% 0 23.5%)', anim: 'flag-strip-3' },
  { clip: 'inset(0 74.5% 0 0%)', anim: 'flag-strip-4' }
];

export const TeamFlag: React.FC<TeamFlagProps> = ({
  teamName,
  teamCode,
  logoUrl,
  className = '',
  size = 'md',
  shape = 'circle',
  alt,
  animateWave = false,
  waveDirection = 'left'
}) => {
  const [errorCount, setErrorCount] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [mediaVersion, setMediaVersion] = useState(0);

  useEffect(() => {
    const handler = () => setMediaVersion((v) => v + 1);
    window.addEventListener(MEDIA_UPDATED_EVENT, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(MEDIA_UPDATED_EVENT, handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  // Reset error state whenever playing teams or stored media changes
  useEffect(() => {
    setErrorCount(0);
    setLoaded(false);
  }, [teamName, teamCode, logoUrl, mediaVersion]);

  const identifier = (teamCode || teamName || 'CRX').trim();
  const upper = identifier.toUpperCase();
  const storedFlag = getStoredTeamFlag(teamName, teamCode);

  const sizeClasses = animateWave
    ? {
        xs: 'w-8 h-5 min-w-[32px]',
        sm: 'w-12 h-8 min-w-[48px]',
        md: 'w-16 h-10 sm:w-[70px] sm:h-[44px] min-w-[64px]',
        lg: 'w-20 h-13 min-w-[80px]',
        xl: 'w-24 h-16 min-w-[96px]'
      }
    : {
        xs: 'w-5 h-5 min-w-[20px]',
        sm: 'w-7 h-7 min-w-[28px]',
        md: 'w-10 h-10 min-w-[40px]',
        lg: 'w-14 h-14 min-w-[56px]',
        xl: 'w-16 h-16 min-w-[64px]'
      };

  const shapeClasses = {
    circle: 'rounded-full overflow-hidden object-cover',
    rounded: 'rounded-xl overflow-hidden object-cover',
    rect: 'rounded-md overflow-hidden object-cover'
  };

  // Resolve source URL progressively across uploaded, stored, national ISO flags, backend SVG, and inline SVG fallback
  const getSourceUrl = (): string => {
    if (errorCount === 0) {
      if (logoUrl && logoUrl.startsWith('/api/player/uploaded/')) {
        return logoUrl;
      }
      if (storedFlag) {
        return storedFlag;
      }
      if (
        logoUrl &&
        !logoUrl.includes('images.icc-cricket.com/image/upload/t_ratio21_9-size40/prd/assets/flags/')
      ) {
        return logoUrl;
      }
      return getTeamFlagUrl(identifier, teamName);
    }

    if (errorCount === 1) {
      if (storedFlag) {
        return storedFlag;
      }
      const national = findNationalTeamEntry(identifier, teamName);
      if (national) {
        return `https://flagcdn.com/w320/${national.iso}.png`;
      }
      const cleanCode = upper.replace(/[^A-Z0-9]/g, '').slice(0, 4) || 'CRX';
      return `/api/team/flag/${encodeURIComponent(cleanCode)}`;
    }

    return getTeamBadgeSvg(identifier, undefined, undefined, teamName);
  };

  const currentSrc = getSourceUrl();
  const code = (teamCode || teamName || 'CR').slice(0, 3).toUpperCase();

  const handleImgLoad = () => {
    setLoaded(true);
  };

  const handleImgError = () => {
    if (errorCount < 2) {
      setErrorCount((prev) => prev + 1);
    } else {
      setLoaded(true);
    }
  };

  if (animateWave) {
    const isRightPole = waveDirection === 'right';
    const strips = isRightPole ? RIGHT_POLE_STRIPS : LEFT_POLE_STRIPS;

    return (
      <div
        className={`relative inline-flex items-center shrink-0 overflow-visible py-1 ${
          isRightPole ? 'flex-row-reverse' : 'flex-row'
        } ${className}`}
      >
        {/* Metallic Stadium Flagpole + Golden Finial Tip */}
        <div
          aria-hidden="true"
          className="relative flex flex-col items-center shrink-0 z-20 self-stretch justify-start -my-0.5"
        >
          <span className="w-2 h-2 rounded-full bg-gradient-to-br from-amber-200 via-amber-400 to-amber-600 border border-white/75 shadow-[0_0_8px_rgba(251,191,36,0.75)] shrink-0" />
          <span className="w-[3px] flex-1 min-h-[38px] rounded-b-full bg-gradient-to-b from-slate-100 via-slate-300 to-slate-500 shadow-[0_0_6px_rgba(255,255,255,0.35)]" />
        </div>

        {/* 4-Strip Sinusoidal Waving Cloth Flag */}
        <div
          className={`relative shrink-0 overflow-visible ${sizeClasses[size]} ${
            isRightPole ? '-mr-[1px] animate-flag-wave-alt' : '-ml-[1px] animate-flag-wave'
          }`}
          style={{ filter: 'drop-shadow(0 6px 12px rgba(2, 6, 23, 0.72))' }}
        >
          {!loaded && (
            <div className="absolute inset-0 flex items-center justify-center rounded-sm bg-slate-800 text-slate-200 font-bold font-mono text-[10px] animate-pulse border border-white/25">
              {code}
            </div>
          )}

          {strips.map((strip, idx) => (
            <div
              key={idx}
              className={`absolute inset-0 overflow-hidden rounded-[3px] ${strip.anim} ${
                loaded ? 'opacity-100' : 'opacity-0'
              }`}
              style={{ clipPath: strip.clip }}
            >
              <img
                src={currentSrc}
                alt={idx === 0 ? alt || `${teamName} Waving Flag` : ''}
                aria-hidden={idx !== 0}
                referrerPolicy="no-referrer"
                onLoad={idx === 0 ? handleImgLoad : undefined}
                onError={idx === 0 ? handleImgError : undefined}
                className="w-full h-full object-cover"
              />
              {/* Subtle fabric highlight & crease ripple inside each cloth strip */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    idx % 2 === 0
                      ? 'linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(0,0,0,0.06) 55%, rgba(0,0,0,0.22) 100%)'
                      : 'linear-gradient(180deg, rgba(0,0,0,0.14) 0%, rgba(255,255,255,0.16) 45%, rgba(0,0,0,0.18) 100%)'
                }}
              />
            </div>
          ))}

          {/* Continuous Wind Sheen Fold Sweeping Across Cloth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[3px]"
          >
            <span
              className={`absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent ${
                isRightPole ? 'animate-flag-sheen-alt' : 'animate-flag-sheen'
              }`}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 bg-slate-950 border border-slate-700/80 shadow-md ${sizeClasses[size]} ${shapeClasses[shape]} ${className}`}
    >
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-800 text-slate-300 font-bold font-mono text-[10px] animate-pulse">
          {code}
        </div>
      )}
      <img
        src={currentSrc}
        alt={alt || `${teamName} Flag`}
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover transition-opacity duration-200 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={handleImgLoad}
        onError={handleImgError}
        loading="lazy"
      />
    </div>
  );
};
