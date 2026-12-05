import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ChatbotHistoryItem,
  ChatbotLanguage,
  ChatbotMessage,
  ChatbotStatusResponse,
  MatchState
} from '../../types/cricket';
import { askCricketChatbot, fetchChatbotStatus } from '../../services/api';
import { Loader2, RotateCcw, Send, X } from 'lucide-react';

interface CricketChatbotWidgetProps {
  currentMatch?: MatchState | null;
  defaultOpen?: boolean;
  hideLauncher?: boolean;
  dockAlign?: 'left' | 'right';
  onClose?: () => void;
}

type DockAlign = 'left' | 'right';

// Lightweight module bridge so the embedded scoreboard button and global widget stay in sync
// without rendering two duplicate robot launchers on the Broadcast screen.
let scoreboardSlotCount = 0;
let globalWidgetCount = 0;
const scoreboardSlotListeners = new Set<(present: boolean) => void>();
const openRequestListeners = new Set<(align: DockAlign) => void>();

function registerScoreboardSlot(): () => void {
  scoreboardSlotCount += 1;
  scoreboardSlotListeners.forEach((cb) => cb(scoreboardSlotCount > 0));
  return () => {
    scoreboardSlotCount = Math.max(0, scoreboardSlotCount - 1);
    scoreboardSlotListeners.forEach((cb) => cb(scoreboardSlotCount > 0));
  };
}

function useScoreboardSlotPresent(): boolean {
  const [present, setPresent] = useState(() => scoreboardSlotCount > 0);
  useEffect(() => {
    const listener = (val: boolean) => setPresent(val);
    scoreboardSlotListeners.add(listener);
    setPresent(scoreboardSlotCount > 0);
    return () => {
      scoreboardSlotListeners.delete(listener);
    };
  }, []);
  return present;
}

function requestOpenGlobalChatbot(align: DockAlign = 'right'): boolean {
  if (globalWidgetCount <= 0 || openRequestListeners.size === 0) {
    return false;
  }
  openRequestListeners.forEach((cb) => cb(align));
  return true;
}

const LANGUAGE_OPTIONS: Array<{ id: ChatbotLanguage; label: string }> = [
  { id: 'auto', label: 'Auto' },
  { id: 'en', label: 'English' },
  { id: 'ur', label: 'اردو' },
  { id: 'hi', label: 'हिन्दी' }
];

const QUICK_PROMPTS: Record<ChatbotLanguage, string[]> = {
  auto: [
    'Current live score & situation?',
    'Abhi kaun batting aur bowling kar raha hai?',
    'Target aur required run rate kya hai?',
    'Last over highlights?'
  ],
  en: [
    'What is the current live score & match situation?',
    'Who is batting and bowling right now?',
    'What is the target and required run rate?',
    'Summarize the last few balls and commentary'
  ],
  ur: [
    'موجودہ لائیو اسکور اور میچ کی صورتحال کیا ہے؟',
    'اس وقت بیٹنگ اور بولنگ کون کر رہا ہے؟',
    'ٹارگٹ اور درکار رن ریٹ کتنا ہے؟',
    'آخری اوور کا خلاصہ بتائیں'
  ],
  hi: [
    'अभी का लाइव स्कोर और मैच की स्थिति क्या है?',
    'इस समय बल्लेबाजी और गेंदबाजी कौन कर रहा है?',
    'टारगेट और जरूरी रन रेट कितना है?',
    'पिछले कुछ गेंदों का हाल बताएं'
  ]
};

const INPUT_PLACEHOLDERS: Record<ChatbotLanguage, string> = {
  auto: 'Ask in English, Urdu, Roman Urdu, or Hindi...',
  en: 'Ask about live score, batters, overs, or target...',
  ur: 'میچ اسکور، کھلاڑی یا ٹارگٹ کے بارے میں پوچھیں...',
  hi: 'लाइव स्कोर, खिलाड़ी या टारगेट के बारे में पूछें...'
};

