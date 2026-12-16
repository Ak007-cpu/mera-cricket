import React, { useMemo } from 'react';
import { MatchState, TvTitleFontSize } from '../../types/cricket';
import { ActiveAutoBallEvent } from '../../hooks/useAutoBallAnimation';
import { TeamFlag } from '../TeamFlag';
import { CricketUmpireSignal } from './CricketUmpireSignal';
import { ScoreboardChatbotTrigger } from '../Common/CricketChatbotWidget';
import { useContent } from '../../context/ContentContext';
import {
  BroadcastPlayerCutout,
  StadiumBackdrop,
  classifyBroadcastBall,
  computeDynamicWinProbability,
  getBroadcastBallBadgeClasses,
  getBroadcastStatusTheme
} from './LiveAnimatedMatchCard';
import { Tv, Sparkles } from 'lucide-react';

function getMatchCondition(match: MatchState): {
  label: string;
  tone: 'live' | 'break' | 'rain' | 'result' | 'scheduled';
} {
  const status = (match.statusText || '').toLowerCase();
  if (match.gameState === 'completed' || /\b(won|win|tied|tie|draw|no result)\b/i.test(status)) {
    return { label: 'FINAL', tone: 'result' };
  }
  if (/\b(rain|wet|bad light|delay|delayed|interrupted|abandoned|inspection)\b/i.test(status)) {
    return { label: 'RAIN DELAY', tone: 'rain' };
  }
  if (match.gameState === 'innings_break' || /\b(innings break|lunch|tea|stumps|drinks|break)\b/i.test(status)) {
    return { label: 'BREAK', tone: 'break' };
  }
  if (match.gameState === 'scheduled') {
    return { label: 'UPCOMING', tone: 'scheduled' };
  }
  return { label: 'LIVE', tone: 'live' };
}

interface LiveScoreAdvertisementBoardProps {
  match: MatchState;
  activeBallEvent: ActiveAutoBallEvent | null;
  animationsEnabled: boolean;
  scoreAnimKey: number;
  battingAccentHex?: string;
  bowlingAccentHex?: string;
  onSwitchToAdStudio?: () => void;
  adStudioLabel?: string;
  winProbabilityEnabled?: boolean;
  winProbabilityOverride?: {
    enabled: boolean;
    battingTeamPct: number;
  };
}

