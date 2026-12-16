import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MatchState } from '../../types/cricket';
import { ActiveAutoBallEvent } from '../../hooks/useAutoBallAnimation';
import { TeamFlag } from '../TeamFlag';
import { resolvePlayerProfile } from '../../data/playersRegistry';
import { useOptionalContent } from '../../context/ContentContext';
import { getStoredPlayerPhoto, MEDIA_UPDATED_EVENT } from '../../utils/mediaStorage';
import stadiumBackdropImg from '../../assets/images/cricket_stadium_backdrop_1797398188830.jpg';

interface LiveAnimatedMatchCardProps {
  match: MatchState;
  activeBallEvent: ActiveAutoBallEvent | null;
  animationsEnabled: boolean;
  battingColor: string;
  bowlingColor: string;
  compact?: boolean;
  topTv?: boolean;
  compactDual?: boolean;
  isVoiceSpeaking?: boolean;
  winProbabilityEnabled?: boolean;
  winProbabilityOverride?: {
    enabled: boolean;
    battingTeamPct: number;
  };
}

function isBrokenPlaceholderUrl(url?: string): boolean {
  if (!url) return true;
  const trimmed = url.trim();
  if (!trimmed) return true;
  return (
    trimmed.includes('images.icc-cricket.com/image/upload/t_player-headshot-portrait/prd/assets/players/generic/male/') ||
    trimmed.includes('icc-cricket.com')
  );
}

