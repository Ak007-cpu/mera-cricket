import React, { useCallback, useEffect, useState } from 'react';
import {
  Download,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Gamepad2,
  Link2,
  CheckCircle2,
  Clock,
  BarChart3,
  AlertTriangle
} from 'lucide-react';
import {
  ApkDownloadAnalyticsSummary,
  ApkDownloadEventRecord,
  fetchApkDownloadAnalytics,
  resetApkDownloadAnalytics
} from '../../services/api';

interface ApkDownloadCounterCardProps {
  adminPin: string;
}

function getSourceLabel(ev: ApkDownloadEventRecord): {
  label: string;
  badgeClass: string;
} {
  if (ev.action === 'pwa_install') {
    return {
      label: '1-Click App Install',
      badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/35'
    };
  }
  if (ev.action === 'install_modal') {
    return {
      label: 'Install Guide',
      badgeClass: 'bg-slate-700/60 text-slate-300 border-slate-600/60'
    };
  }
  if (ev.elementId === 'six-pro-3d-cricket-banner') {
    return {
      label: 'Game Banner APK',
      badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/35'
    };
  }
  if (ev.elementId === 'direct-apk-link') {
    return {
      label: 'Direct APK Link',
      badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/35'
    };
  }
  return {
    label: 'Website APK Button',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
  };
}