export const LiveScoreAdvertisementBoard: React.FC<LiveScoreAdvertisementBoardProps> = ({
  match,
  activeBallEvent,
  animationsEnabled,
  battingAccentHex = '#10b981',
  bowlingAccentHex = '#38bdf8',
  onSwitchToAdStudio,
  adStudioLabel = 'AD / NEWS',
  winProbabilityEnabled: winProbProp,
  winProbabilityOverride: winProbOverrideProp
}) => {
  const { cloudMonetization } = useContent();
  const tvScreenConfig = cloudMonetization?.broadcastSettings?.tvScreen;
  const titleFontSize: TvTitleFontSize = tvScreenConfig?.titleFontSize || 'md';
  const titleColor = (tvScreenConfig?.titleColor || 'rainbow').trim();
  const isRainbowTitle = !titleColor || titleColor === 'rainbow';

  const winProbEnabled =
    winProbProp !== undefined
      ? winProbProp
      : cloudMonetization?.broadcastSettings?.winProbabilityEnabled ?? true;
  const winProbOverride =
    winProbOverrideProp || cloudMonetization?.broadcastSettings?.winProbabilityOverride;

  const headerTitleSizeClass =
    titleFontSize === 'sm'
      ? 'text-[10px]'
      : titleFontSize === 'lg'
      ? 'text-xs sm:text-sm'
      : titleFontSize === 'xl'
      ? 'text-sm sm:text-base'
      : titleFontSize === '2xl'
      ? 'text-base sm:text-lg'
      : 'text-[11px] sm:text-xs';

  const { battingTeam, bowlingTeam, striker, nonStriker, currentBowler, recentBalls } = match;
  const batCode = (battingTeam.shortName || battingTeam.code || 'BAT').toUpperCase();
  const bowlCode = (bowlingTeam.shortName || bowlingTeam.code || 'BOWL').toUpperCase();
  const resolvedBowlingColor =
    bowlingAccentHex.toLowerCase() === battingAccentHex.toLowerCase() ? '#38bdf8' : bowlingAccentHex;
  const condition = getMatchCondition(match);
  const statusTheme = getBroadcastStatusTheme(match.gameState);

  const winProb = useMemo(() => {
    if (winProbOverride?.enabled) {
      const batPct = Math.max(2, Math.min(98, Math.round(winProbOverride.battingTeamPct)));
      return { battingPct: batPct, bowlingPct: 100 - batPct };
    }
    return computeDynamicWinProbability(match);
  }, [match, winProbOverride]);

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

  const bowlingTeamHasBatted =
    bowlingTeam.score.runs > 0 ||
    bowlingTeam.score.wickets > 0 ||
    bowlingTeam.score.overs > 0 ||
    bowlingTeam.score.balls > 0;

  const evType = animationsEnabled && activeBallEvent ? activeBallEvent.type : null;
  const isMajorEvent = evType === 'four' || evType === 'six' || evType === 'wicket';
  const isMinorEvent = Boolean(evType && !isMajorEvent);

  const umpireSignalMessage =
    evType === 'four'
      ? 'UMPIRE SIGNALS FOUR!'
      : evType === 'six'
      ? 'UMPIRE SIGNALS SIX!'
      : evType === 'wicket'
      ? 'UMPIRE SIGNALS OUT!'
      : '';

  const matchTitleText =
    match.title?.trim() ||
    `${battingTeam.name || batCode} vs ${bowlingTeam.name || bowlCode}${match.matchType ? ` · ${match.matchType}` : ''}`;
  const venueSubText = [match.series, match.venue].filter(Boolean).join(' · ') || 'LIVE INTERNATIONAL BROADCAST';

  const strikerSr = Number.isFinite(striker.strikeRate) ? striker.strikeRate : 0;
  const nonStrikerSr = Number.isFinite(nonStriker.strikeRate) ? nonStriker.strikeRate : 0;
  const bowlerEcon = Number.isFinite(currentBowler.economy) ? currentBowler.economy : 0;
  const crrValue = Number.isFinite(match.currentRunRate) ? match.currentRunRate : 0;

  return (
    <div className="relative w-full h-full min-h-[430px] lg:min-h-[455px] xl:min-h-[475px] rounded-2xl overflow-hidden border-2 border-cyan-400/50 dark:border-cyan-400/45 bg-[#040b1d] text-white shadow-[0_18px_50px_rgba(2,6,23,0.72)] flex flex-col justify-between select-none">
      {/* Animated Night Cricket Stadium Backdrop */}
      <StadiumBackdrop animationsEnabled={animationsEnabled} />

      {/* Top Studio Header Bar — HD Colorful Advertisement Screen */}
      <header className="relative z-20 overflow-hidden flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-2 gap-y-1 px-3 py-1.5 bg-gradient-to-r from-[#071535]/95 via-[#0c1e4a]/95 to-[#081738]/95 border-b border-cyan-400/30 shrink-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-emerald-400 via-cyan-400 via-amber-400 to-rose-500"
        />
        {animationsEnabled && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-hd-sweep"
          />
        )}
        <div className="relative z-10 flex items-center gap-1.5 min-w-0 flex-wrap sm:flex-nowrap">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-600 text-white font-score text-[10px] font-black uppercase tracking-wider shrink-0 shadow-[0_0_12px_rgba(225,29,72,0.75)]">
            <span
              className={`w-1.5 h-1.5 rounded-full bg-white ${
                condition.tone === 'live' ? 'animate-live-dot' : ''
              }`}
            />
            {condition.label}
          </span>
          <span className="px-1.5 py-0.5 rounded bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-400 text-slate-950 font-score text-[9px] font-black uppercase tracking-wider shrink-0 shadow-sm">
            HD
          </span>
          <span
            className={`font-score ${headerTitleSizeClass} font-black uppercase tracking-[0.08em] ${
              isRainbowTitle
                ? 'bg-gradient-to-r from-emerald-300 via-cyan-300 via-amber-300 to-rose-400 bg-clip-text text-transparent'
                : ''
            } drop-shadow-[0_2px_10px_rgba(56,189,248,0.45)] truncate`}
            style={!isRainbowTitle ? { color: titleColor } : undefined}
          >
            ADVERTISEMENT SCREEN
          </span>
          <span aria-hidden="true" className="text-cyan-400/70 font-black text-xs shrink-0">
            •
          </span>
          <span
            className={`font-score ${headerTitleSizeClass} font-black uppercase tracking-wider ${
              isRainbowTitle
                ? 'bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 bg-clip-text text-transparent'
                : ''
            } whitespace-nowrap`}
            style={!isRainbowTitle ? { color: titleColor } : undefined}
          >
            ADD YOUR AD HERE
          </span>
        </div>

        <div className="relative z-10 flex items-center gap-1.5 shrink-0">
          <span className="px-1.5 py-0.5 rounded bg-amber-400/15 border border-amber-400/40 font-score text-[10px] font-extrabold text-amber-300 uppercase">
            {match.matchType || 'LIVE'}
          </span>
          {onSwitchToAdStudio && (
            <button
              type="button"
              onClick={onSwitchToAdStudio}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 border border-white/20 text-[10px] font-score font-bold text-slate-100 transition-colors"
              title="Switch to Sponsor / HD News Studio"
            >
              <Tv className="w-3 h-3 text-emerald-300" />
              <span>{adStudioLabel}</span>
            </button>
          )}
        </div>
      </header>

      {/* Broadcast TV Stage Inside Right Screen */}
      <div className="relative z-10 flex-1 flex flex-col justify-between p-2.5 gap-2 min-h-0">
        {/* Top Info: Match Title + Live Win Probability Bar */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 px-2.5 py-1 rounded-md border border-white/15 bg-gradient-to-r from-[#060e1f]/95 via-[#0c1c3d]/95 to-[#060e1f]/95 shadow-[0_6px_16px_rgba(0,0,0,0.65)]">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <div className="w-1 h-6 rounded-full bg-gradient-to-b from-yellow-400 via-emerald-400 to-blue-500 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="font-display text-xs sm:text-sm leading-none font-bold tracking-wider text-white uppercase truncate">
                  {matchTitleText}
                </div>
                <div className="mt-0.5 text-[9px] font-medium tracking-wider text-cyan-300/95 uppercase truncate">
                  {venueSubText}
                </div>
              </div>
            </div>
            <div className="shrink-0">
              <ScoreboardChatbotTrigger currentMatch={match} />
            </div>
          </div>

          {winProbEnabled && (
            <div className="flex items-center gap-2.5 px-2.5 py-1 rounded-md border border-white/15 bg-gradient-to-r from-[#060e1f]/95 via-[#0c1c3d]/95 to-[#060e1f]/95 shadow-[0_6px_16px_rgba(0,0,0,0.65)]">
              <span className="text-[9px] font-mono font-bold tracking-wider text-yellow-300 uppercase shrink-0">
                WIN PROB
              </span>
              <div className="flex-1 flex flex-col gap-0.5">
                <div className="flex items-center justify-between text-[11px] font-display font-bold tracking-wide leading-none">
                  <span className="text-emerald-300 tabular-nums">
                    {batCode} {winProb.battingPct}%
                  </span>
                  <span className="text-amber-300 tabular-nums">
                    {bowlCode} {winProb.bowlingPct}%
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full overflow-hidden bg-slate-900 border border-white/15 flex">
                  <div
                    className="h-full transition-all duration-500 ease-out"
                    style={{
                      width: `${winProb.battingPct}%`,
                      background: `linear-gradient(90deg, ${battingAccentHex}, #22c55e)`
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

        {/* Bottom Broadcast Stack: Player Cutouts + 3-Column Lower-Third Bar + Recent Overs */}
        <div className="flex flex-col mt-auto">
          {/* Player Cards Row (Striker / Non-Striker / Bowler Cutouts) */}
          <div className="grid grid-cols-3 gap-1.5 items-end">
            {/* Striker */}
            <div className="relative flex items-end gap-1.5 pr-1.5 pl-0.5 pt-1 rounded-t-lg overflow-hidden border border-white/15 bg-gradient-to-r from-[#071529]/95 via-[#091d38]/95 to-[#060c18]/95 shadow-lg min-w-0">
              <div
                className="absolute top-0 inset-x-0 h-[2px]"
                style={{ background: 'linear-gradient(90deg, #facc15, #22c55e, #38bdf8)' }}
              />
              <BroadcastPlayerCutout
                playerId={striker.playerId}
                name={striker.name || 'Striker'}
                teamCode={batCode}
                imageUrl={striker.imageUrl}
                accentHex={battingAccentHex}
                compact
              />
              <div className="flex flex-col justify-center pb-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-1 min-w-0">
                  <span className="inline-block w-1.5 h-1.5 rotate-45 bg-yellow-400 shrink-0" />
                  <span className="font-display text-xs leading-none font-bold text-white truncate uppercase">
                    {striker.shortName || striker.name}*
                  </span>
                </div>
                <div className="mt-0.5 flex items-baseline gap-1">
                  <span className="font-display text-xl leading-none font-extrabold text-white tabular-nums">
                    {striker.runs}
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-cyan-300 tabular-nums">
                    ({striker.balls})
                  </span>
                </div>
                <div className="mt-0.5 text-[9px] font-mono text-slate-300 tabular-nums truncate">
                  SR <strong className="text-yellow-300">{strikerSr.toFixed(0)}</strong> · 4:{striker.fours} · 6:{striker.sixes}
                </div>
              </div>
            </div>

            {/* Non-Striker */}
            <div className="relative flex items-end gap-1.5 pr-1.5 pl-0.5 pt-1 rounded-t-lg overflow-hidden border border-white/15 bg-gradient-to-r from-[#071529]/95 via-[#091d38]/95 to-[#060c18]/95 shadow-lg min-w-0">
              <div
                className="absolute top-0 inset-x-0 h-[2px]"
                style={{ background: `linear-gradient(90deg, ${battingAccentHex}, #1e40af)` }}
              />
              <BroadcastPlayerCutout
                playerId={nonStriker.playerId}
                name={nonStriker.name || 'Non-Striker'}
                teamCode={batCode}
                imageUrl={nonStriker.imageUrl}
                accentHex={battingAccentHex}
                compact
              />
              <div className="flex flex-col justify-center pb-1.5 min-w-0 flex-1">
                <div className="font-display text-xs leading-none font-bold text-white truncate uppercase">
                  {nonStriker.shortName || nonStriker.name}
                </div>
                <div className="mt-0.5 flex items-baseline gap-1">
                  <span className="font-display text-xl leading-none font-extrabold text-white tabular-nums">
                    {nonStriker.runs}
                  </span>
                  <span className="font-mono text-[10px] font-semibold text-cyan-300 tabular-nums">
                    ({nonStriker.balls})
                  </span>
                </div>
                <div className="mt-0.5 text-[9px] font-mono text-slate-300 tabular-nums truncate">
                  SR <strong className="text-yellow-300">{nonStrikerSr.toFixed(0)}</strong> · 4:{nonStriker.fours} · 6:{nonStriker.sixes}
                </div>
              </div>
            </div>

            {/* Bowler */}
            <div className="relative flex items-end gap-1.5 pl-1.5 pr-0.5 pt-1 rounded-t-lg overflow-hidden border border-white/15 bg-gradient-to-l from-[#120b24]/95 via-[#0f1736]/95 to-[#060c18]/95 shadow-lg min-w-0">
              <div
                className="absolute top-0 inset-x-0 h-[2px]"
                style={{ background: `linear-gradient(90deg, #ef4444, #eab308, ${resolvedBowlingColor})` }}
              />
              <div className="flex flex-col justify-center pb-1.5 min-w-0 flex-1 text-right">
                <div className="font-display text-xs leading-none font-bold text-white truncate uppercase">
                  {currentBowler.shortName || currentBowler.name}
                </div>
                <div className="mt-0.5 flex items-baseline justify-end gap-1">
                  <span className="font-mono text-[10px] font-semibold text-amber-300 tabular-nums">
                    {currentBowler.overs}ov
                  </span>
                  <span className="font-display text-xl leading-none font-extrabold text-white tabular-nums">
                    {currentBowler.wickets}-{currentBowler.runs}
                  </span>
                </div>
                <div className="mt-0.5 text-[9px] font-mono text-slate-300 tabular-nums truncate">
                  EC <strong className="text-yellow-300">{bowlerEcon.toFixed(1)}</strong> · M:{currentBowler.maidens}
                </div>
              </div>
              <BroadcastPlayerCutout
                playerId={currentBowler.playerId}
                name={currentBowler.name || 'Bowler'}
                teamCode={bowlCode}
                imageUrl={currentBowler.imageUrl}
                accentHex={resolvedBowlingColor}
                compact
              />
            </div>
          </div>

          {/* Main Lower-Third 3-Column Broadcast Bar */}
          <div className="relative z-20 rounded-md overflow-hidden border border-white/25 shadow-[0_14px_38px_rgba(0,0,0,0.88)] bg-slate-950">
            <div
              className="h-[3px] w-full"
              style={{
                background:
                  'linear-gradient(90deg, #22c55e 0%, #facc15 28%, #2563eb 50%, #ef4444 74%, #facc15 100%)'
              }}
            />

            <div className="grid grid-cols-[1.15fr_1fr_1.15fr] items-stretch">
              {/* Batting Team Block */}
              <div
                className="relative flex items-center justify-between px-2.5 py-2 overflow-hidden gap-1.5"
                style={{
                  background: `linear-gradient(125deg, ${battingAccentHex} 0%, ${
                    battingTeam.secondaryColor || '#06201a'
                  } 62%, #05080f 100%)`
                }}
              >
                <div className="absolute inset-0 broadcast-sheen pointer-events-none" />
                <div className="relative z-10 flex items-center gap-1.5 min-w-0">
                  <TeamFlag
                    teamName={battingTeam.name}
                    teamCode={batCode}
                    logoUrl={battingTeam.logoUrl}
                    size="sm"
                    shape="rect"
                    className="rounded-sm shadow border border-white/25 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="font-display text-sm sm:text-base leading-none font-extrabold text-white uppercase truncate">
                        {batCode}
                      </span>
                      <span className="px-1 py-0.5 rounded-sm bg-yellow-400 text-slate-950 font-mono text-[8px] font-bold uppercase shrink-0">
                        BAT
                      </span>
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] font-semibold text-yellow-300 tabular-nums">
                      OV {battingTeam.score.overs}.{battingTeam.score.balls}
                    </div>
                  </div>
                </div>
                <span className="relative z-10 font-display text-2xl sm:text-3xl leading-none font-extrabold text-white tabular-nums drop-shadow shrink-0">
                  {battingTeam.score.runs}/{battingTeam.score.wickets}
                </span>
              </div>

              {/* Center Status & Run Rates */}
              <div className="relative flex flex-col items-center justify-center px-2 py-1.5 border-x border-white/20 bg-gradient-to-b from-[#0c1b3a] via-[#070f24] to-[#04070e]">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-sm border font-display text-[11px] leading-none font-extrabold tracking-widest uppercase ${statusTheme.classes}`}
                  >
                    {match.gameState === 'live' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    )}
                    {statusTheme.label}
                  </span>
                  {match.target !== undefined && match.target > 0 && (
                    <span className="px-1.5 py-0.5 rounded-sm bg-slate-900/90 border border-yellow-400/40 font-display text-[11px] leading-none font-bold text-yellow-300 tabular-nums">
                      TGT {match.target}
                    </span>
                  )}
                </div>
                {match.statusText && (
                  <div className="mt-1 font-display text-xs leading-none font-bold text-white uppercase text-center truncate max-w-full">
                    {match.statusText}
                  </div>
                )}
                <div className="mt-1 flex items-center gap-1.5 text-[10px] font-mono font-bold tabular-nums">
                  <span className="text-cyan-300">
                    CRR <strong className="text-white">{crrValue.toFixed(2)}</strong>
                  </span>
                  {match.requiredRunRate !== undefined && match.requiredRunRate > 0 && (
                    <>
                      <span className="text-slate-600">|</span>
                      <span className="text-amber-300">
                        RRR <strong className="text-yellow-300">{match.requiredRunRate.toFixed(2)}</strong>
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Bowling Team Block */}
              <div
                className="relative flex items-center justify-between px-2.5 py-2 overflow-hidden gap-1.5"
                style={{
                  background: `linear-gradient(235deg, ${resolvedBowlingColor} 0%, ${
                    bowlingTeam.secondaryColor || '#1e1b4b'
                  } 62%, #05080f 100%)`
                }}
              >
                <div className="absolute inset-0 broadcast-sheen pointer-events-none" />
                {bowlingTeamHasBatted ? (
                  <span className="relative z-10 font-display text-2xl sm:text-3xl leading-none font-extrabold text-white tabular-nums drop-shadow shrink-0">
                    {bowlingTeam.score.runs}/{bowlingTeam.score.wickets}
                  </span>
                ) : (
                  <span className="relative z-10 font-display text-base sm:text-lg leading-none font-extrabold text-white/85 tracking-wider uppercase shrink-0">
                    BOWL
                  </span>
                )}
                <div className="relative z-10 flex items-center gap-1.5 min-w-0 justify-end">
                  <div className="min-w-0 text-right">
                    <div className="font-display text-sm sm:text-base leading-none font-extrabold text-white uppercase truncate">
                      {bowlCode}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] font-semibold text-yellow-300 tabular-nums">
                      {bowlingTeamHasBatted
                        ? `OV ${bowlingTeam.score.overs}.${bowlingTeam.score.balls}`
                        : 'YET TO BAT'}
                    </div>
                  </div>
                  <TeamFlag
                    teamName={bowlingTeam.name}
                    teamCode={bowlCode}
                    logoUrl={bowlingTeam.logoUrl}
                    size="sm"
                    shape="rect"
                    className="rounded-sm shadow border border-white/25 shrink-0"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Strip: Recent Overs */}
            <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 bg-gradient-to-r from-[#050811] via-[#0b1426] to-[#050811] border-t border-white/15">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar min-w-0">
                <span className="font-mono text-[9px] font-bold tracking-widest text-yellow-400 uppercase shrink-0">
                  OVERS
                </span>
                {groupedRecentOvers.length > 0 ? (
                  groupedRecentOvers.map((ov) => (
                    <div key={ov.overNumber} className="flex items-center gap-1 shrink-0">
                      <span className="font-mono text-[9px] font-bold text-slate-300 tabular-nums">
                        {ov.overNumber}:
                      </span>
                      {ov.balls.map((ball, bIdx) => {
                        const { label, kind } = classifyBroadcastBall(ball);
                        return (
                          <span
                            key={ball.id || `${ov.overNumber}-${bIdx}`}
                            className={`min-w-[18px] h-[18px] px-1 rounded-full border flex items-center justify-center font-mono text-[9px] font-bold tabular-nums ${getBroadcastBallBadgeClasses(
                              kind
                            )}`}
                          >
                            {label}
                          </span>
                        );
                      })}
                      <span className="font-mono text-[9px] font-bold text-cyan-300 tabular-nums">
                        ({ov.totalRuns})
                      </span>
                    </div>
                  ))
                ) : (
                  <span className="font-mono text-[9px] text-slate-400 uppercase tracking-wider">
                    WAITING FOR DELIVERY...
                  </span>
                )}
              </div>

              <div className="font-mono text-[9px] text-slate-300 shrink-0 tabular-nums">
                PARTNER{' '}
                <strong className="text-yellow-300">
                  {match.currentPartnership?.runs ?? 0}({match.currentPartnership?.balls ?? 0})
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Minor Ball Quick Callout Pill (1-3 runs, dot, wide, no-ball) */}
      {isMinorEvent && activeBallEvent && (
        <div
          key={`minor-${activeBallEvent.key}`}
          className="pointer-events-none absolute bottom-12 right-3 z-30 animate-ball-1s"
        >
          <div className="px-3 py-1.5 rounded-xl bg-slate-950/95 border border-cyan-400/60 shadow-xl text-right">
            <div className="font-score font-black text-sm tracking-wider text-cyan-300">
              {activeBallEvent.headline}
            </div>
            {activeBallEvent.subline && (
              <div className="text-[10px] font-semibold text-slate-300 truncate max-w-[190px]">
                {activeBallEvent.subline}
              </div>
            )}
          </div>
        </div>
      )}

      {/* HD FULL-PANEL CELEBRATION OVERLAY: UMPIRE GESTURE + FOUR / SIX / WICKET ARTWORK */}
      {isMajorEvent && activeBallEvent && (
        <div
          key={`hd-major-${activeBallEvent.key}`}
          className="pointer-events-none absolute inset-0 z-40 flex flex-col items-center justify-center overflow-hidden p-4 text-center hd-event-backdrop gap-2"
          style={{
            background:
              evType === 'wicket'
                ? 'radial-gradient(circle at center, rgba(159, 18, 57, 0.94) 0%, rgba(69, 10, 26, 0.97) 60%, rgba(9, 4, 14, 0.99) 100%)'
                : evType === 'six'
                ? 'radial-gradient(circle at center, rgba(180, 83, 9, 0.94) 0%, rgba(88, 28, 135, 0.95) 58%, rgba(6, 8, 28, 0.98) 100%)'
                : 'radial-gradient(circle at center, rgba(29, 78, 216, 0.94) 0%, rgba(15, 23, 66, 0.97) 60%, rgba(4, 10, 28, 0.99) 100%)'
          }}
        >
          <div className="w-full max-w-[360px] flex items-center justify-center gap-3">
            <div className="rounded-2xl bg-black/35 border border-white/20 px-2.5 py-2 shadow-xl shrink-0">
              <CricketUmpireSignal
                key={`ump-hero-${activeBallEvent.key}`}
                signalType={evType}
                animationsEnabled={animationsEnabled}
                size="hero"
              />
            </div>

            {evType === 'four' && (
              <div className="relative flex-1 h-28 flex items-center justify-center">
                <svg viewBox="0 0 220 110" className="w-full h-full overflow-visible" aria-hidden="true">
                  <defs>
                    <linearGradient id="fourTrailHero" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
                      <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.85" />
                      <stop offset="100%" stopColor="#fde047" stopOpacity="1" />
                    </linearGradient>
                    <radialGradient id="cricketBallFourHero" cx="35%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#fca5a5" />
                      <stop offset="45%" stopColor="#dc2626" />
                      <stop offset="100%" stopColor="#7f1d1d" />
                    </radialGradient>
                  </defs>
                  <line x1="8" y1="88" x2="212" y2="88" stroke="#38bdf8" strokeWidth="4" strokeDasharray="10 6" opacity="0.85" />
                  <text x="150" y="102" fill="#7dd3fc" fontSize="9" fontWeight="900" fontFamily="Orbitron, sans-serif">
                    BOUNDARY
                  </text>
                  <g className="hd-ball-streak-four">
                    <path d="M-60,56 L18,56" stroke="url(#fourTrailHero)" strokeWidth="8" strokeLinecap="round" />
                    <circle cx="24" cy="56" r="11" fill="url(#cricketBallFourHero)" stroke="#fde047" strokeWidth="2" />
                    <path d="M18,48 Q24,56 18,64" fill="none" stroke="#fef08a" strokeWidth="1.4" strokeDasharray="2 2" />
                  </g>
                </svg>
              </div>
            )}

            {evType === 'six' && (
              <div className="relative flex-1 h-28 flex items-center justify-center">
                <svg viewBox="0 0 220 110" className="w-full h-full overflow-visible" aria-hidden="true">
                  <defs>
                    <radialGradient id="sixGlowHero" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#fde047" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#f97316" stopOpacity="0" />
                    </radialGradient>
                    <radialGradient id="cricketBallSixHero" cx="35%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#fef08a" />
                      <stop offset="40%" stopColor="#ef4444" />
                      <stop offset="100%" stopColor="#7f1d1d" />
                    </radialGradient>
                  </defs>
                  <path
                    d="M16,96 Q110,-8 206,18"
                    fill="none"
                    stroke="#fbbf24"
                    strokeWidth="3"
                    strokeDasharray="6 6"
                    opacity="0.7"
                  />
                  <circle cx="48" cy="30" r="15" fill="url(#sixGlowHero)" className="animate-pulse" />
                  <circle cx="178" cy="24" r="17" fill="url(#sixGlowHero)" className="animate-pulse" />
                  <g className="hd-ball-arc-six">
                    <circle cx="110" cy="64" r="12.5" fill="url(#cricketBallSixHero)" stroke="#fde047" strokeWidth="2.5" />
                    <path d="M104,54 Q110,64 104,74" fill="none" stroke="#ffffff" strokeWidth="1.5" strokeDasharray="2 2" />
                  </g>
                </svg>
              </div>
            )}

            {evType === 'wicket' && (
              <div className="relative flex-1 h-32 flex items-center justify-center">
                <svg viewBox="0 0 200 120" className="w-full h-full overflow-visible" aria-hidden="true">
                  <defs>
                    <linearGradient id="stumpWoodHero" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#fde68a" />
                      <stop offset="50%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#b45309" />
                    </linearGradient>
                    <radialGradient id="wicketBallGradHero" cx="35%" cy="35%" r="65%">
                      <stop offset="0%" stopColor="#fca5a5" />
                      <stop offset="45%" stopColor="#dc2626" />
                      <stop offset="100%" stopColor="#450a0a" />
                    </radialGradient>
                  </defs>
                  <ellipse cx="100" cy="108" rx="46" ry="6" fill="rgba(0,0,0,0.45)" />
                  <line x1="48" y1="106" x2="152" y2="106" stroke="rgba(255,255,255,0.45)" strokeWidth="2" />
                  <circle cx="100" cy="54" r="22" fill="none" stroke="#fde047" strokeWidth="4" className="hd-wicket-spark" />
                  <rect x="76" y="34" width="8" height="72" rx="3" fill="url(#stumpWoodHero)" stroke="#78350f" strokeWidth="1" className="hd-wicket-stump-l" />
                  <rect x="96" y="34" width="8" height="72" rx="3" fill="url(#stumpWoodHero)" stroke="#78350f" strokeWidth="1" className="hd-wicket-stump-m" />
                  <rect x="116" y="34" width="8" height="72" rx="3" fill="url(#stumpWoodHero)" stroke="#78350f" strokeWidth="1" className="hd-wicket-stump-r" />
                  <rect x="77" y="27" width="21" height="5" rx="2.5" fill="#fef08a" stroke="#b45309" strokeWidth="1" className="hd-wicket-bail-l" />
                  <rect x="102" y="27" width="21" height="5" rx="2.5" fill="#fef08a" stroke="#b45309" strokeWidth="1" className="hd-wicket-bail-r" />
                  <g className="hd-wicket-ball-impact">
                    <circle cx="100" cy="56" r="10" fill="url(#wicketBallGradHero)" stroke="#fecdd3" strokeWidth="1.5" />
                  </g>
                </svg>
              </div>
            )}
          </div>

          <div className="hd-word-slam space-y-1.5 max-w-full">
            <div className="inline-flex items-center gap-2 px-3 py-0.5 rounded-full bg-black/45 border border-white/25 text-[10px] font-score font-black uppercase tracking-[0.2em] text-white/95">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span>{umpireSignalMessage}</span>
            </div>

            <div
              className={`font-score font-black tracking-[0.14em] leading-none uppercase ${
                evType === 'wicket'
                  ? 'text-4xl sm:text-5xl text-white drop-shadow-[0_4px_24px_rgba(244,63,94,0.95)]'
                  : evType === 'six'
                  ? 'text-5xl sm:text-6xl text-amber-300 drop-shadow-[0_4px_28px_rgba(251,191,36,0.95)]'
                  : 'text-5xl sm:text-6xl text-cyan-200 drop-shadow-[0_4px_28px_rgba(56,189,248,0.95)]'
              }`}
            >
              {evType === 'four' ? 'FOUR' : evType === 'six' ? 'SIX' : 'WICKET!'}
            </div>

            {activeBallEvent.subline && (
              <div className="px-3 py-1 rounded-lg bg-black/40 border border-white/15 text-xs sm:text-sm font-bold text-white truncate max-w-full">
                {activeBallEvent.subline}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
