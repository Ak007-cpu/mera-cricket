import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { AiNewsStudioState, MatchState, MonetizationConfig } from '../../types/cricket';
import { fetchActiveMatch, fetchMonetizationConfig, fetchAiNewsStudioState, buildApiUrl } from '../../services/api';
import { useContent } from '../../context/ContentContext';
import { useAutoBallAnimation } from '../../hooks/useAutoBallAnimation';
import { useCricketAudio } from '../../hooks/useCricketAudio';
import { useSecretAdminGesture } from '../../hooks/useSecretAdminGesture';
import { AutoBallAnimationOverlay } from './AutoBallAnimationOverlay';
import { TeamFlag } from '../TeamFlag';
import { LiveAnimatedMatchCard } from './LiveAnimatedMatchCard';
import { BroadcastCricketNewsSection } from './BroadcastCricketNewsSection';
import { AdSlot } from './AdSlot';
import { SponsorBanner } from './SponsorBanner';
import { SocialShareBar } from './SocialShareBar';
import { ScrollingNewsTicker } from './ScrollingNewsTicker';
import { MatchSummaryModal, detectSummaryPhase } from './MatchSummaryModal';
import { AppDownloadButton } from './AppDownloadButton';
import { SixProCricketBanner } from './SixProCricketBanner';
import { HoldScreenView } from '../Common/HoldScreenView';
import { TvScreenView } from '../Common/TvScreenView';
import { extractIframeSrcIfHtml } from '../Common/HoldYouTubePlayer';
import { AiNewsStudioTV } from './AiNewsStudioTV';
import { LiveScoreAdvertisementBoard } from './LiveScoreAdvertisementBoard';
import { AudioSoundWave } from './AudioSoundWave';
import { BroadcastScorecardDrawer } from './BroadcastScorecardDrawer';
import { LegalPageType } from '../Legal/LegalPages';
import { useTheme } from '../../context/ThemeContext';
import { ThemeToggleButton } from '../Common/ThemeToggleButton';
import { SiteFooter } from '../Common/SiteFooter';
import { diagnoseHtmlVideoElement } from '../../utils/videoDiagnostics';
import { Trophy, Crown, Sparkles, PartyPopper, Award, Newspaper, BookOpen, Volume2, VolumeX, Mic, MicOff, ClipboardList, Smartphone, Tv } from 'lucide-react';

export type YouTubeUrlFormat =
  | 'watch'
  | 'short'
  | 'shorts'
  | 'live'
  | 'embed'
  | 'v'
  | 'attribution'
  | 'id'
  | 'invalid';

export interface ParsedYouTubeUrlResult {
  embedUrl: string | null;
  videoId: string | null;
  format: YouTubeUrlFormat;
  reason?: string;
}

const YOUTUBE_VIDEO_ID_RE = /^[a-zA-Z0-9_-]{11}$/;

/**
 * Robust YouTube URL parser for BroadcastView:
 * Converts watch, short (youtu.be), shorts, live, embed, v, attribution, and bare ID formats
 * into canonical `https://www.youtube.com/embed/<VIDEO_ID>` URLs and logs malformed inputs.
 */
export function parseYouTubeEmbedUrl(
  rawUrl: string,
  context = 'BroadcastView'
): ParsedYouTubeUrlResult {
  if (typeof rawUrl !== 'string') {
    console.warn(`[BroadcastView] Malformed YouTube URL (${context}): non-string input`, { rawUrl });
    return { embedUrl: null, videoId: null, format: 'invalid', reason: 'Non-string URL input' };
  }

  const trimmed = rawUrl.trim();
  if (!trimmed) {
    console.warn(`[BroadcastView] Malformed YouTube URL (${context}): empty input`);
    return { embedUrl: null, videoId: null, format: 'invalid', reason: 'Empty URL input' };
  }

  if (/^(javascript|vbscript|data):/i.test(trimmed)) {
    console.warn(`[BroadcastView] Blocked unsafe URL scheme (${context}):`, { rawUrl: trimmed });
    return { embedUrl: null, videoId: null, format: 'invalid', reason: 'Unsafe URL scheme' };
  }

  if (YOUTUBE_VIDEO_ID_RE.test(trimmed)) {
    return {
      embedUrl: `https://www.youtube.com/embed/${trimmed}`,
      videoId: trimmed,
      format: 'id'
    };
  }

  // Extract first http(s) URL if mobile share text surrounds the link
  const embeddedMatch = trimmed.match(/https?:\/\/[^\s"'<>]+/i);
  const candidate = embeddedMatch ? embeddedMatch[0].replace(/[),.;!?]+$/, '') : trimmed;
  const normalized = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`;

  let parsed: URL;
  try {
    parsed = new URL(normalized);
  } catch (err) {
    const regexMatch = candidate.match(
      /(?:youtube\.com|youtu\.be|youtube-nocookie\.com).{0,80}?(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/|\/live\/|\/v\/)([a-zA-Z0-9_-]{11})/i
    );
    if (regexMatch?.[1] && YOUTUBE_VIDEO_ID_RE.test(regexMatch[1])) {
      const videoId = regexMatch[1];
      return {
        embedUrl: `https://www.youtube.com/embed/${videoId}`,
        videoId,
        format: 'watch'
      };
    }
    console.warn(`[BroadcastView] Malformed YouTube URL parse failure (${context}):`, {
      rawUrl: trimmed,
      error: err instanceof Error ? err.message : String(err)
    });
    return { embedUrl: null, videoId: null, format: 'invalid', reason: 'URL parse failure' };
  }

  const host = parsed.hostname.replace(/^(www\.|m\.|music\.)/i, '').toLowerCase();
  const isYouTubeHost =
    host === 'youtu.be' ||
    host === 'youtube.com' ||
    host.endsWith('.youtube.com') ||
    host === 'youtube-nocookie.com' ||
    host.endsWith('.youtube-nocookie.com');

  if (!isYouTubeHost) {
    console.warn(`[BroadcastView] Malformed or non-YouTube host (${context}):`, {
      rawUrl: trimmed,
      hostname: parsed.hostname
    });
    return { embedUrl: null, videoId: null, format: 'invalid', reason: 'Not a YouTube hostname' };
  }

  const parts = parsed.pathname.split('/').filter(Boolean);
  let videoId: string | null = null;
  let format: YouTubeUrlFormat = 'invalid';

  if (host === 'youtu.be') {
    const candidateId =
      parts[0] === 'shorts' || parts[0] === 'live' ? parts[1] : parts[0];
    if (candidateId && YOUTUBE_VIDEO_ID_RE.test(candidateId)) {
      videoId = candidateId;
      format = parts[0] === 'shorts' ? 'shorts' : parts[0] === 'live' ? 'live' : 'short';
    }
  } else {
    const vParam = parsed.searchParams.get('v');
    if (vParam && YOUTUBE_VIDEO_ID_RE.test(vParam)) {
      videoId = vParam;
      format = 'watch';
    }

    if (!videoId) {
      const uParam = parsed.searchParams.get('u');
      if (uParam) {
        try {
          const decodedU = decodeURIComponent(uParam);
          const nestedMatch = decodedU.match(
            /(?:[?&]v=|\/shorts\/|\/live\/|\/embed\/|\/v\/)([a-zA-Z0-9_-]{11})/
          );
          if (nestedMatch?.[1] && YOUTUBE_VIDEO_ID_RE.test(nestedMatch[1])) {
            videoId = nestedMatch[1];
            format = 'attribution';
          }
        } catch (decodeErr) {
          console.warn(`[BroadcastView] Failed to decode YouTube attribution param (${context}):`, {
            rawUrl: trimmed,
            error: decodeErr instanceof Error ? decodeErr.message : String(decodeErr)
          });
        }
      }
    }

    if (!videoId) {
      const markerIdx = parts.findIndex((p) =>
        ['embed', 'shorts', 'live', 'v'].includes(p.toLowerCase())
      );
      if (markerIdx >= 0 && parts[markerIdx + 1] && YOUTUBE_VIDEO_ID_RE.test(parts[markerIdx + 1])) {
        videoId = parts[markerIdx + 1];
        const marker = parts[markerIdx].toLowerCase();
        format =
          marker === 'embed'
            ? 'embed'
            : marker === 'shorts'
            ? 'shorts'
            : marker === 'live'
            ? 'live'
            : 'v';
      }
    }
  }

  if (!videoId || !YOUTUBE_VIDEO_ID_RE.test(videoId)) {
    const isChannelLive = /\/(?:@[^/]+|c\/[^/]+|channel\/[^/]+|user\/[^/]+)\/live$/i.test(
      parsed.pathname
    );
    const reason = isChannelLive
      ? 'Channel /live URL lacks a direct 11-character video ID for embedding'
      : 'Missing or invalid 11-character YouTube video ID';
    console.warn(`[BroadcastView] Malformed YouTube URL (${context}): ${reason}`, {
      rawUrl: trimmed,
      pathname: parsed.pathname,
      search: parsed.search
    });
    return { embedUrl: null, videoId: null, format: 'invalid', reason };
  }

  return {
    embedUrl: `https://www.youtube.com/embed/${videoId}`,
    videoId,
    format
  };
}