const WELCOME_MESSAGES: Record<ChatbotLanguage, string> = {
  auto: 'Ask me anything about the live CREX scoreboard, current batters, bowlers, targets, or recent commentary in English, Urdu, or Hindi.',
  en: 'Ask me anything about the live CREX scoreboard, current batters, bowlers, target, or recent commentary.',
  ur: 'لائیو CREX اسکور، موجودہ بلے بازوں، بولرز، ٹارگٹ یا کمنٹری کے بارے میں اردو میں کچھ بھی پوچھیں۔',
  hi: 'लाइव CREX स्कोरबोर्ड, मौजूदा बल्लेबाजों, गेंदबाजों, लक्ष्य या कमेंट्री के बारे में हिन्दी में कुछ भी पूछें।'
};

const RobotFullMascotSvg: React.FC<{ className?: string }> = ({
  className = 'w-[74px] h-[90px] sm:w-[86px] sm:h-[106px]'
}) => {
  const uid = useId().replace(/:/g, '');
  const bodyWhiteId = `cbBodyWhite-${uid}`;
  const bodyBellyId = `cbBodyBelly-${uid}`;
  const visorId = `cbRobotVisor-${uid}`;
  const blueId = `cbRobotBlue-${uid}`;
  const antennaId = `cbAntennaGlow-${uid}`;

  return (
    <svg
      viewBox="0 0 120 148"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={bodyWhiteId} x1="24" y1="16" x2="96" y2="132" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id={bodyBellyId} x1="28" y1="64" x2="94" y2="122" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
        <linearGradient id={visorId} x1="30" y1="24" x2="90" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <linearGradient id={blueId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
        <radialGradient id={antennaId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#A5F3FC" />
          <stop offset="100%" stopColor="#06B6D4" />
        </radialGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx="60" cy="141" rx="30" ry="5" fill="#020617" opacity="0.32" />

      {/* Antenna */}
      <rect x="57.5" y="9" width="5" height="10" rx="2.5" fill="#94A3B8" />
      <circle cx="60" cy="7.5" r="5" fill={`url(#${antennaId})`} stroke="#FFFFFF" strokeWidth="1.6" />

      {/* Waving Left Arm */}
      <path
        d="M27 72C16 66 12 58 14 48"
        stroke={`url(#${bodyWhiteId})`}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <circle cx="14" cy="46" r="7" fill={`url(#${blueId})`} stroke="#E0F2FE" strokeWidth="1.6" />

      {/* Friendly Right Arm */}
      <path
        d="M93 72C103 78 106 88 103 98"
        stroke={`url(#${bodyWhiteId})`}
        strokeWidth="12"
        strokeLinecap="round"
      />
      <circle cx="102" cy="99" r="7" fill={`url(#${blueId})`} stroke="#E0F2FE" strokeWidth="1.6" />

      {/* Chubby Legs */}
      <rect x="37" y="114" width="16" height="17" rx="8" fill="#64748B" stroke="#CBD5E1" strokeWidth="1.2" />
      <rect x="67" y="114" width="16" height="17" rx="8" fill="#64748B" stroke="#CBD5E1" strokeWidth="1.2" />

      {/* Rounded Boots */}
      <rect x="31" y="125" width="25" height="13" rx="6.5" fill={`url(#${blueId})`} stroke="#E0F2FE" strokeWidth="1.5" />
      <rect x="64" y="125" width="25" height="13" rx="6.5" fill={`url(#${blueId})`} stroke="#E0F2FE" strokeWidth="1.5" />

      {/* Chubby Rounded Torso / Belly */}
      <rect
        x="22"
        y="61"
        width="76"
        height="60"
        rx="29"
        fill={`url(#${bodyBellyId})`}
        stroke="#FFFFFF"
        strokeWidth="2.2"
      />

      {/* Chat Room Screen inside the Robot's Belly */}
      <rect
        x="33"
        y="69"
        width="54"
        height="43"
        rx="13"
        fill={`url(#${visorId})`}
        stroke="#38BDF8"
        strokeWidth="2.2"
      />
      {/* Belly chat header & online dot */}
      <line x1="40" y1="75.5" x2="65" y2="75.5" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" opacity="0.6" />
      <circle cx="77" cy="75.5" r="2.5" fill="#34D399" />

      {/* Incoming AI chat bubble inside belly */}
      <rect x="38" y="80" width="30" height="12" rx="6" fill="#1E293B" stroke="#38BDF8" strokeWidth="1.3" />
      <circle cx="47" cy="86" r="1.8" fill="#67E8F9" />
      <circle cx="53" cy="86" r="1.8" fill="#67E8F9" />
      <circle cx="59" cy="86" r="1.8" fill="#67E8F9" />

      {/* Outgoing reply bubble inside belly */}
      <rect x="51" y="95" width="31" height="11" rx="5.5" fill={`url(#${blueId})`} />
      <line x1="57" y1="100.5" x2="76" y2="100.5" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />

      {/* Neck Collar */}
      <rect x="44" y="57" width="32" height="7" rx="3.5" fill="#475569" stroke="#CBD5E1" strokeWidth="1.2" />

      {/* Audio Ear Pods */}
      <rect x="19" y="29" width="9" height="19" rx="4.5" fill={`url(#${blueId})`} stroke="#E0F2FE" strokeWidth="1.4" />
      <rect x="92" y="29" width="9" height="19" rx="4.5" fill={`url(#${blueId})`} stroke="#E0F2FE" strokeWidth="1.4" />

      {/* Big Cute Robot Head */}
      <rect
        x="25"
        y="16"
        width="70"
        height="44"
        rx="20"
        fill={`url(#${bodyWhiteId})`}
        stroke="#FFFFFF"
        strokeWidth="2.2"
      />
      {/* Glossy forehead highlight */}
      <path d="M38 21.5H82" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" opacity="0.85" />

      {/* Face Visor */}
      <rect
        x="32"
        y="23.5"
        width="56"
        height="29.5"
        rx="13"
        fill={`url(#${visorId})`}
        stroke="#38BDF8"
        strokeWidth="1.8"
      />

      {/* Expressive Glowing Cyan Eyes */}
      <ellipse cx="47" cy="36" rx="4.5" ry="5.5" fill="#38BDF8" />
      <ellipse cx="73" cy="36" rx="4.5" ry="5.5" fill="#38BDF8" />
      <circle cx="45.5" cy="34" r="1.7" fill="#FFFFFF" />
      <circle cx="71.5" cy="34" r="1.7" fill="#FFFFFF" />

      {/* Happy Digital Smile */}
      <path d="M52 44.5C55.5 48.2 64.5 48.2 68 44.5" stroke="#67E8F9" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
};

const RobotHdIcon: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => {
  const uid = useId().replace(/:/g, '');
  const headSmallId = `cbRobotHeadSmall-${uid}`;
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={headSmallId} x1="14" y1="14" x2="50" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#94A3B8" />
        </linearGradient>
      </defs>
      <rect x="30" y="9" width="4" height="8" rx="2" fill="#CBD5E1" />
      <circle cx="32" cy="7.5" r="4.5" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="1.4" />
      <rect x="7" y="27" width="7" height="16" rx="3.5" fill="#0284C7" stroke="#BAE6FD" strokeWidth="1.2" />
      <rect x="50" y="27" width="7" height="16" rx="3.5" fill="#0284C7" stroke="#BAE6FD" strokeWidth="1.2" />
      <rect x="12" y="16" width="40" height="36" rx="13" fill={`url(#${headSmallId})`} stroke="#FFFFFF" strokeWidth="1.8" />
      <rect x="17" y="24" width="30" height="20" rx="8" fill="#020617" stroke="#38BDF8" strokeWidth="1.5" />
      <ellipse cx="25.5" cy="33" rx="3.3" ry="4" fill="#38BDF8" />
      <ellipse cx="38.5" cy="33" rx="3.3" ry="4" fill="#38BDF8" />
      <circle cx="24.5" cy="31.7" r="1.2" fill="#FFFFFF" />
      <circle cx="37.5" cy="31.7" r="1.2" fill="#FFFFFF" />
      <path d="M27.5 39.5C29.5 41.3 34.5 41.3 36.5 39.5" stroke="#67E8F9" strokeWidth="2.1" strokeLinecap="round" />
    </svg>
  );
};

export const CricketChatbotWidget: React.FC<CricketChatbotWidgetProps> = ({
  currentMatch,
  defaultOpen = false,
  hideLauncher = false,
  dockAlign: initialAlign = 'left',
  onClose
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [dockAlign, setDockAlign] = useState<DockAlign>(initialAlign);
  const [language, setLanguage] = useState<ChatbotLanguage>('auto');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatbotMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<ChatbotStatusResponse | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scoreboardSlotPresent = useScoreboardSlotPresent();

  useEffect(() => {
    if (!hideLauncher) {
      globalWidgetCount += 1;
      const onOpenRequest = (align: DockAlign) => {
        setDockAlign(align);
        setIsOpen(true);
      };
      openRequestListeners.add(onOpenRequest);
      return () => {
        openRequestListeners.delete(onOpenRequest);
        globalWidgetCount = Math.max(0, globalWidgetCount - 1);
      };
    }
    return undefined;
  }, [hideLauncher]);

  useEffect(() => {
    let mounted = true;
    const loadStatus = () => {
      fetchChatbotStatus()
        .then((res) => {
          if (mounted && res) setStatus(res);
        })
        .catch(() => {});
    };
    loadStatus();
    const timer = setInterval(loadStatus, 60_000);
    return () => {
      mounted = false;
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [isOpen, messages, isSending]);

  useEffect(() => {
    if (isOpen) {
      fetchChatbotStatus()
        .then((res) => {
          if (res) setStatus(res);
        })
        .catch(() => {});
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  const liveMatchLabel = useMemo(() => {
    if (currentMatch?.title) {
      const overs = `${currentMatch.battingTeam.score.overs}.${currentMatch.battingTeam.score.balls}`;
      const score = `${currentMatch.battingTeam.code} ${currentMatch.battingTeam.score.runs}/${currentMatch.battingTeam.score.wickets} (${overs})`;
      return `${currentMatch.title} · ${score}`;
    }
    if (status?.matchTitle) return status.matchTitle;
    return 'CREX Live Match Center';
  }, [currentMatch, status?.matchTitle]);

  // Hide completely when Admin explicitly turns Chatbot OFF
  if (status && !status.enabled) {
    return null;
  }

  const sendQuestion = async (rawQuestion: string) => {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatbotMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: Date.now()
    };

    const historyPayload: ChatbotHistoryItem[] = messages
      .filter((m) => !m.error)
      .slice(-6)
      .map((m) => ({
        role: m.role,
        text: m.text
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsSending(true);

    try {
      const res = await askCricketChatbot({
        message: trimmed,
        language,
        history: historyPayload
      });

      const assistantMsg: ChatbotMessage = {
        id: `bot_${Date.now()}`,
        role: 'assistant',
        text: res.reply,
        timestamp: Date.now(),
        provider: res.provider,
        failoverUsed: res.failoverUsed
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      const errMsg: ChatbotMessage = {
        id: `err_${Date.now()}`,
        role: 'assistant',
        text: err?.message || 'Unable to get an answer right now. Please try again shortly.',
        timestamp: Date.now(),
        error: true
      };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendQuestion(input);
  };

  const quickPrompts = QUICK_PROMPTS[language];

  const closeDialog = () => {
    setIsOpen(false);
    if (onClose) onClose();
  };

  const showFloatingLauncher = !isOpen && !hideLauncher && !scoreboardSlotPresent;
  const dockPositionClass =
    dockAlign === 'right'
      ? 'sm:left-auto sm:right-5'
      : 'sm:right-auto sm:left-5';

  const dialogNode = isOpen ? (
    <div
      role="dialog"
      aria-label="Cricket AI Match Assistant"
      className={`fixed bottom-3 left-3 right-3 sm:bottom-5 ${dockPositionClass} sm:w-[400px] max-h-[82vh] h-[540px] z-50 bg-white/98 dark:bg-[#071024]/98 backdrop-blur-md border border-slate-300 dark:border-slate-700/90 rounded-2xl shadow-2xl flex flex-col overflow-hidden`}
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-sky-950/80 dark:bg-sky-500/15 border border-sky-400/50 flex items-center justify-center shrink-0">
            <RobotHdIcon className="w-7 h-7" />
          </span>
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-black text-slate-950 dark:text-white truncate">
              Cricket AI Assistant
            </h2>
            <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
              {liveMatchLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              aria-label="Clear chat conversation"
              title="New chat"
              className="w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 flex items-center justify-center transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={closeDialog}
            aria-label="Close Cricket AI Assistant"
            className="w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-800 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Language Selector Bar */}
      <div className="px-3 py-2 border-b border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#09132b] flex items-center justify-between gap-2 shrink-0">
        <div
          role="group"
          aria-label="Response language"
          className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
        >
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = language === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setLanguage(opt.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap truncate">
          {status?.geminiCooldownActive && status?.hasBackupKey
            ? 'Backup: FreeLLMAPI'
            : status?.hasGeminiKey
            ? 'Gemini + Backup'
            : status?.hasBackupKey
            ? 'FreeLLMAPI'
            : 'CREX Live AI'}
        </span>
      </div>

      {/* Messages Scroll Area */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-slate-50/60 dark:bg-[#050b18]/60"
      >
        {messages.length === 0 ? (
          <div className="space-y-3 py-1">
            <div className="rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed" dir="auto">
                {WELCOME_MESSAGES[language]}
              </p>
            </div>

            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 px-0.5">
                Quick Match Questions
              </div>
              <div className="flex flex-col gap-1.5">
                {quickPrompts.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void sendQuestion(q)}
                    dir="auto"
                    className="text-left px-3 py-2 rounded-xl bg-white dark:bg-slate-900 hover:bg-sky-50 dark:hover:bg-sky-500/15 border border-slate-200 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-500/40 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} gap-1`}
              >
                <div
                  dir="auto"
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-sky-600 text-white rounded-br-md'
                      : msg.error
                      ? 'bg-rose-50 dark:bg-rose-950/50 border border-rose-300 dark:border-rose-500/40 text-rose-900 dark:text-rose-200 rounded-bl-md'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-md shadow-xs dark:shadow-none'
                  }`}
                >
                  {msg.text}
                </div>
                {!isUser && !msg.error && msg.provider && (
                  <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 px-1">
                    {msg.provider === 'freellmapi'
                      ? msg.failoverUsed
                        ? 'FreeLLMAPI Backup (Auto-Failover)'
                        : 'FreeLLMAPI'
                      : 'Gemini AI · CREX Live'}
                  </span>
                )}
              </div>
            );
          })
        )}

        {isSending && (
          <div className="flex items-start">
            <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-300">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-sky-600 dark:text-sky-400" />
              <span>Checking CREX live data...</span>
            </div>
          </div>
        )}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="p-2.5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 flex items-center gap-2 shrink-0"
      >
        <input
          ref={inputRef}
          type="text"
          value={input}
          maxLength={500}
          dir="auto"
          onChange={(e) => setInput(e.target.value)}
          placeholder={INPUT_PLACEHOLDERS[language]}
          aria-label="Ask a cricket match question"
          className="flex-1 min-h-[40px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500"
        />
        <button
          type="submit"
          disabled={isSending || !input.trim()}
          aria-label="Send message"
          className="min-w-[40px] min-h-[40px] px-3 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white flex items-center justify-center transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  ) : null;

  return (
    <>
      {/* Floating Full-Body Robot Mascot Launcher (automatically yields when embedded in scoreboard) */}
      {showFloatingLauncher && (
        <button
          type="button"
          onClick={() => {
            setDockAlign('left');
            setIsOpen(true);
          }}
          aria-label="Open Cricket AI Match Assistant - Chat Me"
          className="group fixed bottom-12 left-2 sm:bottom-14 sm:left-4 z-40 inline-flex items-center gap-1.5 bg-transparent p-0 transition-transform duration-150 hover:scale-[1.04] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 rounded-2xl"
        >
          <span className="relative shrink-0 drop-shadow-[0_10px_22px_rgba(2,132,199,0.5)]">
            <RobotFullMascotSvg className="w-[74px] h-[92px] sm:w-[88px] sm:h-[108px]" />
          </span>

          <span className="relative -ml-2 mb-6 inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-2xl rounded-bl-xs bg-gradient-to-r from-sky-600 via-blue-600 to-indigo-600 group-hover:from-sky-500 group-hover:via-blue-500 group-hover:to-indigo-500 text-white border-2 border-white/85 dark:border-sky-300/80 shadow-[0_10px_26px_rgba(2,132,199,0.55)]">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399] animate-pulse shrink-0" />
            <span className="text-sm sm:text-[15px] font-black tracking-wide whitespace-nowrap shrink-0">
              Chat Me
            </span>
          </span>
        </button>
      )}

      {/* Docked Chat Panel (portaled when launched from inside overflow-hidden scoreboard) */}
      {dialogNode &&
        (hideLauncher && typeof document !== 'undefined'
          ? createPortal(dialogNode, document.body)
          : dialogNode)}
    </>
  );
};

/**
 * Compact Robot Chatbot launcher embedded right inside the live Score Box
 * (centered alongside the runs/wickets score like 57/1).
 */
export const ScoreboardChatbotTrigger: React.FC<{ currentMatch?: MatchState | null }> = ({
  currentMatch
}) => {
  const [enabled, setEnabled] = useState(true);
  const [fallbackOpen, setFallbackOpen] = useState(false);

  useEffect(() => {
    const unregister = registerScoreboardSlot();
    let mounted = true;
    fetchChatbotStatus()
      .then((res) => {
        if (mounted && res) setEnabled(Boolean(res.enabled));
      })
      .catch(() => {});
    return () => {
      mounted = false;
      unregister();
    };
  }, []);

  if (!enabled) {
    return null;
  }

  const handleOpen = () => {
    const handledGlobally = requestOpenGlobalChatbot('right');
    if (!handledGlobally) {
      setFallbackOpen(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        aria-label="Open Cricket AI Match Assistant - Chat Me"
        title="Ask Cricket AI Assistant (English / Urdu / Hindi)"
        className="group relative inline-flex items-center gap-1.5 px-2 py-1 sm:px-2.5 sm:py-1 rounded-xl bg-gradient-to-r from-sky-600/95 via-blue-600/95 to-indigo-600/95 hover:from-sky-500 hover:via-blue-500 hover:to-indigo-500 border border-sky-300/75 text-white shadow-[0_6px_18px_rgba(2,132,199,0.45)] transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 shrink-0"
      >
        <RobotFullMascotSvg className="w-7 h-9 sm:w-8 sm:h-10 shrink-0 drop-shadow-[0_3px_8px_rgba(2,132,199,0.55)]" />
        <div className="flex flex-col items-start leading-none text-left pr-0.5">
          <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-black tracking-wide whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 shadow-[0_0_6px_#34d399] animate-pulse shrink-0" />
            <span>Chat Me</span>
          </span>
          <span className="text-[8px] font-bold uppercase tracking-wider text-sky-100/90 whitespace-nowrap mt-0.5">
            AI Bot
          </span>
        </div>
      </button>

      {fallbackOpen && (
        <CricketChatbotWidget
          currentMatch={currentMatch}
          defaultOpen
          hideLauncher
          dockAlign="right"
          onClose={() => setFallbackOpen(false)}
        />
      )}
    </>
  );
};
