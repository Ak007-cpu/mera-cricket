import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  ExternalLink,
  Film,
  Filter,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  Newspaper,
  Power,
  Radio,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Trash2,
  Tv,
  Type as TypeIcon,
  Upload,
  UserCheck,
  Volume2,
  Youtube
} from 'lucide-react';
import {
  AI_NEWS_CATEGORIES,
  AI_NEWS_EDITORIAL_CATEGORIES,
  AI_NEWS_VOICES,
  AiNewsAnchorId,
  AiNewsCategory,
  AiNewsEditorialCategory,
  AiNewsStudioConfig,
  AiNewsStudioState,
  AiNewsVoiceName,
  BroadcastTickerMode,
  ChatbotBackupPreset,
  ChatbotStatusResponse
} from '../../types/cricket';
import { ScrollingNewsTicker } from '../Broadcast/ScrollingNewsTicker';
import {
  buildApiUrl,
  deleteAiNewsBulletin,
  fetchAdminChatbotConfig,
  fetchAiNewsStudioState,
  fetchChatbotStatus,
  previewAiNewsVoiceSample,
  refreshAiNewsStudioNow,
  testAdminChatbotBackup,
  updateAdminChatbotConfig,
  updateAiNewsBulletin,
  updateAiNewsStudioConfig,
  uploadAdminMedia
} from '../../services/api';
import { uploadTvVideoAsset } from '../../services/firebaseContentService';
import { parseYouTubeTarget } from '../Common/HoldYouTubePlayer';

const CHATBOT_BACKUP_PRESETS: Array<{
  id: ChatbotBackupPreset;
  label: string;
  badge: string;
  defaultUrl: string;
  defaultModel: string;
  keyHint: string;
}> = [
  {
    id: 'groq',
    label: 'Groq Free Cloud',
    badge: 'Recommended',
    defaultUrl: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'llama-3.3-70b-versatile',
    keyHint: 'console.groq.com se free key (gsk_...) le kar Secrets mein FREE_LLM_API_KEY mein daalein.'
  },
  {
    id: 'openrouter',
    label: 'OpenRouter Free',
    badge: 'Cloud',
    defaultUrl: 'https://openrouter.ai/api/v1/chat/completions',
    defaultModel: 'meta-llama/llama-3.3-70b-instruct:free',
    keyHint: 'openrouter.ai se free key (sk-or-...) le kar Secrets mein FREE_LLM_API_KEY mein daalein.'
  },
  {
    id: 'freellmapi_cloud',
    label: 'FreeLLMAPI Cloud',
    badge: 'Cloud',
    defaultUrl: 'https://apifreellm.com/api/v1/chat',
    defaultModel: '',
    keyHint: 'apifreellm.com dashboard ki Cloud API key Secrets mein FREE_LLM_API_KEY mein daalein.'
  },
  {
    id: 'custom_openai',
    label: 'Custom OpenAI / Tunnel',
    badge: 'Proxy',
    defaultUrl: '',
    defaultModel: 'auto',
    keyHint: 'Apna https:// tunnel ya OpenAI-compatible /v1/chat/completions URL upar daalein aur key Secrets mein FREE_LLM_API_KEY mein daalein.'
  }
];
import anchorMaleImg from '../../assets/images/anchor_male_pk_1795595980240.jpg';
import anchorFemaleImg from '../../assets/images/anchor_female_pk_1795595980224.jpg';
import defaultChannelLogo from '../../assets/images/datavault_sports_logo_1795595979043.jpg';

interface StudioAiNewsPanelProps {
  adminPin: string;
  onStatusMessage: (msg: { text: string; type: 'success' | 'error' } | null) => void;
}