function getInitials(name: string): string {
  return (name || 'CR')
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function clampPct(n: number): number {
  return Math.max(2, Math.min(98, Math.round(n)));
}

export function computeDynamicWinProbability(match: MatchState): { battingPct: number; bowlingPct: number } {
  const { battingTeam, bowlingTeam, currentInnings, target, gameState, currentRunRate, requiredRunRate, remainingBalls, matchType } = match;

  if (gameState === 'completed') {
    const statusLower = (match.statusText || '').toLowerCase();
    const batName = (battingTeam.name || '').toLowerCase();
    const bowlName = (bowlingTeam.name || '').toLowerCase();
    if (statusLower.includes('tied')) return { battingPct: 50, bowlingPct: 50 };
    if (batName && statusLower.includes(batName)) return { battingPct: 100, bowlingPct: 0 };
    if (bowlName && statusLower.includes(bowlName)) return { battingPct: 0, bowlingPct: 100 };
    if (target && battingTeam.score.runs >= target) return { battingPct: 100, bowlingPct: 0 };
    if (target && battingTeam.score.runs < target) return { battingPct: 0, bowlingPct: 100 };
  }

  if (currentInnings === 2 && target && target > 0) {
    if (battingTeam.score.runs >= target) return { battingPct: 100, bowlingPct: 0 };
    const wicketsInHand = Math.max(0, 10 - (battingTeam.score.wickets || 0));
    const req = Math.max(0, target - battingTeam.score.runs);
    const balls = Math.max(1, remainingBalls ?? 1);
    const rrr = requiredRunRate ?? (req / balls) * 6;
    const parRrr = matchType === 'T10' ? 10.5 : matchType === 'ODI' ? 6.2 : matchType === 'TEST' ? 4.2 : 8.5;
    const rateEdge = (parRrr - rrr) * 5.2;
    const wicketEdge = (wicketsInHand - 5) * 4.5;
    const battingPct = clampPct(52 + rateEdge + wicketEdge);
    return { battingPct, bowlingPct: 100 - battingPct };
  }

  const parCrr = matchType === 'T10' ? 10.0 : matchType === 'ODI' ? 5.6 : matchType === 'TEST' ? 3.5 : 8.0;
  const crrEdge = ((currentRunRate || parCrr) - parCrr) * 3.8;
  const wicketPenalty = (battingTeam.score.wickets || 0) * 2.9;
  const battingPct = clampPct(54 + crrEdge - wicketPenalty);
  return { battingPct, bowlingPct: 100 - battingPct };
}

export function getBroadcastStatusTheme(gameState: MatchState['gameState']) {
  switch (gameState) {
    case 'live':
      return {
        label: 'LIVE',
        classes: 'bg-gradient-to-r from-red-600 via-rose-600 to-red-700 border-rose-300/60 text-white'
      };
    case 'innings_break':
      return {
        label: 'BREAK',
        classes: 'bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 border-amber-200/70 text-slate-950'
      };
    case 'delayed':
      return {
        label: 'DELAYED',
        classes: 'bg-gradient-to-r from-amber-700 via-orange-600 to-amber-700 border-amber-300/60 text-white'
      };
    case 'completed':
      return {
        label: 'FINAL',
        classes: 'bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 border-emerald-200/60 text-white'
      };
    default:
      return {
        label: 'MATCH CENTER',
        classes: 'bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 border-blue-300/60 text-white'
      };
  }
}

export type BallPillKind = 'dot' | 'run' | 'four' | 'six' | 'wicket' | 'wide' | 'noball' | 'bye';

export function classifyBroadcastBall(ball: MatchState['recentBalls'][number]): { label: string; kind: BallPillKind } {
  if (ball.isWicket) return { label: 'W', kind: 'wicket' };
  if (ball.isSix) return { label: '6', kind: 'six' };
  if (ball.isFour) return { label: '4', kind: 'four' };
  if (ball.isExtra && ball.extraType === 'wide') {
    return { label: ball.runs > 1 ? `WD+${ball.runs - 1}` : 'WD', kind: 'wide' };
  }
  if (ball.isExtra && ball.extraType === 'no-ball') {
    return { label: ball.runs > 1 ? `NB+${ball.runs - 1}` : 'NB', kind: 'noball' };
  }
  if (ball.isExtra && (ball.extraType === 'leg-bye' || ball.extraType === 'bye')) {
    return { label: `${ball.runs}${ball.extraType === 'leg-bye' ? 'LB' : 'B'}`, kind: 'bye' };
  }
  if (ball.runs === 0) return { label: '0', kind: 'dot' };
  return { label: String(ball.runs), kind: 'run' };
}

export function getBroadcastBallBadgeClasses(kind: BallPillKind): string {
  switch (kind) {
    case 'wicket':
      return 'bg-gradient-to-br from-rose-500 to-red-700 border-rose-200 text-white shadow-[0_0_10px_rgba(244,63,94,0.65)]';
    case 'six':
      return 'bg-gradient-to-br from-amber-400 to-yellow-500 border-yellow-100 text-slate-950 shadow-[0_0_10px_rgba(250,204,21,0.7)]';
    case 'four':
      return 'bg-gradient-to-br from-blue-500 to-indigo-700 border-blue-200 text-white shadow-[0_0_10px_rgba(59,130,246,0.6)]';
    case 'wide':
      return 'bg-cyan-950/95 border-cyan-400/70 text-cyan-200';
    case 'noball':
      return 'bg-orange-950/95 border-orange-400/70 text-orange-200';
    case 'bye':
      return 'bg-slate-800/95 border-slate-500/70 text-slate-200';
    case 'run':
      return 'bg-emerald-950/95 border-emerald-400/65 text-emerald-200';
    default:
      return 'bg-slate-900/95 border-slate-600/80 text-slate-300';
  }
}

interface BroadcastPlayerCutoutProps {
  playerId?: string;
  name: string;
  teamCode?: string;
  imageUrl?: string;
  accentHex: string;
  compact?: boolean;
}

export const BroadcastPlayerCutout: React.FC<BroadcastPlayerCutoutProps> = ({
  playerId,
  name,
  teamCode = 'CRX',
  imageUrl: directImageUrl,
  accentHex,
  compact = false
}) => {
  const contentCtx = useOptionalContent();
  const [mediaVersion, setMediaVersion] = useState(0);
  const [candidateIdx, setCandidateIdx] = useState(0);

  useEffect(() => {
    const handler = () => setMediaVersion((v) => v + 1);
    window.addEventListener(MEDIA_UPDATED_EVENT, handler);
    window.addEventListener('storage', handler);
    return () => {
      window.removeEventListener(MEDIA_UPDATED_EVENT, handler);
      window.removeEventListener('storage', handler);
    };
  }, []);

  const profile = resolvePlayerProfile(playerId, name, teamCode);
  const cloudOverride = contentCtx?.findManagedPlayerOverride(playerId, name, teamCode);
  const storedPhoto = getStoredPlayerPhoto(name, teamCode);
  const proxyUrl = name
    ? `/api/player/photo?name=${encodeURIComponent(name)}&team=${encodeURIComponent(teamCode || 'CRX')}`
    : '';

  const candidates = useMemo(() => {
    const rawOrder = [
      cloudOverride?.imageUrl,
      storedPhoto,
      directImageUrl,
      profile?.imageUrl,
      proxyUrl
    ];
    const seen = new Set<string>();
    const list: string[] = [];
    for (const raw of rawOrder) {
      if (!raw || isBrokenPlaceholderUrl(raw)) continue;
      const clean = raw.trim();
      if (seen.has(clean)) continue;
      seen.add(clean);
      list.push(clean);
    }
    return list;
  }, [cloudOverride?.imageUrl, storedPhoto, directImageUrl, profile?.imageUrl, proxyUrl, mediaVersion]);

  const identityKey = `${name}|${teamCode}|${candidates[0] || ''}`;
  useEffect(() => {
    setCandidateIdx(0);
  }, [identityKey]);

  const activeSrc = candidates[candidateIdx];

  return (
    <div
      className={`relative shrink-0 overflow-hidden flex items-end justify-center ${
        compact ? 'w-[50px] sm:w-[58px] h-[68px] sm:h-[78px]' : 'w-[62px] sm:w-[76px] xl:w-[86px] h-[82px] sm:h-[96px] xl:h-[108px]'
      }`}
    >
      <div
        className="absolute inset-x-1 bottom-0 top-2 rounded-t-full opacity-45 blur-md pointer-events-none"
        style={{ background: `radial-gradient(circle at 50% 40%, ${accentHex}, transparent 72%)` }}
      />
      {activeSrc ? (
        <img
          src={activeSrc}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setCandidateIdx((prev) => prev + 1)}
          className="relative z-10 w-full h-full object-cover object-top drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)]"
          style={{
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 78%, rgba(0,0,0,0) 100%)',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,1) 78%, rgba(0,0,0,0) 100%)'
          }}
        />
      ) : (
        <div
          className={`relative z-10 rounded-t-lg bg-gradient-to-b from-slate-700/80 to-slate-900/95 border border-white/15 flex items-center justify-center text-white/85 font-display font-bold ${
            compact ? 'w-11 h-14 text-base' : 'w-14 h-[76px] text-xl'
          }`}
        >
          {getInitials(name)}
        </div>
      )}
    </div>
  );
};

