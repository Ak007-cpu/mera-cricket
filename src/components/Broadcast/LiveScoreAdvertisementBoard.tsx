import React from 'react';
import { MatchState } from '../../types/cricket';
import { ActiveAutoBallEvent } from '../../hooks/useAutoBallAnimation';
import { TeamFlag } from '../TeamFlag';
import { PlayerAvatar } from '../PlayerAvatar';
import { CricketUmpireSignal } from './CricketUmpireSignal';
import { ScoreboardChatbotTrigger } from '../Common/CricketChatbotWidget';
import { useContent } from '../../context/ContentContext';
import { TvTitleFontSize } from '../../types/cricket';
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
}

function getNeededMetrics(match: MatchState) {
  const isChasing = match.currentInnings === 2 || (match.target !== undefined && match.target > 0);
  if (!isChasing || !match.target) {
    return null;
  }
  const neededRuns = Math.max(0, Number(match.target) - Number(match.battingTeam?.score?.runs || 0));
  const totalBalls =
    typeof match.remainingBalls === 'number'
      ? match.remainingBalls
      : (() => {
          const maxOvers =
            match.dlsDetails?.revisedOvers ||
            (match.matchType === 'ODI' ? 50 : match.matchType === 'T10' ? 10 : match.matchType === 'TEST' ? 90 : 20);
          const bowled =
            Number(match.battingTeam?.score?.overs || 0) * 6 + Number(match.battingTeam?.score?.balls || 0);
          return Math.max(0, maxOvers * 6 - bowled);
        })();
  return {
    target: match.target,
    neededRuns,
    remainingBalls: totalBalls,
    rrr: match.requiredRunRate
  };
}

