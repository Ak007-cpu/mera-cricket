export type VideoFailureCategory =
  | 'NONE'
  | 'CORS_BLOCKED'
  | 'NOT_FOUND_404'
  | 'ACCESS_DENIED'
  | 'SERVER_ERROR'
  | 'NETWORK_UNREACHABLE'
  | 'INVALID_MIME_TYPE'
  | 'CODEC_OR_MIME_UNSUPPORTED'
  | 'EMPTY_SOURCE';

export interface VideoCodecSupportCheck {
  inferredMime: string | null;
  serverMime: string | null;
  canPlayInferred: CanPlayTypeResult | '';
  canPlayServerMime: CanPlayTypeResult | '';
  supportsH264Aac: CanPlayTypeResult | '';
}

export interface VideoSourceAnalysisReport {
  sourceUrl: string;
  currentSrc: string;
  reachable: boolean;
  httpStatus: number | null;
  httpStatusText: string;
  contentType: string | null;
  acceptRanges: string | null;
  accessControlAllowOrigin: string | null;
  crossOriginResourcePolicy: string | null;
  corsBlocked: boolean;
  isCrossOrigin: boolean;
  mimeSupported: boolean;
  codecSupport: VideoCodecSupportCheck;
  elementState: {
    errorCode: number | null;
    errorCodeName: string;
    errorMessage: string;
    networkState: number | null;
    networkStateLabel: string;
    readyState: number | null;
  };
  failureCategory: VideoFailureCategory;
  summary: string;
  analyzedAt: number;
}

const MEDIA_ERROR_NAMES: Record<number, string> = {
  1: 'MEDIA_ERR_ABORTED',
  2: 'MEDIA_ERR_NETWORK',
  3: 'MEDIA_ERR_DECODE',
  4: 'MEDIA_ERR_SRC_NOT_SUPPORTED'
};

const NETWORK_STATE_NAMES: Record<number, string> = {
  0: 'NETWORK_EMPTY',
  1: 'NETWORK_IDLE',
  2: 'NETWORK_LOADING',
  3: 'NETWORK_NO_SOURCE'
};

const EXT_TO_MIME: Record<string, string> = {
  mp4: 'video/mp4',
  m4v: 'video/mp4',
  webm: 'video/webm',
  ogg: 'video/ogg',
  ogv: 'video/ogg',
  mov: 'video/quicktime',
  mkv: 'video/x-matroska',
  '3gp': 'video/3gpp',
  avi: 'video/x-msvideo',
  ts: 'video/mp2t'
};