export const StudioAiNewsPanel: React.FC<StudioAiNewsPanelProps> = ({
  adminPin,
  onStatusMessage
}) => {
  const [studioState, setStudioState] = useState<AiNewsStudioState | null>(null);
  const [draft, setDraft] = useState<AiNewsStudioConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isRefreshingNews, setIsRefreshingNews] = useState(false);
  const [isPreviewingVoice, setIsPreviewingVoice] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingAnchor, setIsUploadingAnchor] = useState(false);
  const [isUploadingSponsorVideo, setIsUploadingSponsorVideo] = useState(false);
  const [sponsorUploadProgress, setSponsorUploadProgress] = useState(0);
  const [sponsorUploadStatus, setSponsorUploadStatus] = useState('');
  const [copiedSponsorEmbed, setCopiedSponsorEmbed] = useState(false);
  const [filterCategory, setFilterCategory] = useState<'All' | AiNewsEditorialCategory>('All');
  const [queueSearchQuery, setQueueSearchQuery] = useState('');
  const [busyBulletinId, setBusyBulletinId] = useState<string | null>(null);
  const [chatbotStatus, setChatbotStatus] = useState<ChatbotStatusResponse | null>(null);
  const [backupPreset, setBackupPreset] = useState<ChatbotBackupPreset>('freellmapi_cloud');
  const [backupUrl, setBackupUrl] = useState('https://apifreellm.com/api/v1/chat');
  const [backupModel, setBackupModel] = useState('');
  const [isSavingBackupSettings, setIsSavingBackupSettings] = useState(false);
  const [isTogglingChatbot, setIsTogglingChatbot] = useState(false);
  const [isTestingBackup, setIsTestingBackup] = useState(false);
  const [backupTestResult, setBackupTestResult] = useState<{
    ok: boolean;
    text: string;
    matchTitle?: string | null;
  } | null>(null);

  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const logoFileInputRef = useRef<HTMLInputElement | null>(null);
  const anchorFileInputRef = useRef<HTMLInputElement | null>(null);
  const sponsorVideoFileInputRef = useRef<HTMLInputElement | null>(null);

  const loadState = async () => {
    setIsLoading(true);
    try {
      const [state, botStatus, adminBotCfg] = await Promise.all([
        fetchAiNewsStudioState(),
        fetchChatbotStatus(),
        fetchAdminChatbotConfig(adminPin)
      ]);
      if (state) {
        setStudioState(state);
        setDraft(state.config);
      }
      if (adminBotCfg) {
        setChatbotStatus(adminBotCfg.status);
        const presetId = adminBotCfg.config.backupPreset || 'freellmapi_cloud';
        const presetMeta = CHATBOT_BACKUP_PRESETS.find((p) => p.id === presetId);
        setBackupPreset(presetId);
        setBackupUrl(adminBotCfg.config.backupUrl || presetMeta?.defaultUrl || '');
        setBackupModel(adminBotCfg.config.backupModel || presetMeta?.defaultModel || '');
      } else if (botStatus) {
        setChatbotStatus(botStatus);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadState();
  }, []);

  const handleSaveConfig = async (overridePatch?: Partial<AiNewsStudioConfig>) => {
    if (!draft) return;
    setIsSaving(true);
    try {
      const payload = overridePatch ? { ...draft, ...overridePatch } : draft;
      const updated = await updateAiNewsStudioConfig(payload, adminPin);
      setStudioState(updated);
      setDraft(updated.config);
      onStatusMessage({
        text: `${updated.config.companyName} Studio settings saved & synced live to all TV screens.`,
        type: 'success'
      });
    } catch (err: any) {
      onStatusMessage({
        text: err?.message || 'Failed to save AI News Studio settings',
        type: 'error'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleAiModelMaster = async () => {
    if (!draft || isSaving) return;
    const nextEnabled = !draft.enabled;
    const nextConfig = { ...draft, enabled: nextEnabled };
    setDraft(nextConfig);
    setIsSaving(true);
    try {
      const updated = await updateAiNewsStudioConfig(nextConfig, adminPin);
      setStudioState(updated);
      setDraft(updated.config);
      onStatusMessage({
        text: nextEnabled
          ? 'AI Model turned ON — background news refresh & Urdu TTS enabled.'
          : 'AI Model turned OFF — all automatic Gemini Search & public TTS calls stopped (0 API key usage).',
        type: 'success'
      });
    } catch (err: any) {
      setDraft(draft);
      onStatusMessage({
        text: err?.message || 'Failed to toggle AI Model state',
        type: 'error'
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleChatbot = async () => {
    if (isTogglingChatbot) return;
    const nextEnabled = !(chatbotStatus?.enabled ?? true);
    setIsTogglingChatbot(true);
    try {
      const updated = await updateAdminChatbotConfig(nextEnabled, adminPin);
      setChatbotStatus(updated.status);
      onStatusMessage({
        text: nextEnabled
          ? 'Cricket Match Chatbot turned ON — Gemini primary + Backup AI ready.'
          : 'Cricket Match Chatbot turned OFF — hidden from public site & 0 API key usage.',
        type: 'success'
      });
    } catch (err: any) {
      onStatusMessage({
        text: err?.message || 'Failed to toggle Cricket Chatbot',
        type: 'error'
      });
    } finally {
      setIsTogglingChatbot(false);
    }
  };

  const handleSelectBackupPreset = (presetId: ChatbotBackupPreset) => {
    const presetMeta = CHATBOT_BACKUP_PRESETS.find((p) => p.id === presetId);
    setBackupPreset(presetId);
    setBackupTestResult(null);
    if (presetMeta) {
      if (presetId !== 'custom_openai') {
        setBackupUrl(presetMeta.defaultUrl);
      }
      setBackupModel(presetMeta.defaultModel);
    }
  };

  const handleSaveBackupSettings = async () => {
    if (isSavingBackupSettings) return;
    setIsSavingBackupSettings(true);
    try {
      const updated = await updateAdminChatbotConfig(
        {
          backupPreset,
          backupUrl: backupUrl.trim(),
          backupModel: backupModel.trim()
        },
        adminPin
      );
      setChatbotStatus(updated.status);
      const presetMeta = CHATBOT_BACKUP_PRESETS.find((p) => p.id === updated.config.backupPreset);
      setBackupPreset(updated.config.backupPreset);
      setBackupUrl(updated.config.backupUrl || presetMeta?.defaultUrl || '');
      setBackupModel(updated.config.backupModel || presetMeta?.defaultModel || '');
      onStatusMessage({
        text: 'Chatbot backup provider URL & model saved.',
        type: 'success'
      });
    } catch (err: any) {
      onStatusMessage({
        text: err?.message || 'Failed to save backup provider settings',
        type: 'error'
      });
    } finally {
      setIsSavingBackupSettings(false);
    }
  };

  const handleTestChatbotBackup = async () => {
    if (isTestingBackup) return;
    setIsTestingBackup(true);
    setBackupTestResult(null);
    try {
      const saved = await updateAdminChatbotConfig(
        {
          backupPreset,
          backupUrl: backupUrl.trim(),
          backupModel: backupModel.trim()
        },
        adminPin
      );
      setChatbotStatus(saved.status);
      const res = await testAdminChatbotBackup(adminPin, {
        message: 'Current live match score kya hai? Short summary dein.',
        language: 'auto'
      });
      setBackupTestResult({
        ok: true,
        text: res.reply,
        matchTitle: res.matchTitle
      });
      onStatusMessage({
        text: 'Backup AI test succeeded cleanly (Gemini bypassed).',
        type: 'success'
      });
    } catch (err: any) {
      const msg = err?.message || 'Backup AI test failed';
      setBackupTestResult({
        ok: false,
        text: msg
      });
      onStatusMessage({
        text: msg,
        type: 'error'
      });
    } finally {
      setIsTestingBackup(false);
    }
  };

  const handleRefreshNewsNow = async () => {
    setIsRefreshingNews(true);
    try {
      const updated = await refreshAiNewsStudioNow(adminPin, true);
      setStudioState(updated);
      setDraft(updated.config);
      if (updated.lastError) {
        onStatusMessage({
          text: `News fetch reported issue: ${updated.lastError}`,
          type: 'error'
        });
      } else {
        onStatusMessage({
          text: `Fetched ${updated.bulletins.length} verified sports bulletins & generated Urdu broadcast scripts.`,
          type: 'success'
        });
      }
    } catch (err: any) {
      onStatusMessage({
        text: err?.message || 'Failed to fetch verified sports news',
        type: 'error'
      });
    } finally {
      setIsRefreshingNews(false);
    }
  };

  const handlePreviewVoice = async () => {
    if (!draft) return;
    setIsPreviewingVoice(true);
    try {
      const blob = await previewAiNewsVoiceSample(draft.voiceName, draft.anchorName, adminPin);
      const url = URL.createObjectURL(blob);
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
      }
      const audio = new Audio(url);
      audio.playbackRate = draft.speechRate || 1.0;
      previewAudioRef.current = audio;
      audio.onended = () => URL.revokeObjectURL(url);
      await audio.play();
      onStatusMessage({
        text: `Playing Gemini Urdu Voice preview (${draft.voiceName}) for ${draft.anchorName}.`,
        type: 'success'
      });
    } catch (err: any) {
      onStatusMessage({
        text: err?.message || 'Could not play Gemini TTS voice preview',
        type: 'error'
      });
    } finally {
      setIsPreviewingVoice(false);
    }
  };

  const handleUploadImageFile = async (
    file: File,
    target: 'logo' | 'anchor'
  ) => {
    const reader = new FileReader();
    if (target === 'logo') setIsUploadingLogo(true);
    else setIsUploadingAnchor(true);

    reader.onload = async () => {
      try {
        const dataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (!dataUrl) throw new Error('Could not read selected file');
        const res = await uploadAdminMedia(
          dataUrl,
          target === 'logo' ? 'studio_logo' : 'studio_anchor',
          adminPin
        );
        if (draft) {
          const patch =
            target === 'logo'
              ? { logoUrl: res.imageUrl }
              : { anchorId: 'custom' as AiNewsAnchorId, customAnchorImageUrl: res.imageUrl };
          setDraft({ ...draft, ...patch });
          await handleSaveConfig(patch);
        }
      } catch (err: any) {
        onStatusMessage({
          text: err?.message || 'Image upload failed',
          type: 'error'
        });
      } finally {
        if (target === 'logo') setIsUploadingLogo(false);
        else setIsUploadingAnchor(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleToggleSponsorAd = async () => {
    if (!draft || isSaving) return;
    const nextEnabled = !Boolean(draft.sponsorAdEnabled);
    const hasVideo = Boolean((draft.sponsorAdVideoUrl || '').trim());
    const patch: Partial<AiNewsStudioConfig> = { sponsorAdEnabled: nextEnabled };
    setDraft({ ...draft, ...patch });
    await handleSaveConfig(patch);
    if (nextEnabled && !hasVideo) {
      onStatusMessage({
        text: 'Sponsor Ad ON — ab company video upload karein ya URL daalein (tab tak news chalti rahegi).',
        type: 'success'
      });
    } else {
      onStatusMessage({
        text: nextEnabled
          ? 'Sponsor Company Video Ad LIVE on AI Studio screen.'
          : 'Sponsor Ad OFF — AI Urdu News wapas live chal rahi hai.',
        type: 'success'
      });
    }
  };

  const handleUploadSponsorVideoFile = async (file: File) => {
    if (!draft) return;
    setIsUploadingSponsorVideo(true);
    setSponsorUploadProgress(2);
    setSponsorUploadStatus('Preparing sponsor video...');
    try {
      const res = await uploadTvVideoAsset(
        file,
        file.name,
        adminPin,
        'tv_ads',
        (pct, stage) => {
          setSponsorUploadProgress(pct);
          setSponsorUploadStatus(stage);
        }
      );
      const patch: Partial<AiNewsStudioConfig> = {
        sponsorAdVideoUrl: res.url,
        sponsorAdEnabled: true
      };
      setDraft({ ...draft, ...patch });
      await handleSaveConfig(patch);
      onStatusMessage({
        text: 'Company sponsor video uploaded & live on AI Studio screen!',
        type: 'success'
      });
    } catch (err: any) {
      onStatusMessage({
        text: err?.message || 'Sponsor video upload failed',
        type: 'error'
      });
    } finally {
      setIsUploadingSponsorVideo(false);
      setSponsorUploadProgress(0);
      setSponsorUploadStatus('');
      if (sponsorVideoFileInputRef.current) {
        sponsorVideoFileInputRef.current.value = '';
      }
    }
  };

  const handleClearSponsorAd = async () => {
    if (!draft || isSaving) return;
    const patch: Partial<AiNewsStudioConfig> = {
      sponsorAdEnabled: false,
      sponsorAdCompanyName: '',
      sponsorAdVideoUrl: '',
      sponsorAdLinkUrl: '',
      sponsorAdCaption: '',
      sponsorAdAutoplay: false,
      sponsorAdModestBranding: true,
      sponsorAdRelZero: true
    };
    setDraft({ ...draft, ...patch });
    await handleSaveConfig(patch);
    onStatusMessage({
      text: 'Sponsor video hata diya gaya — Advertisement Screen par ab News chal rahi hai.',
      type: 'success'
    });
  };

  const sponsorYtTarget = useMemo(
    () => (draft?.sponsorAdVideoUrl ? parseYouTubeTarget(draft.sponsorAdVideoUrl) : null),
    [draft?.sponsorAdVideoUrl]
  );

  const sponsorYoutubePreviewUrl = useMemo(() => {
    if (!sponsorYtTarget || !draft) return '';
    const autoplayFlag = draft.sponsorAdAutoplay ? '1' : '0';
    const modestFlag = draft.sponsorAdModestBranding === false ? '0' : '1';
    const relFlag = draft.sponsorAdRelZero === false ? '1' : '0';
    if (sponsorYtTarget.kind === 'playlist' && sponsorYtTarget.playlistId) {
      const base = sponsorYtTarget.videoId
        ? `https://www.youtube.com/embed/${sponsorYtTarget.videoId}`
        : 'https://www.youtube.com/embed/videoseries';
      return `${base}?list=${encodeURIComponent(sponsorYtTarget.playlistId)}&autoplay=${autoplayFlag}&modestbranding=${modestFlag}&rel=${relFlag}&playsinline=1`;
    }
    if (sponsorYtTarget.videoId) {
      return `https://www.youtube.com/embed/${sponsorYtTarget.videoId}?autoplay=${autoplayFlag}&modestbranding=${modestFlag}&rel=${relFlag}&playsinline=1`;
    }
    return '';
  }, [
    sponsorYtTarget,
    draft?.sponsorAdAutoplay,
    draft?.sponsorAdModestBranding,
    draft?.sponsorAdRelZero
  ]);

  const generatedSponsorEmbedHtml = useMemo(() => {
    const vid = sponsorYtTarget?.videoId || '[VIDEO_ID]';
    const autoplayFlag = draft?.sponsorAdAutoplay ? '1' : '0';
    const modestFlag = draft?.sponsorAdModestBranding === false ? '0' : '1';
    const relFlag = draft?.sponsorAdRelZero === false ? '1' : '0';
    const captionText = (draft?.sponsorAdCaption || '').trim() || 'Live Cricket Match Highlights';
    const srcUrl =
      sponsorYtTarget?.kind === 'playlist' && sponsorYtTarget.playlistId
        ? `https://www.youtube.com/embed/${sponsorYtTarget.videoId || 'videoseries'}?list=${encodeURIComponent(sponsorYtTarget.playlistId)}&autoplay=${autoplayFlag}&modestbranding=${modestFlag}&rel=${relFlag}`
        : `https://www.youtube.com/embed/${vid}?autoplay=${autoplayFlag}&modestbranding=${modestFlag}&rel=${relFlag}`;

    return `<figure style="margin: 0 auto; max-width: 560px; width: 100%; font-family: system-ui, sans-serif;">\n  <div style="position: relative; width: 100%; padding-bottom: 56.25%; height: 0; overflow: hidden; border-radius: 12px; background: #000;">\n    <iframe width="560" height="315" src="${srcUrl}" title="${captionText.replace(/"/g, '&quot;')}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0;"></iframe>\n  </div>\n  <figcaption style="margin-top: 8px; text-align: center; font-size: 14px; font-weight: 600; color: #e2e8f0;">${captionText}</figcaption>\n</figure>`;
  }, [
    sponsorYtTarget,
    draft?.sponsorAdAutoplay,
    draft?.sponsorAdModestBranding,
    draft?.sponsorAdRelZero,
    draft?.sponsorAdCaption
  ]);

  const toggleCategory = (catId: AiNewsCategory) => {
    if (!draft) return;
    const exists = draft.categories.includes(catId);
    const next = exists
      ? draft.categories.filter((c) => c !== catId)
      : [...draft.categories, catId];
    if (next.length === 0) return;
    setDraft({ ...draft, categories: next });
  };

  const handleUpdateBulletin = async (
    bulletinId: string,
    patch: { editorialCategory?: AiNewsEditorialCategory; isBreaking?: boolean }
  ) => {
    setBusyBulletinId(bulletinId);
    try {
      const updated = await updateAiNewsBulletin(bulletinId, patch, adminPin);
      setStudioState(updated);
      onStatusMessage({
        text: 'News bulletin category & status updated live.',
        type: 'success'
      });
    } catch (err: any) {
      onStatusMessage({
        text: err?.message || 'Failed to update bulletin',
        type: 'error'
      });
    } finally {
      setBusyBulletinId(null);
    }
  };

  const handleDeleteBulletin = async (bulletinId: string) => {
    setBusyBulletinId(bulletinId);
    try {
      const updated = await deleteAiNewsBulletin(bulletinId, adminPin);
      setStudioState(updated);
      onStatusMessage({
        text: 'Bulletin removed from AI News Studio queue.',
        type: 'success'
      });
    } catch (err: any) {
      onStatusMessage({
        text: err?.message || 'Failed to delete bulletin',
        type: 'error'
      });
    } finally {
      setBusyBulletinId(null);
    }
  };

  const allBulletins = studioState?.bulletins || [];

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: allBulletins.length };
    for (const cat of AI_NEWS_EDITORIAL_CATEGORIES) {
      counts[cat.id] = 0;
    }
    for (const b of allBulletins) {
      const key = b.editorialCategory || 'General';
      counts[key] = (counts[key] || 0) + 1;
    }
    return counts;
  }, [allBulletins]);

  const filteredBulletins = useMemo(() => {
    const q = queueSearchQuery.trim().toLowerCase();
    return allBulletins.filter((b) => {
      const bCat = b.editorialCategory || 'General';
      if (filterCategory !== 'All' && bCat !== filterCategory) return false;
      if (!q) return true;
      return (
        b.englishHeadline.toLowerCase().includes(q) ||
        b.urduHeadline.toLowerCase().includes(q) ||
        (b.matchedPlayerName || '').toLowerCase().includes(q) ||
        (b.matchedTeamCode || '').toLowerCase().includes(q) ||
        bCat.toLowerCase().includes(q)
      );
    });
  }, [allBulletins, filterCategory, queueSearchQuery]);

  if (isLoading || !draft) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-xs text-slate-300 flex items-center gap-2">
        <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
        <span>Loading ADVERTISEMENT SCREEN AI News Studio...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Studio Header & Quick Actions */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-black text-[10px] uppercase tracking-wider">
              AI SPORTS NEWS TV STUDIO
            </span>
            <span className="text-[11px] text-slate-400">
              Google Search Grounding + Pakistani Urdu Anchor + Gemini TTS
            </span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
            <Radio className="w-5 h-5 text-emerald-400" />
            <span>{draft.companyName || 'ADVERTISEMENT SCREEN'} Control Desk</span>
          </h2>
          <p className="text-xs text-slate-400">
            Live cricket match na hone par Broadcast TV automatically Urdu AI Sports News mode mein chala jata hai.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <a
            href="?view=news-tv"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Tv className="w-3.5 h-3.5 text-sky-400" />
            <span>Open 24/7 News TV</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>

          <button
            type="button"
            disabled={isRefreshingNews || studioState?.isFetching}
            onClick={handleRefreshNewsNow}
            className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-black inline-flex items-center gap-1.5 shadow whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingNews || studioState?.isFetching ? 'animate-spin' : ''}`} />
            <span>{isRefreshingNews || studioState?.isFetching ? 'Gathering News...' : 'Fetch Verified News Now'}</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleSaveConfig()}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white text-xs font-black inline-flex items-center gap-1.5 shadow whitespace-nowrap"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving...' : 'Save Studio Settings'}</span>
          </button>
        </div>
      </div>

      {/* Master AI Model ON / OFF Switch (API Key Protection) */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
          draft.enabled
            ? 'bg-emerald-950/35 border-emerald-500/45'
            : 'bg-slate-900 border-rose-500/40'
        }`}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
              draft.enabled
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                : 'bg-rose-500/15 border-rose-400/40 text-rose-300'
            }`}
          >
            <Power className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-black text-white">
                AI Model Status: {draft.enabled ? 'ON (Active)' : 'OFF (API Key Protected)'}
              </span>
              <span
                className={`text-[11px] font-bold ${
                  draft.enabled ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {draft.enabled
                  ? `· Auto-refresh every ${draft.refreshIntervalMinutes} mins`
                  : '· Zero background Gemini API or public TTS usage'}
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              {draft.enabled
                ? 'Gemini Google Search news updates aur Urdu TTS audio generation ON hai. API key bachane ke liye jab zaroorat na ho isay 1 click mein OFF kar dein.'
                : 'AI Model bilkul OFF hai—koi automatic Gemini Search call ya public TTS API request nahi jayegi, is liye aapki API key safe rahegi.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          disabled={isSaving}
          onClick={handleToggleAiModelMaster}
          aria-pressed={draft.enabled}
          className={`px-4 py-2.5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-2 shadow whitespace-nowrap shrink-0 min-h-[42px] transition-colors disabled:opacity-60 ${
            draft.enabled
              ? 'bg-rose-600 hover:bg-rose-500 text-white'
              : 'bg-emerald-600 hover:bg-emerald-500 text-white'
          }`}
        >
          <Power className="w-4 h-4" />
          <span>{draft.enabled ? 'Turn AI OFF (Save Key)' : 'Turn AI ON'}</span>
        </button>
      </div>

      {/* Cricket Match AI Chatbot ON / OFF & Backup AI Configuration */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
          chatbotStatus?.enabled ?? true
            ? 'bg-sky-950/35 border-sky-500/45'
            : 'bg-slate-900 border-slate-700'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                chatbotStatus?.enabled ?? true
                  ? 'bg-sky-500/20 border-sky-400/50 text-sky-300'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              <MessageSquare className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-black text-white">
                  Match Chatbot: {(chatbotStatus?.enabled ?? true) ? 'ON (Live on Website)' : 'OFF (Paused)'}
                </span>
                <span className="text-[11px] font-semibold text-slate-300">
                  · Primary: {chatbotStatus?.hasGeminiKey ? 'Gemini Ready' : 'Gemini Key Missing'} · Backup Key:{' '}
                  {chatbotStatus?.hasBackupKey ? 'Saved in Secrets' : 'Not Set in Secrets'}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Users match ke baare mein English, Urdu ya Hindi mein CREX live score se sawal kar sakte hain. Gemini quota khatam hone par niche select kiya hua Backup AI automatically chal jata hai.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isTogglingChatbot}
              onClick={handleToggleChatbot}
              aria-pressed={chatbotStatus?.enabled ?? true}
              className={`px-4 py-2.5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-2 shadow whitespace-nowrap shrink-0 min-h-[42px] transition-colors disabled:opacity-60 ${
                chatbotStatus?.enabled ?? true
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : 'bg-sky-600 hover:bg-sky-500 text-white'
              }`}
            >
              <Power className="w-4 h-4" />
              <span>{(chatbotStatus?.enabled ?? true) ? 'Turn Chatbot OFF' : 'Turn Chatbot ON'}</span>
            </button>
          </div>
        </div>

        {/* Backup Provider Preset + Endpoint URL + Model */}
        <div className="rounded-xl bg-slate-950/65 border border-slate-800 p-3.5 sm:p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="text-xs font-black text-sky-200 uppercase tracking-wide">
              Backup AI Provider Settings (Gemini Failover)
            </div>
            <div className="text-[11px] text-slate-400">
              API Key sirf <span className="text-slate-200 font-semibold">Settings → Secrets → FREE_LLM_API_KEY</span> mein rakhein
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {CHATBOT_BACKUP_PRESETS.map((preset) => {
              const active = backupPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectBackupPreset(preset.id)}
                  className={`text-left rounded-xl border px-3 py-2 transition-colors ${
                    active
                      ? 'bg-sky-600/25 border-sky-400 text-white'
                      : 'bg-slate-900/80 border-slate-700/80 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold truncate">{preset.label}</span>
                    <span
                      className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
                        active ? 'bg-sky-400/25 text-sky-200' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {preset.badge}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Backup Endpoint URL
              </label>
              <input
                type="url"
                value={backupUrl}
                onChange={(e) => setBackupUrl(e.target.value)}
                placeholder="https://api.groq.com/openai/v1/chat/completions"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-slate-300 mb-1">
                Backup Model Name
              </label>
              <input
                type="text"
                value={backupModel}
                onChange={(e) => setBackupModel(e.target.value)}
                placeholder="llama-3.3-70b-versatile ya auto"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-slate-300 leading-relaxed">
              {CHATBOT_BACKUP_PRESETS.find((p) => p.id === backupPreset)?.keyHint}
            </p>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isSavingBackupSettings}
                onClick={handleSaveBackupSettings}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-black inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSavingBackupSettings ? 'Saving...' : 'Save Backup Settings'}</span>
              </button>
              <button
                type="button"
                disabled={isTestingBackup || !chatbotStatus?.hasBackupKey}
                onClick={handleTestChatbotBackup}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 disabled:opacity-50 text-sky-200 text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isTestingBackup ? 'animate-spin' : ''}`} />
                <span>{isTestingBackup ? 'Testing Backup AI...' : 'Test Backup AI'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {backupTestResult && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs space-y-1 ${
            backupTestResult.ok
              ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-100'
              : 'bg-rose-950/30 border-rose-500/40 text-rose-100'
          }`}
        >
          <div className="font-black">
            {backupTestResult.ok
              ? `Backup AI Test Passed${backupTestResult.matchTitle ? ` · ${backupTestResult.matchTitle}` : ''}`
              : 'Backup AI Test Failed'}
          </div>
          <div className="whitespace-pre-line leading-relaxed opacity-95" dir="auto">
            {backupTestResult.text}
          </div>
        </div>
      )}

      {/* Company Sponsor Video / YouTube Embed Ad for Advertisement Screen */}
      <div
        className={`rounded-2xl border p-4 sm:p-5 space-y-4 transition-colors ${
          draft.sponsorAdEnabled && (draft.sponsorAdVideoUrl || '').trim()
            ? 'bg-amber-950/25 border-amber-500/50'
            : 'bg-slate-900 border-slate-800'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                draft.sponsorAdEnabled && (draft.sponsorAdVideoUrl || '').trim()
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              {sponsorYtTarget ? <Youtube className="w-5 h-5" /> : <Film className="w-5 h-5" />}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-sm font-black text-white">
                  Company Sponsor Video &amp; YouTube Embed (Advertisement Screen)
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                    draft.sponsorAdEnabled && (draft.sponsorAdVideoUrl || '').trim()
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-emerald-500/20 border border-emerald-400/40 text-emerald-300'
                  }`}
                >
                  {draft.sponsorAdEnabled && (draft.sponsorAdVideoUrl || '').trim()
                    ? 'Sponsor Video Live'
                    : 'No Sponsor — AI News Active'}
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Advertisement Screen par MP4/WebM video upload karein ya YouTube Video ID / Link / &lt;iframe&gt; embed code daalein (responsive 560×315, autoplay, modestbranding, rel=0 aur neeche caption ke saath). Sponsor OFF karne par wapas AI News chalegi.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={handleToggleSponsorAd}
            aria-pressed={Boolean(draft.sponsorAdEnabled)}
            className={`px-4 py-2.5 rounded-xl text-xs font-black inline-flex items-center justify-center gap-2 shadow whitespace-nowrap shrink-0 min-h-[42px] transition-colors disabled:opacity-60 ${
              draft.sponsorAdEnabled
                ? 'bg-rose-600 hover:bg-rose-500 text-white'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>{draft.sponsorAdEnabled ? 'Turn Sponsor Ad OFF (Show News)' : 'Turn Sponsor Ad ON'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-8 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Company / Sponsor Name (Optional)</label>
                <input
                  type="text"
                  value={draft.sponsorAdCompanyName || ''}
                  onChange={(e) => setDraft({ ...draft, sponsorAdCompanyName: e.target.value })}
                  placeholder="e.g. Jazz 4G / Pepsi / Sponsor Co."
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Sponsor Website Link (Optional)</label>
                <input
                  type="url"
                  value={draft.sponsorAdLinkUrl || ''}
                  onChange={(e) => setDraft({ ...draft, sponsorAdLinkUrl: e.target.value })}
                  placeholder="https://company-website.com"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">
                Video Upload (MP4/WebM) OR YouTube Video ID / Link / &lt;iframe&gt; Code
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  type="text"
                  value={draft.sponsorAdVideoUrl || ''}
                  onChange={(e) => setDraft({ ...draft, sponsorAdVideoUrl: e.target.value })}
                  placeholder="YouTube Video ID (e.g. dQw4w9WgXcQ), YouTube URL, <iframe>, ya MP4 URL"
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
                <input
                  ref={sponsorVideoFileInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadSponsorVideoFile(file);
                  }}
                />
                <button
                  type="button"
                  disabled={isUploadingSponsorVideo || isSaving}
                  onClick={() => sponsorVideoFileInputRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 text-xs font-black inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isUploadingSponsorVideo ? `Uploading ${sponsorUploadProgress}%` : 'Upload Video'}</span>
                </button>
              </div>
              {isUploadingSponsorVideo && (
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between text-[11px] text-amber-200 font-bold">
                    <span>{sponsorUploadStatus || 'Uploading sponsor video...'}</span>
                    <span>{sponsorUploadProgress}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all duration-200"
                      style={{ width: `${sponsorUploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Video Caption + YouTube Embed Options */}
            <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-3 space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-bold text-slate-300">
                    Caption Under Video (Optional)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDraft({ ...draft, sponsorAdCaption: 'Live Cricket Match Highlights' })
                    }
                    className="text-[10px] font-bold text-amber-300 hover:text-amber-200 underline underline-offset-2"
                  >
                    Use &ldquo;Live Cricket Match Highlights&rdquo;
                  </button>
                </div>
                <input
                  type="text"
                  value={draft.sponsorAdCaption || ''}
                  onChange={(e) => setDraft({ ...draft, sponsorAdCaption: e.target.value })}
                  placeholder="Live Cricket Match Highlights"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-0.5">
                <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5">
                  <input
                    type="checkbox"
                    checked={Boolean(draft.sponsorAdAutoplay)}
                    onChange={(e) =>
                      setDraft({ ...draft, sponsorAdAutoplay: e.target.checked })
                    }
                    className="w-3.5 h-3.5 accent-amber-400"
                  />
                  <span>Autoplay ({draft.sponsorAdAutoplay ? 'autoplay=1' : 'autoplay=0'})</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5">
                  <input
                    type="checkbox"
                    checked={draft.sponsorAdModestBranding !== false}
                    onChange={(e) =>
                      setDraft({ ...draft, sponsorAdModestBranding: e.target.checked })
                    }
                    className="w-3.5 h-3.5 accent-amber-400"
                  />
                  <span>modestbranding={draft.sponsorAdModestBranding === false ? '0' : '1'}</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer bg-slate-900 border border-slate-700/80 rounded-lg px-2.5 py-1.5">
                  <input
                    type="checkbox"
                    checked={draft.sponsorAdRelZero !== false}
                    onChange={(e) =>
                      setDraft({ ...draft, sponsorAdRelZero: e.target.checked })
                    }
                    className="w-3.5 h-3.5 accent-amber-400"
                  />
                  <span>rel={draft.sponsorAdRelZero === false ? '1' : '0'}</span>
                </label>
              </div>

              <div className="space-y-1.5 pt-1 border-t border-slate-800/80">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-slate-300">
                    Responsive YouTube Embed Code (560×315)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(generatedSponsorEmbedHtml).catch(() => {});
                      setCopiedSponsorEmbed(true);
                      setTimeout(() => setCopiedSponsorEmbed(false), 2000);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[10px] font-bold text-sky-200 inline-flex items-center gap-1 whitespace-nowrap"
                  >
                    {copiedSponsorEmbed ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedSponsorEmbed ? 'Copied!' : 'Copy Embed Code'}</span>
                  </button>
                </div>
                <pre className="w-full overflow-x-auto rounded-lg bg-slate-900 border border-slate-800 p-2 text-[10px] text-slate-300 font-mono leading-relaxed select-all">
                  {generatedSponsorEmbedHtml}
                </pre>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                disabled={isSaving || isUploadingSponsorVideo}
                onClick={() => handleSaveConfig()}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? 'Saving...' : 'Save Sponsor Ad'}</span>
              </button>

              {(draft.sponsorAdEnabled || (draft.sponsorAdVideoUrl || '').trim()) && (
                <button
                  type="button"
                  disabled={isSaving || isUploadingSponsorVideo}
                  onClick={handleClearSponsorAd}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-rose-600/80 border border-slate-700 text-slate-200 hover:text-white text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove Sponsor &amp; Play News</span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-2">
            <div className="rounded-xl overflow-hidden border border-slate-700 bg-black flex flex-col">
              <div className="aspect-video w-full flex items-center justify-center bg-black">
                {sponsorYoutubePreviewUrl ? (
                  <iframe
                    key={sponsorYoutubePreviewUrl}
                    width={560}
                    height={315}
                    src={sponsorYoutubePreviewUrl}
                    title={(draft.sponsorAdCaption || '').trim() || 'YouTube Sponsor Preview'}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                    className="w-full h-full border-0 bg-black"
                  />
                ) : (draft.sponsorAdVideoUrl || '').trim() ? (
                  <video
                    key={draft.sponsorAdVideoUrl}
                    src={
                      draft.sponsorAdVideoUrl!.startsWith('/api/')
                        ? buildApiUrl(draft.sponsorAdVideoUrl!)
                        : draft.sponsorAdVideoUrl
                    }
                    controls
                    muted
                    playsInline
                    className="w-full h-full object-contain bg-black"
                  />
                ) : (
                  <div className="text-center p-4 space-y-1">
                    <Film className="w-7 h-7 text-slate-600 mx-auto" />
                    <div className="text-[11px] font-bold text-slate-400">No Video / YouTube ID Added</div>
                    <div className="text-[10px] text-slate-500">Advertisement Screen par abhi News chal rahi hai</div>
                  </div>
                )}
              </div>
              {(draft.sponsorAdCaption || '').trim() && (
                <div className="bg-slate-950 border-t border-slate-800 px-3 py-1.5 text-center">
                  <p className="text-xs font-bold text-amber-100 truncate">
                    {draft.sponsorAdCaption!.trim()}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Status / Error Banner */}
      {studioState?.lastError && (
        <div className="rounded-2xl border border-amber-500/45 bg-amber-950/30 px-4 py-3 text-xs text-amber-100 flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-black text-amber-200">AI Newsroom Status Notice</div>
              <div className="mt-0.5 leading-relaxed">{studioState.lastError}</div>
              {studioState.nextScheduledFetchAt > Date.now() && (
                <div className="mt-1 text-[11px] text-amber-300/80">
                  Next automatic retry at{' '}
                  {new Date(studioState.nextScheduledFetchAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                  . You can also click Fetch Verified News Now to retry manually.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. Broadcast Mode & Branding Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Branding & Auto Broadcast Mode */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2 pb-2 border-b border-slate-800">
            <ImageIcon className="w-4 h-4 text-amber-400" />
            <span>Company Branding &amp; Broadcast Mode</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
              <div>
                <div className="text-xs font-black text-white">AI Studio Enabled</div>
                <div className="text-[11px] text-slate-400">Auto background updates</div>
              </div>
              <input
                type="checkbox"
                checked={draft.enabled}
                onChange={(e) => setDraft({ ...draft, enabled: e.target.checked })}
                className="w-4 h-4 accent-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
              <div>
                <div className="text-xs font-black text-white">Auto Switch (No Match)</div>
                <div className="text-[11px] text-slate-400">Show News TV when idle</div>
              </div>
              <input
                type="checkbox"
                checked={draft.autoSwitchOnNoMatch}
                onChange={(e) => setDraft({ ...draft, autoSwitchOnNoMatch: e.target.checked })}
                className="w-4 h-4 accent-emerald-500"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Company / Channel Name</label>
            <input
              type="text"
              value={draft.companyName}
              onChange={(e) => setDraft({ ...draft, companyName: e.target.value })}
              placeholder="ADVERTISEMENT SCREEN"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2 text-sm font-bold text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-300">Channel Logo (URL or Upload)</label>
            <div className="flex items-center gap-3">
              <img
                src={draft.logoUrl ? (draft.logoUrl.startsWith('/api/') ? buildApiUrl(draft.logoUrl) : draft.logoUrl) : defaultChannelLogo}
                alt="Channel logo preview"
                className="w-12 h-12 rounded-xl object-cover border border-amber-400/50 bg-slate-950 shrink-0"
              />
              <input
                type="text"
                value={draft.logoUrl}
                onChange={(e) => setDraft({ ...draft, logoUrl: e.target.value })}
                placeholder="Leave empty for built-in studio emblem"
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
              <input
                ref={logoFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadImageFile(file, 'logo');
                }}
              />
              <button
                type="button"
                disabled={isUploadingLogo}
                onClick={() => logoFileInputRef.current?.click()}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{isUploadingLogo ? 'Uploading...' : 'Upload'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-300">News Refresh (Mins)</label>
              <input
                type="number"
                min={5}
                max={180}
                value={draft.refreshIntervalMinutes}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    refreshIntervalMinutes: Math.max(5, Math.min(180, Number(e.target.value) || 15))
                  })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-300">Slide Fallback (Sec)</label>
              <input
                type="number"
                min={10}
                max={90}
                value={draft.bulletinDurationSec}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    bulletinDurationSec: Math.max(10, Math.min(90, Number(e.target.value) || 22))
                  })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-300">Ticker Speed</label>
              <select
                value={draft.tickerSpeed}
                onChange={(e) =>
                  setDraft({ ...draft, tickerSpeed: e.target.value as 'slow' | 'normal' | 'fast' })
                }
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
              >
                <option value="slow">Slow</option>
                <option value="normal">Normal</option>
                <option value="fast">Fast</option>
              </select>
            </div>
          </div>
        </div>

        {/* AI Urdu Anchor & Voice Settings */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2 pb-2 border-b border-slate-800">
            <UserCheck className="w-4 h-4 text-sky-400" />
            <span>AI Urdu News Anchor &amp; Studio Voice</span>
          </h3>

          {/* Anchor Preset Picker */}
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                { id: 'male_pk', label: 'Zain Tariq', sub: 'Male Anchor', img: anchorMaleImg, defaultVoice: 'Charon' },
                { id: 'female_pk', label: 'Ayesha Khan', sub: 'Female Anchor', img: anchorFemaleImg, defaultVoice: 'Kore' },
                {
                  id: 'custom',
                  label: 'Custom Anchor',
                  sub: 'Uploaded Photo',
                  img: draft.customAnchorImageUrl
                    ? draft.customAnchorImageUrl.startsWith('/api/')
                      ? buildApiUrl(draft.customAnchorImageUrl)
                      : draft.customAnchorImageUrl
                    : anchorMaleImg,
                  defaultVoice: draft.voiceName
                }
              ] as const
            ).map((preset) => {
              const selected = draft.anchorId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      anchorId: preset.id,
                      anchorName: preset.id === 'custom' ? draft.anchorName : preset.label,
                      voiceName: preset.defaultVoice as AiNewsVoiceName
                    })
                  }
                  className={`p-2 rounded-xl border text-left transition-all flex flex-col items-center gap-1.5 ${
                    selected
                      ? 'bg-sky-500/20 border-sky-400 shadow-md'
                      : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <img
                    src={preset.img}
                    alt={preset.label}
                    className="w-12 h-14 rounded-lg object-cover object-top border border-white/15"
                  />
                  <div className="text-center">
                    <div className="text-[11px] font-black text-white leading-tight">{preset.label}</div>
                    <div className="text-[10px] text-slate-400">{preset.sub}</div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-300">Anchor Name</label>
              <input
                type="text"
                value={draft.anchorName}
                onChange={(e) => setDraft({ ...draft, anchorName: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold text-slate-300">Anchor Desk Title</label>
              <input
                type="text"
                value={draft.anchorTitle}
                onChange={(e) => setDraft({ ...draft, anchorTitle: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
              />
            </div>
          </div>

          {draft.anchorId === 'custom' && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={draft.customAnchorImageUrl}
                onChange={(e) => setDraft({ ...draft, customAnchorImageUrl: e.target.value })}
                placeholder="Custom anchor portrait URL..."
                className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
              <input
                ref={anchorFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleUploadImageFile(file, 'anchor');
                }}
              />
              <button
                type="button"
                disabled={isUploadingAnchor}
                onClick={() => anchorFileInputRef.current?.click()}
                className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-slate-200 whitespace-nowrap"
              >
                {isUploadingAnchor ? 'Uploading...' : 'Upload Photo'}
              </button>
            </div>
          )}

          {/* Voice Selection + Test Urdu Voice Button */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-7 space-y-1">
              <label className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5 text-emerald-400" />
                <span>Gemini Urdu Broadcast Voice</span>
              </label>
              <select
                value={draft.voiceName}
                onChange={(e) => setDraft({ ...draft, voiceName: e.target.value as AiNewsVoiceName })}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
              >
                {AI_NEWS_VOICES.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label} — {v.tone}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-5">
              <button
                type="button"
                disabled={isPreviewingVoice}
                onClick={handlePreviewVoice}
                className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 text-xs font-black inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{isPreviewingVoice ? 'Synthesizing...' : 'Test Urdu Voice'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-300">
                <span>Speech Speed</span>
                <span className="text-sky-300 font-mono">{draft.speechRate.toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.8}
                max={1.35}
                step={0.05}
                value={draft.speechRate}
                onChange={(e) => setDraft({ ...draft, speechRate: Number(e.target.value) })}
                className="w-full accent-emerald-500"
              />
            </div>

            <div className="flex items-center justify-between gap-3">
              <label className="flex items-center gap-2 text-xs font-bold text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.autoSpeak}
                  onChange={(e) => setDraft({ ...draft, autoSpeak: e.target.checked })}
                  className="w-4 h-4 accent-emerald-500"
                />
                <span>Auto-Speak Urdu</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-bold text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={draft.showSourcesOnScreen}
                  onChange={(e) => setDraft({ ...draft, showSourcesOnScreen: e.target.checked })}
                  className="w-4 h-4 accent-emerald-500"
                />
                <span>Show Sources</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* 3. BroadcastView Scrolling News Ticker Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
              <TypeIcon className="w-4 h-4 text-rose-400" />
              <span>BroadcastView Scrolling News Ticker</span>
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Pulls breaking headlines from AI News Studio or streams custom manual text on the Broadcast screen.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap shrink-0">
            <button
              type="button"
              role="switch"
              aria-checked={draft.broadcastTickerEnabled}
              disabled={isSaving}
              onClick={() => {
                const next = !draft.broadcastTickerEnabled;
                setDraft({ ...draft, broadcastTickerEnabled: next });
                handleSaveConfig({ broadcastTickerEnabled: next });
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 border transition-all whitespace-nowrap shrink-0 disabled:opacity-60 ${
                draft.broadcastTickerEnabled
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400'
                  : 'bg-slate-950 hover:bg-slate-800 text-slate-300 border-slate-700'
              }`}
            >
              {draft.broadcastTickerEnabled ? (
                <Eye className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>
                {draft.broadcastTickerEnabled ? 'Visible on Broadcast' : 'Hidden on Broadcast'}
              </span>
            </button>

            <button
              type="button"
              disabled={isSaving}
              onClick={() => handleSaveConfig()}
              className="px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-60 text-white text-xs font-black inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Save className="w-3.5 h-3.5 shrink-0" />
              <span>{isSaving ? 'Syncing...' : 'Apply Ticker Live'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Source Mode & Breaking Filter */}
          <div className="lg:col-span-5 space-y-3">
            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                Ticker Content Mode
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'auto', label: 'AI Breaking' },
                    { id: 'manual', label: 'Manual Only' },
                    { id: 'combined', label: 'Combined' }
                  ] as Array<{ id: BroadcastTickerMode; label: string }>
                ).map((opt) => {
                  const selected = draft.broadcastTickerMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDraft({ ...draft, broadcastTickerMode: opt.id })}
                      className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition-all whitespace-nowrap ${
                        selected
                          ? 'bg-emerald-500/20 border-emerald-400 text-white'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800 cursor-pointer">
              <div className="min-w-0 pr-3">
                <div className="text-xs font-black text-white">Breaking News Filter</div>
                <div className="text-[11px] text-slate-400">
                  Prioritize breaking AI bulletins (falls back to top verified news if none marked breaking)
                </div>
              </div>
              <input
                type="checkbox"
                checked={draft.broadcastTickerBreakingOnly}
                onChange={(e) =>
                  setDraft({ ...draft, broadcastTickerBreakingOnly: e.target.checked })
                }
                className="w-4 h-4 accent-emerald-500 shrink-0"
              />
            </label>
          </div>

          {/* Manual Ticker Text Editor */}
          <div className="lg:col-span-7 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                Manual Ticker Text (English / اردو)
              </label>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono tabular-nums text-slate-400">
                  {(draft.broadcastTickerManualText || '').length}/800
                </span>
                {draft.broadcastTickerManualText && (
                  <button
                    type="button"
                    onClick={() => setDraft({ ...draft, broadcastTickerManualText: '' })}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[11px] font-bold text-slate-300"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>
            <textarea
              dir="auto"
              rows={3}
              maxLength={800}
              value={draft.broadcastTickerManualText}
              onChange={(e) =>
                setDraft({ ...draft, broadcastTickerManualText: e.target.value })
              }
              placeholder="Example: BREAKING: Pakistan squad announced for T20 series | بابر اعظم کی شاندار واپسی"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
            <p className="text-[11px] text-slate-400">
              Separate multiple ticker headlines using <code className="text-slate-200">|</code> or a new line. Works in Manual Only or Combined mode.
            </p>
          </div>
        </div>

        {/* Live Ticker Preview */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
            <span>BroadcastView Live Preview</span>
            {!draft.broadcastTickerEnabled && (
              <span className="text-amber-400">
                Currently hidden on BroadcastView (dimmed preview)
              </span>
            )}
          </div>
          <ScrollingNewsTicker
            studioState={studioState}
            previewConfigOverride={draft}
            forceShowInPreview
          />
        </div>
      </div>

      {/* 4. Automated News Categories */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
            <Newspaper className="w-4 h-4 text-emerald-400" />
            <span>Verified News Categories (Google Search Grounding)</span>
          </h3>
          <span className="text-[11px] text-slate-400">
            Selected: {draft.categories.length} / {AI_NEWS_CATEGORIES.length}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {AI_NEWS_CATEGORIES.map((cat) => {
            const active = draft.categories.includes(cat.id);
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2 ${
                  active
                    ? 'bg-emerald-500/15 border-emerald-400/55 text-white'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate">{cat.label}</div>
                  <div dir="rtl" className="font-urdu text-[11px] text-amber-300 mt-0.5 truncate">
                    {cat.urduLabel}
                  </div>
                </div>
                <CheckCircle2
                  className={`w-4 h-4 shrink-0 ${active ? 'text-emerald-400' : 'text-slate-700'}`}
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Active Broadcast Queue, Category Filter & Content Management */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-slate-800">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Active On-Air Urdu News Queue ({filteredBulletins.length}/{allBulletins.length})
            </span>
          </h3>
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
            <span>
              Last Fetch:{' '}
              <strong className="text-slate-200 tabular-nums">
                {studioState?.lastFetchedAt
                  ? new Date(studioState.lastFetchedAt).toLocaleString()
                  : 'Never'}
              </strong>
            </span>
            <span>
              Deduplicated Stories Tracked:{' '}
              <strong className="text-emerald-300 tabular-nums">
                {studioState?.coveredHistoryCount || 0}
              </strong>
            </span>
          </div>
        </div>

        {/* Category Filter Controls + Broadcast Filter + Search */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-5 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={queueSearchQuery}
              onChange={(e) => setQueueSearchQuery(e.target.value)}
              placeholder="Search bulletins by headline, player, team..."
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-8 pr-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="lg:col-span-3 flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <select
              value={filterCategory}
              onChange={(e) =>
                setFilterCategory(e.target.value as 'All' | AiNewsEditorialCategory)
              }
              aria-label="Category filter for news bulletins"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white focus:outline-none focus:border-sky-500"
            >
              <option value="All">Category: All ({categoryCounts.All})</option>
              {AI_NEWS_EDITORIAL_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.label} ({categoryCounts[cat.id] || 0})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4 flex items-center gap-2">
            <label
              htmlFor="broadcast-category-lock"
              className="text-[11px] font-bold text-slate-400 whitespace-nowrap shrink-0"
            >
              On-Air Filter:
            </label>
            <select
              id="broadcast-category-lock"
              value={draft.broadcastCategoryFilter || 'All'}
              disabled={isSaving}
              onChange={(e) => {
                const nextCat = e.target.value as 'All' | AiNewsEditorialCategory;
                setDraft({ ...draft, broadcastCategoryFilter: nextCat });
                handleSaveConfig({ broadcastCategoryFilter: nextCat });
              }}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-emerald-300 focus:outline-none focus:border-emerald-500"
            >
              <option value="All">All Categories (Auto Rotate)</option>
              {AI_NEWS_EDITORIAL_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  Broadcast {cat.label} Only
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter AI news bulletins by category"
          className="flex flex-wrap items-center gap-1.5 text-xs"
        >
          {(
            [
              { id: 'All', label: 'All' },
              ...AI_NEWS_EDITORIAL_CATEGORIES.map((c) => ({ id: c.id, label: c.label }))
            ] as Array<{ id: 'All' | AiNewsEditorialCategory; label: string }>
          ).map((tab) => {
            const active = filterCategory === tab.id;
            const count = categoryCounts[tab.id] || 0;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilterCategory(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono tabular-nums text-[11px] ${
                    active ? 'text-sky-100' : 'text-slate-500'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {filteredBulletins.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredBulletins.map((b, idx) => {
              const isBusy = busyBulletinId === b.id;
              const currentEditorial = b.editorialCategory || 'General';
              return (
                <div
                  key={b.id}
                  className="rounded-xl bg-slate-950 border border-slate-800 p-3.5 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="px-2 py-0.5 rounded bg-sky-500/15 border border-sky-400/35 text-sky-300 text-[10px] font-black uppercase tabular-nums">
                          #{idx + 1} • {currentEditorial}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {b.categoryLabel}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleUpdateBulletin(b.id, { isBreaking: !b.isBreaking })
                          }
                          title="Toggle Breaking status"
                          className={`px-2 py-0.5 rounded text-[10px] font-black uppercase transition-colors whitespace-nowrap shrink-0 ${
                            b.isBreaking
                              ? 'bg-rose-600 text-white hover:bg-rose-500'
                              : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {b.isBreaking ? 'Breaking' : 'Mark Breaking'}
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleDeleteBulletin(b.id)}
                          aria-label="Delete bulletin"
                          title="Remove bulletin from queue"
                          className="p-1 rounded bg-slate-900 hover:bg-rose-600/20 border border-slate-800 hover:border-rose-500/40 text-slate-400 hover:text-rose-300 transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div dir="rtl" className="font-urdu text-sm font-bold text-white leading-relaxed">
                      {b.urduHeadline}
                    </div>
                    <div className="text-xs font-semibold text-slate-300">
                      {b.englishHeadline}
                    </div>
                    <p
                      dir="rtl"
                      className="font-urdu text-xs text-slate-400 leading-relaxed line-clamp-3"
                    >
                      {b.urduScript}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      {b.sources.map((s, si) => (
                        <a
                          key={`${s.url}_${si}`}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[10px] text-emerald-300 hover:text-white"
                        >
                          <span>{s.name}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      ))}
                    </div>

                    <select
                      value={currentEditorial}
                      disabled={isBusy}
                      aria-label={`Change category for ${b.englishHeadline}`}
                      onChange={(e) =>
                        handleUpdateBulletin(b.id, {
                          editorialCategory: e.target.value as AiNewsEditorialCategory
                        })
                      }
                      className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[11px] font-bold text-slate-200 focus:outline-none focus:border-sky-500 shrink-0"
                    >
                      {AI_NEWS_EDITORIAL_CATEGORIES.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        ) : allBulletins.length > 0 ? (
          <div className="rounded-xl bg-slate-950/70 border border-slate-800 py-8 px-4 text-center space-y-2.5">
            <div className="text-xs font-bold text-slate-300">
              No bulletins match category &ldquo;{filterCategory}&rdquo;
              {queueSearchQuery.trim() ? ` and search "${queueSearchQuery.trim()}"` : ''}.
            </div>
            <button
              type="button"
              onClick={() => {
                setFilterCategory('All');
                setQueueSearchQuery('');
              }}
              className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold whitespace-nowrap"
            >
              Show All Categories ({allBulletins.length})
            </button>
          </div>
        ) : (
          <div className="text-center py-6 text-xs text-slate-400">
            No bulletins cached yet. Click &ldquo;Fetch Verified News Now&rdquo; to trigger Google Search grounding.
          </div>
        )}
      </div>
    </div>
  );
};
