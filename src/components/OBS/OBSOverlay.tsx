import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { MatchState, BroadcastSettingsConfig, MonetizationConfig, BallEvent } from '../../types/cricket';
import { fetchActiveMatch, fetchMonetizationConfig, buildApiUrl } from '../../services/api';
import { useContent } from '../../context/ContentContext';
import { useAutoBallAnimation, ActiveAutoBallEvent } from '../../hooks/useAutoBallAnimation';
import { useCricketAudio } from '../../hooks/useCricketAudio';
import { TargetChasePanel } from '../Broadcast/TargetChasePanel';
import { WinProbabilityBar } from '../Broadcast/WinProbabilityBar';
import { CompactRunRateGraph } from '../Broadcast/CompactRunRateGraph';
import { PlayerAvatar } from '../PlayerAvatar';
import { TeamFlag } from '../TeamFlag';
import { HoldScreenView } from '../Common/HoldScreenView';
import { TvScreenView } from '../Common/TvScreenView';

interface OBSOverlayProps {
  match?: MatchState | null;
  position?: 'bottom' | 'top';
  isDemoPreview?: boolean;
  animationsEnabled?: boolean;
  broadcastSettings?: BroadcastSettingsConfig;
}

type ThemeAccent = {
  primary: string;
  secondary: string;
  glow: string;
  border: string;
};

const THEME_PRESETS: Record<string, ThemeAccent> = {
  blue: {
    primary: '#38bdf8',
    secondary: '#2563eb',
    glow: 'rgba(56, 189, 248, 0.35)',
    border: 'rgba(56, 189, 248, 0.5)'
  },
  green: {
    primary: '#10b981',
    secondary: '#059669',
    glow: 'rgba(16, 185, 129, 0.35)',
    border: 'rgba(52, 211, 153, 0.5)'
  },
  gold: {
    primary: '#fbbf24',
    secondary: '#d97706',
    glow: 'rgba(251, 191, 36, 0.35)',
    border: 'rgba(251, 191, 36, 0.5)'
  }
};

function resolveTeamAccent(
  teamCode?: string,
  teamName?: string,
  primaryColor?: string,
  forcedTheme?: string | null
): ThemeAccent {
  if (forcedTheme && THEME_PRESETS[forcedTheme.toLowerCase()]) {
    return THEME_PRESETS[forcedTheme.toLowerCase()];
  }
  const key = `${teamCode || ''} ${teamName || ''}`.trim().toUpperCase();
  if (/\bPAK\b|PAKISTAN/.test(key)) {
    return THEME_PRESETS.green;
  }
  if (/\bIND\b|\bINDIA\b/.test(key)) {
    return THEME_PRESETS.blue;
  }
  if (/\bAUS\b|AUSTRALIA/.test(key)) {
    return THEME_PRESETS.gold;
  }
  if (/\bSA\b|\bRSA\b|SOUTH\s*AFRICA/.test(key) || /\bBAN\b|BANGLADESH/.test(key)) {
    return THEME_PRESETS.green;
  }
  if (/\bWI\b|WEST\s*INDIES/.test(key)) {
    return {
      primary: '#f43f5e',
      secondary: '#9f1239',
      glow: 'rgba(244, 63, 94, 0.32)',
      border: 'rgba(251, 113, 133, 0.5)'
    };
  }
  if (primaryColor && /^#[0-9a-fA-F]{6}$/.test(primaryColor.trim())) {
    return {
      primary: primaryColor.trim(),
      secondary: primaryColor.trim(),
      glow: 'rgba(56, 189, 248, 0.32)',
      border: 'rgba(148, 163, 184, 0.5)'
    };
  }
  return THEME_PRESETS.blue;
}

function createDemoMatch(): MatchState {
  return {
    matchId: 'obs_demo_pak_ind',
    title: 'Pakistan vs India — T20I Live Broadcast',
    series: 'International T20 Series',
    venue: 'Dubai International Cricket Stadium',
    toss: 'India won the toss and elected to bat first',
    matchType: 'T20',
    gameState: 'live',
    statusText: 'Pakistan need 45 runs from 22 balls',
    scorecards: {},
    currentInnings: 2,
    target: 232,
    currentRunRate: 10.2,
    requiredRunRate: 12.27,
    remainingBalls: 22,
    battingTeam: {
      name: 'Pakistan',
      shortName: 'PAK',
      code: 'PAK',
      logoUrl: '',
      primaryColor: '#10b981',
      secondaryColor: '#ffffff',
      score: { runs: 187, wickets: 4, overs: 18, balls: 2 }
    },
    bowlingTeam: {
      name: 'India',
      shortName: 'IND',
      code: 'IND',
      logoUrl: '',
      primaryColor: '#0ea5e9',
      secondaryColor: '#fbbf24',
      score: { runs: 231, wickets: 5, overs: 20, balls: 0 }
    },
    striker: {
      playerId: 'babar-azam',
      name: 'Babar Azam',
      shortName: 'Babar Azam',
      runs: 64,
      balls: 41,
      fours: 6,
      sixes: 2,
      strikeRate: 156.1,
      isOnStrike: true
    },
    nonStriker: {
      playerId: 'mohammad-rizwan',
      name: 'M. Rizwan',
      shortName: 'M. Rizwan',
      runs: 38,
      balls: 27,
      fours: 3,
      sixes: 1,
      strikeRate: 140.7,
      isOnStrike: false
    },
    currentBowler: {
      playerId: 'jasprit-bumrah',
      name: 'J. Bumrah',
      shortName: 'J. Bumrah',
      overs: 3.2,
      maidens: 0,
      runs: 24,
      wickets: 1,
      economy: 7.2
    },
    currentPartnership: { runs: 76, balls: 44, player1Runs: 45, player2Runs: 31 },
    recentBalls: [
      { id: 'd6', ballNumber: '18.2', overNumber: 18, ballInOver: 2, runs: 2, isFour: false, isSix: false, isWicket: false, isExtra: false, batsmanName: 'Babar Azam', bowlerName: 'J. Bumrah', commentary: 'Two runs clipped through mid-wicket', timestamp: Date.now() },
      { id: 'd5', ballNumber: '18.1', overNumber: 18, ballInOver: 1, runs: 6, isFour: false, isSix: true, isWicket: false, isExtra: false, batsmanName: 'Babar Azam', bowlerName: 'J. Bumrah', commentary: 'SIX over deep square leg!', timestamp: Date.now() - 4000 },
      { id: 'd4', ballNumber: '17.6', overNumber: 17, ballInOver: 6, runs: 0, isFour: false, isSix: false, isWicket: false, isExtra: false, batsmanName: 'M. Rizwan', bowlerName: 'J. Bumrah', commentary: 'Dot ball outside off', timestamp: Date.now() - 8000 },
      { id: 'd3', ballNumber: '17.5', overNumber: 17, ballInOver: 5, runs: 0, isFour: false, isSix: false, isWicket: true, isExtra: false, batsmanName: 'Fakhar Zaman', bowlerName: 'J. Bumrah', commentary: 'WICKET! Clean bowled!', timestamp: Date.now() - 12000 },
      { id: 'd2', ballNumber: '17.4', overNumber: 17, ballInOver: 4, runs: 4, isFour: true, isSix: false, isWicket: false, isExtra: false, batsmanName: 'Babar Azam', bowlerName: 'J. Bumrah', commentary: 'FOUR! Crisp cover drive', timestamp: Date.now() - 16000 },
      { id: 'd1', ballNumber: '17.3', overNumber: 17, ballInOver: 3, runs: 1, isFour: false, isSix: false, isWicket: false, isExtra: false, batsmanName: 'M. Rizwan', bowlerName: 'J. Bumrah', commentary: 'Single taken', timestamp: Date.now() - 20000 }
    ],
    lastUpdated: Date.now()
  };
}