interface TeamVisualTheme {
  accentHex: string;
  accentTextHex: string;
  accentLightTextHex: string;
  accentSoftRgba: string;
  accentBorderRgba: string;
  accentGlowRgba: string;
  ambientGlowRgba: string;
  secondaryHex: string;
}

function hexToRgbTuple(hex?: string): [number, number, number] | null {
  if (!hex) return null;
  const cleaned = hex.trim().replace('#', '');
  if (!/^[0-9a-fA-F]{6}$/.test(cleaned)) return null;
  return [
    parseInt(cleaned.slice(0, 2), 16),
    parseInt(cleaned.slice(2, 4), 16),
    parseInt(cleaned.slice(4, 6), 16)
  ];
}

function getTeamVisualTheme(
  teamCode?: string,
  teamName?: string,
  fallbackPrimary?: string,
  fallbackSecondary?: string
): TeamVisualTheme {
  const key = `${teamCode || ''} ${teamName || ''}`.trim().toUpperCase();

  if (/\bPAK\b|PAKISTAN/.test(key)) {
    return {
      accentHex: '#10b981',
      accentTextHex: '#6ee7b7',
      accentLightTextHex: '#047857',
      accentSoftRgba: 'rgba(16, 185, 129, 0.22)',
      accentBorderRgba: 'rgba(52, 211, 153, 0.65)',
      accentGlowRgba: 'rgba(16, 185, 129, 0.28)',
      ambientGlowRgba: 'rgba(16, 185, 129, 0.14)',
      secondaryHex: '#fbbf24'
    };
  }
  if (/\bSL\b|SRI\s*LANKA/.test(key)) {
    return {
      accentHex: '#3b82f6',
      accentTextHex: '#93c5fd',
      accentLightTextHex: '#1d4ed8',
      accentSoftRgba: 'rgba(37, 99, 235, 0.24)',
      accentBorderRgba: 'rgba(96, 165, 250, 0.65)',
      accentGlowRgba: 'rgba(250, 204, 21, 0.24)',
      ambientGlowRgba: 'rgba(59, 130, 246, 0.15)',
      secondaryHex: '#facc15'
    };
  }
  if (/\bIND\b|\bINDIA\b/.test(key)) {
    return {
      accentHex: '#0ea5e9',
      accentTextHex: '#7dd3fc',
      accentLightTextHex: '#0369a1',
      accentSoftRgba: 'rgba(14, 165, 233, 0.22)',
      accentBorderRgba: 'rgba(56, 189, 248, 0.65)',
      accentGlowRgba: 'rgba(14, 165, 233, 0.28)',
      ambientGlowRgba: 'rgba(14, 165, 233, 0.15)',
      secondaryHex: '#fbbf24'
    };
  }
  if (/\bAUS\b|AUSTRALIA/.test(key)) {
    return {
      accentHex: '#eab308',
      accentTextHex: '#fde047',
      accentLightTextHex: '#a16207',
      accentSoftRgba: 'rgba(234, 179, 8, 0.20)',
      accentBorderRgba: 'rgba(250, 204, 21, 0.65)',
      accentGlowRgba: 'rgba(234, 179, 8, 0.26)',
      ambientGlowRgba: 'rgba(234, 179, 8, 0.13)',
      secondaryHex: '#10b981'
    };
  }
  if (/\bENG\b|ENGLAND/.test(key)) {
    return {
      accentHex: '#2563eb',
      accentTextHex: '#93c5fd',
      accentLightTextHex: '#1d4ed8',
      accentSoftRgba: 'rgba(37, 99, 235, 0.24)',
      accentBorderRgba: 'rgba(96, 165, 250, 0.60)',
      accentGlowRgba: 'rgba(37, 99, 235, 0.28)',
      ambientGlowRgba: 'rgba(37, 99, 235, 0.14)',
      secondaryHex: '#fbbf24'
    };
  }
  if (/\b(SA|RSA)\b|SOUTH\s*AFRICA/.test(key)) {
    return {
      accentHex: '#16a34a',
      accentTextHex: '#86efac',
      accentLightTextHex: '#15803d',
      accentSoftRgba: 'rgba(22, 163, 74, 0.22)',
      accentBorderRgba: 'rgba(74, 222, 128, 0.60)',
      accentGlowRgba: 'rgba(22, 163, 74, 0.26)',
      ambientGlowRgba: 'rgba(22, 163, 74, 0.13)',
      secondaryHex: '#fbbf24'
    };
  }
  if (/\bWI\b|WEST\s*INDIES/.test(key)) {
    return {
      accentHex: '#e11d48',
      accentTextHex: '#fda4af',
      accentLightTextHex: '#be123c',
      accentSoftRgba: 'rgba(225, 29, 72, 0.22)',
      accentBorderRgba: 'rgba(251, 113, 133, 0.60)',
      accentGlowRgba: 'rgba(225, 29, 72, 0.26)',
      ambientGlowRgba: 'rgba(225, 29, 72, 0.13)',
      secondaryHex: '#fbbf24'
    };
  }
  if (/\bBAN\b|BANGLADESH/.test(key)) {
    return {
      accentHex: '#059669',
      accentTextHex: '#6ee7b7',
      accentLightTextHex: '#047857',
      accentSoftRgba: 'rgba(5, 150, 105, 0.22)',
      accentBorderRgba: 'rgba(52, 211, 153, 0.60)',
      accentGlowRgba: 'rgba(5, 150, 105, 0.26)',
      ambientGlowRgba: 'rgba(5, 150, 105, 0.13)',
      secondaryHex: '#fbbf24'
    };
  }
  if (/\bNZ\b|NEW\s*ZEALAND/.test(key)) {
    return {
      accentHex: '#cbd5e1',
      accentTextHex: '#f1f5f9',
      accentLightTextHex: '#334155',
      accentSoftRgba: 'rgba(148, 163, 184, 0.18)',
      accentBorderRgba: 'rgba(203, 213, 225, 0.55)',
      accentGlowRgba: 'rgba(203, 213, 225, 0.20)',
      ambientGlowRgba: 'rgba(148, 163, 184, 0.12)',
      secondaryHex: '#fbbf24'
    };
  }
  if (/\bAFG\b|AFGHANISTAN/.test(key)) {
    return {
      accentHex: '#3b82f6',
      accentTextHex: '#93c5fd',
      accentLightTextHex: '#1d4ed8',
      accentSoftRgba: 'rgba(59, 130, 246, 0.22)',
      accentBorderRgba: 'rgba(96, 165, 250, 0.60)',
      accentGlowRgba: 'rgba(59, 130, 246, 0.26)',
      ambientGlowRgba: 'rgba(59, 130, 246, 0.14)',
      secondaryHex: '#fbbf24'
    };
  }

  const rgb = hexToRgbTuple(fallbackPrimary);
  if (rgb) {
    const [r, g, b] = rgb;
    return {
      accentHex: fallbackPrimary!,
      accentTextHex: fallbackPrimary!,
      accentLightTextHex: `rgb(${Math.round(r * 0.58)}, ${Math.round(g * 0.58)}, ${Math.round(b * 0.58)})`,
      accentSoftRgba: `rgba(${r}, ${g}, ${b}, 0.20)`,
      accentBorderRgba: `rgba(${r}, ${g}, ${b}, 0.58)`,
      accentGlowRgba: `rgba(${r}, ${g}, ${b}, 0.24)`,
      ambientGlowRgba: `rgba(${r}, ${g}, ${b}, 0.13)`,
      secondaryHex: fallbackSecondary || '#fbbf24'
    };
  }

  return {
    accentHex: '#38bdf8',
    accentTextHex: '#7dd3fc',
    accentLightTextHex: '#0369a1',
    accentSoftRgba: 'rgba(56, 189, 248, 0.20)',
    accentBorderRgba: 'rgba(56, 189, 248, 0.55)',
    accentGlowRgba: 'rgba(56, 189, 248, 0.24)',
    ambientGlowRgba: 'rgba(56, 189, 248, 0.13)',
    secondaryHex: '#fbbf24'
  };
}