function formatFileLabel(fileUrl?: string): string {
  const raw = (fileUrl || '').trim();
  if (!raw) return 'App Install / Modal';
  try {
    const clean = raw.split(/[?#]/)[0];
    const parts = clean.split('/').filter(Boolean);
    const tail = parts[parts.length - 1];
    return tail ? decodeURIComponent(tail) : raw;
  } catch {
    return raw;
  }
}

function formatShortDay(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  return `${parts[2]}/${parts[1]}`;
}

export const ApkDownloadCounterCard: React.FC<ApkDownloadCounterCardProps> = ({
  adminPin
}) => {
  const [summary, setSummary] = useState<ApkDownloadAnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadStats = useCallback(
    async (showSpinner = false) => {
      if (!adminPin) return;
      if (showSpinner) setRefreshing(true);
      try {
        const data = await fetchApkDownloadAnalytics(adminPin);
        setSummary(data);
        setError(null);
      } catch (err: any) {
        setError(err?.message || 'Download counter load nahi ho saka');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [adminPin]
  );

  useEffect(() => {
    if (!adminPin) return;
    loadStats(false);
    const timer = setInterval(() => {
      loadStats(false);
    }, 15_000);
    return () => clearInterval(timer);
  }, [adminPin, loadStats]);

  const handleResetCounter = async () => {
    if (!adminPin || resetting) return;
    setResetting(true);
    try {
      const cleared = await resetApkDownloadAnalytics(adminPin);
      setSummary(cleared);
      setResetConfirmOpen(false);
      setError(null);
    } catch (err: any) {
      setError(err?.message || 'Counter reset failed');
    } finally {
      setResetting(false);
    }
  };

  const fileEntries = Object.entries(summary?.fileCounts || {}).sort(
    (a, b) => b[1] - a[1]
  );
  const last7 = summary?.last7Days || [];
  const maxDayCount = Math.max(1, ...last7.map((d) => d.apkDownloads + d.pwaInstalls));
  const recentApkEvents = (summary?.recentEvents || [])
    .filter((ev) => ev.action === 'apk_download' || ev.action === 'pwa_install')
    .slice(0, 10);

  return (
    <div className="bg-slate-900 border border-emerald-500/40 rounded-2xl p-5 shadow-lg space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h3 className="font-black text-white text-sm uppercase tracking-wider flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-400" />
            <span>Live APK Download Counter</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-bold text-emerald-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              LIVE
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Website buttons, game banner aur direct APK links se hone wale har download ka real-time hisab.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => loadStats(true)}
            disabled={refreshing || loading}
            className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-400' : ''}`} />
            <span>Refresh</span>
          </button>

          {!resetConfirmOpen ? (
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-slate-950 hover:bg-rose-950/60 border border-slate-700 hover:border-rose-500/45 text-xs font-bold text-slate-300 hover:text-rose-200 flex items-center gap-1.5 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 bg-rose-950/50 border border-rose-500/40 rounded-xl px-2.5 py-1">
              <span className="text-[11px] font-bold text-rose-200">Zero karein?</span>
              <button
                type="button"
                disabled={resetting}
                onClick={handleResetCounter}
                className="px-2 py-0.5 rounded bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-black disabled:opacity-50"
              >
                {resetting ? '...' : 'Yes'}
              </button>
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold"
              >
                No
              </button>
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/35 px-3.5 py-2.5 text-xs text-rose-300 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main 4 Counter Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-xl bg-gradient-to-br from-emerald-950/80 to-slate-950 border border-emerald-500/40 p-3.5">
          <div className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
            <Download className="w-3.5 h-3.5" />
            <span>Total APK Downloads</span>
          </div>
          <div className="font-score text-3xl font-black text-white tabular-nums mt-1.5">
            {loading ? '—' : (summary?.totalApkDownloads ?? 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Aaj: <strong className="text-emerald-300">{summary?.todayApkDownloads ?? 0}</strong> downloads
          </div>
        </div>

        <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-3.5">
          <div className="text-[11px] font-bold text-sky-300 uppercase tracking-wider flex items-center gap-1.5">
            <Smartphone className="w-3.5 h-3.5" />
            <span>Website App APK</span>
          </div>
          <div className="font-score text-2xl font-black text-white tabular-nums mt-1.5">
            {loading ? '—' : (summary?.appApkDownloads ?? 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            1-Click Installs: <strong className="text-sky-300">{summary?.pwaInstalls ?? 0}</strong>
          </div>
        </div>

        <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-3.5">
          <div className="text-[11px] font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
            <Gamepad2 className="w-3.5 h-3.5" />
            <span>Game Banner APK</span>
          </div>
          <div className="font-score text-2xl font-black text-white tabular-nums mt-1.5">
            {loading ? '—' : (summary?.gameApkDownloads ?? 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            SIX PRO 3D CRICKET clicks
          </div>
        </div>

        <div className="rounded-xl bg-slate-950/90 border border-slate-800 p-3.5">
          <div className="text-[11px] font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5" />
            <span>Direct Link Hits</span>
          </div>
          <div className="font-score text-2xl font-black text-white tabular-nums mt-1.5">
            {loading ? '—' : (summary?.directApkDownloads ?? 0).toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            Guide Views: <strong className="text-slate-300">{summary?.modalOpens ?? 0}</strong>
          </div>
        </div>
      </div>

      {/* 7-Day Daily Bar Strip + Per-File Counts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3.5 space-y-2.5">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
            Last 7 Days Downloads
          </div>
          <div className="grid grid-cols-7 gap-1.5 items-end h-20 pt-2">
            {last7.map((day) => {
              const total = day.apkDownloads + day.pwaInstalls;
              const pct = total > 0 ? Math.max(14, Math.round((total / maxDayCount) * 100)) : 6;
              return (
                <div key={day.date} className="flex flex-col items-center justify-end h-full gap-1">
                  <span className="font-score text-[10px] font-bold text-emerald-300 tabular-nums">
                    {total}
                  </span>
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-t-md transition-all ${
                        total > 0 ? 'bg-emerald-500/80' : 'bg-slate-800'
                      }`}
                      style={{ height: `${pct}%` }}
                      title={`${day.date}: ${day.apkDownloads} APK, ${day.pwaInstalls} Installs`}
                    />
                  </div>
                  <span className="font-mono text-[9px] text-slate-400">
                    {formatShortDay(day.date)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3.5 space-y-2">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-300">
            APK File Breakdown
          </div>
          {fileEntries.length === 0 ? (
            <div className="text-xs text-slate-500 py-4 text-center">
              Abhi tak kisi .APK file ka download record nahi hua.
            </div>
          ) : (
            <div className="space-y-1.5 max-h-24 overflow-y-auto pr-1">
              {fileEntries.map(([name, count]) => (
                <div
                  key={name}
                  className="flex items-center justify-between gap-2 text-xs bg-slate-900/90 border border-slate-800 rounded-lg px-2.5 py-1.5"
                >
                  <span className="font-mono text-[11px] text-slate-200 truncate" title={name}>
                    {name}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/35 font-score text-[11px] font-black text-emerald-300 tabular-nums shrink-0">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Recent Download Events Log */}
      <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3.5 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-300">
          <span>Recent APK Downloads &amp; Installs</span>
          {summary?.updatedAt ? (
            <span className="font-mono text-[10px] text-slate-500 font-normal flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Last: {new Date(summary.updatedAt).toLocaleTimeString()}
            </span>
          ) : null}
        </div>

        {recentApkEvents.length === 0 ? (
          <div className="text-xs text-slate-500 py-3 text-center">
            Jab koi user website se APK download ya app install karega, uska live record yahan show hoga.
          </div>
        ) : (
          <div className="divide-y divide-slate-800/80 max-h-48 overflow-y-auto">
            {recentApkEvents.map((ev) => {
              const src = getSourceLabel(ev);
              return (
                <div
                  key={ev.id}
                  className="py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span
                      className={`px-2 py-0.5 rounded border text-[10px] font-bold whitespace-nowrap ${src.badgeClass}`}
                    >
                      {src.label}
                    </span>
                    <span className="font-mono text-[11px] text-slate-300 truncate max-w-[220px]">
                      {formatFileLabel(ev.fileUrl)}
                    </span>
                    {ev.version && (
                      <span className="font-score text-[10px] text-slate-400">
                        v{ev.version}
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[10px] text-slate-500 shrink-0">
                    {new Date(ev.timestamp).toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
