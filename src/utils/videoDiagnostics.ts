import { analyzeVideoSource } from './mediaDiagnostics';

export interface VideoDiagnosticContext {
  view: 'broadcast' | 'mobile' | 'obs';
  itemId?: string;
  title?: string;
  rawUrl?: string;
  effectiveSrc?: string;
  stage?: number;
  playRejectionName?: string;
  playRejectionMessage?: string;
}

export interface VideoDiagnosticReport {
  view: string;
  errorCode: number | null;
  errorCodeName: string;
  errorMessage: string;
  currentSrc: string;
  networkState: number | null;
  networkStateLabel: string;
  readyState: number | null;
  suspectedCause: 'CORS_OR_NETWORK' | 'NOT_FOUND_404' | 'INVALID_MIME_OR_CODEC' | 'AUTOPLAY_BLOCKED' | 'ABORTED' | 'UNKNOWN';
  diagnosis: string;
  httpStatus?: number;
  contentType?: string | null;
}

const MEDIA_ERROR_LABELS: Record<number, string> = {
  1: 'MEDIA_ERR_ABORTED',
  2: 'MEDIA_ERR_NETWORK',
  3: 'MEDIA_ERR_DECODE',
  4: 'MEDIA_ERR_SRC_NOT_SUPPORTED'
};

const NETWORK_STATE_LABELS: Record<number, string> = {
  0: 'NETWORK_EMPTY',
  1: 'NETWORK_IDLE',
  2: 'NETWORK_LOADING',
  3: 'NETWORK_NO_SOURCE'
};

export function diagnoseHtmlVideoElement(
  videoElement: HTMLVideoElement | null,
  context: VideoDiagnosticContext
): VideoDiagnosticReport {
  const errorCode = videoElement?.error?.code ?? null;
  const errorCodeName = errorCode ? MEDIA_ERROR_LABELS[errorCode] || `CODE_${errorCode}` : 'NONE';
  const errorMessage = videoElement?.error?.message || context.playRejectionMessage || '';
  const currentSrc = videoElement?.currentSrc || videoElement?.src || context.effectiveSrc || context.rawUrl || '';
  const networkState = typeof videoElement?.networkState === 'number' ? videoElement.networkState : null;
  const networkStateLabel =
    networkState !== null ? NETWORK_STATE_LABELS[networkState] || `STATE_${networkState}` : 'UNAVAILABLE';
  const readyState = typeof videoElement?.readyState === 'number' ? videoElement.readyState : null;

  let suspectedCause: VideoDiagnosticReport['suspectedCause'] = 'UNKNOWN';
  let diagnosis = 'Inspecting video stream failure...';

  if (context.playRejectionName === 'NotAllowedError') {
    suspectedCause = 'AUTOPLAY_BLOCKED';
    diagnosis = 'Browser autoplay policy blocked playback without user interaction or muted flag.';
  } else if (errorCode === 1) {
    suspectedCause = 'ABORTED';
    diagnosis = 'Playback fetch was aborted before completion.';
  } else if (errorCode === 2) {
    suspectedCause = 'CORS_OR_NETWORK';
    diagnosis = 'Network/CORS failure while streaming media bytes (MEDIA_ERR_NETWORK).';
  } else if (errorCode === 3) {
    suspectedCause = 'INVALID_MIME_OR_CODEC';
    diagnosis = 'Media decode failed — unsupported codec (e.g. HEVC/H.265) or corrupted MP4 container (MEDIA_ERR_DECODE).';
  } else if (errorCode === 4 || networkState === 3) {
    suspectedCause = 'INVALID_MIME_OR_CODEC';
    diagnosis =
      'Source could not be loaded or played (MEDIA_ERR_SRC_NOT_SUPPORTED / NETWORK_NO_SOURCE) — likely 404, invalid Content-Type MIME header, or CORS restriction.';
  }

  const report: VideoDiagnosticReport = {
    view: context.view,
    errorCode,
    errorCodeName,
    errorMessage,
    currentSrc,
    networkState,
    networkStateLabel,
    readyState,
    suspectedCause,
    diagnosis
  };

  console.error(`[${context.view} VideoDiagnostic] HTMLVideoElement playback check`, {
    errorCode: report.errorCode,
    errorCodeName: report.errorCodeName,
    currentSrc: report.currentSrc,
    networkState: report.networkState,
    networkStateLabel: report.networkStateLabel,
    readyState: report.readyState,
    suspectedCause: report.suspectedCause,
    diagnosis: report.diagnosis,
    itemId: context.itemId,
    title: context.title,
    rawUrl: context.rawUrl,
    stage: context.stage,
    errorMessage: report.errorMessage
  });

  if (typeof window !== 'undefined' && currentSrc) {
    void analyzeVideoSource(videoElement, currentSrc, { logToConsole: true, timeoutMs: 4500 });
  }

  return report;
}
