import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChatbotHistoryItem,
  ChatbotLanguage,
  ChatbotMessage,
  ChatbotStatusResponse,
  MatchState
} from '../../types/cricket';
import { askCricketChatbot, fetchChatbotStatus } from '../../services/api';
import { Bot, Loader2, MessageSquare, RotateCcw, Send, X } from 'lucide-react';

interface CricketChatbotWidgetProps {
  currentMatch?: MatchState | null;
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

export const CricketChatbotWidget: React.FC<CricketChatbotWidgetProps> = ({ currentMatch }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [language, setLanguage] = useState<ChatbotLanguage>('auto');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatbotMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<ChatbotStatusResponse | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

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

  return (
    <>
      {/* Floating Chat Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Cricket AI Match Assistant"
          className="fixed bottom-16 left-3 sm:bottom-20 sm:left-5 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 min-h-[44px] rounded-2xl bg-sky-600 hover:bg-sky-500 text-white shadow-lg border border-sky-400/50 transition-transform duration-150 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <MessageSquare className="w-4 h-4 shrink-0" />
          <span className="text-xs font-black tracking-wide whitespace-nowrap shrink-0">
            Match AI Chat
          </span>
        </button>
      )}

      {/* Docked Chat Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Cricket AI Match Assistant"
          className="fixed bottom-3 left-3 right-3 sm:right-auto sm:bottom-5 sm:left-5 sm:w-[400px] max-h-[82vh] h-[540px] z-50 bg-white/98 dark:bg-[#071024]/98 backdrop-blur-md border border-slate-300 dark:border-slate-700/90 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50/90 dark:bg-slate-950/70 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-sky-100 dark:bg-sky-500/15 border border-sky-300 dark:border-sky-400/40 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-sky-700 dark:text-sky-300" />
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
                onClick={() => setIsOpen(false)}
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
      )}
    </>
  );
};
