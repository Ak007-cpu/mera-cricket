import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';

declare global {
  interface Window {
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
    __ytApiLoadingPromise?: Promise<any>;
  }
}

export interface YouTubeTarget {
  kind: 'video' | 'playlist';
  videoId: string | null;
  playlistId: string | null;
  canonicalUrl: string;
}

export function extractIframeSrcIfHtml(rawUrl: string): string {
  const input = (rawUrl || '').trim();
  if (!input) return '';
  if (/<iframe\b/i.test(input)) {
    const match = input.match(/<iframe\b[^>]*\bsrc\s*=\s*(['"])(.*?)\1/i);
    if (match?.[2]) {
      return match[2].trim();
    }
  }
  return input;
}

export function extractYouTubePlaylistId(rawUrl: string): string | null {
  const input = extractIframeSrcIfHtml(rawUrl);
  if (!input) return null;

  // Bare YouTube playlist ID (starts with PL, UU, FL, RD, OLAK5uy_)
  if (/^(?:PL|UU|FL|RD|OLAK5uy_)[a-zA-Z0-9_-]{10,}$/.test(input)) {
    return input;
  }

  const embeddedUrlMatch = input.match(/https?:\/\/[^\s"'<>]+/i);
  const candidate = embeddedUrlMatch ? embeddedUrlMatch[0].replace(/[),.;!?]+$/, '') : input;

  try {
    const normalized = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`;
    const url = new URL(normalized);
    const host = url.hostname.replace(/^(www\.|m\.|music\.)/i, '').toLowerCase();

    if (
      host === 'youtu.be' ||
      host === 'youtube.com' ||
      host.endsWith('.youtube.com') ||
      host === 'youtube-nocookie.com' ||
      host.endsWith('.youtube-nocookie.com')
    ) {
      const listParam = url.searchParams.get('list');
      if (listParam && /^[a-zA-Z0-9_-]{10,}$/.test(listParam)) {
        return listParam;
      }
      const uParam = url.searchParams.get('u');
      if (uParam) {
        const nestedMatch = decodeURIComponent(uParam).match(/[?&]list=([a-zA-Z0-9_-]{10,})/);
        if (nestedMatch?.[1]) return nestedMatch[1];
      }
    }
  } catch {
    if (/(?:youtube\.com|youtu\.be|youtube-nocookie\.com)/i.test(candidate)) {
      const match = candidate.match(/[?&]list=([a-zA-Z0-9_-]{10,})/);
      if (match?.[1]) return match[1];
    }
  }

  return null;
}

export function extractYouTubeVideoId(rawUrl: string): string | null {
  const input = extractIframeSrcIfHtml(rawUrl);
  if (!input) return null;

  // Bare 11-character YouTube ID (exclude reserved "videoseries" keyword)
  if (/^[a-zA-Z0-9_-]{11}$/.test(input) && input.toLowerCase() !== 'videoseries') {
    return input;
  }

  // Extract first http(s) URL if user pasted mobile share text like "Watch Live https://youtu.be/..."
  const embeddedUrlMatch = input.match(/https?:\/\/[^\s"'<>]+/i);
  const candidate = embeddedUrlMatch ? embeddedUrlMatch[0].replace(/[),.;!?]+$/, '') : input;

  try {
    const normalized = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`;
    const url = new URL(normalized);
    const host = url.hostname.replace(/^(www\.|m\.|music\.)/i, '').toLowerCase();

    if (host === 'youtu.be') {
      const parts = url.pathname.split('/').filter(Boolean);
      const id = parts[0] === 'shorts' || parts[0] === 'live' ? parts[1] : parts[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) && id.toLowerCase() !== 'videoseries'
        ? id
        : null;
    }

    if (
      host === 'youtube.com' ||
      host.endsWith('.youtube.com') ||
      host === 'youtube-nocookie.com' ||
      host.endsWith('.youtube-nocookie.com')
    ) {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam) && vParam.toLowerCase() !== 'videoseries') {
        return vParam;
      }
      // Handle attribution_link ?u=/watch?v=...
      const uParam = url.searchParams.get('u');
      if (uParam) {
        const nestedMatch = decodeURIComponent(uParam).match(
          /(?:v=|\/shorts\/|\/live\/|\/embed\/)([a-zA-Z0-9_-]{11})/
        );
        if (nestedMatch?.[1] && nestedMatch[1].toLowerCase() !== 'videoseries') {
          return nestedMatch[1];
        }
      }
      const parts = url.pathname.split('/').filter(Boolean);
      const markerIdx = parts.findIndex((p) =>
        ['embed', 'shorts', 'live', 'v'].includes(p.toLowerCase())
      );
      const nextPart = markerIdx >= 0 ? parts[markerIdx + 1] : undefined;
      if (
        nextPart &&
        /^[a-zA-Z0-9_-]{11}$/.test(nextPart) &&
        nextPart.toLowerCase() !== 'videoseries'
      ) {
        return nextPart;
      }
    }
  } catch {
    // Regex fallback
    const match = candidate.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/|\/v\/)([a-zA-Z0-9_-]{11})/);
    if (match?.[1] && match[1].toLowerCase() !== 'videoseries') return match[1];
  }

  return null;
}