function inferMimeFromUrl(rawUrl: string): string | null {
  const cleanPath = (rawUrl || '').trim().split(/[?#]/)[0];
  let decoded = cleanPath;
  try {
    decoded = decodeURIComponent(cleanPath);
  } catch {}
  const match = decoded.match(/\.([a-z0-9]+)$/i);
  if (!match) return null;
  return EXT_TO_MIME[match[1].toLowerCase()] || null;
}

function getProbeVideoElement(videoElement: HTMLVideoElement | null): HTMLVideoElement | null {
  if (videoElement && typeof videoElement.canPlayType === 'function') {
    return videoElement;
  }
  if (typeof document !== 'undefined') {
    return document.createElement('video');
  }
  return null;
}

function safeCanPlay(el: HTMLVideoElement | null, mime: string | null): CanPlayTypeResult | '' {
  if (!el || !mime) return '';
  try {
    return el.canPlayType(mime);
  } catch {
    return '';
  }
}

function isVideoContentType(contentType: string | null): boolean {
  if (!contentType) return false;
  const baseMime = contentType.split(';')[0].trim().toLowerCase();
  if (baseMime.startsWith('video/')) return true;
  return (
    baseMime === 'application/mp4' ||
    baseMime === 'application/ogg' ||
    baseMime === 'application/vnd.apple.mpegurl' ||
    baseMime === 'application/x-mpegurl'
  );
}

export async function analyzeVideoSource(
  videoElement: HTMLVideoElement | null,
  sourceUrl: string,
  options?: { logToConsole?: boolean; timeoutMs?: number }
): Promise<VideoSourceAnalysisReport> {
  const logToConsole = options?.logToConsole !== false;
  const timeoutMs = Math.max(1000, Math.min(15000, options?.timeoutMs ?? 5000));
  const trimmedUrl = (sourceUrl || videoElement?.currentSrc || videoElement?.src || '').trim();

  const errorCode = videoElement?.error?.code ?? null;
  const errorCodeName = errorCode ? MEDIA_ERROR_NAMES[errorCode] || `CODE_${errorCode}` : 'NONE';
  const errorMessage = videoElement?.error?.message || '';
  const networkState = typeof videoElement?.networkState === 'number' ? videoElement.networkState : null;
  const networkStateLabel =
    networkState !== null ? NETWORK_STATE_NAMES[networkState] || `STATE_${networkState}` : 'UNAVAILABLE';
  const readyState = typeof videoElement?.readyState === 'number' ? videoElement.readyState : null;

  const probeEl = getProbeVideoElement(videoElement);
  const inferredMime = inferMimeFromUrl(trimmedUrl);
  const canPlayInferred = safeCanPlay(probeEl, inferredMime);
  const supportsH264Aac = safeCanPlay(probeEl, 'video/mp4; codecs="avc1.42E01E, mp4a.40.2"');

  const isCrossOrigin = Boolean(
    typeof window !== 'undefined' &&
      /^https?:\/\//i.test(trimmedUrl) &&
      !trimmedUrl.startsWith(window.location.origin)
  );

  const elementState = {
    errorCode,
    errorCodeName,
    errorMessage,
    networkState,
    networkStateLabel,
    readyState
  };

  if (!trimmedUrl) {
    const emptyReport: VideoSourceAnalysisReport = {
      sourceUrl: '',
      currentSrc: videoElement?.currentSrc || '',
      reachable: false,
      httpStatus: null,
      httpStatusText: '',
      contentType: null,
      acceptRanges: null,
      accessControlAllowOrigin: null,
      crossOriginResourcePolicy: null,
      corsBlocked: false,
      isCrossOrigin: false,
      mimeSupported: false,
      codecSupport: {
        inferredMime: null,
        serverMime: null,
        canPlayInferred: '',
        canPlayServerMime: '',
        supportsH264Aac
      },
      elementState,
      failureCategory: 'EMPTY_SOURCE',
      summary: 'No video source URL or currentSrc was provided to the video element.',
      analyzedAt: Date.now()
    };
    if (logToConsole) {
      console.warn('[mediaDiagnostics] analyzeVideoSource:', emptyReport);
    }
    return emptyReport;
  }

  let reachable = false;
  let httpStatus: number | null = null;
  let httpStatusText = '';
  let contentType: string | null = null;
  let acceptRanges: string | null = null;
  let accessControlAllowOrigin: string | null = null;
  let crossOriginResourcePolicy: string | null = null;
  let corsBlocked = false;
  let fetchErrorMsg = '';

  const runProbeFetch = async (method: 'HEAD' | 'GET', mode: RequestMode): Promise<Response> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const headers: Record<string, string> = method === 'GET' ? { Range: 'bytes=0-1' } : {};
      return await fetch(trimmedUrl, {
        method,
        mode,
        headers,
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }
  };

  if (typeof fetch === 'function' && /^(https?:\/\/|\/)/i.test(trimmedUrl)) {
    try {
      let res = await runProbeFetch('HEAD', 'cors');
      if (res.status === 405 || res.status === 501) {
        res = await runProbeFetch('GET', 'cors');
      }
      reachable = res.ok;
      httpStatus = res.status;
      httpStatusText = res.statusText || '';
      contentType = res.headers.get('content-type');
      acceptRanges = res.headers.get('accept-ranges');
      accessControlAllowOrigin = res.headers.get('access-control-allow-origin');
      crossOriginResourcePolicy = res.headers.get('cross-origin-resource-policy');
    } catch (err: any) {
      fetchErrorMsg = err?.message || String(err);
      if (isCrossOrigin && err?.name !== 'AbortError') {
        try {
          // If CORS fetch failed while no-cors fetch succeeds (opaque response), host is reachable but CORS-restricted
          await runProbeFetch('HEAD', 'no-cors');
          reachable = true;
          corsBlocked = true;
        } catch {
          corsBlocked = false;
          reachable = false;
        }
      }
    }
  }

  const serverBaseMime = contentType ? contentType.split(';')[0].trim().toLowerCase() : null;
  const canPlayServerMime = safeCanPlay(probeEl, serverBaseMime);
  const mimeSupported = Boolean(
    canPlayServerMime ||
      canPlayInferred ||
      (isVideoContentType(contentType) && supportsH264Aac)
  );

  let failureCategory: VideoFailureCategory = 'NONE';
  let summary = 'Video source is reachable and browser reports valid MIME/codec support.';

  if (corsBlocked) {
    failureCategory = 'CORS_BLOCKED';
    summary = `CORS restriction detected for "${trimmedUrl}". The server is reachable, but blocks cross-origin reads (missing Access-Control-Allow-Origin or Cross-Origin-Resource-Policy: cross-origin).`;
  } else if (httpStatus === 404 || httpStatus === 410) {
    failureCategory = 'NOT_FOUND_404';
    summary = `Server returned HTTP ${httpStatus} (${httpStatusText || 'Not Found'}) for "${trimmedUrl}". Check the uploaded filename or storage path.`;
  } else if (httpStatus === 401 || httpStatus === 403) {
    failureCategory = 'ACCESS_DENIED';
    summary = `Server denied access with HTTP ${httpStatus} for "${trimmedUrl}".`;
  } else if (httpStatus !== null && httpStatus >= 400) {
    failureCategory = 'SERVER_ERROR';
    summary = `Server returned HTTP ${httpStatus} ${httpStatusText} for "${trimmedUrl}".`;
  } else if (!reachable && httpStatus === null) {
    failureCategory = isCrossOrigin && errorCode === 2 ? 'CORS_BLOCKED' : 'NETWORK_UNREACHABLE';
    summary = `Unable to reach "${trimmedUrl}"${fetchErrorMsg ? ` (${fetchErrorMsg})` : ''}. Verify server connectivity or CORS settings.`;
  } else if (contentType && !isVideoContentType(contentType)) {
    failureCategory = 'INVALID_MIME_TYPE';
    summary = `Server returned non-video Content-Type "${contentType}" instead of video/mp4 (or compatible video/* MIME type).`;
  } else if (
    errorCode === 3 ||
    errorCode === 4 ||
    (inferredMime && canPlayInferred === '') ||
    (serverBaseMime && isVideoContentType(contentType) && canPlayServerMime === '')
  ) {
    failureCategory = 'CODEC_OR_MIME_UNSUPPORTED';
    summary = `Browser cannot decode or play this media (${errorCodeName}; inferredMime=${inferredMime || 'unknown'}, serverMime=${serverBaseMime || 'unknown'}, canPlayInferred="${canPlayInferred}", canPlayServer="${canPlayServerMime}"). Re-encode as H.264/AAC MP4.`;
  } else if (errorCode === 2) {
    failureCategory = 'CORS_BLOCKED';
    summary = `HTMLVideoElement reported MEDIA_ERR_NETWORK (code 2) while streaming "${trimmedUrl}".`;
  }

  const report: VideoSourceAnalysisReport = {
    sourceUrl: trimmedUrl,
    currentSrc: videoElement?.currentSrc || trimmedUrl,
    reachable,
    httpStatus,
    httpStatusText,
    contentType,
    acceptRanges,
    accessControlAllowOrigin,
    crossOriginResourcePolicy,
    corsBlocked,
    isCrossOrigin,
    mimeSupported,
    codecSupport: {
      inferredMime,
      serverMime: serverBaseMime,
      canPlayInferred,
      canPlayServerMime,
      supportsH264Aac
    },
    elementState,
    failureCategory,
    summary,
    analyzedAt: Date.now()
  };

  if (logToConsole) {
    const logger = failureCategory === 'NONE' ? console.info : console.warn;
    logger('[mediaDiagnostics] analyzeVideoSource report:', report);
  }

  return report;
}