interface StadiumBackdropProps {
  animationsEnabled: boolean;
}

export const StadiumBackdrop: React.FC<StadiumBackdropProps> = ({ animationsEnabled }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !animationsEnabled) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 1280;
    const height = 720;
    let rafId = 0;

    interface Flash {
      x: number;
      y: number;
      radius: number;
      life: number;
      maxLife: number;
      isWarm: boolean;
    }

    const flashes: Flash[] = [];
    const motes = Array.from({ length: 30 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height * 0.72,
      vx: (Math.random() - 0.35) * 0.38,
      vy: (Math.random() - 0.5) * 0.2,
      size: 1 + Math.random() * 1.8,
      alpha: 0.14 + Math.random() * 0.32
    }));

    const spawnFlash = () => {
      const zone = Math.random();
      let x = Math.random() * width;
      let y = 270 + Math.random() * 160;
      if (zone < 0.35) {
        x = 40 + Math.random() * 300;
        y = 260 + Math.random() * 220;
      } else if (zone < 0.7) {
        x = 940 + Math.random() * 300;
        y = 260 + Math.random() * 220;
      } else {
        x = 310 + Math.random() * 660;
        y = 240 + Math.random() * 90;
      }
      flashes.push({
        x,
        y,
        radius: 2 + Math.random() * 3.5,
        life: 0,
        maxLife: 18 + Math.floor(Math.random() * 24),
        isWarm: Math.random() > 0.65
      });
    };

    let tick = 0;
    const render = () => {
      tick += 1;
      ctx.clearRect(0, 0, width, height);
      if (tick % 7 === 0 && flashes.length < 20) spawnFlash();

      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.life += 1;
        const progress = f.life / f.maxLife;
        const intensity = Math.sin(progress * Math.PI);
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.radius * 3.2);
        grad.addColorStop(
          0,
          f.isWarm ? `rgba(255, 244, 200, ${0.95 * intensity})` : `rgba(255, 255, 255, ${0.95 * intensity})`
        );
        grad.addColorStop(
          0.4,
          f.isWarm ? `rgba(253, 224, 71, ${0.45 * intensity})` : `rgba(186, 230, 253, ${0.45 * intensity})`
        );
        grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.radius * 3.2, 0, Math.PI * 2);
        ctx.fill();
        if (f.life >= f.maxLife) flashes.splice(i, 1);
      }

      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.x < 0) m.x = width;
        if (m.x > width) m.x = 0;
        if (m.y < 0) m.y = height * 0.72;
        if (m.y > height * 0.72) m.y = 0;
        ctx.fillStyle = `rgba(226, 242, 255, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, [animationsEnabled]);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none bg-slate-950">
      <img
        src={stadiumBackdropImg}
        alt="Animated International Cricket Stadium"
        referrerPolicy="no-referrer"
        className={`w-full h-full object-cover ${animationsEnabled ? 'stadium-camera-drift' : ''}`}
      />
      <div
        className={`absolute -top-12 left-[8%] w-[34%] h-[85%] opacity-30 ${
          animationsEnabled ? 'stadium-beam-left' : ''
        }`}
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(186,230,253,0.14) 55%, rgba(0,0,0,0) 100%)',
          clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)'
        }}
      />
      <div
        className={`absolute -top-12 right-[8%] w-[34%] h-[85%] opacity-30 ${
          animationsEnabled ? 'stadium-beam-right' : ''
        }`}
        style={{
          background:
            'linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(186,230,253,0.14) 55%, rgba(0,0,0,0) 100%)',
          clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)'
        }}
      />
      <div
        className={`absolute inset-x-0 top-10 h-[55%] opacity-35 ${
          animationsEnabled ? 'stadium-mist-drift' : ''
        }`}
        style={{
          background:
            'radial-gradient(ellipse 45% 55% at 30% 45%, rgba(148,163,184,0.35), transparent 70%), radial-gradient(ellipse 50% 55% at 72% 40%, rgba(186,230,253,0.28), transparent 72%)'
        }}
      />
      {animationsEnabled && (
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className="absolute inset-0 w-full h-full"
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/50" />
    </div>
  );
};

export const LiveAnimatedMatchCard: React.FC<LiveAnimatedMatchCardProps> = ({
  match,
  activeBallEvent,
  animationsEnabled,
  battingColor,
  bowlingColor,
  compact = false,
  topTv = false,
  compactDual = false,
  isVoiceSpeaking = false,
  winProbabilityEnabled = true,
  winProbabilityOverride
}) => {
  const { battingTeam, bowlingTeam, striker, nonStriker, currentBowler, recentBalls } = match;
  const resolvedBowlingColor =
    bowlingColor.toLowerCase() === battingColor.toLowerCase() ? '#38bdf8' : bowlingColor;

  const statusTheme = getBroadcastStatusTheme(match.gameState);
  const hasDls =
    Boolean(match.dlsDetails?.applied) ||
    Boolean(match.statusText && match.statusText.toUpperCase().includes('DLS'));

  const winProb = useMemo(() => {
    if (winProbabilityOverride?.enabled) {
      const batPct = clampPct(winProbabilityOverride.battingTeamPct);
      return { battingPct: batPct, bowlingPct: 100 - batPct };
    }
    return computeDynamicWinProbability(match);
  }, [match, winProbabilityOverride]);

  const groupedRecentOvers = useMemo(() => {
    if (!Array.isArray(recentBalls) || recentBalls.length === 0) return [];
    const byOver = new Map<number, MatchState['recentBalls']>();
    for (const ball of recentBalls) {
      const ov = Number.isFinite(ball.overNumber) ? ball.overNumber : 0;
      const list = byOver.get(ov) || [];
      list.push(ball);
      byOver.set(ov, list);
    }
    return Array.from(byOver.entries())
      .sort((a, b) => b[0] - a[0])
      .slice(0, 2)
      .map(([overNumber, balls]) => {
        const ordered = [...balls].reverse();
        const totalRuns = ordered.reduce((sum, b) => sum + (Number(b.runs) || 0), 0);
        return {
          overNumber,
          balls: ordered,
          totalRuns
        };
      });
  }, [recentBalls]);

  const evType = animationsEnabled && activeBallEvent ? activeBallEvent.type : null;
  const animKey = activeBallEvent?.key ? `ev-${activeBallEvent.key}` : 'calm';

  const eventBanner =
    evType === 'wicket'
      ? {
          text: 'WICKET!',
          classes: 'bg-gradient-to-r from-red-700 via-rose-600 to-red-700 border-rose-200 text-white'
        }
      : evType === 'six'
      ? {
          text: 'MAXIMUM SIX!',
          classes: 'bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-500 border-yellow-100 text-slate-950'
        }
      : evType === 'four'
      ? {
          text: 'BOUNDARY FOUR!',
          classes: 'bg-gradient-to-r from-cyan-500 via-blue-600 to-cyan-500 border-cyan-100 text-white'
        }
      : evType === 'wide'
      ? {
          text: 'WIDE BALL',
          classes: 'bg-gradient-to-r from-cyan-700 via-sky-600 to-cyan-700 border-cyan-200 text-white'
        }
      : evType === 'no-ball'
      ? {
          text: 'NO BALL · FREE HIT',
          classes: 'bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 border-amber-200 text-white'
        }
      : null;

  const bowlingTeamHasBatted =
    bowlingTeam.score.runs > 0 ||
    bowlingTeam.score.wickets > 0 ||
    bowlingTeam.score.overs > 0 ||
    bowlingTeam.score.balls > 0;

  const matchTitleText =
    match.title?.trim() ||
    `${battingTeam.name || battingTeam.code} vs ${bowlingTeam.name || bowlingTeam.code}${match.matchType ? ` · ${match.matchType}` : ''}`;
  const venueSubText = [match.series, match.venue].filter(Boolean).join(' · ') || 'LIVE INTERNATIONAL BROADCAST';

  const strikerSr = Number.isFinite(striker.strikeRate) ? striker.strikeRate : 0;
  const nonStrikerSr = Number.isFinite(nonStriker.strikeRate) ? nonStriker.strikeRate : 0;
  const bowlerEcon = Number.isFinite(currentBowler.economy) ? currentBowler.economy : 0;
  const crrValue = Number.isFinite(match.currentRunRate) ? match.currentRunRate : 0;

  return (
    <div
      className={`relative w-full h-full rounded-2xl overflow-hidden border-2 border-cyan-400/45 bg-slate-950 shadow-[0_18px_50px_rgba(2,6,23,0.72)] flex flex-col justify-between p-2.5 sm:p-3.5 select-none ${
        compactDual
          ? 'min-h-[380px] sm:min-h-[430px] lg:min-h-[455px] xl:min-h-[475px]'
          : topTv
          ? 'min-h-[400px] sm:min-h-[460px] lg:min-h-[500px]'
          : compact
          ? 'min-h-[340px]'
          : 'min-h-[380px]'
      }`}
    >
      {/* Full-bleed Animated Night Stadium Backdrop */}
      <StadiumBackdrop animationsEnabled={animationsEnabled} />

      {/* Top Row: Match Title + Venue (Left) & Live Win Probability (Right) */}
      <div className="relative z-20 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-md border border-white/15 bg-gradient-to-r from-[#060e1f]/95 via-[#0c1c3d]/95 to-[#060e1f]/95 shadow-[0_6px_18px_rgba(0,0,0,0.65)] min-w-0 flex-1">
          <div className="w-1 h-7 rounded-full bg-gradient-to-b from-yellow-400 via-emerald-400 to-blue-500 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="font-display text-sm sm:text-base xl:text-lg leading-none font-bold tracking-wider text-white uppercase truncate">
                {matchTitleText}
              </span>
              {hasDls && (
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-mono text-[9px] font-bold uppercase shrink-0">
                  DLS
                </span>
              )}
              {isVoiceSpeaking && (
                <span className="px-1.5 py-0.5 rounded bg-pink-500/25 border border-pink-400/60 text-pink-200 font-mono text-[9px] font-bold uppercase animate-pulse shrink-0">
                  VOICE
                </span>
              )}
            </div>
            <div className="mt-0.5 text-[10px] sm:text-[11px] font-medium tracking-wider text-cyan-300/95 uppercase truncate">
              {venueSubText}
            </div>
          </div>
        </div>

        {winProbabilityEnabled && (
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-md border border-white/15 bg-gradient-to-r from-[#060e1f]/95 via-[#0c1c3d]/95 to-[#060e1f]/95 shadow-[0_6px_18px_rgba(0,0,0,0.65)] min-w-[200px] sm:min-w-[235px] shrink-0">
            <span className="text-[9px] sm:text-[10px] font-mono font-bold tracking-wider text-yellow-300 uppercase leading-tight shrink-0">
              WIN
              <br />
              PROB
            </span>
            <div className="flex-1 flex flex-col gap-1">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm font-display font-bold tracking-wide leading-none">
                <span className="text-emerald-300 tabular-nums">
                  {battingTeam.shortName || battingTeam.code} {winProb.battingPct}%
                </span>
                <span className="text-amber-300 tabular-nums">
                  {bowlingTeam.shortName || bowlingTeam.code} {winProb.bowlingPct}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full overflow-hidden bg-slate-900 border border-white/15 flex">
                <div
                  className="h-full transition-all duration-500 ease-out"
                  style={{
                    width: `${winProb.battingPct}%`,
                    background: `linear-gradient(90deg, ${battingColor}, #22c55e)`
                  }}
                />
                <div
                  className="h-full transition-all duration-500 ease-out"
                  style={{
                    width: `${winProb.bowlingPct}%`,
                    background: `linear-gradient(90deg, #ef4444, ${resolvedBowlingColor})`
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Center Stadium Air + Ball Event Callout */}
      <div className="relative z-20 flex-1 flex items-center justify-center min-h-[34px] pointer-events-none">
        {eventBanner && (
          <div
            key={`banner-${animKey}`}
            className="card-callout-pop"
          >
            <div
              className={`px-5 py-1.5 rounded-md border-2 font-display text-xl sm:text-2xl xl:text-3xl leading-none font-extrabold tracking-widest uppercase shadow-[0_10px_28px_rgba(0,0,0,0.85)] ${eventBanner.classes}`}
            >
              {eventBanner.text}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Broadcast Stack: Player Cutout Cards + 3-Column Lower-Third Bar + Recent Overs */}
      <div className="relative z-20 flex flex-col">
        {/* Player Cutout Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-end px-0.5">
          {/* Striker Card */}
          <div className="relative flex items-end gap-2 pr-2.5 pl-1 pt-1 rounded-t-xl overflow-hidden border border-white/15 bg-gradient-to-r from-[#071529]/95 via-[#091d38]/95 to-[#060c18]/95 shadow-[0_10px_24px_rgba(0,0,0,0.65)]">
            <div
              className="absolute top-0 inset-x-0 h-[2.5px]"
              style={{ background: 'linear-gradient(90deg, #facc15, #22c55e, #38bdf8)' }}
            />
            <BroadcastPlayerCutout
              playerId={striker.playerId}
              name={striker.name || 'Striker'}
              teamCode={battingTeam.code || battingTeam.shortName}
              imageUrl={striker.imageUrl}
              accentHex={battingColor}
            />
            <div className="flex flex-col justify-center pb-2 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="inline-block w-1.5 h-1.5 rotate-45 bg-yellow-400 shadow-[0_0_6px_#facc15] shrink-0" />
                  <span className="font-display text-sm sm:text-base xl:text-lg leading-none font-bold tracking-wide text-white truncate uppercase">
                    {striker.name || 'Striker'}*
                  </span>
                </div>
                <span className="text-[9px] font-mono font-bold text-yellow-300/95 uppercase shrink-0">
                  STR
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span
                  key={`str-${striker.runs}`}
                  className="font-display text-2xl sm:text-[28px] leading-none font-extrabold text-white tabular-nums animate-score-flip"
                >
                  {striker.runs}
                </span>
                <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">
                  ({striker.balls})
                </span>
              </div>
              <div className="mt-1 pt-1 border-t border-white/10 flex items-center gap-2.5 text-[10px] font-mono tabular-nums text-slate-200 whitespace-nowrap">
                <span>
                  SR <strong className="text-yellow-300">{strikerSr.toFixed(1)}</strong>
                </span>
                <span>
                  4s <strong className="text-emerald-300">{striker.fours}</strong>
                </span>
                <span>
                  6s <strong className="text-amber-300">{striker.sixes}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Non-Striker Card */}
          <div className="relative flex items-end gap-2 pr-2.5 pl-1 pt-1 rounded-t-xl overflow-hidden border border-white/15 bg-gradient-to-r from-[#071529]/95 via-[#091d38]/95 to-[#060c18]/95 shadow-[0_10px_24px_rgba(0,0,0,0.65)]">
            <div
              className="absolute top-0 inset-x-0 h-[2.5px]"
              style={{ background: `linear-gradient(90deg, ${battingColor}, #1e40af)` }}
            />
            <BroadcastPlayerCutout
              playerId={nonStriker.playerId}
              name={nonStriker.name || 'Non-Striker'}
              teamCode={battingTeam.code || battingTeam.shortName}
              imageUrl={nonStriker.imageUrl}
              accentHex={battingColor}
            />
            <div className="flex flex-col justify-center pb-2 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="font-display text-sm sm:text-base xl:text-lg leading-none font-bold tracking-wide text-white truncate uppercase">
                  {nonStriker.name || 'Non-Striker'}
                </span>
                <span className="text-[9px] font-mono font-semibold text-slate-300 uppercase shrink-0">
                  BAT
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-1.5">
                <span
                  key={`nstr-${nonStriker.runs}`}
                  className="font-display text-2xl sm:text-[28px] leading-none font-extrabold text-white tabular-nums animate-score-flip"
                >
                  {nonStriker.runs}
                </span>
                <span className="font-mono text-xs font-semibold text-cyan-300 tabular-nums">
                  ({nonStriker.balls})
                </span>
              </div>
              <div className="mt-1 pt-1 border-t border-white/10 flex items-center gap-2.5 text-[10px] font-mono tabular-nums text-slate-200 whitespace-nowrap">
                <span>
                  SR <strong className="text-yellow-300">{nonStrikerSr.toFixed(1)}</strong>
                </span>
                <span>
                  4s <strong className="text-emerald-300">{nonStriker.fours}</strong>
                </span>
                <span>
                  6s <strong className="text-amber-300">{nonStriker.sixes}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Current Bowler Card */}
          <div className="relative flex items-end gap-2 pl-2.5 pr-1 pt-1 rounded-t-xl overflow-hidden border border-white/15 bg-gradient-to-l from-[#120b24]/95 via-[#0f1736]/95 to-[#060c18]/95 shadow-[0_10px_24px_rgba(0,0,0,0.65)]">
            <div
              className="absolute top-0 inset-x-0 h-[2.5px]"
              style={{ background: `linear-gradient(90deg, #ef4444, #eab308, ${resolvedBowlingColor})` }}
            />
            <div className="flex flex-col justify-center pb-2 min-w-0 flex-1">
              <div className="flex items-center justify-between gap-1">
                <span className="text-[9px] font-mono font-bold text-rose-300 uppercase shrink-0">
                  BOWL
                </span>
                <span className="font-display text-sm sm:text-base xl:text-lg leading-none font-bold tracking-wide text-white truncate uppercase text-right">
                  {currentBowler.name || 'Bowler'}
                </span>
              </div>
              <div className="mt-1 flex items-baseline justify-end gap-2">
                <span className="font-mono text-xs font-semibold text-amber-300 tabular-nums">
                  {currentBowler.overs} OV
                </span>
                <span
                  key={`bwl-${currentBowler.wickets}-${currentBowler.runs}`}
                  className="font-display text-2xl sm:text-[28px] leading-none font-extrabold text-white tabular-nums animate-score-flip"
                >
                  {currentBowler.wickets}-{currentBowler.runs}
                </span>
              </div>
              <div className="mt-1 pt-1 border-t border-white/10 flex items-center justify-end gap-2.5 text-[10px] font-mono tabular-nums text-slate-200 whitespace-nowrap">
                <span>
                  ECON <strong className="text-yellow-300">{bowlerEcon.toFixed(2)}</strong>
                </span>
                <span>
                  MDN <strong className="text-cyan-300">{currentBowler.maidens}</strong>
                </span>
              </div>
            </div>
            <BroadcastPlayerCutout
              playerId={currentBowler.playerId}
              name={currentBowler.name || 'Bowler'}
              teamCode={bowlingTeam.code || bowlingTeam.shortName}
              imageUrl={currentBowler.imageUrl}
              accentHex={resolvedBowlingColor}
            />
          </div>
        </div>

        {/* Main Lower-Third 3-Column Broadcast Bar */}
        <div className="relative z-20 rounded-md overflow-hidden border border-white/25 shadow-[0_14px_38px_rgba(0,0,0,0.88)] bg-slate-950">
          {/* Top 4px Spectrum Strip */}
          <div
            className="h-[3.5px] w-full"
            style={{
              background:
                'linear-gradient(90deg, #22c55e 0%, #facc15 28%, #2563eb 50%, #ef4444 74%, #facc15 100%)'
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-[1.18fr_1fr_1.18fr] items-stretch">
            {/* Left Team Block (Batting Team) */}
            <div
              className="relative flex items-center justify-between px-3 sm:px-3.5 py-2 overflow-hidden gap-2"
              style={{
                background: `linear-gradient(125deg, ${battingColor} 0%, ${
                  battingTeam.secondaryColor || '#06201a'
                } 62%, #05080f 100%)`
              }}
            >
              <div className="absolute inset-0 broadcast-sheen pointer-events-none" />
              <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                <TeamFlag
                  teamName={battingTeam.name}
                  teamCode={battingTeam.code || battingTeam.shortName}
                  logoUrl={battingTeam.logoUrl}
                  size="md"
                  shape="rect"
                  className="rounded-sm shadow-md border border-white/25 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-display text-lg sm:text-xl xl:text-2xl leading-none font-extrabold tracking-wide text-white uppercase truncate">
                      {battingTeam.shortName || battingTeam.code || battingTeam.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-sm bg-yellow-400 text-slate-950 font-mono text-[9px] font-bold tracking-wider uppercase shrink-0">
                      BAT
                    </span>
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] font-semibold tracking-wider text-yellow-300 uppercase tabular-nums">
                    OV {battingTeam.score.overs}.{battingTeam.score.balls}
                  </div>
                </div>
              </div>
              <div className="relative z-10 flex items-baseline pl-1 shrink-0">
                <span
                  key={`bat-${battingTeam.score.runs}-${battingTeam.score.wickets}`}
                  className="font-display text-3xl sm:text-[38px] xl:text-[44px] leading-none font-extrabold text-white tabular-nums drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)] animate-score-flip"
                >
                  {battingTeam.score.runs}/{battingTeam.score.wickets}
                </span>
              </div>
            </div>

            {/* Center Status, Target & Run Rates Block */}
            <div className="relative flex flex-col items-center justify-center px-3 py-2 border-y sm:border-y-0 sm:border-x border-white/20 bg-gradient-to-b from-[#0c1b3a] via-[#070f24] to-[#04070e]">
              <div className="flex items-center gap-2">
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-sm border font-display text-xs sm:text-sm leading-none font-extrabold tracking-widest uppercase shadow-md ${statusTheme.classes}`}
                >
                  {match.gameState === 'live' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                  )}
                  <span>{statusTheme.label}</span>
                </div>
                {match.target !== undefined && match.target > 0 && (
                  <div className="px-2 py-0.5 rounded-sm bg-slate-900/90 border border-yellow-400/40 font-display text-xs sm:text-sm leading-none font-bold tracking-wider text-yellow-300 uppercase tabular-nums">
                    TGT {match.target}
                  </div>
                )}
              </div>

              {match.statusText && (
                <div className="mt-1 font-display text-sm sm:text-base leading-none font-bold tracking-wide text-white uppercase text-center truncate max-w-full">
                  {match.statusText}
                </div>
              )}

              <div className="mt-1 flex items-center gap-2.5 text-[11px] font-mono font-bold tracking-wider tabular-nums">
                <span className="text-cyan-300">
                  CRR <strong className="text-white text-xs sm:text-sm">{crrValue.toFixed(2)}</strong>
                </span>
                {match.requiredRunRate !== undefined && match.requiredRunRate > 0 && (
                  <>
                    <span className="text-slate-600">|</span>
                    <span className="text-amber-300">
                      RRR{' '}
                      <strong className="text-yellow-300 text-xs sm:text-sm">
                        {match.requiredRunRate.toFixed(2)}
                      </strong>
                    </span>
                  </>
                )}
                {match.requiredRuns !== undefined &&
                  match.requiredRuns > 0 &&
                  match.remainingBalls !== undefined &&
                  match.remainingBalls > 0 && (
                    <>
                      <span className="text-slate-600">|</span>
                      <span className="text-rose-300">
                        REQ{' '}
                        <strong className="text-white text-xs sm:text-sm">
                          {match.requiredRuns}({match.remainingBalls}b)
                        </strong>
                      </span>
                    </>
                  )}
              </div>
            </div>

            {/* Right Team Block (Bowling / Opponent Team) */}
            <div
              className="relative flex items-center justify-between px-3 sm:px-3.5 py-2 overflow-hidden gap-2"
              style={{
                background: `linear-gradient(235deg, ${resolvedBowlingColor} 0%, ${
                  bowlingTeam.secondaryColor || '#1e1b4b'
                } 62%, #05080f 100%)`
              }}
            >
              <div className="absolute inset-0 broadcast-sheen pointer-events-none" />
              <div className="relative z-10 flex items-baseline pr-1 shrink-0">
                {bowlingTeamHasBatted ? (
                  <span
                    key={`bowl-${bowlingTeam.score.runs}-${bowlingTeam.score.wickets}`}
                    className="font-display text-3xl sm:text-[38px] xl:text-[44px] leading-none font-extrabold text-white tabular-nums drop-shadow-[0_3px_10px_rgba(0,0,0,0.85)] animate-score-flip"
                  >
                    {bowlingTeam.score.runs}/{bowlingTeam.score.wickets}
                  </span>
                ) : (
                  <span className="font-display text-xl sm:text-2xl leading-none font-extrabold text-white/85 tracking-wider uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]">
                    BOWL
                  </span>
                )}
              </div>
              <div className="relative z-10 flex items-center gap-2.5 min-w-0 justify-end">
                <div className="min-w-0 text-right">
                  <div className="font-display text-lg sm:text-xl xl:text-2xl leading-none font-extrabold tracking-wide text-white uppercase truncate">
                    {bowlingTeam.shortName || bowlingTeam.code || bowlingTeam.name}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] font-semibold tracking-wider text-yellow-300 uppercase tabular-nums">
                    {bowlingTeamHasBatted
                      ? `OV ${bowlingTeam.score.overs}.${bowlingTeam.score.balls}`
                      : 'YET TO BAT'}
                  </div>
                </div>
                <TeamFlag
                  teamName={bowlingTeam.name}
                  teamCode={bowlingTeam.code || bowlingTeam.shortName}
                  logoUrl={bowlingTeam.logoUrl}
                  size="md"
                  shape="rect"
                  className="rounded-sm shadow-md border border-white/25 shrink-0"
                />
              </div>
            </div>
          </div>

          {/* Bottom Strip: Recent Overs & Target / Partnership Summary */}
          <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 bg-gradient-to-r from-[#050811] via-[#0b1426] to-[#050811] border-t border-white/15">
            <div className="flex items-center gap-3 overflow-hidden min-w-0">
              <span className="font-mono text-[10px] font-bold tracking-widest text-yellow-400 uppercase shrink-0">
                RECENT OVERS
              </span>
              {groupedRecentOvers.length > 0 ? (
                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
                  {groupedRecentOvers.map((ov) => (
                    <div key={ov.overNumber} className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-[10px] font-bold text-slate-300 uppercase tabular-nums">
                        OV {ov.overNumber}
                      </span>
                      <div className="flex items-center gap-1">
                        {ov.balls.map((ball, bIdx) => {
                          const { label, kind } = classifyBroadcastBall(ball);
                          return (
                            <span
                              key={ball.id || `${ov.overNumber}-${bIdx}`}
                              className={`min-w-[20px] h-[20px] px-1 rounded-full border flex items-center justify-center font-mono text-[10px] font-bold tabular-nums ${getBroadcastBallBadgeClasses(
                                kind
                              )}`}
                            >
                              {label}
                            </span>
                          );
                        })}
                      </div>
                      <span className="font-mono text-[10px] font-bold text-cyan-300 tabular-nums">
                        ({ov.totalRuns})
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <span className="font-mono text-[10px] text-slate-400 uppercase tracking-wider">
                  WAITING FOR DELIVERY...
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 font-mono text-[10px] text-slate-300 shrink-0 tabular-nums">
              {match.target !== undefined && match.target > 0 ? (
                <>
                  <span>
                    TGT <strong className="text-yellow-300">{match.target}</strong>
                  </span>
                  <span className="text-slate-600">·</span>
                  <span>
                    BALLS{' '}
                    <strong className="text-white">
                      {match.remainingBalls !== undefined ? match.remainingBalls : '—'}
                    </strong>
                  </span>
                </>
              ) : (
                <>
                  <span>
                    PARTNER{' '}
                    <strong className="text-yellow-300">
                      {match.currentPartnership?.runs ?? 0}({match.currentPartnership?.balls ?? 0})
                    </strong>
                  </span>
                  <span className="text-slate-600">·</span>
                  <span>
                    PROJ{' '}
                    <strong className="text-white">
                      {match.matchType === 'ODI'
                        ? Math.round(crrValue * 50)
                        : match.matchType === 'T10'
                        ? Math.round(crrValue * 10)
                        : Math.round(crrValue * 20)}
                    </strong>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