export const LiveScoreAdvertisementBoard: React.FC<LiveScoreAdvertisementBoardProps> = ({
  match,
  activeBallEvent,
  animationsEnabled,
  scoreAnimKey,
  battingAccentHex = '#10b981',
  bowlingAccentHex = '#38bdf8',
  onSwitchToAdStudio,
  adStudioLabel = 'AD / NEWS'
}) => {
  const { cloudMonetization } = useContent();
  const tvScreenConfig = cloudMonetization?.broadcastSettings?.tvScreen;
  const titleFontSize: TvTitleFontSize = tvScreenConfig?.titleFontSize || 'md';
  const titleColor = (tvScreenConfig?.titleColor || 'rainbow').trim();
  const isRainbowTitle = !titleColor || titleColor === 'rainbow';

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

  const { battingTeam, bowlingTeam, striker, nonStriker, currentBowler, currentPartnership, recentBalls } = match;
  const batCode = (battingTeam.shortName || battingTeam.code || 'BAT').toUpperCase();
  const bowlCode = (bowlingTeam.shortName || bowlingTeam.code || 'BOWL').toUpperCase();
  const condition = getMatchCondition(match);
  const chase = getNeededMetrics(match);

  const bowlScoreText =
    bowlingTeam.score?.runs > 0 || bowlingTeam.score?.wickets > 0
      ? `${bowlingTeam.score.runs}/${bowlingTeam.score.wickets} (${bowlingTeam.score.overs}.${bowlingTeam.score.balls})`
      : match.currentInnings === 2 && match.scorecards?.firstInnings
      ? `${match.scorecards.firstInnings.totalRuns}/${match.scorecards.firstInnings.totalWickets}`
      : 'Bowling';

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

  return (
    <div className="relative w-full h-full min-h-[405px] rounded-2xl overflow-hidden border-2 border-cyan-400/50 dark:border-cyan-400/45 bg-[#040b1d] text-white shadow-[0_18px_50px_rgba(2,6,23,0.72)] flex flex-col justify-between select-none">
      {/* Rich Stadium Broadcast Ambient Backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          background: `radial-gradient(ellipse at 18% 18%, ${battingAccentHex}33 0%, transparent 50%), radial-gradient(ellipse at 85% 24%, ${bowlingAccentHex}2b 0%, transparent 50%), linear-gradient(165deg, #06122e 0%, #030918 56%, #051328 100%)`
        }}
      />

      {/* Top Studio Header Bar — HD Colorful Advertisement Screen */}
      <header className="relative z-20 overflow-hidden flex flex-wrap sm:flex-nowrap items-center justify-between gap-x-2 gap-y-1 px-3 py-1.5 bg-gradient-to-r from-[#071535] via-[#0c1e4a] to-[#081738] border-b border-cyan-400/30 shrink-0">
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

      {/* Main Content Stage inside Advertisement Screen */}
      <div className="relative z-10 flex-1 flex flex-col justify-between px-2.5 py-2 gap-2 min-h-0">
        {/* 1. Teams Header With Automatic Waving Stadium Flags */}
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 rounded-xl bg-white/[0.045] border border-white/10 px-3 py-2">
          {/* Batting Team + Waving Flag */}
          <div className="flex items-center gap-2.5 min-w-0">
            <TeamFlag
              key={`bat-flag-${batCode}-${battingTeam.name}`}
              teamName={battingTeam.name}
              teamCode={batCode}
              logoUrl={battingTeam.logoUrl}
              size="md"
              shape="rect"
              animateWave
              waveDirection="left"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="font-score text-[10px] font-black uppercase tracking-wider text-emerald-300">
                  BAT
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <div className="font-cricket font-black text-sm sm:text-base text-white truncate leading-tight">
                {batCode}
              </div>
              <div className="text-[11px] text-slate-300 truncate">{battingTeam.name}</div>
            </div>
          </div>

          {/* Center VS Badge */}
          <div className="flex flex-col items-center justify-center px-1">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 via-rose-500 to-sky-500 p-[1.5px] shadow-[0_0_14px_rgba(251,191,36,0.35)]">
              <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center font-score text-[9px] font-black text-amber-300">
                VS
              </div>
            </div>
          </div>

          {/* Bowling Team + Waving Flag */}
          <div className="flex items-center justify-end gap-2.5 min-w-0 text-right">
            <div className="min-w-0">
              <div className="font-score text-[10px] font-bold uppercase tracking-wider text-sky-300">
                BOWL
              </div>
              <div className="font-cricket font-black text-sm sm:text-base text-white truncate leading-tight">
                {bowlCode}
              </div>
              <div className="font-score text-[11px] font-semibold text-slate-300 truncate tabular-nums">
                {bowlScoreText}
              </div>
            </div>
            <TeamFlag
              key={`bowl-flag-${bowlCode}-${bowlingTeam.name}`}
              teamName={bowlingTeam.name}
              teamCode={bowlCode}
              logoUrl={bowlingTeam.logoUrl}
              size="md"
              shape="rect"
              animateWave
              waveDirection="right"
            />
          </div>
        </div>

        {/* 2. Split Hero Scoreboard + Animated Live Cricket Umpire */}
        <div className="grid grid-cols-[1fr_auto] gap-2 items-stretch">
          {/* Score Box */}
          <div
            className="rounded-xl px-3 py-2 border relative overflow-hidden flex flex-col justify-between min-w-0"
            style={{
              background: `linear-gradient(125deg, ${battingAccentHex}2a 0%, rgba(10, 20, 44, 0.94) 55%, rgba(7, 15, 34, 0.98) 100%)`,
              borderColor: `${battingAccentHex}88`,
              boxShadow: `0 10px 26px -10px ${battingAccentHex}66`
            }}
          >
            <div className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1.5 sm:gap-2.5">
              <div className="min-w-0">
                <div className="font-score text-[11px] font-bold uppercase tracking-widest text-amber-300 truncate">
                  {battingTeam.name}
                </div>
                <div
                  key={scoreAnimKey}
                  className="font-score font-black tabular-nums text-3xl sm:text-4xl xl:text-[2.6rem] leading-none tracking-tight text-white mt-0.5 animate-score-flip"
                  style={{ textShadow: `0 0 22px ${battingAccentHex}80` }}
                >
                  {battingTeam.score.runs}
                  <span className="text-amber-300 mx-0.5">/</span>
                  {battingTeam.score.wickets}
                </div>
              </div>

              {/* Embedded AI Cricket Chatbot centered inside the Score Box */}
              <div className="flex items-center justify-center shrink-0">
                <ScoreboardChatbotTrigger currentMatch={match} />
              </div>

              <div className="text-right font-score tabular-nums space-y-1 shrink-0">
                <div className="px-2.5 py-0.5 rounded-md bg-slate-950/80 border border-amber-400/40 text-xs sm:text-sm font-black text-amber-300 whitespace-nowrap">
                  OV {battingTeam.score.overs}.{battingTeam.score.balls}
                </div>
                <div className="text-[11px] sm:text-xs font-bold text-slate-200 leading-tight whitespace-nowrap">
                  <div>
                    CRR <strong className="text-white">{Number(match.currentRunRate || 0).toFixed(2)}</strong>
                  </div>
                  {chase && chase.rrr !== undefined && chase.rrr > 0 && (
                    <div>
                      RRR <strong className="text-rose-300">{Number(chase.rrr).toFixed(2)}</strong>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {(chase || match.statusText) && (
              <div className="mt-1.5 pt-1.5 border-t border-white/10 flex items-center justify-between gap-1.5 text-[11px] sm:text-xs font-bold">
                {chase ? (
                  <>
                    <span className="font-score text-amber-300 shrink-0">TGT {chase.target}</span>
                    <span className="text-cyan-200 truncate text-right">
                      {chase.neededRuns > 0 && chase.remainingBalls > 0
                        ? `Need ${chase.neededRuns} in ${chase.remainingBalls}b`
                        : match.statusText}
                    </span>
                  </>
                ) : (
                  <span className="text-amber-200 truncate">{match.statusText}</span>
                )}
              </div>
            )}
          </div>

          {/* Live Animated Umpire Box */}
          <div className="w-[104px] sm:w-[116px] rounded-xl bg-gradient-to-b from-slate-900/95 via-[#07152e]/95 to-emerald-950/75 border border-emerald-400/35 px-1.5 py-1.5 flex flex-col items-center justify-center shadow-inner shrink-0">
            <CricketUmpireSignal
              key={`ump-corner-${activeBallEvent?.key || 'idle'}`}
              signalType={evType}
              animationsEnabled={animationsEnabled}
              size="compact"
            />
          </div>
        </div>

        {/* 3. FIXED INSIDE SCREEN: Detailed Batsmen (Striker & Non-Striker) + Bowler Cards with Player Photos */}
        <div aria-label="Live Batsmen and Bowler Details" className="space-y-2">
          {/* Striker Card */}
          <div className="rounded-xl px-3 py-2 bg-amber-500/12 border border-amber-400/55 flex items-center gap-3">
            <PlayerAvatar
              playerId={striker.playerId}
              name={striker.name || 'Striker'}
              teamCode={batCode}
              jerseyNumber={striker.jerseyNumber}
              imageUrl={striker.imageUrl}
              size="md"
              ringVariant="gold"
              isOnStrike
              showJerseyNumber={false}
              showStrikeBadge={false}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] sm:text-xs font-score font-black uppercase tracking-wider text-amber-300">
                  Striker ★
                </span>
                <span className="font-score text-[11px] sm:text-xs font-semibold text-slate-200 tabular-nums">
                  4s:<strong className="text-white ml-0.5">{striker.fours}</strong> • 6s:
                  <strong className="text-white ml-0.5">{striker.sixes}</strong> • SR:
                  <strong className="text-amber-200 ml-0.5">{Number(striker.strikeRate || 0).toFixed(1)}</strong>
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2 mt-0.5">
                <span className="font-cricket font-black text-base sm:text-[17px] text-white truncate">
                  {striker.name || 'Striker'}
                </span>
                <span className="font-score font-black text-lg sm:text-xl text-amber-300 tabular-nums shrink-0 leading-none">
                  {striker.runs}
                  <span className="text-amber-400">*</span>
                  <span className="text-xs sm:text-[13px] font-semibold text-slate-300 ml-1">({striker.balls}b)</span>
                </span>
              </div>
            </div>
          </div>

          {/* Non-Striker Card */}
          <div className="rounded-xl px-3 py-2 bg-white/[0.045] border border-white/15 flex items-center gap-3">
            <PlayerAvatar
              playerId={nonStriker.playerId}
              name={nonStriker.name || 'Non-Striker'}
              teamCode={batCode}
              jerseyNumber={nonStriker.jerseyNumber}
              imageUrl={nonStriker.imageUrl}
              size="md"
              ringVariant="default"
              isOnStrike={false}
              showJerseyNumber={false}
              showStrikeBadge={false}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] sm:text-xs font-score font-bold uppercase tracking-wider text-slate-300">
                  Non-Striker
                </span>
                <span className="font-score text-[11px] sm:text-xs font-semibold text-slate-300 tabular-nums">
                  4s:<strong className="text-white ml-0.5">{nonStriker.fours}</strong> • 6s:
                  <strong className="text-white ml-0.5">{nonStriker.sixes}</strong> • SR:
                  <strong className="text-white ml-0.5">{Number(nonStriker.strikeRate || 0).toFixed(1)}</strong>
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2 mt-0.5">
                <span className="font-cricket font-bold text-base sm:text-[17px] text-slate-100 truncate">
                  {nonStriker.name || 'Non-Striker'}
                </span>
                <span className="font-score font-black text-lg sm:text-xl text-white tabular-nums shrink-0 leading-none">
                  {nonStriker.runs}
                  <span className="text-xs sm:text-[13px] font-semibold text-slate-300 ml-1">({nonStriker.balls}b)</span>
                </span>
              </div>
            </div>
          </div>

          {/* Current Bowler Card */}
          <div className="rounded-xl px-3 py-2 bg-emerald-500/12 border border-emerald-400/50 flex items-center gap-3">
            <PlayerAvatar
              playerId={currentBowler.playerId}
              name={currentBowler.name || 'Bowler'}
              teamCode={bowlCode}
              jerseyNumber={currentBowler.jerseyNumber}
              imageUrl={currentBowler.imageUrl}
              size="md"
              ringVariant="green"
              showJerseyNumber={false}
              showStrikeBadge={false}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] sm:text-xs font-score font-black uppercase tracking-wider text-emerald-300">
                  Bowler
                </span>
                <span className="font-score text-[11px] sm:text-xs font-semibold text-slate-200 tabular-nums">
                  OV:<strong className="text-white ml-0.5">{currentBowler.overs}</strong> • M:
                  <strong className="text-white ml-0.5">{currentBowler.maidens || 0}</strong> • ECON:
                  <strong className="text-emerald-300 ml-0.5">{Number(currentBowler.economy || 0).toFixed(2)}</strong>
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2 mt-0.5">
                <span className="font-cricket font-black text-base sm:text-[17px] text-emerald-100 truncate">
                  {currentBowler.name || 'Bowler'}
                </span>
                <span className="font-score font-black text-lg sm:text-xl text-emerald-300 tabular-nums shrink-0 leading-none">
                  {currentBowler.wickets}
                  <span className="text-slate-400 mx-0.5">/</span>
                  {currentBowler.runs}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Partnership & This Over Balls Footer Strip */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10">
          <div className="font-score text-xs font-bold text-slate-300 shrink-0 tabular-nums">
            PARTNER:{' '}
            <strong className="text-amber-300">
              {currentPartnership?.runs || 0}({currentPartnership?.balls || 0})
            </strong>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            {recentBalls && recentBalls.length > 0 ? (
              recentBalls.slice(0, 6).map((b, i) => {
                const isWide = b.isExtra && b.extraType === 'wide';
                const isNoBall = b.isExtra && b.extraType === 'no-ball';
                const chipLabel = b.isWicket
                  ? 'W'
                  : isWide
                  ? b.runs > 1
                    ? `${b.runs}wd`
                    : 'wd'
                  : isNoBall
                  ? b.runs > 1
                    ? `${b.runs}nb`
                    : 'nb'
                  : b.runs === 0
                  ? '•'
                  : b.runs;

                let ballStyle = 'bg-slate-700 text-slate-100 border-slate-500';
                if (b.isWicket) {
                  ballStyle = 'bg-rose-600 text-white border-rose-300 shadow-[0_0_10px_rgba(225,29,72,0.65)]';
                } else if (b.isSix) {
                  ballStyle = 'bg-amber-400 text-slate-950 border-amber-200 shadow-[0_0_10px_rgba(251,191,36,0.65)]';
                } else if (b.isFour) {
                  ballStyle = 'bg-blue-600 text-white border-blue-300 shadow-[0_0_10px_rgba(37,99,235,0.65)]';
                } else if (isWide || isNoBall) {
                  ballStyle = 'bg-slate-800 text-amber-200 border-amber-400/60';
                } else if (b.runs >= 1 && b.runs <= 3) {
                  ballStyle = 'bg-white text-slate-950 border-white';
                }

                return (
                  <span
                    key={b.id || i}
                    className={`min-w-7 h-7 px-1.5 rounded-full border flex items-center justify-center font-score font-black text-[11px] tabular-nums ${ballStyle}`}
                  >
                    {chipLabel}
                  </span>
                );
              })
            ) : (
              <span className="text-xs font-score text-slate-400">Ready</span>
            )}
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
          {/* Side-by-Side Hero Stage: Cricket Umpire Signaling + Boundary / Six / Broken Stumps Artwork */}
          <div className="w-full max-w-[360px] flex items-center justify-center gap-3">
            {/* Animated Umpire Performing Live FOUR / SIX / OUT Signal */}
            <div className="rounded-2xl bg-black/35 border border-white/20 px-2.5 py-2 shadow-xl shrink-0">
              <CricketUmpireSignal
                key={`ump-hero-${activeBallEvent.key}`}
                signalType={evType}
                animationsEnabled={animationsEnabled}
                size="hero"
              />
            </div>

            {/* Matching Event Visual Artwork */}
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

          {/* Bold HD Event Headline ("FOUR", "SIX", "WICKET!") */}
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