interface BroadcastViewProps {
  match?: MatchState | null;
  monetization?: MonetizationConfig | null;
  isLoading?: boolean;
  isDemoPreview?: boolean;
  ignoreHoldScreen?: boolean;
  hideAppDownload?: boolean;
  animationsEnabled?: boolean;
  testAudioEnabled?: boolean;
  onOpenLegalPage?: (page: LegalPageType) => void;
  onOpenNews?: () => void;
  onOpenBlog?: () => void;
  onSecretAdminTrigger?: () => void;
  onSwitchToMobile?: () => void;
}

export const BroadcastView: React.FC<BroadcastViewProps> = ({
  match: initialMatch,
  monetization: initialMonetization,
  isLoading: externalIsLoading,
  isDemoPreview = false,
  ignoreHoldScreen = false,
  hideAppDownload = false,
  animationsEnabled: animationsEnabledProp,
  testAudioEnabled = false,
  onOpenLegalPage,
  onOpenNews,
  onOpenBlog,
  onSecretAdminTrigger,
  onSwitchToMobile
}) => {
  const { isDark } = useTheme();
  const { breakingNews, applyContentOverridesToMatch, mergeMonetization } = useContent();
  const hasParentMatch = initialMatch !== undefined;
  const [liveMatch, setLiveMatch] = useState<MatchState | null>(initialMatch || null);
  const [monetization, setMonetization] = useState<MonetizationConfig | null>(initialMonetization || null);
  const [isLiveConnected, setIsLiveConnected] = useState(true);
  const [isLoading, setIsLoading] = useState(externalIsLoading !== undefined ? externalIsLoading : !hasParentMatch);
  const [dismissedSummaryKey, setDismissedSummaryKey] = useState<string | null>(null);
  const [reopenedSummaryKey, setReopenedSummaryKey] = useState<string | null>(null);
  const [isTvAdPlaying, setIsTvAdPlaying] = useState<boolean>(false);
  const [isScorecardDrawerOpen, setIsScorecardDrawerOpen] = useState<boolean>(false);
  const [rightScreenMode, setRightScreenMode] = useState<'live_score' | 'ad_studio'>('live_score');
  const [aiNewsState, setAiNewsState] = useState<AiNewsStudioState | null>(null);
  const aiNewsConfig = aiNewsState?.config || null;
  const secretGestureProps = useSecretAdminGesture(onSecretAdminTrigger, isDemoPreview);

  useEffect(() => {
    if (initialMonetization) {
      setMonetization(initialMonetization);
    }
  }, [initialMonetization]);

  useEffect(() => {
    if (hasParentMatch) {
      setLiveMatch(initialMatch || null);
      if (externalIsLoading === undefined) {
        setIsLoading(false);
      }
    }
  }, [hasParentMatch, initialMatch, externalIsLoading]);

  // Connect directly to centralized live match data source (skipped in Admin Demo Preview)
  useEffect(() => {
    if (isDemoPreview) {
      setIsLiveConnected(true);
      return;
    }

    let eventSource: EventSource | null = null;
    let pollInterval: NodeJS.Timeout | null = null;

    const fetchLatestMatch = async () => {
      try {
        const res = await fetchActiveMatch();
        setLiveMatch(res.data || null);
        setIsLiveConnected(true);
      } catch (err) {
        console.warn('Broadcast live fetch warning:', err);
        setIsLiveConnected(false);
      } finally {
        setIsLoading(false);
      }
    };

    if (!hasParentMatch) {
      fetchLatestMatch();
    }

    if (!initialMonetization) {
      fetchMonetizationConfig().then((cfg) => {
        if (cfg) setMonetization(cfg);
      });
    }

    if (hasParentMatch) {
      return;
    }

    try {
      const sseUrl = buildApiUrl('/api/match/stream');
      eventSource = new EventSource(sseUrl);

      eventSource.onopen = () => {
        setIsLiveConnected(true);
      };

      eventSource.addEventListener('monetization', (event: MessageEvent) => {
        try {
          const parsedConfig = JSON.parse(event.data);
          if (parsedConfig && typeof parsedConfig === 'object') {
            setMonetization(parsedConfig);
          }
        } catch {}
      });

      eventSource.onmessage = (event) => {
        try {
          const parsed = JSON.parse(event.data);
          if (parsed && parsed.matchState !== undefined) {
            setLiveMatch(parsed.matchState || null);
            setIsLiveConnected(true);
            setIsLoading(false);
          }
        } catch (e) {
          console.warn('Broadcast SSE parse warning:', e);
        }
      };

      eventSource.onerror = () => {
        setIsLiveConnected(false);
        if (!pollInterval) {
          pollInterval = setInterval(fetchLatestMatch, 2500);
        }
      };
    } catch {
      pollInterval = setInterval(fetchLatestMatch, 2500);
    }

    return () => {
      if (eventSource) eventSource.close();
      if (pollInterval) clearInterval(pollInterval);
    };
  }, [isDemoPreview, hasParentMatch, initialMonetization]);

  // Keep AI News Studio state synchronized for live/news mode switching & ScrollingNewsTicker
  useEffect(() => {
    if (isDemoPreview) return;
    let mounted = true;
    fetchAiNewsStudioState().then((st) => {
      if (mounted && st) setAiNewsState(st);
    });
    let es: EventSource | null = null;
    try {
      es = new EventSource(buildApiUrl('/api/match/stream?view=broadcast'));
      es.addEventListener('ai_news_studio', (evt) => {
        try {
          const parsed = JSON.parse((evt as MessageEvent).data) as AiNewsStudioState;
          if (mounted && parsed?.config) setAiNewsState(parsed);
        } catch {}
      });
    } catch {}
    return () => {
      mounted = false;
      if (es) {
        try {
          es.close();
        } catch {}
      }
    };
  }, [isDemoPreview]);

  const effectiveLoading = externalIsLoading !== undefined ? externalIsLoading : isLoading;

  const displayMatch = useMemo(
    () => applyContentOverridesToMatch(liveMatch),
    [liveMatch, applyContentOverridesToMatch]
  );

  const effectiveMonetization = useMemo(
    () => mergeMonetization(monetization),
    [monetization, mergeMonetization]
  );

  const effectiveAnimationsEnabled =
    animationsEnabledProp !== undefined
      ? animationsEnabledProp
      : effectiveMonetization?.broadcastSettings?.animationsEnabled ?? true;

  const rawHoldScreen = effectiveMonetization?.broadcastSettings?.holdScreen;
  const rawTvScreen = effectiveMonetization?.broadcastSettings?.tvScreen;

  // Normalize Hold Screen YouTube URLs into standard embed URLs before rendering HoldScreenView
  const holdScreen = useMemo(() => {
    if (!rawHoldScreen) return rawHoldScreen;
    const rawUrls = Array.isArray(rawHoldScreen.videoUrls) ? rawHoldScreen.videoUrls : [];
    const normalizedUrls = rawUrls
      .map((u, idx) => parseYouTubeEmbedUrl(u, `holdScreen.videoUrls[${idx}]`).embedUrl)
      .filter((u): u is string => Boolean(u));
    return {
      ...rawHoldScreen,
      videoUrls: normalizedUrls
    };
  }, [rawHoldScreen]);

  // Normalize TV Screen playlist YouTube/embed URLs into standard embed URLs before rendering TvScreenView
  const tvScreen = useMemo(() => {
    if (!rawTvScreen) return rawTvScreen;
    const rawPlaylist = Array.isArray(rawTvScreen.playlist) ? rawTvScreen.playlist : [];
    const normalizedPlaylist = rawPlaylist
      .map((item) => {
        if (!item || typeof item.url !== 'string') {
          console.warn('[BroadcastView] Skipping malformed TV playlist entry:', item);
          return null;
        }
        const trimmedUrl = item.url.trim();
        if (!trimmedUrl) {
          console.warn('[BroadcastView] Skipping empty TV playlist URL:', { id: item.id, title: item.title });
          return null;
        }
        const isYouTubeCandidate =
          item.mediaType === 'youtube' ||
          /(?:youtube\.com|youtu\.be|youtube-nocookie\.com)/i.test(trimmedUrl);

        if (isYouTubeCandidate) {
          const parsedYt = parseYouTubeEmbedUrl(trimmedUrl, `tvScreen.playlist[${item.id}]`);
          if (!parsedYt.embedUrl) {
            return null;
          }
          return {
            ...item,
            mediaType: 'youtube' as const,
            url: parsedYt.embedUrl
          };
        }

        if (item.mediaType === 'embed' && /^(javascript|vbscript|data):/i.test(trimmedUrl)) {
          console.warn('[BroadcastView] Blocked unsafe embed URL in tvScreen.playlist:', {
            id: item.id,
            url: trimmedUrl
          });
          return null;
        }

        return {
          ...item,
          url: trimmedUrl
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    return {
      ...rawTvScreen,
      playlist: normalizedPlaylist
    };
  }, [rawTvScreen]);

  const tvFullScreenTakeover = Boolean(
    !ignoreHoldScreen && tvScreen?.enabled && tvScreen?.fullScreenTakeover
  );

  const checkBroadcastVideoStatus = useCallback(
    (
      videoElement: HTMLVideoElement | null,
      ctx: {
        itemId?: string;
        title?: string;
        rawUrl: string;
        effectiveSrc: string;
        stage: number;
        playRejectionName?: string;
        playRejectionMessage?: string;
      }
    ) => {
      diagnoseHtmlVideoElement(videoElement, {
        view: 'broadcast',
        ...ctx
      });
    },
    []
  );

  const { scoreAnimKey, activeBallEvent } = useAutoBallAnimation(
    displayMatch,
    effectiveAnimationsEnabled
  );

  const {
    isSoundOn,
    isMuted,
    isCrowdActive,
    adminSoundEnabled,
    effectsVolume,
    crowdVolume,
    prefersReducedMotion,
    femaleVoiceEnabled,
    isVoiceSpeaking,
    toggleViewerSound,
    toggleFemaleVoice,
    setEffectsVolume,
    setCrowdVolume
  } = useCricketAudio({
    mode: isDemoPreview ? 'test' : 'broadcast',
    match: displayMatch,
    activeBallEvent,
    soundSettings: effectiveMonetization?.broadcastSettings?.soundSettings,
    suppressForAdOrHold: Boolean(
      !displayMatch || (!ignoreHoldScreen && (holdScreen?.active || tvFullScreenTakeover || isTvAdPlaying))
    ),
    testAudioEnabled
  });

  const replayOrLiveAnimationsEnabled =
    effectiveAnimationsEnabled || Boolean(activeBallEvent?.isReplay);

  // Evaluation of Finalized Match Result & Winner (must run before early returns)
  const matchResultInfo = useMemo(() => {
    if (!displayMatch) return null;

    const { battingTeam, bowlingTeam } = displayMatch;
    const isFinalized =
      displayMatch.gameState === 'completed' ||
      Boolean(
        displayMatch.statusText &&
          /(won by|win by|won the|beat |defeated|champion|match tied|tied)/i.test(displayMatch.statusText)
      );

    if (!isFinalized) return null;

    const statusLower = (displayMatch.statusText || '').toLowerCase();
    const batTeamNameLower = (battingTeam.name || '').toLowerCase();
    const batTeamCodeLower = (battingTeam.code || '').toLowerCase();
    const batTeamShortLower = (battingTeam.shortName || '').toLowerCase();

    const bowlTeamNameLower = (bowlingTeam.name || '').toLowerCase();
    const bowlTeamCodeLower = (bowlingTeam.code || '').toLowerCase();
    const bowlTeamShortLower = (bowlingTeam.shortName || '').toLowerCase();

    const isTied = statusLower.includes('tied') || statusLower.includes('match tie');

    const batWins =
      !isTied &&
      (statusLower.includes(batTeamNameLower) ||
        (batTeamCodeLower && statusLower.includes(batTeamCodeLower)) ||
        (batTeamShortLower && statusLower.includes(batTeamShortLower)) ||
        Boolean(displayMatch.target && battingTeam.score.runs >= displayMatch.target));

    const bowlWins =
      !isTied &&
      !batWins &&
      (statusLower.includes(bowlTeamNameLower) ||
        (bowlTeamCodeLower && statusLower.includes(bowlTeamCodeLower)) ||
        (bowlTeamShortLower && statusLower.includes(bowlTeamShortLower)) ||
        Boolean(
          displayMatch.currentInnings === 2 &&
            displayMatch.target &&
            battingTeam.score.runs < displayMatch.target &&
            (battingTeam.score.wickets >= 10 || battingTeam.score.overs >= (displayMatch.dlsDetails?.revisedOvers || 20))
        ));

    let winnerTeam: 'batting' | 'bowling' | 'tie' = 'tie';
    if (batWins) winnerTeam = 'batting';
    else if (bowlWins) winnerTeam = 'bowling';
    else if (isTied) winnerTeam = 'tie';
    else {
      if (battingTeam.score.runs > bowlingTeam.score.runs) winnerTeam = 'batting';
      else if (bowlingTeam.score.runs > battingTeam.score.runs) winnerTeam = 'bowling';
    }

    const winningTeamData = winnerTeam === 'batting' ? battingTeam : winnerTeam === 'bowling' ? bowlingTeam : null;

    return {
      isFinalized: true,
      isTied,
      winnerTeam,
      winningTeamData,
      winnerText: displayMatch.statusText || (winnerTeam === 'batting' ? `${battingTeam.name} Won` : `${bowlingTeam.name} Won`)
    };
  }, [displayMatch]);

  if (effectiveLoading && !displayMatch) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-slate-100 dark:bg-[#030712] flex flex-col justify-between text-slate-950 dark:text-white px-4 py-5 sm:px-8 sm:py-6">
        <div
          aria-hidden="true"
          {...secretGestureProps}
          className="fixed top-0 left-0 w-14 h-14 z-30"
        />
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div
            className={`absolute -top-1/3 -left-1/4 w-[140%] h-[90%] rounded-full blur-3xl ${
              effectiveAnimationsEnabled ? 'animate-broadcast-ambient' : 'opacity-60'
            }`}
            style={{
              background: isDark
                ? 'radial-gradient(ellipse at 35% 30%, rgba(56, 189, 248, 0.14) 0%, rgba(15, 23, 42, 0.22) 45%, transparent 72%)'
                : 'radial-gradient(ellipse at 35% 30%, rgba(14, 165, 233, 0.12) 0%, rgba(226, 232, 240, 0.32) 45%, transparent 72%)'
            }}
          />
        </div>
        {!isDemoPreview && (
          <header className="relative z-20 max-w-[1440px] mx-auto w-full flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-300 dark:border-slate-800/80 pb-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 dark:bg-amber-400 animate-pulse shrink-0" />
              <span className="font-score font-black text-sm tracking-wider uppercase text-slate-950 dark:text-white truncate">
                {effectiveMonetization?.siteName || 'Live Cricket HD'}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <ThemeToggleButton variant="broadcast" />
              {!hideAppDownload && (
                <AppDownloadButton
                  variant="compact"
                  config={effectiveMonetization?.broadcastSettings?.appDownload}
                  siteName={effectiveMonetization?.siteName}
                  onOpenMobileApp={onSwitchToMobile}
                />
              )}
              {onSwitchToMobile && (
                <button
                  type="button"
                  onClick={onSwitchToMobile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-200 text-xs font-bold transition-colors shadow-xs"
                >
                  <Smartphone className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>Mobile Mode</span>
                </button>
              )}
            </div>
          </header>
        )}
        <div className="relative z-10 flex-1 flex items-center justify-center">
          <div className="text-center space-y-5 max-w-md bg-white/95 dark:bg-[#0a1329]/90 backdrop-blur-md border border-slate-300 dark:border-slate-700/80 rounded-2xl p-8 shadow-xl dark:shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 dark:bg-slate-900 text-amber-600 dark:text-amber-400 mx-auto flex items-center justify-center border border-amber-300 dark:border-slate-700">
              <Trophy className="w-8 h-8 animate-pulse text-amber-600 dark:text-amber-400" />
            </div>
            <h2 className="text-2xl font-black tracking-tight text-slate-950 dark:text-white">Loading Live Broadcast</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Checking live match broadcast stream and latest scores.
            </p>
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-lg bg-slate-100 dark:bg-slate-900/90 border border-slate-300 dark:border-slate-700 text-sm font-score text-slate-900 dark:text-slate-200">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 dark:bg-amber-400 animate-ping" />
              <span>CONNECTING TO BROADCAST...</span>
            </div>
          </div>
        </div>
        <SiteFooter
          siteName={effectiveMonetization?.siteName || 'Live Cricket HD'}
          subtitle="Broadcast"
          maxWidthClass="max-w-[1440px]"
          showEditorialLinks
          onOpenLegalPage={onOpenLegalPage}
          onOpenNews={onOpenNews}
          onOpenBlog={onOpenBlog}
        />
      </div>
    );
  }

  // Admin-Controlled HOLD SCREEN overrides live scoreboard while background sync continues seamlessly
  if (!tvFullScreenTakeover && !ignoreHoldScreen && holdScreen?.active) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-slate-100 dark:bg-[#030712] flex flex-col justify-between text-slate-950 dark:text-white px-4 pt-5 pb-20 sm:px-8 sm:pt-6 sm:pb-24">
        <div
          aria-hidden="true"
          {...secretGestureProps}
          className="fixed top-0 left-0 w-14 h-14 z-30"
        />
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div
            className={`absolute -top-1/3 -left-1/4 w-[140%] h-[90%] rounded-full blur-3xl ${
              effectiveAnimationsEnabled ? 'animate-broadcast-ambient' : 'opacity-60'
            }`}
            style={{
              background: isDark
                ? 'radial-gradient(ellipse at 35% 30%, rgba(56, 189, 248, 0.14) 0%, rgba(15, 23, 42, 0.22) 45%, transparent 72%)'
                : 'radial-gradient(ellipse at 35% 30%, rgba(14, 165, 233, 0.12) 0%, rgba(226, 232, 240, 0.32) 45%, transparent 72%)'
            }}
          />
        </div>
        {!isDemoPreview && (
          <header className="relative z-20 max-w-[1440px] mx-auto w-full flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-300 dark:border-slate-800/80 pb-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 dark:bg-amber-400 animate-pulse shrink-0" />
              <span className="font-score font-black text-sm tracking-wider uppercase text-slate-950 dark:text-white truncate">
                {effectiveMonetization?.siteName || 'Live Cricket HD'}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <ThemeToggleButton variant="broadcast" />
              {!hideAppDownload && (
                <AppDownloadButton
                  variant="compact"
                  config={effectiveMonetization?.broadcastSettings?.appDownload}
                  siteName={effectiveMonetization?.siteName}
                  onOpenMobileApp={onSwitchToMobile}
                />
              )}
              {onSwitchToMobile && (
                <button
                  type="button"
                  onClick={onSwitchToMobile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-200 text-xs font-bold transition-colors shadow-xs"
                >
                  <Smartphone className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>Mobile Mode</span>
                </button>
              )}
            </div>
          </header>
        )}
        <div className="relative z-10 flex-1 flex items-center justify-center">
          <HoldScreenView
            holdScreen={holdScreen}
            nextMatch={effectiveMonetization?.broadcastSettings?.nextMatch}
            variant="broadcast"
          />
        </div>
        {!isDemoPreview && !hideAppDownload && (
          <>
            <SixProCricketBanner config={effectiveMonetization?.broadcastSettings?.sixProCricket} />
            <AppDownloadButton
              config={effectiveMonetization?.broadcastSettings?.appDownload}
              siteName={effectiveMonetization?.siteName}
              onOpenMobileApp={onSwitchToMobile}
            />
          </>
        )}
        <SiteFooter
          siteName={effectiveMonetization?.siteName || 'Live Cricket HD'}
          subtitle="Broadcast"
          maxWidthClass="max-w-[1440px]"
          showEditorialLinks
          onOpenLegalPage={onOpenLegalPage}
          onOpenNews={onOpenNews}
          onOpenBlog={onOpenBlog}
        />
      </div>
    );
  }

  const hasLiveCricketMatch = Boolean(displayMatch && displayMatch.gameState !== 'scheduled');
  const aiNewsAutoSwitch = Boolean(
    (aiNewsConfig?.enabled ?? false) && (aiNewsConfig?.autoSwitchOnNoMatch ?? true)
  );
  const hasManualTvPlaylist = Boolean(
    tvScreen?.enabled && !tvScreen?.playbackStopped && (tvScreen?.playlist?.length || 0) > 0
  );

  if (
    !displayMatch ||
    (!hasLiveCricketMatch && aiNewsAutoSwitch && !hasManualTvPlaylist && !isDemoPreview) ||
    tvFullScreenTakeover
  ) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-slate-100 dark:bg-[#030712] flex flex-col justify-between text-slate-950 dark:text-white px-4 pt-4 pb-20 sm:px-6 sm:pt-5 sm:pb-24">
        <div
          aria-hidden="true"
          {...secretGestureProps}
          className="fixed top-0 left-0 w-14 h-14 z-30"
        />
        <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
          <div
            className={`absolute -top-1/3 -left-1/4 w-[140%] h-[90%] rounded-full blur-3xl ${
              effectiveAnimationsEnabled ? 'animate-broadcast-ambient' : 'opacity-60'
            }`}
            style={{
              background: isDark
                ? 'radial-gradient(ellipse at 35% 30%, rgba(16, 185, 129, 0.14) 0%, rgba(15, 23, 42, 0.22) 45%, transparent 72%)'
                : 'radial-gradient(ellipse at 35% 30%, rgba(14, 165, 233, 0.12) 0%, rgba(226, 232, 240, 0.32) 45%, transparent 72%)'
            }}
          />
        </div>
        {!isDemoPreview && (
          <header className="relative z-20 max-w-[1520px] mx-auto w-full flex flex-wrap items-center justify-between gap-2.5 border-b border-slate-300 dark:border-slate-800/80 pb-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 dark:bg-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.85)] shrink-0" />
              <span className="font-score font-black text-sm tracking-wider uppercase text-slate-950 dark:text-white truncate">
                {effectiveMonetization?.siteName || 'Live Cricket HD'}
              </span>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <ThemeToggleButton variant="broadcast" />
              {!hideAppDownload && (
                <AppDownloadButton
                  variant="compact"
                  config={effectiveMonetization?.broadcastSettings?.appDownload}
                  siteName={effectiveMonetization?.siteName}
                  onOpenMobileApp={onSwitchToMobile}
                />
              )}
              {onSwitchToMobile && (
                <button
                  type="button"
                  onClick={onSwitchToMobile}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-900/90 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-900 dark:text-slate-200 text-xs font-bold transition-colors shadow-xs"
                >
                  <Smartphone className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  <span>Mobile Mode</span>
                </button>
              )}
              <a
                href="?page=news"
                onClick={(e) => {
                  if (onOpenNews) {
                    e.preventDefault();
                    onOpenNews();
                  }
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-900/80 hover:text-amber-700 dark:hover:text-amber-300 text-slate-900 dark:text-slate-200 text-xs font-bold transition-colors shadow-xs"
              >
                <Newspaper className="w-3.5 h-3.5" />
                <span>News</span>
              </a>
              <a
                href="?page=blog"
                onClick={(e) => {
                  if (onOpenBlog) {
                    e.preventDefault();
                    onOpenBlog();
                  }
                }}
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700/80 bg-white dark:bg-slate-900/80 hover:text-amber-700 dark:hover:text-amber-300 text-slate-900 dark:text-slate-200 text-xs font-bold transition-colors shadow-xs"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Blog</span>
              </a>
            </div>
          </header>
        )}
        <div className="relative z-10 flex-1 flex flex-col justify-center py-1.5 gap-2">
          {tvFullScreenTakeover ? (
            <TvScreenView
              tvScreen={tvScreen}
              nextMatch={effectiveMonetization?.broadcastSettings?.nextMatch}
              variant="broadcast"
              hasLiveMatch={hasLiveCricketMatch}
              onVideoPlaybackError={checkBroadcastVideoStatus}
            />
          ) : (
            <div className="w-full max-w-[1520px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch lg:items-center">
              <div className="lg:col-span-7 flex">
                <div className="w-full bg-white/95 dark:bg-[#0a1329]/90 backdrop-blur-md border border-slate-300 dark:border-slate-700/80 rounded-2xl p-1.5 shadow-md dark:shadow-xl flex flex-col">
                  <TvScreenView
                    tvScreen={tvScreen}
                    nextMatch={effectiveMonetization?.broadcastSettings?.nextMatch}
                    variant="broadcast"
                    embedded
                    compactDual
                    hasLiveMatch={hasLiveCricketMatch}
                    onVideoPlaybackError={checkBroadcastVideoStatus}
                  />
                </div>
              </div>
              <div className="lg:col-span-5 flex">
                <AiNewsStudioTV
                  compact
                  nextMatch={effectiveMonetization?.broadcastSettings?.nextMatch}
                />
              </div>
            </div>
          )}
          <div className="w-full shrink-0">
            <ScrollingNewsTicker studioState={aiNewsState} onOpenNews={onOpenNews} />
          </div>
        </div>
        {!isDemoPreview && !hideAppDownload && (
          <>
            <SixProCricketBanner config={effectiveMonetization?.broadcastSettings?.sixProCricket} />
            <AppDownloadButton
              config={effectiveMonetization?.broadcastSettings?.appDownload}
              siteName={effectiveMonetization?.siteName}
              onOpenMobileApp={onSwitchToMobile}
              className="!bottom-16 sm:!bottom-[72px]"
            />
          </>
        )}
        <SiteFooter
          siteName={effectiveMonetization?.siteName || 'Live Cricket HD'}
          subtitle="Broadcast"
          maxWidthClass="max-w-[1440px]"
          showEditorialLinks
          onOpenLegalPage={onOpenLegalPage}
          onOpenNews={onOpenNews}
          onOpenBlog={onOpenBlog}
        />
      </div>
    );
  }

  const { battingTeam, bowlingTeam } = displayMatch;
  const hasDls =
    (displayMatch.statusText && displayMatch.statusText.toUpperCase().includes('DLS')) ||
    (displayMatch.title && displayMatch.title.toUpperCase().includes('DLS'));

  // Ads ONLY show when Admin explicitly enables them in Monetization panel
  const adsEnabled = Boolean(effectiveMonetization?.adsEnabled);
  const sponsorEnabled = Boolean(
    effectiveMonetization?.sponsor?.enabled &&
      (effectiveMonetization.sponsor.logoUrl ||
        effectiveMonetization.sponsor.imageUrl ||
        effectiveMonetization.sponsor.linkUrl ||
        effectiveMonetization.sponsor.name?.trim())
  );
  const canFitSingleScreen = !adsEnabled && !sponsorEnabled && !matchResultInfo;
  const teamTheme = getTeamVisualTheme(
    battingTeam.code || battingTeam.shortName,
    battingTeam.name,
    battingTeam.primaryColor,
    battingTeam.secondaryColor
  );
  const bowlingTheme = getTeamVisualTheme(
    bowlingTeam.code || bowlingTeam.shortName,
    bowlingTeam.name,
    bowlingTeam.primaryColor,
    bowlingTeam.secondaryColor
  );

  const summaryPhase = detectSummaryPhase(displayMatch);
  const summaryPhaseKey =
    summaryPhase && displayMatch
      ? `${displayMatch.matchId}_${summaryPhase}_${displayMatch.currentInnings}`
      : null;
  const isSummaryModalOpen = Boolean(
    summaryPhase &&
      summaryPhaseKey &&
      (reopenedSummaryKey === summaryPhaseKey || dismissedSummaryKey !== summaryPhaseKey)
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-100 dark:bg-[#030712] text-slate-950 dark:text-white px-3 pt-1.5 pb-20 sm:px-5 sm:pt-2 sm:pb-24 lg:px-6 lg:pt-1.5 lg:pb-20 flex flex-col justify-between select-none">
      {/* Hidden Top-Left Secret Admin Gesture Hotspot (Long-Press / 5x Tap) */}
      <div
        aria-hidden="true"
        {...secretGestureProps}
        className="fixed top-0 left-0 w-14 h-14 z-30"
      />
      {/* Subtle OBS-Safe Slow Ambient Navy Gradient Glow */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div
          className={`absolute -top-1/3 -left-1/4 w-[145%] h-[92%] rounded-full blur-3xl ${
            effectiveAnimationsEnabled ? 'animate-broadcast-ambient' : 'opacity-60'
          }`}
          style={{
            background: isDark
              ? `radial-gradient(ellipse at 32% 28%, ${teamTheme.ambientGlowRgba} 0%, rgba(15, 23, 42, 0.28) 46%, transparent 74%)`
              : `radial-gradient(ellipse at 32% 28%, ${teamTheme.ambientGlowRgba} 0%, rgba(226, 232, 240, 0.35) 46%, transparent 74%)`
          }}
        />
      </div>

      {/* Auto Ball Animation Overlay (Diffs live updates automatically; respects Admin Ball Animation switch & manual highlight replays) */}
      <AutoBallAnimationOverlay
        event={activeBallEvent}
        enabled={replayOrLiveAnimationsEnabled}
        variant="broadcast"
        edgeFlashOnly={rightScreenMode === 'live_score'}
      />

      {/* Match / Innings Summary Modal Overlay */}
      {summaryPhase && (
        <MatchSummaryModal
          match={displayMatch}
          phase={summaryPhase}
          isOpen={isSummaryModalOpen}
          onClose={() => {
            setReopenedSummaryKey(null);
            setDismissedSummaryKey(summaryPhaseKey);
          }}
        />
      )}

      {/* Optional Admin Global Announcement Banner */}
      {effectiveMonetization?.broadcastSettings?.announcement?.enabled &&
        effectiveMonetization.broadcastSettings.announcement.text?.trim() && (
          <div className="relative z-10 max-w-[1520px] mx-auto w-full pt-1 shrink-0">
            {effectiveMonetization.broadcastSettings.announcement.linkUrl?.trim() ? (
              <a
                href={effectiveMonetization.broadcastSettings.announcement.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="block rounded-xl border border-amber-400 dark:border-amber-400/45 bg-gradient-to-r from-amber-50 via-white to-sky-50 dark:from-amber-500/15 dark:via-slate-900/95 dark:to-sky-500/15 px-4 py-1.5 text-center text-xs sm:text-sm font-bold text-amber-950 dark:text-amber-100 hover:border-amber-500 dark:hover:border-amber-300/80 transition-colors shadow-xs"
              >
                <span className="text-amber-700 dark:text-amber-300 uppercase tracking-wider mr-2 font-score text-[11px]">
                  Notice
                </span>
                <span>{effectiveMonetization.broadcastSettings.announcement.text}</span>
              </a>
            ) : (
              <div className="rounded-xl border border-amber-400 dark:border-amber-400/45 bg-gradient-to-r from-amber-50 via-white to-sky-50 dark:from-amber-500/15 dark:via-slate-900/95 dark:to-sky-500/15 px-4 py-1.5 text-center text-xs sm:text-sm font-bold text-amber-950 dark:text-amber-100 shadow-xs">
                <span className="text-amber-700 dark:text-amber-300 uppercase tracking-wider mr-2 font-score text-[11px]">
                  Notice
                </span>
                <span>{effectiveMonetization.broadcastSettings.announcement.text}</span>
              </div>
            )}
          </div>
        )}

      {/* Optional Top Ad Slot (Hidden unless Admin turns Ads ON) */}
      {adsEnabled && (
        <div className="relative z-10 pt-2 shrink-0">
          <AdSlot
            placement="top"
            adsEnabled={adsEnabled}
            publisherId={effectiveMonetization?.adsensePublisherId}
            slotConfig={effectiveMonetization?.slots?.topBanner}
            adTestMode={effectiveMonetization?.adsenseTestMode}
            hidePlaceholder={effectiveMonetization?.adsenseHidePlaceholders}
          />
        </div>
      )}

      {/* Main Broadcast Stage: Colorful HD LIVE CRICKET Header -> Dual Stage (YouTube | HD Live Score) -> Headlines -> Audio & News */}
      <main className="relative z-10 max-w-[1520px] mx-auto w-full flex-1 flex flex-col justify-start gap-2 py-1 min-h-0">
        {/* TOP COLORFUL HD BROADCAST HEADER BANNER */}
        <header className="relative overflow-hidden rounded-2xl border-2 border-cyan-400/50 dark:border-cyan-400/40 bg-gradient-to-r from-[#071535] via-[#0c1e4a] to-[#081738] px-3.5 py-2 sm:px-5 sm:py-2 shadow-[0_14px_38px_rgba(2,6,23,0.45)] flex flex-wrap items-center justify-between gap-2.5">
          {/* Colorful Spectrum Top Accent Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-emerald-400 via-cyan-400 via-amber-400 to-rose-500"
          />
          {effectiveAnimationsEnabled && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-hd-sweep"
            />
          )}

          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-600 text-white font-score text-[11px] font-black uppercase tracking-wider shadow-[0_0_16px_rgba(225,29,72,0.85)] shrink-0">
              <span
                className={`w-2 h-2 rounded-full bg-white ${
                  displayMatch.gameState === 'live' ? 'animate-live-dot' : ''
                }`}
              />
              {displayMatch.gameState === 'live' ? 'LIVE' : 'HD'}
            </span>

            <h1 className="font-score text-lg sm:text-2xl lg:text-[1.75rem] font-black tracking-[0.14em] uppercase leading-none bg-gradient-to-r from-emerald-300 via-cyan-300 via-amber-300 to-rose-400 bg-clip-text text-transparent drop-shadow-[0_2px_12px_rgba(56,189,248,0.35)] truncate">
              HD LIVE CRICKET
            </h1>

            {hasDls && (
              <span className="hidden md:inline-block px-2 py-0.5 rounded bg-white/10 border border-white/25 text-amber-300 text-xs font-score font-bold uppercase">
                DLS {displayMatch.target}
              </span>
            )}
          </div>

          <div className="relative z-10 flex items-center gap-2 flex-wrap">
            {summaryPhase && summaryPhaseKey && (
              <button
                type="button"
                onClick={() => setReopenedSummaryKey(summaryPhaseKey)}
                className="px-3 py-1.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/60 text-amber-200 text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
              >
                <Trophy className="w-3.5 h-3.5 text-amber-300" />
                <span>{summaryPhase === 'match_completed' ? 'Match Summary' : 'Innings Summary'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setIsScorecardDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/50 text-xs font-bold text-cyan-100 transition-colors whitespace-nowrap"
            >
              <ClipboardList className="w-3.5 h-3.5 text-cyan-300" />
              <span>Full Card</span>
            </button>
            {!isDemoPreview && (
              <>
                {!hideAppDownload && (
                  <AppDownloadButton
                    variant="compact"
                    config={effectiveMonetization?.broadcastSettings?.appDownload}
                    siteName={effectiveMonetization?.siteName}
                    onOpenMobileApp={onSwitchToMobile}
                  />
                )}
                <ThemeToggleButton variant="broadcast" />
                {onSwitchToMobile && (
                  <button
                    type="button"
                    onClick={onSwitchToMobile}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors whitespace-nowrap"
                  >
                    <Smartphone className="w-3.5 h-3.5 text-sky-300" />
                    <span className="hidden sm:inline">Mobile</span>
                  </button>
                )}
              </>
            )}
          </div>
        </header>

        {/* Winner Celebration Banner (Only when match result is finalized) */}
        {matchResultInfo && (
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-50 via-white to-amber-50 dark:bg-none dark:bg-[#0a1329]/95 border-2 border-amber-500 dark:border-amber-400 p-5 sm:p-6 shadow-xl dark:shadow-2xl dark:shadow-amber-500/15 text-center">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/10 to-transparent animate-shimmer pointer-events-none" />
            <div className="absolute top-3 left-4 text-amber-600 dark:text-amber-400 animate-float-sparkle pointer-events-none">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="absolute top-3 right-4 text-amber-500 dark:text-amber-300 animate-float-sparkle pointer-events-none">
              <PartyPopper className="w-5 h-5" />
            </div>
            <div className="relative z-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              {matchResultInfo.winningTeamData && (
                <div className="relative">
                  <TeamFlag
                    teamName={matchResultInfo.winningTeamData.name}
                    teamCode={matchResultInfo.winningTeamData.code}
                    logoUrl={matchResultInfo.winningTeamData.logoUrl}
                    size="lg"
                    shape="rect"
                    animateWave={effectiveAnimationsEnabled}
                    className="border-2 border-amber-500 dark:border-amber-400 shadow-lg"
                  />
                  <div className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center border border-slate-950">
                    <Crown className="w-3.5 h-3.5 fill-slate-950" />
                  </div>
                </div>
              )}
              <div className="text-center sm:text-left">
                <div className="inline-flex items-center gap-1.5 text-sm font-black text-amber-700 dark:text-amber-300 uppercase tracking-widest">
                  <Award className="w-4 h-4" />
                  <span>OFFICIAL MATCH WINNER</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-950 dark:text-white uppercase tracking-tight">
                  {matchResultInfo.winningTeamData?.name || matchResultInfo.winnerText}
                </h2>
                <p className="text-sm sm:text-base font-semibold text-amber-800 dark:text-amber-300">{matchResultInfo.winnerText}</p>
              </div>
            </div>
          </div>
        )}

        {/* DUAL STAGE + LIVE SCROLLING HEADLINE DIRECTLY UNDER SCREEN */}
        <div className="w-full max-w-[1520px] mx-auto flex flex-col gap-1.5">
          <section className="w-full grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
            <div className="lg:col-span-7 flex flex-col">
              {(!ignoreHoldScreen && tvScreen?.enabled) || displayMatch.gameState === 'scheduled' ? (
                <div className="w-full flex-1 bg-white/95 dark:bg-[#0a1329]/90 backdrop-blur-md border border-slate-300 dark:border-slate-700/80 rounded-2xl p-1.5 shadow-md dark:shadow-xl flex flex-col justify-between">
                  <TvScreenView
                    tvScreen={tvScreen}
                    nextMatch={effectiveMonetization?.broadcastSettings?.nextMatch}
                    variant="broadcast"
                    embedded
                    compactDual
                    hasLiveMatch={displayMatch.gameState !== 'scheduled'}
                    onAdPlaybackChange={setIsTvAdPlaying}
                    onVideoPlaybackError={checkBroadcastVideoStatus}
                  />
                </div>
              ) : (() => {
                const iframeCfg = effectiveMonetization?.broadcastSettings?.liveScoreIframe ?? {
                  enabled: false,
                  url: ''
                };
                const extractedIframeUrl = iframeCfg?.url
                  ? extractIframeSrcIfHtml(iframeCfg.url).trim()
                  : '';
                const isLegacyReplacedUrl =
                  /broadcast-cricket-scoreboard-obs-studio-controlle\.ai\.studio|ais-pre-fyurhoyekngsdc47w22emx/i.test(
                    extractedIframeUrl
                  );
                const safeLiveScoreIframeUrl =
                  iframeCfg?.enabled &&
                  extractedIframeUrl &&
                  !isLegacyReplacedUrl &&
                  (/^(https?:\/\/|\/)/i.test(extractedIframeUrl) &&
                    !/^(javascript|vbscript|data):/i.test(extractedIframeUrl))
                    ? extractedIframeUrl
                    : '';

                if (safeLiveScoreIframeUrl) {
                  return (
                    <div className="relative w-full h-full min-h-[450px] rounded-2xl overflow-hidden border-2 border-cyan-400/50 dark:border-cyan-400/45 bg-[#040b1d] text-white shadow-[0_18px_50px_rgba(2,6,23,0.72)] flex flex-col">
                      <div className="relative z-20 flex items-center justify-between gap-2 px-3 py-1.5 bg-gradient-to-r from-[#071535] via-[#0c1e4a] to-[#081738] border-b border-cyan-400/30 shrink-0">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-rose-600 text-white font-score text-[10px] font-black uppercase tracking-wider shrink-0">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-live-dot" />
                            LIVE
                          </span>
                          <span className="font-score text-[11px] font-black uppercase tracking-[0.08em] text-cyan-200 truncate">
                            LIVE SCOREBOARD
                          </span>
                        </div>
                      </div>
                      <iframe
                        src={safeLiveScoreIframeUrl}
                        title="Live Cricket Score Screen"
                        className="w-full flex-1 min-h-[415px] border-0 bg-[#030712]"
                        allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
                        allowFullScreen
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  );
                }

                return (
                  <LiveAnimatedMatchCard
                    match={displayMatch}
                    activeBallEvent={activeBallEvent}
                    animationsEnabled={replayOrLiveAnimationsEnabled}
                    battingColor={teamTheme.accentHex}
                    bowlingColor={bowlingTheme.accentHex}
                    compact={canFitSingleScreen}
                    compactDual={true}
                    topTv={true}
                    isVoiceSpeaking={isVoiceSpeaking}
                    winProbabilityEnabled={
                      effectiveMonetization?.broadcastSettings?.winProbabilityEnabled ?? true
                    }
                    winProbabilityOverride={
                      effectiveMonetization?.broadcastSettings?.winProbabilityOverride
                    }
                  />
                );
              })()}
            </div>

            <div className="lg:col-span-5 flex flex-col">
              {rightScreenMode === 'live_score' ? (
                <LiveScoreAdvertisementBoard
                  match={displayMatch}
                  activeBallEvent={activeBallEvent}
                  animationsEnabled={replayOrLiveAnimationsEnabled}
                  scoreAnimKey={scoreAnimKey}
                  battingAccentHex={teamTheme.accentHex}
                  bowlingAccentHex={bowlingTheme.accentHex}
                  onSwitchToAdStudio={() => setRightScreenMode('ad_studio')}
                  adStudioLabel={aiNewsConfig?.sponsorAdEnabled ? 'SPONSOR AD' : 'AI NEWS'}
                  winProbabilityEnabled={
                    effectiveMonetization?.broadcastSettings?.winProbabilityEnabled ?? true
                  }
                  winProbabilityOverride={
                    effectiveMonetization?.broadcastSettings?.winProbabilityOverride
                  }
                />
              ) : (
                <div className="relative flex-1 flex flex-col">
                  <button
                    type="button"
                    onClick={() => setRightScreenMode('live_score')}
                    className="absolute top-2 right-2 z-30 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-score text-[10px] font-black uppercase tracking-wider shadow-lg transition-colors"
                  >
                    <Tv className="w-3 h-3" />
                    <span>LIVE SCORE</span>
                  </button>
                  <AiNewsStudioTV
                    compact
                    nextMatch={effectiveMonetization?.broadcastSettings?.nextMatch}
                  />
                </div>
              )}
            </div>
          </section>

          {/* DIRECTLY UNDER SCREENS: Live Scrolling News Headlines */}
          <ScrollingNewsTicker
            studioState={aiNewsState}
            onOpenNews={onOpenNews}
            forceShowInPreview={isDemoPreview}
          />
        </div>

        {/* Audio & Female Commentary Voice Bar */}
        {!isDemoPreview && (
          <section
            aria-label="Broadcast Audio and Commentary Voice Bar"
            className="bg-white/95 dark:bg-[#0a1329]/92 backdrop-blur-md border border-slate-300 dark:border-slate-700/80 rounded-2xl px-3.5 py-2 shadow-sm dark:shadow-lg flex flex-wrap items-center justify-between gap-2"
          >
            <div
              role="group"
              aria-label="Broadcast and OBS Audio Controls"
              className="flex flex-wrap items-center gap-2.5 sm:gap-3"
            >
              <button
                type="button"
                onClick={toggleViewerSound}
                aria-pressed={!isMuted}
                aria-label={isMuted ? 'Unmute broadcast sound' : 'Mute broadcast sound'}
                title={
                  !adminSoundEnabled
                    ? 'Audio disabled by Studio Admin'
                    : isSoundOn
                    ? 'Audio ON (Synced with OBS — Click to Mute)'
                    : 'Audio Muted (Click to Unmute)'
                }
                className={`inline-flex items-center gap-1.5 font-sans text-xs font-bold px-2.5 py-1 rounded-lg border transition-colors ${
                  isSoundOn
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 border-emerald-300 dark:border-emerald-500/40 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/25'
                    : 'bg-slate-100 dark:bg-slate-800/85 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {isSoundOn ? (
                  <Volume2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <VolumeX className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                )}
                <span>{isMuted ? 'Muted' : 'Audio ON'}</span>
              </button>

              <AudioSoundWave
                isSoundOn={isSoundOn}
                isCrowdActive={isCrowdActive}
                crowdVolume={crowdVolume}
                reducedMotion={prefersReducedMotion}
              />

              <span className="h-4 w-px bg-slate-300 dark:bg-slate-700/80 hidden sm:inline-block" aria-hidden="true" />

              <label className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span className="text-sky-700 dark:text-sky-300">Effects</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={effectsVolume}
                  onChange={(e) => setEffectsVolume(Number(e.target.value))}
                  aria-label="Match event sound effects volume"
                  className="w-14 sm:w-16 h-1.5 accent-sky-600 dark:accent-sky-400 cursor-pointer"
                />
                <span className="font-score text-[11px] text-slate-600 dark:text-slate-400 w-8 text-right tabular-nums">
                  {effectsVolume}%
                </span>
              </label>

              <label className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-slate-700 dark:text-slate-300">
                <span className="text-emerald-700 dark:text-emerald-300">Crowd</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={crowdVolume}
                  onChange={(e) => setCrowdVolume(Number(e.target.value))}
                  aria-label="Crowd ambience volume"
                  className="w-14 sm:w-16 h-1.5 accent-emerald-600 dark:accent-emerald-400 cursor-pointer"
                />
                <span className="font-score text-[11px] text-slate-600 dark:text-slate-400 w-8 text-right tabular-nums">
                  {crowdVolume}%
                </span>
              </label>
            </div>

            <button
              type="button"
              onClick={toggleFemaleVoice}
              aria-pressed={femaleVoiceEnabled}
              title={femaleVoiceEnabled ? 'Female Commentary Voice ON' : 'Female Commentary Voice OFF'}
              className={`inline-flex items-center gap-1.5 font-sans text-xs font-bold px-3 py-1 rounded-lg border transition-colors ${
                femaleVoiceEnabled
                  ? isVoiceSpeaking
                    ? 'bg-amber-100 dark:bg-amber-500/20 border-amber-400 dark:border-amber-400/70 text-amber-900 dark:text-amber-200 animate-pulse'
                    : 'bg-sky-50 dark:bg-sky-500/15 border-sky-300 dark:border-sky-400/50 text-sky-900 dark:text-sky-200 hover:bg-sky-100 dark:hover:bg-sky-500/25'
                  : 'bg-slate-100 dark:bg-slate-800/80 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-400 hover:text-slate-950 dark:hover:text-slate-200'
              }`}
            >
              {femaleVoiceEnabled ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
              <span>Voice {femaleVoiceEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </section>
        )}


        {/* Optional In-Content Ad Slot (Hidden unless Admin turns Ads ON) */}
        {adsEnabled && (
          <AdSlot
            placement="in-content"
            adsEnabled={adsEnabled}
            publisherId={effectiveMonetization?.adsensePublisherId}
            slotConfig={effectiveMonetization?.slots?.inContent}
            adTestMode={effectiveMonetization?.adsenseTestMode}
            hidePlaceholder={effectiveMonetization?.adsenseHidePlaceholders}
          />
        )}

        {/* Optional Admin-Configured Sponsor Banner */}
        {sponsorEnabled && <SponsorBanner sponsor={effectiveMonetization?.sponsor} />}

        {/* Cricket News & Player Updates Section (Managed in Admin Panel -> News) */}
        <BroadcastCricketNewsSection onOpenNews={onOpenNews} isDemoPreview={isDemoPreview} />

        {/* Optional Footer Ad Slot (Hidden unless Admin turns Ads ON) */}
        {adsEnabled && (
          <AdSlot
            placement="footer"
            adsEnabled={adsEnabled}
            publisherId={effectiveMonetization?.adsensePublisherId}
            slotConfig={effectiveMonetization?.slots?.footerBanner}
            adTestMode={effectiveMonetization?.adsenseTestMode}
            hidePlaceholder={effectiveMonetization?.adsenseHidePlaceholders}
          />
        )}
      </main>


      {/* Official SIX PRO 3D CRICKET Android APK Download Banner */}
      {!isDemoPreview && !hideAppDownload && (
        <SixProCricketBanner config={effectiveMonetization?.broadcastSettings?.sixProCricket} />
      )}

      {/* Compact Android App Download Button (Hidden inside App, Admin & OBS Overlay) */}
      {!isDemoPreview && !hideAppDownload && (
        <AppDownloadButton
          config={effectiveMonetization?.broadcastSettings?.appDownload}
          siteName={effectiveMonetization?.siteName}
          onOpenMobileApp={onSwitchToMobile}
          className="!bottom-16 sm:!bottom-[72px]"
        />
      )}

      {/* Slim Footer Broadcast Bar, Social Sharing, News/Blog & Legal Links */}
      <SiteFooter
        siteName={effectiveMonetization?.siteName || 'Live Cricket HD'}
        subtitle="Broadcast"
        maxWidthClass="max-w-[1520px]"
        showEditorialLinks
        onOpenLegalPage={onOpenLegalPage}
        onOpenNews={onOpenNews}
        onOpenBlog={onOpenBlog}
        leftSlot={
          <>
            <span className="text-slate-900 dark:text-slate-200 font-semibold">
              {effectiveMonetization?.siteName || 'Live Cricket HD'} Broadcast
            </span>
            <span className="hidden sm:inline text-slate-400 dark:text-slate-600">•</span>
            <span className="font-score text-slate-600 dark:text-slate-400">
              MATCH #{displayMatch.matchId || 'LIVE'}
            </span>
          </>
        }
        centerSlot={<SocialShareBar match={displayMatch} />}
      />

      {/* Expandable Full Scorecard & Playing XI Slide-Over Drawer */}
      <BroadcastScorecardDrawer
        match={displayMatch}
        isOpen={isScorecardDrawerOpen}
        onClose={() => setIsScorecardDrawerOpen(false)}
      />
    </div>
  );
};