export function parseYouTubeTarget(rawUrl: string): YouTubeTarget | null {
  const playlistId = extractYouTubePlaylistId(rawUrl);
  const videoId = extractYouTubeVideoId(rawUrl);

  if (playlistId) {
    return {
      kind: 'playlist',
      videoId,
      playlistId,
      canonicalUrl: videoId
        ? `https://www.youtube.com/watch?v=${videoId}&list=${playlistId}`
        : `https://www.youtube.com/playlist?list=${playlistId}`
    };
  }

  if (videoId) {
    return {
      kind: 'video',
      videoId,
      playlistId: null,
      canonicalUrl: `https://www.youtube.com/watch?v=${videoId}`
    };
  }

  return null;
}

export function isYouTubeChannelLiveUrl(rawUrl: string): boolean {
  const input = extractIframeSrcIfHtml(rawUrl);
  return /(?:youtube\.com\/(?:@[^/\s]+|c\/[^/\s]+|channel\/[^/\s]+|user\/[^/\s]+)\/live)\b/i.test(input);
}

function loadYouTubeIframeApi(): Promise<any> {
  if (typeof window === 'undefined') return Promise.reject(new Error('No window'));
  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }
  if (window.__ytApiLoadingPromise) {
    return window.__ytApiLoadingPromise;
  }

  window.__ytApiLoadingPromise = new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('YouTube IFrame API load timeout'));
    }, 8000);

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      clearTimeout(timeout);
      if (typeof prevCallback === 'function') {
        try {
          prevCallback();
        } catch {}
      }
      resolve(window.YT);
    };

    const existingScript = document.querySelector('script[src*="youtube.com/iframe_api"]');
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => {
        clearTimeout(timeout);
        window.__ytApiLoadingPromise = undefined;
        reject(new Error('Failed to load YouTube IFrame API'));
      };
      document.head.appendChild(tag);
    }
  });

  return window.__ytApiLoadingPromise;
}

interface HoldYouTubePlayerProps {
  videoUrls: string[];
  loop: boolean;
  onFallback: () => void;
  compact?: boolean;
  fillContainer?: boolean;
  autoAdvanceOnEnd?: boolean;
  onVideoEnded?: () => void;
  autoplay?: boolean;
  modestBranding?: boolean;
  relZero?: boolean;
}

function loadTargetIntoPlayer(player: any, target: YouTubeTarget) {
  if (!player) return;
  if (target.kind === 'playlist' && target.playlistId) {
    if (typeof player.loadPlaylist === 'function') {
      player.loadPlaylist({
        list: target.playlistId,
        listType: 'playlist',
        index: 0
      });
      return;
    }
  }
  if (target.videoId && typeof player.loadVideoById === 'function') {
    player.loadVideoById(target.videoId);
  }
}