function advanceDemoBall(prev: MatchState, forcedOutcome?: '4' | '6' | 'W' | '0' | '1' | '2' | 'wd'): MatchState {
  const outcomes: Array<'0' | '1' | '2' | '4' | '6' | 'W' | 'wd'> = ['1', '4', '0', '6', '2', '1', 'W', '4', '1', 'wd'];
  const pick = forcedOutcome || outcomes[Math.floor(Math.random() * outcomes.length)];
  const next = JSON.parse(JSON.stringify(prev)) as MatchState;

  const isWide = pick === 'wd';
  const isWicket = pick === 'W';
  const isFour = pick === '4';
  const isSix = pick === '6';
  const runsScored = isWide ? 1 : isWicket ? 0 : Number(pick);

  next.battingTeam.score.runs += runsScored;
  if (isWicket) {
    next.battingTeam.score.wickets = Math.min(10, next.battingTeam.score.wickets + 1);
  }

  let overs = next.battingTeam.score.overs;
  let balls = next.battingTeam.score.balls;
  if (!isWide) {
    balls += 1;
    if (balls >= 6) {
      overs += 1;
      balls = 0;
    }
    next.battingTeam.score.overs = overs;
    next.battingTeam.score.balls = balls;
  }

  // Update striker stats
  if (!isWide) {
    next.striker.balls += 1;
    next.striker.runs += runsScored;
    if (isFour) next.striker.fours += 1;
    if (isSix) next.striker.sixes += 1;
    next.striker.strikeRate = Number(((next.striker.runs / Math.max(1, next.striker.balls)) * 100).toFixed(1));
  }

  // Update bowler stats
  next.currentBowler.runs += runsScored;
  if (isWicket) next.currentBowler.wickets += 1;
  const bowlerBallsParts = String(next.currentBowler.overs || '0.0').split('.');
  let bwOv = Number(bowlerBallsParts[0]) || 0;
  let bwBalls = Number(bowlerBallsParts[1]) || 0;
  if (!isWide) {
    bwBalls += 1;
    if (bwBalls >= 6) {
      bwOv += 1;
      bwBalls = 0;
    }
    next.currentBowler.overs = Number(`${bwOv}.${bwBalls}`);
  }
  const totalBowlerOvers = bwOv + bwBalls / 6;
  next.currentBowler.economy = Number((next.currentBowler.runs / Math.max(0.16, totalBowlerOvers)).toFixed(2));

  if (next.currentPartnership) {
    next.currentPartnership.runs += runsScored;
    if (!isWide) next.currentPartnership.balls += 1;
    next.currentPartnership.player1Runs += runsScored;
  }

  const totalBallsBowled = Math.max(1, overs * 6 + balls);
  next.currentRunRate = Number(((next.battingTeam.score.runs / totalBallsBowled) * 6).toFixed(2));
  const remBalls = Math.max(1, 120 - totalBallsBowled);
  next.remainingBalls = remBalls;
  const needed = Math.max(0, (next.target || 232) - next.battingTeam.score.runs);
  next.requiredRunRate = Number(((needed / remBalls) * 6).toFixed(2));
  next.statusText =
    needed > 0
      ? `${next.battingTeam.name} need ${needed} runs from ${remBalls} balls`
      : `${next.battingTeam.name} won the match!`;

  const newBall: BallEvent = {
    id: `demo_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
    ballNumber: `${overs}.${balls}`,
    overNumber: overs,
    ballInOver: balls,
    runs: runsScored,
    isFour,
    isSix,
    isWicket,
    isExtra: isWide,
    extraType: isWide ? 'wide' : undefined,
    batsmanName: next.striker.name,
    bowlerName: next.currentBowler.name,
    commentary: isSix
      ? `SIX! ${next.striker.name} sends it into the stands`
      : isFour
      ? `FOUR! Cracked to the boundary by ${next.striker.name}`
      : isWicket
      ? `WICKET! ${next.striker.name} departs`
      : isWide
      ? 'Wide ball signalled'
      : `${runsScored} run(s)`,
    timestamp: Date.now()
  };

  next.recentBalls = [newBall, ...(next.recentBalls || [])].slice(0, 8);
  next.lastUpdated = Date.now();
  return next;
}

const CONFETTI_PARTICLES = [
  { tx: '-110px', ty: '-75px', color: '#fbbf24' },
  { tx: '-75px', ty: '-95px', color: '#38bdf8' },
  { tx: '-35px', ty: '-105px', color: '#a855f7' },
  { tx: '35px', ty: '-105px', color: '#34d399' },
  { tx: '75px', ty: '-95px', color: '#fb7185' },
  { tx: '110px', ty: '-75px', color: '#fbbf24' },
  { tx: '-90px', ty: '-45px', color: '#38bdf8' },
  { tx: '90px', ty: '-45px', color: '#a855f7' }
];

export const OBSOverlay: React.FC<OBSOverlayProps> = ({
  match: initialMatch,
  position: positionProp = 'bottom',
  isDemoPreview = false,
  animationsEnabled: animationsEnabledProp,
  broadcastSettings: broadcastSettingsProp
}) => {
  const { applyContentOverridesToMatch, mergeMonetization } = useContent();

  // Read URL params once for OBS standalone options (?demo=1, ?theme=blue|green|gold, ?compact=1, ?pos=top)
  const urlOpts = useMemo(() => {
    if (isDemoPreview || typeof window === 'undefined') {
      return { isDemo: false, theme: null as string | null, compact: false, pos: positionProp };
    }
    const params = new URLSearchParams(window.location.search);
    const posParam = params.get('pos');
    return {
      isDemo: params.get('demo') === '1',
      theme: params.get('theme'),
      compact: params.get('compact') === '1',
      pos: (posParam === 'top' || posParam === 'bottom' ? posParam : positionProp) as 'top' | 'bottom'
    };
  }, [isDemoPreview, positionProp]);

  const position = urlOpts.pos;
  const hasParentMatch = initialMatch !== undefined;
  const [liveMatch, setLiveMatch] = useState<MatchState | null>(() =>
    urlOpts.isDemo ? createDemoMatch() : initialMatch || null
  );
  const [serverMonetization, setServerMonetization] = useState<MonetizationConfig | null>(null);
  const [isReconnecting, setIsReconnecting] = useState(false);

  // 15-second auto-rotating player details tab (Batting focus vs Bowling/Chase focus)
  const [playerPanelMode, setPlayerPanelMode] = useState<'batting' | 'bowling'>('batting');
  const [manualEvent, setManualEvent] = useState<ActiveAutoBallEvent | null>(null);
  const [milestoneBanner, setMilestoneBanner] = useState<{
    key: number;
    title: string;
    subtitle: string;
    tone: 'gold' | 'emerald';
  } | null>(null);

  const prevMilestonesRef = useRef<{
    striker50: number;
    nonStriker50: number;
    team50: number;
    matchId: string;
  }>({ striker50: 0, nonStriker50: 0, team50: 0, matchId: '' });

  useEffect(() => {
    if (hasParentMatch && !urlOpts.isDemo) {
      setLiveMatch(initialMatch || null);
    }
  }, [hasParentMatch, initialMatch, urlOpts.isDemo]);

  // Ensure true alpha transparency on <html> and <body> when mounted standalone
  useEffect(() => {
    if (isDemoPreview || typeof document === 'undefined') return;
    document.documentElement.classList.add('obs-transparent');
    return () => {
      document.documentElement.classList.remove('obs-transparent');
    };
  }, [isDemoPreview]);

  // 15-second auto rotation between batting & bowling/chase breakdown
  useEffect(() => {
    const timer = setInterval(() => {
      setPlayerPanelMode((m) => (m === 'batting' ? 'bowling' : 'batting'));
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  // Built-in Demo Mode loop (?demo=1)
  useEffect(() => {
    if (!urlOpts.isDemo || isDemoPreview) return;
    const demoTimer = setInterval(() => {
      setLiveMatch((prev) => (prev ? advanceDemoBall(prev) : createDemoMatch()));
    }, 4200);
    return () => clearInterval(demoTimer);
  }, [urlOpts.isDemo, isDemoPreview]);

  const triggerManualOutcome = useCallback(
    (outcome: '4' | '6' | 'W' | '1') => {
      if (urlOpts.isDemo) {
        setLiveMatch((prev) => (prev ? advanceDemoBall(prev, outcome) : createDemoMatch()));
        return;
      }
      const type =
        outcome === '4' ? 'four' : outcome === '6' ? 'six' : outcome === 'W' ? 'wicket' : 'single';
      const headline =
        outcome === '4' ? 'FOUR!' : outcome === '6' ? 'SIX!' : outcome === 'W' ? 'WICKET!' : '1 RUN';
      setManualEvent({
        key: Date.now(),
        type,
        headline,
        subline: liveMatch?.striker?.name || 'Live Broadcast',
        durationMs: type === 'single' ? 1000 : 3000
      });
    },
    [urlOpts.isDemo, liveMatch?.striker?.name]
  );

  // Keyboard test shortcuts in browser (4 = Four, 6 = Six, W = Wicket, N = Next Ball)
  useEffect(() => {
    if (isDemoPreview || typeof window === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const k = e.key.toLowerCase();
      if (k === '4') triggerManualOutcome('4');
      else if (k === '6') triggerManualOutcome('6');
      else if (k === 'w') triggerManualOutcome('W');
      else if (k === 'n') triggerManualOutcome('1');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isDemoPreview, triggerManualOutcome]);

  useEffect(() => {
    if (!manualEvent) return;
    const t = setTimeout(() => setManualEvent(null), manualEvent.durationMs + 150);
    return () => clearTimeout(t);
  }, [manualEvent]);

  // Self-syncing for OBS browser source standalone loads (SSE + fallback polling)
  useEffect(() => {
    if (isDemoPreview || urlOpts.isDemo) return;

    let eventSource: EventSource | null = null;
    let pollInterval: ReturnType<typeof setInterval> | null = null;

    const fetchMatch = async () => {
      try {
        const res = await fetchActiveMatch();
        setLiveMatch(res.data || null);
        setIsReconnecting(false);
      } catch (err) {
        console.warn('OBS fetch active match warning:', err);
        setIsReconnecting(true);
      }
    };

    if (!hasParentMatch) {
      fetchMatch();
    }

    if (animationsEnabledProp === undefined || broadcastSettingsProp === undefined) {
      fetchMonetizationConfig().then((cfg) => {
        if (cfg) {
          setServerMonetization(cfg);
        }
      });
    }

    if (hasParentMatch && animationsEnabledProp !== undefined && broadcastSettingsProp !== undefined) return;

    try {
      const sseUrl = buildApiUrl('/api/match/stream');
      eventSource = new EventSource(sseUrl);

      eventSource.onopen = () => {
        setIsReconnecting(false);
      };

      eventSource.addEventListener('monetization', (event: MessageEvent) => {
        try {
          const parsedConfig = JSON.parse(event.data);
          if (parsedConfig) {
            setServerMonetization(parsedConfig);
          }
        } catch {}
      });

      eventSource.onmessage = (event) => {
        if (hasParentMatch) return;
        try {
          const parsed = JSON.parse(event.data);
          if (parsed && parsed.matchState !== undefined) {
            setLiveMatch(parsed.matchState || null);
            setIsReconnecting(false);
          }
        } catch (e) {
          console.warn('OBS SSE parse error:', e);
        }
      };

      eventSource.onerror = () => {
        setIsReconnecting(true);
        if (!hasParentMatch && !pollInterval) {
          pollInterval = setInterval(fetchMatch, 4000);
        }
      };
    } catch {
      if (!hasParentMatch) {
        pollInterval = setInterval(fetchMatch, 4000);
      }
    }

    return () => {
      if (eventSource) eventSource.close();
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [isDemoPreview, urlOpts.isDemo, hasParentMatch, animationsEnabledProp, broadcastSettingsProp]);

  const displayMatch = useMemo(
    () => applyContentOverridesToMatch(liveMatch),
    [liveMatch, applyContentOverridesToMatch]
  );

  const mergedMonetization = useMemo(
    () => mergeMonetization(serverMonetization),
    [mergeMonetization, serverMonetization]
  );

  const effectiveBroadcastSettings =
    broadcastSettingsProp || mergedMonetization?.broadcastSettings || null;
  const effectiveAnimationsEnabled =
    animationsEnabledProp !== undefined
      ? animationsEnabledProp
      : effectiveBroadcastSettings?.animationsEnabled ?? true;

  const obsPanels = effectiveBroadcastSettings?.obsPanels || {
    targetPanel: true,
    winProbabilityBar: true,
    runRateGraph: true
  };
  const winProbOverride = effectiveBroadcastSettings?.winProbabilityOverride || null;

  const { scoreAnimKey, activeBallEvent: autoBallEvent } = useAutoBallAnimation(
    displayMatch,
    effectiveAnimationsEnabled
  );
  const activeBallEvent = manualEvent || autoBallEvent;

  // Milestone Detector (Batter 50 / 100 and Team 50 / 100 / 150 / 200)
  useEffect(() => {
    if (!displayMatch || !effectiveAnimationsEnabled) return;
    const matchKey = `${displayMatch.matchId}_${displayMatch.currentInnings}`;
    const s50 = Math.floor((displayMatch.striker?.runs || 0) / 50);
    const ns50 = Math.floor((displayMatch.nonStriker?.runs || 0) / 50);
    const t50 = Math.floor((displayMatch.battingTeam?.score?.runs || 0) / 50);

    if (prevMilestonesRef.current.matchId !== matchKey) {
      prevMilestonesRef.current = {
        striker50: s50,
        nonStriker50: ns50,
        team50: t50,
        matchId: matchKey
      };
      return;
    }

    if (s50 > prevMilestonesRef.current.striker50 && (s50 === 1 || s50 === 2)) {
      setMilestoneBanner({
        key: Date.now(),
        title: s50 === 2 ? 'CENTURY! 100' : 'HALF CENTURY! 50',
        subtitle: `${displayMatch.striker.name} (${displayMatch.striker.runs} runs)`,
        tone: 'gold'
      });
    } else if (ns50 > prevMilestonesRef.current.nonStriker50 && (ns50 === 1 || ns50 === 2)) {
      setMilestoneBanner({
        key: Date.now(),
        title: ns50 === 2 ? 'CENTURY! 100' : 'HALF CENTURY! 50',
        subtitle: `${displayMatch.nonStriker.name} (${displayMatch.nonStriker.runs} runs)`,
        tone: 'gold'
      });
    } else if (t50 > prevMilestonesRef.current.team50 && t50 >= 1 && t50 <= 5) {
      setMilestoneBanner({
        key: Date.now(),
        title: `${displayMatch.battingTeam.shortName || displayMatch.battingTeam.code} ${t50 * 50} UP!`,
        subtitle: `${displayMatch.battingTeam.name} crosses ${t50 * 50} runs`,
        tone: 'emerald'
      });
    }

    prevMilestonesRef.current = {
      striker50: s50,
      nonStriker50: ns50,
      team50: t50,
      matchId: matchKey
    };
  }, [
    displayMatch?.matchId,
    displayMatch?.currentInnings,
    displayMatch?.striker?.runs,
    displayMatch?.striker?.name,
    displayMatch?.nonStriker?.runs,
    displayMatch?.nonStriker?.name,
    displayMatch?.battingTeam?.score?.runs,
    displayMatch?.battingTeam?.shortName,
    displayMatch?.battingTeam?.code,
    displayMatch?.battingTeam?.name,
    effectiveAnimationsEnabled
  ]);

  useEffect(() => {
    if (!milestoneBanner) return;
    const t = setTimeout(() => setMilestoneBanner(null), 4300);
    return () => clearTimeout(t);
  }, [milestoneBanner]);

  const tvScreen = effectiveBroadcastSettings?.tvScreen;
  const isObsTvOverrideActive = Boolean(
    !urlOpts.isDemo && tvScreen?.obsEnabled && (tvScreen.enabled || !displayMatch)
  );
  const isObsHoldOverrideActive = Boolean(
    !urlOpts.isDemo &&
      effectiveBroadcastSettings?.holdScreen?.active &&
      effectiveBroadcastSettings.holdScreen.obsEnabled
  );

  useCricketAudio({
    mode: 'obs',
    match: displayMatch,
    activeBallEvent,
    soundSettings: effectiveBroadcastSettings?.soundSettings,
    suppressForAdOrHold:
      isDemoPreview || urlOpts.isDemo || isObsTvOverrideActive || isObsHoldOverrideActive
  });

  if (isObsTvOverrideActive) {
    return (
      <TvScreenView
        tvScreen={tvScreen}
        nextMatch={effectiveBroadcastSettings?.nextMatch}
        variant="obs"
      />
    );
  }

  if (isObsHoldOverrideActive && effectiveBroadcastSettings?.holdScreen) {
    return (
      <HoldScreenView
        holdScreen={effectiveBroadcastSettings.holdScreen}
        nextMatch={effectiveBroadcastSettings.nextMatch}
        variant="obs"
      />
    );
  }

  if (!displayMatch) {
    return <div className="w-full min-h-screen bg-transparent pointer-events-none" />;
  }

  const {
    battingTeam,
    bowlingTeam,
    striker,
    nonStriker,
    currentBowler,
    currentRunRate,
    requiredRunRate,
    target,
    recentBalls,
    currentPartnership
  } = displayMatch;

  const batCode = (battingTeam.shortName || battingTeam.code || 'BAT').toUpperCase();
  const bowlCode = (bowlingTeam.shortName || bowlingTeam.code || 'BOWL').toUpperCase();
  const teamAccent = resolveTeamAccent(batCode, battingTeam.name, battingTeam.primaryColor, urlOpts.theme);

  const evType = effectiveAnimationsEnabled && activeBallEvent ? activeBallEvent.type : null;
  const isFour = evType === 'four';
  const isSix = evType === 'six';
  const isWicket = evType === 'wicket';
  const isMajor = isFour || isSix || isWicket;

  const lastSixBalls = (recentBalls || []).slice(0, 6).reverse();
  const isCompact = urlOpts.compact;

  const bowlScoreText =
    bowlingTeam.score?.runs > 0 || bowlingTeam.score?.wickets > 0
      ? `${bowlingTeam.score.runs}/${bowlingTeam.score.wickets}`
      : displayMatch.currentInnings === 2 && displayMatch.scorecards?.firstInnings
      ? `${displayMatch.scorecards.firstInnings.totalRuns}/${displayMatch.scorecards.firstInnings.totalWickets}`
      : 'BOWLING';

  const bowlOversText =
    bowlingTeam.score?.runs > 0 || bowlingTeam.score?.overs > 0
      ? `${bowlingTeam.score.overs}.${bowlingTeam.score.balls} ov`
      : displayMatch.currentInnings === 2 && displayMatch.scorecards?.firstInnings
      ? `${displayMatch.scorecards.firstInnings.totalOvers} ov`
      : '1st Inn';

  const strikerSr =
    striker.strikeRate && striker.strikeRate > 0
      ? striker.strikeRate.toFixed(1)
      : ((striker.runs / Math.max(1, striker.balls)) * 100).toFixed(1);
  const nonStrikerSr =
    nonStriker.strikeRate && nonStriker.strikeRate > 0
      ? nonStriker.strikeRate.toFixed(1)
      : ((nonStriker.runs / Math.max(1, nonStriker.balls)) * 100).toFixed(1);
  const bowlerEcon =
    currentBowler.economy && currentBowler.economy > 0
      ? currentBowler.economy.toFixed(2)
      : '0.00';

  return (
    <div
      className={`w-full ${
        isDemoPreview ? 'min-h-[300px]' : 'min-h-screen overflow-hidden'
      } bg-transparent pointer-events-none px-4 sm:px-8 pb-5 pt-4 flex flex-col ${
        position === 'bottom' ? 'justify-end' : 'justify-start'
      } select-none relative`}
    >
      {/* Screen-Edge Flash for FOUR / SIX / WICKET (GPU opacity only) */}
      {isMajor && !isDemoPreview && (
        <div
          key={`edge-flash-${activeBallEvent?.key}`}
          className={`fixed inset-0 pointer-events-none z-40 animate-flash-3s ${
            isWicket
              ? 'bg-rose-600/20 ring-[8px] ring-inset ring-rose-500/85'
              : isSix
              ? 'bg-amber-400/15 ring-[8px] ring-inset ring-amber-300/85'
              : 'bg-sky-500/15 ring-[8px] ring-inset ring-sky-400/85'
          }`}
        />
      )}

      {/* Milestone Celebration Popup (50 / 100 / Team 50s with Confetti Particles) */}
      {milestoneBanner && !isMajor && (
        <div
          key={`ms-${milestoneBanner.key}`}
          className="max-w-4xl mx-auto w-full flex justify-center mb-3.5 relative z-50 obs-milestone-pop"
        >
          <div
            className={`relative px-9 py-3.5 rounded-2xl border-2 text-center shadow-2xl backdrop-blur-xl ${
              milestoneBanner.tone === 'gold'
                ? 'bg-gradient-to-r from-[#071124]/95 via-amber-950/90 to-[#071124]/95 border-amber-300 text-white shadow-[0_0_46px_rgba(251,191,36,0.6)]'
                : 'bg-gradient-to-r from-[#071124]/95 via-emerald-950/90 to-[#071124]/95 border-emerald-400 text-white shadow-[0_0_46px_rgba(16,185,129,0.55)]'
            }`}
          >
            {CONFETTI_PARTICLES.map((p, idx) => (
              <span
                key={idx}
                className="obs-particle-burst absolute left-1/2 top-1/2 w-3 h-3 rounded-full pointer-events-none"
                style={
                  {
                    backgroundColor: p.color,
                    '--tx': p.tx,
                    '--ty': p.ty
                  } as React.CSSProperties
                }
              />
            ))}
            <div className="font-score text-2xl sm:text-3xl font-black uppercase tracking-[0.2em] text-amber-300 drop-shadow-[0_2px_10px_rgba(251,191,36,0.5)]">
              {milestoneBanner.title}
            </div>
            <div className="text-sm font-bold text-slate-100 mt-0.5">{milestoneBanner.subtitle}</div>
          </div>
        </div>
      )}

      {/* Major Event Callout Popup (FOUR / SIX / WICKET with Particles) */}
      {activeBallEvent && effectiveAnimationsEnabled && (
        <div
          key={`ev-${activeBallEvent.key}`}
          className={`max-w-5xl mx-auto w-full flex justify-center mb-3.5 relative z-50 ${
            isSix
              ? 'animate-six-zoom'
              : activeBallEvent.durationMs === 3000
              ? 'animate-ball-3s'
              : 'animate-ball-1s'
          }`}
        >
          <div
            className={`relative rounded-2xl border-2 px-8 py-3 text-center shadow-2xl backdrop-blur-xl flex items-center gap-4 ${
              isWicket
                ? 'bg-gradient-to-r from-rose-950/95 via-rose-700/95 to-rose-950/95 border-rose-300 text-white shadow-[0_14px_48px_rgba(225,29,72,0.72)]'
                : isSix
                ? 'bg-gradient-to-r from-purple-950/95 via-amber-500/95 to-purple-950/95 border-amber-200 text-white shadow-[0_14px_48px_rgba(245,158,11,0.72)]'
                : isFour
                ? 'bg-gradient-to-r from-blue-950/95 via-sky-600/95 to-blue-950/95 border-sky-300 text-white shadow-[0_14px_48px_rgba(37,99,235,0.72)]'
                : 'bg-[#071124]/95 border-slate-400/50 text-white'
            }`}
          >
            {isSix &&
              CONFETTI_PARTICLES.map((p, idx) => (
                <span
                  key={idx}
                  className="obs-particle-burst absolute left-1/2 top-1/2 w-3 h-3 rounded-full pointer-events-none"
                  style={
                    {
                      backgroundColor: p.color,
                      '--tx': p.tx,
                      '--ty': p.ty
                    } as React.CSSProperties
                  }
                />
              ))}
            <PlayerAvatar
              playerId={isWicket ? currentBowler.playerId : striker.playerId}
              name={isWicket ? currentBowler.name : striker.name}
              teamCode={isWicket ? bowlCode : batCode}
              imageUrl={isWicket ? currentBowler.imageUrl : striker.imageUrl}
              size="md"
              ringVariant={isWicket ? 'green' : 'gold'}
              showJerseyNumber={false}
              showStrikeBadge={false}
            />
            <div className="text-left">
              <div className="font-score text-2xl sm:text-4xl font-black tracking-[0.18em] leading-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
                {activeBallEvent.headline}
              </div>
              {activeBallEvent.subline && (
                <div className="text-xs sm:text-sm font-bold uppercase tracking-wider text-white/95 mt-1">
                  {activeBallEvent.subline}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Optional OBS Widgets Stack (Target / Win Prob / Run Rate Graph) */}
      {!isDemoPreview &&
        position === 'bottom' &&
        (obsPanels.runRateGraph || obsPanels.targetPanel || obsPanels.winProbabilityBar) && (
          <div className={`${isCompact ? 'max-w-5xl' : 'max-w-[1680px]'} mx-auto w-full space-y-2.5 mb-2.5`}>
            {obsPanels.runRateGraph && <CompactRunRateGraph match={displayMatch} variant="obs" />}
            {obsPanels.targetPanel && <TargetChasePanel match={displayMatch} variant="obs" />}
            {obsPanels.winProbabilityBar && (
              <WinProbabilityBar
                match={displayMatch}
                enabled={true}
                override={winProbOverride}
                variant="obs"
              />
            )}
          </div>
        )}

      {/* MAIN OBS STAGE CONTAINER (Ultra-HD 1920x1080 Broadcast Lower-Third) */}
      <div
        className={`${
          isCompact ? 'max-w-5xl' : 'max-w-[1680px]'
        } mx-auto w-full space-y-2.5 ${isWicket && effectiveAnimationsEnabled ? 'obs-bar-shake' : ''}`}
      >
        {/* 1. HD PLAYER DETAILS & ANIMATED PLAYER PORTRAITS PANEL */}
        <div className="obs-slide-up-delay-1 grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Striker Card with Animated Photo */}
          <div
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#091635]/95 via-[#050d21]/95 to-[#040814]/96 backdrop-blur-xl border ${
              isCompact ? 'px-3.5 py-2.5' : 'px-4 py-3'
            } flex items-center gap-3.5 shadow-[0_14px_34px_rgba(0,0,0,0.68)]`}
            style={{
              borderColor: 'rgba(251, 191, 36, 0.58)',
              boxShadow: '0 14px 34px rgba(0,0,0,0.68), inset 0 1px 0 rgba(255,255,255,0.12), 0 0 22px rgba(251,191,36,0.16)'
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-amber-300 via-yellow-400 to-transparent"
            />
            {effectiveAnimationsEnabled && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber-200/[0.08] to-transparent obs-gloss-shine"
              />
            )}
            <div
              key={`st-photo-${striker.name}-${striker.imageUrl || ''}`}
              className="obs-player-photo-in shrink-0 relative"
            >
              <PlayerAvatar
                playerId={striker.playerId}
                name={striker.name || 'Striker'}
                teamCode={batCode}
                jerseyNumber={striker.jerseyNumber}
                imageUrl={striker.imageUrl}
                size={isCompact ? 'md' : 'lg'}
                ringVariant="gold"
                isOnStrike
                showJerseyNumber={false}
                showStrikeBadge
              />
            </div>
            <div className="min-w-0 flex-1 relative z-10">
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-400/15 border border-amber-400/40 font-score text-[10px] font-black uppercase tracking-widest text-amber-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  ON STRIKE
                </span>
                <span className="font-score text-[11px] font-extrabold text-amber-200 tabular-nums">
                  SR {strikerSr}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className={`font-cricket ${
                    isCompact ? 'text-sm sm:text-base' : 'text-base sm:text-lg xl:text-xl'
                  } font-black text-white truncate tracking-tight`}
                >
                  {striker.shortName || striker.name}
                  <span className="text-amber-400 ml-1">*</span>
                </span>
                <span
                  className={`font-score ${
                    isCompact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
                  } font-black text-amber-300 tabular-nums shrink-0 leading-none drop-shadow-[0_2px_10px_rgba(251,191,36,0.3)]`}
                >
                  {striker.runs}
                  <span className="text-xs sm:text-sm font-bold text-slate-300 ml-1">({striker.balls})</span>
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-xs font-score font-bold text-slate-300 tabular-nums">
                <span className="transition-opacity duration-300">
                  {playerPanelMode === 'batting'
                    ? `4s: ${striker.fours}  ·  6s: ${striker.sixes}`
                    : `Partnership: ${currentPartnership?.runs || 0} (${currentPartnership?.balls || 0})`}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">{batCode}</span>
              </div>
            </div>
          </div>

          {/* Non-Striker Card with Animated Photo */}
          <div
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#081533]/94 via-[#050d21]/94 to-[#040814]/95 backdrop-blur-xl border border-sky-400/45 ${
              isCompact ? 'px-3.5 py-2.5' : 'px-4 py-3'
            } flex items-center gap-3.5 shadow-[0_14px_34px_rgba(0,0,0,0.65)]`}
            style={{
              boxShadow: '0 14px 34px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,255,255,0.10), 0 0 18px rgba(56,189,248,0.14)'
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-sky-400 via-cyan-300 to-transparent"
            />
            <div
              key={`nst-photo-${nonStriker.name}-${nonStriker.imageUrl || ''}`}
              className="obs-player-photo-in shrink-0 relative"
            >
              <PlayerAvatar
                playerId={nonStriker.playerId}
                name={nonStriker.name || 'Non-Striker'}
                teamCode={batCode}
                jerseyNumber={nonStriker.jerseyNumber}
                imageUrl={nonStriker.imageUrl}
                size={isCompact ? 'md' : 'lg'}
                ringVariant="blue"
                showJerseyNumber={false}
                showStrikeBadge={false}
              />
            </div>
            <div className="min-w-0 flex-1 relative z-10">
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-sky-400/15 border border-sky-400/35 font-score text-[10px] font-black uppercase tracking-widest text-sky-300">
                  BATTER
                </span>
                <span className="font-score text-[11px] font-extrabold text-sky-300 tabular-nums">
                  SR {nonStrikerSr}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className={`font-cricket ${
                    isCompact ? 'text-sm sm:text-base' : 'text-base sm:text-lg xl:text-xl'
                  } font-black text-white truncate tracking-tight`}
                >
                  {nonStriker.shortName || nonStriker.name}
                </span>
                <span
                  className={`font-score ${
                    isCompact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
                  } font-black text-white tabular-nums shrink-0 leading-none`}
                >
                  {nonStriker.runs}
                  <span className="text-xs sm:text-sm font-bold text-slate-300 ml-1">({nonStriker.balls})</span>
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-xs font-score font-bold text-slate-300 tabular-nums">
                <span>
                  4s: {nonStriker.fours}  ·  6s: {nonStriker.sixes}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">{batCode}</span>
              </div>
            </div>
          </div>

          {/* Current Bowler Card with Animated Photo */}
          <div
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#071a2b]/95 via-[#050d21]/95 to-[#040814]/96 backdrop-blur-xl border border-emerald-400/50 ${
              isCompact ? 'px-3.5 py-2.5' : 'px-4 py-3'
            } flex items-center gap-3.5 shadow-[0_14px_34px_rgba(0,0,0,0.68)]`}
            style={{
              boxShadow: '0 14px 34px rgba(0,0,0,0.68), inset 0 1px 0 rgba(255,255,255,0.12), 0 0 20px rgba(16,185,129,0.16)'
            }}
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-emerald-400 via-teal-300 to-transparent"
            />
            {effectiveAnimationsEnabled && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-emerald-300/[0.07] to-transparent obs-gloss-shine"
              />
            )}
            <div
              key={`bw-photo-${currentBowler.name}-${currentBowler.imageUrl || ''}`}
              className="obs-player-photo-in shrink-0 relative"
            >
              <PlayerAvatar
                playerId={currentBowler.playerId}
                name={currentBowler.name || 'Bowler'}
                teamCode={bowlCode}
                jerseyNumber={currentBowler.jerseyNumber}
                imageUrl={currentBowler.imageUrl}
                size={isCompact ? 'md' : 'lg'}
                ringVariant="green"
                showJerseyNumber={false}
                showStrikeBadge={false}
              />
            </div>
            <div className="min-w-0 flex-1 relative z-10">
              <div className="flex items-center justify-between gap-2 mb-0.5">
                <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-emerald-400/15 border border-emerald-400/40 font-score text-[10px] font-black uppercase tracking-widest text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  BOWLING
                </span>
                <span className="font-score text-[11px] font-extrabold text-emerald-300 tabular-nums">
                  ECON {bowlerEcon}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className={`font-cricket ${
                    isCompact ? 'text-sm sm:text-base' : 'text-base sm:text-lg xl:text-xl'
                  } font-black text-emerald-200 truncate tracking-tight`}
                >
                  {currentBowler.shortName || currentBowler.name}
                </span>
                <span
                  className={`font-score ${
                    isCompact ? 'text-xl sm:text-2xl' : 'text-2xl sm:text-3xl'
                  } font-black text-white tabular-nums shrink-0 leading-none drop-shadow-[0_2px_10px_rgba(16,185,129,0.25)]`}
                >
                  {currentBowler.wickets}-{currentBowler.runs}
                  <span className="text-xs sm:text-sm font-bold text-slate-300 ml-1">
                    ({currentBowler.overs})
                  </span>
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-xs font-score font-bold text-slate-300 tabular-nums">
                <span className="transition-opacity duration-300">
                  {playerPanelMode === 'bowling'
                    ? `O:${currentBowler.overs}  ·  M:${currentBowler.maidens || 0}  ·  W:${currentBowler.wickets}`
                    : `${bowlCode} Attack`}
                </span>
                <span className="text-[10px] uppercase tracking-wider text-slate-400">{bowlCode}</span>
              </div>
            </div>
          </div>
        </div>

        {/* 2. ULTRA-HD 3-ZONE STADIUM GLASSMORPHISM LOWER-THIRD BAR */}
        <div
          className="obs-slide-up relative overflow-hidden rounded-[22px] bg-gradient-to-b from-[#081533]/96 via-[#050d22]/96 to-[#030712]/97 backdrop-blur-xl border-2"
          style={{
            borderColor: teamAccent.border,
            boxShadow: `0 20px 54px rgba(0,0,0,0.82), inset 0 1px 0 rgba(255,255,255,0.16), 0 0 38px ${teamAccent.glow}`
          }}
        >
          {/* Neon Broadcast Top Rim */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[4px]"
            style={{
              background: `linear-gradient(90deg, ${teamAccent.primary}, #38bdf8, #fbbf24, #f43f5e)`
            }}
          />

          {/* Stadium Ambient Diagonal Sweep / FOUR Blue Energy Sweep */}
          {effectiveAnimationsEnabled && (
            <div
              key={isFour ? `sweep-${activeBallEvent?.key}` : 'idle-shimmer'}
              aria-hidden="true"
              className={`pointer-events-none absolute inset-y-0 w-1/3 ${
                isFour
                  ? 'obs-blue-sweep bg-gradient-to-r from-transparent via-sky-400/50 to-transparent'
                  : 'obs-gloss-shine bg-gradient-to-r from-transparent via-white/[0.07] to-transparent'
              }`}
            />
          )}

          <div
            className={`relative z-10 ${
              isCompact ? 'px-4 py-3' : 'px-6 py-3.5'
            } grid grid-cols-1 lg:grid-cols-[auto_1fr_auto] items-center gap-5`}
          >
            {/* ZONE 1 (LEFT): Batting Team Glossy Flag + Animated Bat Tag + Giant HD Score */}
            <div className="flex items-center gap-4 pr-0 lg:pr-7 lg:border-r border-white/15">
              <div
                key={`bat-flag-${batCode}-${battingTeam.name}`}
                className="relative overflow-hidden rounded-2xl obs-flag-pop shrink-0 shadow-[0_8px_24px_rgba(0,0,0,0.65)]"
              >
                <TeamFlag
                  teamName={battingTeam.name}
                  teamCode={batCode}
                  logoUrl={battingTeam.logoUrl}
                  size={isCompact ? 'md' : 'lg'}
                  shape="rounded"
                  className="border-2 border-white/30 shadow-xl"
                />
                {effectiveAnimationsEnabled && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent obs-gloss-shine"
                  />
                )}
              </div>

              <div>
                <div className="flex items-center gap-2.5">
                  <span
                    className="font-score text-sm sm:text-base font-black uppercase tracking-[0.14em]"
                    style={{ color: teamAccent.primary }}
                  >
                    {batCode}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-400/15 border border-amber-400/45 text-[10px] font-score font-black uppercase tracking-wider text-amber-300">
                    <svg
                      viewBox="0 0 16 16"
                      className={`w-3.5 h-3.5 ${effectiveAnimationsEnabled ? 'obs-bat-swing' : ''}`}
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <rect x="7" y="1" width="2" height="5" rx="0.8" fill="#38bdf8" />
                      <path d="M5.5 6 L10.5 6 L10 14.5 C10 15 9 15.5 8 15.5 C7 15.5 6 15 6 14.5 Z" fill="#fbbf24" />
                    </svg>
                    <span>BATTING</span>
                  </span>
                </div>

                <div className="flex items-baseline gap-3 mt-1">
                  <span
                    key={scoreAnimKey}
                    className={`font-score font-black text-white tracking-tight leading-none tabular-nums animate-score-flip drop-shadow-[0_4px_16px_rgba(0,0,0,0.6)] ${
                      isCompact ? 'text-3xl sm:text-4xl' : 'text-4xl sm:text-5xl xl:text-[3.4rem]'
                    }`}
                  >
                    {battingTeam.score.runs}/{battingTeam.score.wickets}
                  </span>
                  <span className="font-score text-sm sm:text-lg font-extrabold text-amber-300 tabular-nums">
                    ({battingTeam.score.overs}.{battingTeam.score.balls})
                  </span>
                </div>
              </div>
            </div>

            {/* ZONE 2 (CENTER): Match Status + CRR / TARGET / RRR + Giant 3D This Over Bubbles */}
            <div className="flex flex-col items-center justify-center text-center min-w-0 gap-2">
              <div className="flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm font-score font-bold tabular-nums">
                <span className="px-2.5 py-0.5 rounded-lg bg-white/[0.07] border border-white/15 text-slate-200">
                  CRR <strong className="text-white ml-0.5">{Number(currentRunRate || 0).toFixed(2)}</strong>
                </span>
                {target && target > 0 && (
                  <span className="px-2.5 py-0.5 rounded-lg bg-amber-400/15 border border-amber-400/35 text-amber-200">
                    TARGET <strong className="text-amber-300 ml-0.5">{target}</strong>
                  </span>
                )}
                {requiredRunRate !== undefined && requiredRunRate > 0 && (
                  <span className="px-2.5 py-0.5 rounded-lg bg-sky-400/15 border border-sky-400/35 text-sky-200">
                    RRR <strong className="text-sky-300 ml-0.5">{Number(requiredRunRate).toFixed(2)}</strong>
                  </span>
                )}
                {displayMatch.matchType && (
                  <span className="hidden sm:inline-block px-2 py-0.5 rounded-lg bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-[11px] uppercase tracking-wider">
                    {displayMatch.matchType} HD
                  </span>
                )}
              </div>

              {displayMatch.statusText && (
                <div className="text-sm sm:text-base xl:text-lg font-cricket font-extrabold text-white truncate max-w-full tracking-wide drop-shadow-[0_2px_8px_rgba(0,0,0,0.65)]">
                  {displayMatch.statusText}
                </div>
              )}

              {/* This Over 6 Ball Bubbles (Larger 3D Glossy Broadcast Pills) */}
              <div className="flex items-center gap-2">
                <span className="font-score text-[11px] font-black uppercase tracking-[0.16em] text-slate-400 mr-1">
                  THIS OVER
                </span>
                {lastSixBalls.length > 0 ? (
                  lastSixBalls.map((b, i) => {
                    const isWide = b.isExtra && b.extraType === 'wide';
                    const isNb = b.isExtra && b.extraType === 'no-ball';
                    const label = b.isWicket
                      ? 'W'
                      : isWide
                      ? b.runs > 1
                        ? `${b.runs}wd`
                        : 'wd'
                      : isNb
                      ? b.runs > 1
                        ? `${b.runs}nb`
                        : 'nb'
                      : b.runs === 0
                      ? '•'
                      : String(b.runs);

                    let bubbleClass = 'bg-slate-700/95 text-slate-100 border-slate-400/70';
                    if (b.isWicket) {
                      bubbleClass =
                        'bg-gradient-to-b from-rose-500 to-rose-700 text-white border-rose-200 shadow-[0_0_14px_rgba(225,29,72,0.85)]';
                    } else if (b.isSix) {
                      bubbleClass =
                        'bg-gradient-to-br from-purple-500 via-fuchsia-600 to-amber-500 text-white border-amber-200 shadow-[0_0_16px_rgba(251,191,36,0.85)]';
                    } else if (b.isFour) {
                      bubbleClass =
                        'bg-gradient-to-b from-sky-400 to-blue-700 text-white border-sky-200 shadow-[0_0_14px_rgba(37,99,235,0.85)]';
                    } else if (isWide || isNb) {
                      bubbleClass =
                        'bg-gradient-to-b from-orange-400 to-orange-700 text-white border-orange-200 shadow-[0_0_10px_rgba(249,115,22,0.7)]';
                    } else if (b.runs >= 1 && b.runs <= 3) {
                      bubbleClass = 'bg-gradient-to-b from-white to-slate-200 text-slate-950 border-white shadow-md';
                    }

                    return (
                      <span
                        key={b.id || `ball_${i}`}
                        className={`obs-ball-pop ${
                          isCompact ? 'min-w-7 h-7 text-[11px]' : 'min-w-8 h-8 px-2 text-xs'
                        } rounded-full border-2 flex items-center justify-center font-score font-black tabular-nums ${bubbleClass}`}
                      >
                        {label}
                      </span>
                    );
                  })
                ) : (
                  <span className="text-xs font-score font-bold text-slate-400">Ready</span>
                )}
              </div>
            </div>

            {/* ZONE 3 (RIGHT): Bowling Team Glossy Flag + Score + Pulsing LIVE Badge */}
            <div className="flex items-center justify-end gap-4 pl-0 lg:pl-7 lg:border-l border-white/15">
              <div className="text-right">
                <div className="flex items-center justify-end gap-2.5">
                  {isReconnecting && (
                    <span
                      title="Reconnecting live stream"
                      className="inline-flex items-center gap-1 text-[10px] font-score font-bold text-amber-300"
                    >
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                      <span>SYNC</span>
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-600/20 border border-rose-500/50 text-[11px] font-score font-black uppercase tracking-wider text-rose-300 shadow-[0_0_14px_rgba(244,63,94,0.35)]">
                    <span
                      className={`w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_10px_#f43f5e] ${
                        displayMatch.gameState === 'live' ? 'animate-live-dot' : ''
                      }`}
                    />
                    <span>{displayMatch.gameState === 'live' ? 'LIVE' : 'MATCH'}</span>
                  </span>
                  <span className="font-score text-sm sm:text-base font-black uppercase tracking-[0.14em] text-sky-300">
                    {bowlCode}
                  </span>
                </div>

                <div className="flex items-baseline justify-end gap-2.5 mt-1">
                  <span className="font-score text-xs sm:text-sm font-bold text-slate-300 tabular-nums">
                    {bowlOversText}
                  </span>
                  <span
                    className={`font-score font-black text-slate-100 tracking-tight leading-none tabular-nums drop-shadow-[0_3px_12px_rgba(0,0,0,0.5)] ${
                      isCompact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl xl:text-[2.65rem]'
                    }`}
                  >
                    {bowlScoreText}
                  </span>
                </div>
              </div>

              <div
                key={`bowl-flag-${bowlCode}-${bowlingTeam.name}`}
                className="relative overflow-hidden rounded-2xl obs-flag-pop shrink-0 shadow-[0_8px_24px_rgba(0,0,0,0.65)]"
              >
                <TeamFlag
                  teamName={bowlingTeam.name}
                  teamCode={bowlCode}
                  logoUrl={bowlingTeam.logoUrl}
                  size={isCompact ? 'md' : 'lg'}
                  shape="rounded"
                  className="border-2 border-white/30 shadow-xl"
                />
                {effectiveAnimationsEnabled && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/40 to-transparent obs-gloss-shine"
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {!isDemoPreview &&
        position === 'top' &&
        (obsPanels.targetPanel || obsPanels.winProbabilityBar || obsPanels.runRateGraph) && (
          <div className="max-w-6xl mx-auto w-full space-y-2 mt-2">
            {obsPanels.targetPanel && <TargetChasePanel match={displayMatch} variant="obs" />}
            {obsPanels.winProbabilityBar && (
              <WinProbabilityBar
                match={displayMatch}
                enabled={true}
                override={winProbOverride}
                variant="obs"
              />
            )}
            {obsPanels.runRateGraph && <CompactRunRateGraph match={displayMatch} variant="obs" />}
          </div>
        )}
    </div>
  );
};