export const HoldYouTubePlayer: React.FC<HoldYouTubePlayerProps> = ({
  videoUrls,
  loop,
  onFallback,
  compact = false,
  fillContainer = false,
  autoAdvanceOnEnd = true,
  onVideoEnded,
  autoplay = true,
  modestBranding = true,
  relZero = true
}) => {
  const targets = useMemo(
    () =>
      (videoUrls || [])
        .map(parseYouTubeTarget)
        .filter((t): t is YouTubeTarget => Boolean(t)),
    [videoUrls]
  );

  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<any>(null);
  const currentIdxRef = useRef(0);
  const failedCountRef = useRef(0);
  const loopRef = useRef(loop);
  const onFallbackRef = useRef(onFallback);
  const autoAdvanceRef = useRef(autoAdvanceOnEnd);
  const onVideoEndedRef = useRef(onVideoEnded);
  const autoplayRef = useRef(autoplay);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [isMuted, setIsMuted] = useState(autoplay);
  const [isReady, setIsReady] = useState(false);
  const [useDirectIframe, setUseDirectIframe] = useState(false);

  loopRef.current = loop;
  onFallbackRef.current = onFallback;
  autoAdvanceRef.current = autoAdvanceOnEnd;
  onVideoEndedRef.current = onVideoEnded;
  autoplayRef.current = autoplay;

  const playlistKey = `${targets
    .map((t) => `${t.kind}:${t.videoId || ''}:${t.playlistId || ''}`)
    .join(',')}|ap:${autoplay ? 1 : 0}|mb:${modestBranding ? 1 : 0}|rel:${relZero ? 0 : 1}`;

  useEffect(() => {
    if (targets.length === 0) {
      onFallbackRef.current();
      return;
    }

    let cancelled = false;
    currentIdxRef.current = 0;
    failedCountRef.current = 0;
    setCurrentIdx(0);
    setIsMuted(autoplayRef.current);
    setIsReady(false);
    setUseDirectIframe(false);

    const mountPlayer = async () => {
      try {
        const YT = await loadYouTubeIframeApi();
        if (cancelled || !containerRef.current) return;

        // Destroy previous instance cleanly
        if (playerRef.current && typeof playerRef.current.destroy === 'function') {
          try {
            playerRef.current.destroy();
          } catch {}
          playerRef.current = null;
        }

        const mountEl = document.createElement('div');
        mountEl.className = 'w-full h-full';
        containerRef.current.innerHTML = '';
        containerRef.current.appendChild(mountEl);

        const firstTarget = targets[0];
        const playerVars: Record<string, any> = {
          autoplay: autoplay ? 1 : 0,
          mute: autoplay ? 1 : 0,
          playsinline: 1,
          controls: fillContainer ? 1 : 0,
          modestbranding: modestBranding ? 1 : 0,
          rel: relZero ? 0 : 1,
          iv_load_policy: 3,
          enablejsapi: 1,
          origin: typeof window !== 'undefined' ? window.location.origin : undefined
        };

        if (firstTarget.kind === 'playlist' && firstTarget.playlistId) {
          playerVars.listType = 'playlist';
          playerVars.list = firstTarget.playlistId;
          if (targets.length === 1 && loopRef.current) {
            playerVars.loop = 1;
          }
        } else if (firstTarget.videoId && targets.length === 1 && loopRef.current) {
          playerVars.loop = 1;
          playerVars.playlist = firstTarget.videoId;
        }

        const playerConfig: Record<string, any> = {
          width: '100%',
          height: '100%',
          playerVars,
          events: {
            onReady: (ev: any) => {
              if (cancelled) return;
              setIsReady(true);
              try {
                if (autoplayRef.current) {
                  ev.target.mute();
                  ev.target.playVideo();
                }
              } catch {}
            },
            onStateChange: (ev: any) => {
              if (cancelled) return;
              // Playing resets consecutive error count
              if (ev.data === YT.PlayerState.PLAYING) {
                failedCountRef.current = 0;
              }
              // Video ended -> handle playlist continuation or advance cleanly
              if (ev.data === YT.PlayerState.ENDED) {
                const activeTarget = targets[currentIdxRef.current];
                if (activeTarget?.kind === 'playlist') {
                  try {
                    const ytPlaylist =
                      typeof ev.target.getPlaylist === 'function' ? ev.target.getPlaylist() : null;
                    const ytIdx =
                      typeof ev.target.getPlaylistIndex === 'function'
                        ? ev.target.getPlaylistIndex()
                        : -1;
                    // More videos remain in this YouTube playlist -> let YT play next item naturally
                    if (
                      Array.isArray(ytPlaylist) &&
                      ytIdx >= 0 &&
                      ytIdx < ytPlaylist.length - 1
                    ) {
                      return;
                    }
                    // Single playlist item with loop ON -> YT loops or restart from index 0
                    if (targets.length === 1 && loopRef.current) {
                      if (typeof ev.target.playVideoAt === 'function') {
                        ev.target.playVideoAt(0);
                      }
                      return;
                    }
                  } catch {}
                }

                if (onVideoEndedRef.current) {
                  onVideoEndedRef.current();
                  return;
                }
                if (!autoAdvanceRef.current) {
                  return;
                }
                const nextIdx = currentIdxRef.current + 1;
                if (nextIdx < targets.length) {
                  currentIdxRef.current = nextIdx;
                  setCurrentIdx(nextIdx);
                  loadTargetIntoPlayer(ev.target, targets[nextIdx]);
                } else if (loopRef.current) {
                  currentIdxRef.current = 0;
                  setCurrentIdx(0);
                  loadTargetIntoPlayer(ev.target, targets[0]);
                } else {
                  onFallbackRef.current();
                }
              }
            },
            onError: (ev: any) => {
              if (cancelled) return;
              const errCode = Number(ev?.data);
              failedCountRef.current += 1;
              if (failedCountRef.current >= targets.length) {
                // On single/live TV playback or JS API config errors (e.g., 153/150/101/5),
                // switch to direct responsive embed iframe rather than hiding the live TV screen.
                if (fillContainer || (errCode !== 100 && errCode !== 2)) {
                  try {
                    if (playerRef.current && typeof playerRef.current.destroy === 'function') {
                      playerRef.current.destroy();
                    }
                  } catch {}
                  playerRef.current = null;
                  setUseDirectIframe(true);
                  setIsReady(true);
                  return;
                }
                onFallbackRef.current();
                return;
              }
              const nextIdx = (currentIdxRef.current + 1) % targets.length;
              currentIdxRef.current = nextIdx;
              setCurrentIdx(nextIdx);
              try {
                loadTargetIntoPlayer(ev.target, targets[nextIdx]);
              } catch {
                setUseDirectIframe(true);
                setIsReady(true);
              }
            }
          }
        };

        if (firstTarget.videoId) {
          playerConfig.videoId = firstTarget.videoId;
        }

        playerRef.current = new YT.Player(mountEl, playerConfig);
      } catch {
        // If YouTube JS IFrame API is blocked/timed out, render direct responsive embed iframe
        if (!cancelled) {
          setUseDirectIframe(true);
          setIsReady(true);
        }
      }
    };

    mountPlayer();

    return () => {
      cancelled = true;
      if (playerRef.current && typeof playerRef.current.destroy === 'function') {
        try {
          playerRef.current.destroy();
        } catch {}
        playerRef.current = null;
      }
    };
  }, [playlistKey]);

  const handleToggleSound = () => {
    if (useDirectIframe) {
      setIsMuted((prev) => !prev);
      return;
    }
    const p = playerRef.current;
    if (!p) return;
    try {
      if (isMuted) {
        p.unMute();
        p.setVolume(100);
        p.playVideo();
        setIsMuted(false);
      } else {
        p.mute();
        setIsMuted(true);
      }
    } catch {}
  };

  if (targets.length === 0) {
    return null;
  }

  const activeTarget = targets[currentIdx] || targets[0];
  const directIframeSrc = (() => {
    const muteFlag = autoplay && isMuted ? 1 : 0;
    const ctrlFlag = fillContainer ? 1 : 0;
    const apFlag = autoplay ? 1 : 0;
    const mbFlag = modestBranding ? 1 : 0;
    const relFlag = relZero ? 0 : 1;
    if (activeTarget.kind === 'playlist' && activeTarget.playlistId) {
      const basePath = activeTarget.videoId
        ? `https://www.youtube.com/embed/${activeTarget.videoId}`
        : 'https://www.youtube.com/embed/videoseries';
      return `${basePath}?list=${encodeURIComponent(activeTarget.playlistId)}&autoplay=${apFlag}&mute=${muteFlag}&playsinline=1&controls=${ctrlFlag}&rel=${relFlag}&modestbranding=${mbFlag}${loop ? '&loop=1' : ''}`;
    }
    const vid = activeTarget.videoId || '';
    return `https://www.youtube.com/embed/${vid}?autoplay=${apFlag}&mute=${muteFlag}&playsinline=1&controls=${ctrlFlag}&rel=${relFlag}&modestbranding=${mbFlag}${loop ? `&loop=1&playlist=${vid}` : ''}`;
  })();

  return (
    <div
      className={
        fillContainer
          ? 'relative w-full h-full min-h-full overflow-hidden bg-black'
          : `relative w-full ${
              compact ? 'max-w-[360px]' : 'max-w-5xl'
            } aspect-video rounded-2xl overflow-hidden bg-slate-950 border border-white/15 shadow-[0_16px_44px_rgba(0,0,0,0.65)]`
      }
    >
      {/* YouTube Official IFrame Mount Target or Direct IFrame Fallback */}
      {useDirectIframe ? (
        <iframe
          key={`${activeTarget.canonicalUrl}_${isMuted ? 'm' : 'u'}`}
          src={directIframeSrc}
          title="YouTube Broadcast Player"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
          className="block w-full h-full border-0"
        />
      ) : (
        <div ref={containerRef} className="w-full h-full [&_iframe]:block [&_iframe]:w-full [&_iframe]:h-full" />
      )}

      {/* Subtle Loading Shimmer until YT Ready */}
      {!isReady && !useDirectIframe && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-[#060d1f] text-xs font-score text-slate-300">
          Loading video...
        </div>
      )}

      {/* Multi-Video Playlist Counter */}
      {targets.length > 1 && (
        <div className="pointer-events-none absolute top-2.5 left-2.5 z-10 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 font-score text-[11px] font-bold text-slate-100">
          {currentIdx + 1} / {targets.length}
        </div>
      )}

      {/* Touch-Friendly Sound Unmute / Mute Button */}
      <button
        type="button"
        onClick={handleToggleSound}
        aria-label={isMuted ? 'Sound ON karein' : 'Sound Mute karein'}
        className="absolute bottom-2.5 right-2.5 z-20 min-h-[44px] px-3.5 rounded-full bg-black/75 hover:bg-black/90 active:scale-95 backdrop-blur-md border border-white/25 text-white font-score font-bold text-xs flex items-center gap-1.5 shadow-lg transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
      >
        {isMuted ? (
          <>
            <VolumeX className="w-4 h-4 text-amber-300" />
            <span>Sound ON</span>
          </>
        ) : (
          <>
            <Volume2 className="w-4 h-4 text-emerald-400" />
            <span>Muted</span>
          </>
        )}
      </button>
    </div>
  );
};
