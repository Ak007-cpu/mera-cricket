import fs from 'fs/promises';
import path from 'path';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { crexService } from './crex-service';
import {
  ChatbotAdminConfig,
  ChatbotAskResponse,
  ChatbotBackupPreset,
  ChatbotHistoryItem,
  ChatbotLanguage,
  ChatbotProvider,
  ChatbotStatusResponse,
  InningsScorecard,
  MatchState
} from '../src/types/cricket';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const CHATBOT_CONFIG_FILE = path.join(DATA_DIR, 'chatbot-config.json');

const BACKUP_PRESET_DEFAULTS: Record<ChatbotBackupPreset, { url: string; model: string }> = {
  freellmapi_cloud: { url: 'https://apifreellm.com/api/v1/chat', model: '' },
  groq: { url: 'https://api.groq.com/openai/v1/chat/completions', model: 'llama-3.3-70b-versatile' },
  openrouter: { url: 'https://openrouter.ai/api/v1/chat/completions', model: 'meta-llama/llama-3.3-70b-instruct:free' },
  custom_openai: { url: '', model: 'auto' }
};

function isValidPreset(value: unknown): value is ChatbotBackupPreset {
  return value === 'freellmapi_cloud' || value === 'groq' || value === 'openrouter' || value === 'custom_openai';
}

function validateAndNormalizeBackupUrl(rawInput: string, preset: ChatbotBackupPreset): string {
  const cleaned = String(rawInput || '')
    .trim()
    .replace(/^["']|["']$/g, '')
    .trim();
  if (!cleaned) return '';

  let parsed: URL;
  try {
    parsed = new URL(cleaned);
  } catch {
    throw new Error(
      'Backup Endpoint URL is invalid. Use a full https:// URL (e.g. https://api.groq.com/openai/v1/chat/completions).'
    );
  }

  const hostname = parsed.hostname.toLowerCase();
  const isLocalHost = hostname === 'localhost' || hostname === '127.0.0.1';
  if (parsed.protocol !== 'https:' && !(parsed.protocol === 'http:' && isLocalHost)) {
    throw new Error('Backup Endpoint URL must use https:// (http:// is only allowed for localhost/127.0.0.1).');
  }

  if (
    hostname === '169.254.169.254' ||
    hostname.startsWith('169.254.') ||
    hostname === 'metadata.google.internal' ||
    hostname === 'metadata' ||
    hostname === '0.0.0.0'
  ) {
    throw new Error('Metadata or internal link-local IP addresses are not permitted.');
  }

  // If user pasted an OpenAI base URL ending in /v1 (e.g. http://127.0.0.1:31415/v1), auto-append /chat/completions
  if (preset !== 'freellmapi_cloud' && /\/v1\/?$/i.test(parsed.pathname)) {
    parsed.pathname = `${parsed.pathname.replace(/\/+$/, '')}/chat/completions`;
  }

  return parsed.toString();
}

interface PersistedChatbotConfig extends ChatbotAdminConfig {}

interface RateLimitBucket {
  timestamps: number[];
}

function formatInningsSummary(label: string, sc?: InningsScorecard): string | null {
  if (!sc) return null;
  const topBatters = (sc.batting || [])
    .slice(0, 4)
    .map((b) => `${b.name} ${b.runs}(${b.balls})${b.isNotOut ? '*' : ''}`)
    .join(', ');
  const topBowlers = (sc.bowling || [])
    .slice(0, 4)
    .map((b) => `${b.name} ${b.wickets}/${b.runs} (${b.overs} ov)`)
    .join(', ');
  return [
    `${label}: ${sc.teamName} (${sc.teamCode}) ${sc.totalRuns}/${sc.totalWickets} in ${sc.totalOvers} ov (RR ${sc.runRate})`,
    topBatters ? `Top Batters: ${topBatters}` : '',
    topBowlers ? `Top Bowlers: ${topBowlers}` : ''
  ]
    .filter(Boolean)
    .join(' | ');
}

function formatRecentBallsSummary(match: MatchState): string {
  const balls = (match.recentBalls || []).slice(0, 12);
  if (balls.length === 0) return 'No ball-by-ball log available yet.';
  return balls
    .map((b) => {
      const outcome = b.isWicket
        ? `W (${b.wicketType || 'OUT'})`
        : b.isSix
        ? '6'
        : b.isFour
        ? '4'
        : b.isExtra
        ? `${b.runs}${b.extraType === 'wide' ? 'wd' : b.extraType === 'no-ball' ? 'nb' : 'ex'}`
        : String(b.runs);
      return `${b.ballNumber}: ${outcome} (${b.bowlerName} to ${b.batsmanName})`;
    })
    .join('; ');
}

function isQuotaOrFailoverError(err: unknown): { shouldFailover: boolean; isQuota: boolean; reason: string } {
  const status = Number((err as any)?.status || (err as any)?.code || 0);
  const statusText = String((err as any)?.statusText || '').toUpperCase();
  const message =
    typeof err === 'string'
      ? err
      : typeof (err as any)?.message === 'string'
      ? (err as any).message
      : String(err || 'Unknown error');
  const lower = `${statusText} ${message}`.toLowerCase();

  const isQuota =
    status === 429 ||
    statusText === 'RESOURCE_EXHAUSTED' ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('rate-limit');

  const isAuthOrUnavailable =
    status === 401 ||
    status === 403 ||
    status === 404 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    lower.includes('api_key') ||
    lower.includes('permission_denied') ||
    lower.includes('not set') ||
    lower.includes('timeout') ||
    lower.includes('fetch failed') ||
    lower.includes('unavailable');

  return {
    shouldFailover: isQuota || isAuthOrUnavailable || true,
    isQuota,
    reason: message.slice(0, 260)
  };
}

function detectLanguageInstruction(language: ChatbotLanguage, userText: string): string {
  if (language === 'ur') {
    return 'Respond strictly in natural, clear Urdu (اردو script) with crisp cricket terminology.';
  }
  if (language === 'hi') {
    return 'Respond strictly in natural, clear Hindi (हिन्दी Devanagari script) with crisp cricket terminology.';
  }
  if (language === 'en') {
    return 'Respond strictly in clear, concise English.';
  }

  // Auto mode: detect Urdu script, Devanagari Hindi, or Roman Urdu/Hindi cues
  if (/[\u0600-\u06FF]/.test(userText)) {
    return 'The user wrote in Urdu script. Reply in natural, clear Urdu (اردو script).';
  }
  if (/[\u0900-\u097F]/.test(userText)) {
    return 'The user wrote in Hindi script. Reply in natural, clear Hindi (हिन्दी Devanagari).';
  }
  if (/\b(kya|kiya|kitna|kitne|kaun|kon|kahan|kaisa|kaise|hai|hain|ho|gaya|rahi|raha|jeeta|jeete|jeetega|score|batao|bata|batayen|abhi|kaunse|khel)\b/i.test(userText)) {
    return 'The user wrote in Roman Urdu/Hindi. Reply clearly in Roman Urdu (or simple Urdu/Hindi matching their style) so it is easy to read.';
  }
  return 'Reply in the same language the user used (English, Urdu, or Hindi). Default to concise English if unclear.';
}

class CricketChatbotService {
  private config: PersistedChatbotConfig = {
    enabled: true,
    backupPreset: 'freellmapi_cloud',
    backupUrl: '',
    backupModel: '',
    updatedAt: 0
  };
  private geminiCooldownUntil = 0;
  private ipBuckets = new Map<string, RateLimitBucket>();

  constructor() {
    this.loadConfig().catch(() => {});
  }

  private async loadConfig() {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      const raw = await fs.readFile(CHATBOT_CONFIG_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedChatbotConfig>;
      const preset: ChatbotBackupPreset = isValidPreset(parsed.backupPreset)
        ? parsed.backupPreset
        : 'freellmapi_cloud';
      let safeUrl = '';
      if (typeof parsed.backupUrl === 'string' && parsed.backupUrl.trim()) {
        try {
          safeUrl = validateAndNormalizeBackupUrl(parsed.backupUrl, preset);
        } catch {
          safeUrl = '';
        }
      }
      this.config = {
        enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : true,
        backupPreset: preset,
        backupUrl: safeUrl,
        backupModel: typeof parsed.backupModel === 'string' ? parsed.backupModel.trim().slice(0, 120) : '',
        updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now()
      };
    } catch {
      this.config = {
        enabled: true,
        backupPreset: 'freellmapi_cloud',
        backupUrl: '',
        backupModel: '',
        updatedAt: Date.now()
      };
      await this.saveConfig();
    }
  }

  private async saveConfig() {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(CHATBOT_CONFIG_FILE, JSON.stringify(this.config, null, 2), 'utf-8');
    } catch (err) {
      console.error('[CHATBOT] Failed to persist config:', err);
    }
  }

  public isEnabled(): boolean {
    return this.config.enabled;
  }

  public getAdminConfig(): { status: ChatbotStatusResponse; config: ChatbotAdminConfig } {
    return {
      status: this.getStatus(),
      config: { ...this.config }
    };
  }

  public async setEnabled(enabled: boolean): Promise<ChatbotStatusResponse> {
    this.config = {
      ...this.config,
      enabled: Boolean(enabled),
      updatedAt: Date.now()
    };
    await this.saveConfig();
    return this.getStatus();
  }

  public async updateAdminConfig(patch: {
    enabled?: boolean;
    backupPreset?: unknown;
    backupUrl?: unknown;
    backupModel?: unknown;
  }): Promise<{ status: ChatbotStatusResponse; config: ChatbotAdminConfig }> {
    const nextPreset: ChatbotBackupPreset =
      patch.backupPreset !== undefined
        ? isValidPreset(patch.backupPreset)
          ? patch.backupPreset
          : (() => {
              throw new Error('Invalid backup provider preset.');
            })()
        : this.config.backupPreset;

    const nextUrl =
      patch.backupUrl !== undefined
        ? validateAndNormalizeBackupUrl(String(patch.backupUrl || ''), nextPreset)
        : this.config.backupUrl;

    const nextModel =
      patch.backupModel !== undefined
        ? String(patch.backupModel || '')
            .trim()
            .slice(0, 120)
        : this.config.backupModel;

    this.config = {
      enabled: typeof patch.enabled === 'boolean' ? patch.enabled : this.config.enabled,
      backupPreset: nextPreset,
      backupUrl: nextUrl,
      backupModel: nextModel,
      updatedAt: Date.now()
    };
    await this.saveConfig();
    return this.getAdminConfig();
  }

  public checkRateLimit(clientKey: string): { allowed: boolean; retryAfterSec?: number } {
    const now = Date.now();
    const key = clientKey || 'unknown';
    const existing = this.ipBuckets.get(key) || { timestamps: [] };
    // Keep timestamps within last 1 hour
    const recentHour = existing.timestamps.filter((t) => now - t < 60 * 60_000);
    const recentMinute = recentHour.filter((t) => now - t < 60_000);

    if (recentMinute.length >= 12) {
      const oldestMin = recentMinute[0];
      return {
        allowed: false,
        retryAfterSec: Math.max(5, Math.ceil((60_000 - (now - oldestMin)) / 1000))
      };
    }
    if (recentHour.length >= 80) {
      return { allowed: false, retryAfterSec: 120 };
    }

    recentHour.push(now);
    this.ipBuckets.set(key, { timestamps: recentHour });

    // Light cleanup if map grows
    if (this.ipBuckets.size > 500) {
      for (const [k, b] of this.ipBuckets.entries()) {
        if (b.timestamps.every((t) => now - t > 60 * 60_000)) {
          this.ipBuckets.delete(k);
        }
      }
    }

    return { allowed: true };
  }

  public getStatus(): ChatbotStatusResponse {
    const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
    const hasBackupKey = Boolean(process.env.FREE_LLM_API_KEY?.trim());
    const geminiCooldownActive = Date.now() < this.geminiCooldownUntil;
    const { matchState } = crexService.getActiveMatch();

    let activeProviderHint: ChatbotStatusResponse['activeProviderHint'] = 'unconfigured';
    if (hasGeminiKey && !geminiCooldownActive) {
      activeProviderHint = 'gemini';
    } else if (hasBackupKey) {
      activeProviderHint = 'freellmapi';
    } else if (hasGeminiKey) {
      activeProviderHint = 'gemini';
    }

    return {
      enabled: this.config.enabled,
      hasGeminiKey,
      hasBackupKey,
      geminiCooldownActive,
      activeProviderHint,
      backupPreset: this.config.backupPreset,
      matchTitle: matchState?.title || null,
      matchStatus: matchState?.statusText || null,
      gameState: matchState?.gameState || null
    };
  }

  private buildCrexMatchContext(): { contextText: string; matchTitle: string | null } {
    const { config, matchState } = crexService.getActiveMatch();
    const commentaryFeed = crexService.getCommentaryFeed(10);
    const highlightsFeed = crexService.getMatchHighlights(5);
    const recentMatches = crexService.getMatchHistory().slice(0, 5);

    const lines: string[] = [];
    lines.push(`LIVE CREX DATA TIMESTAMP: ${new Date().toISOString()}`);

    if (matchState) {
      const bat = matchState.battingTeam;
      const bowl = matchState.bowlingTeam;
      const oversLabel = `${bat.score.overs}.${bat.score.balls}`;
      lines.push(`ACTIVE MATCH: ${matchState.title} (${matchState.matchType}) | Series: ${matchState.series}`);
      lines.push(`Venue: ${matchState.venue || 'N/A'} | Toss: ${matchState.toss || 'N/A'}`);
      lines.push(`Game State: ${matchState.gameState.toUpperCase()} | Status: ${matchState.statusText}`);
      lines.push(`Source Mode: ${config?.dataSourceMode || 'auto'} | CREX Connected: ${Boolean(matchState.crexUrl || matchState.crexMatchId)}`);
      lines.push(
        `CURRENT SCORE: ${bat.name} (${bat.code}) ${bat.score.runs}/${bat.score.wickets} in ${oversLabel} overs (CRR: ${matchState.currentRunRate})`
      );
      lines.push(
        `OPPONENT: ${bowl.name} (${bowl.code}) ${bowl.score.runs}/${bowl.score.wickets} in ${bowl.score.overs}.${bowl.score.balls} overs`
      );

      if (matchState.currentInnings === 2 && matchState.target) {
        lines.push(
          `CHASE EQUATION: Target ${matchState.target} | Required Runs: ${matchState.requiredRuns ?? 'N/A'} | Remaining Balls: ${matchState.remainingBalls ?? 'N/A'} | RRR: ${matchState.requiredRunRate ?? 'N/A'}`
        );
      }

      if (matchState.dlsDetails?.applied) {
        lines.push(
          `DLS APPLIED: Revised Target ${matchState.dlsDetails.revisedTarget} in ${matchState.dlsDetails.revisedOvers} ov | Par Score: ${matchState.dlsDetails.parScore ?? 'N/A'}`
        );
      }

      if (matchState.striker?.name) {
        lines.push(
          `STRIKER: ${matchState.striker.name} ${matchState.striker.runs}*(${matchState.striker.balls}b, 4s:${matchState.striker.fours}, 6s:${matchState.striker.sixes}, SR:${matchState.striker.strikeRate})`
        );
      }
      if (matchState.nonStriker?.name) {
        lines.push(
          `NON-STRIKER: ${matchState.nonStriker.name} ${matchState.nonStriker.runs}*(${matchState.nonStriker.balls}b, 4s:${matchState.nonStriker.fours}, 6s:${matchState.nonStriker.sixes}, SR:${matchState.nonStriker.strikeRate})`
        );
      }
      if (matchState.currentPartnership) {
        lines.push(
          `CURRENT PARTNERSHIP: ${matchState.currentPartnership.runs} runs off ${matchState.currentPartnership.balls} balls`
        );
      }
      if (matchState.currentBowler?.name) {
        const bw = matchState.currentBowler;
        lines.push(
          `CURRENT BOWLER: ${bw.name} ${bw.overs} ov, ${bw.maidens}m, ${bw.runs}r, ${bw.wickets}w (Econ: ${bw.economy})`
        );
      }

      lines.push(`RECENT BALLS: ${formatRecentBallsSummary(matchState)}`);

      const firstInn = formatInningsSummary('1st Innings Scorecard', matchState.scorecards?.firstInnings);
      if (firstInn) lines.push(firstInn);
      const secondInn = formatInningsSummary('2nd Innings Scorecard', matchState.scorecards?.secondInnings);
      if (secondInn) lines.push(secondInn);
    } else {
      lines.push('ACTIVE MATCH: No live match is currently connected on CREX.');
    }

    if (commentaryFeed.items.length > 0) {
      const commLines = commentaryFeed.items
        .slice(0, 8)
        .map(
          (c) =>
            `[${c.ballNumber || c.overNumber}] (${c.tag}) ${c.bowlerName} to ${c.batsmanName}: ${
              c.milestoneTitle ? `${c.milestoneTitle} — ` : ''
            }${c.commentary}`
        );
      lines.push(`LATEST COMMENTARY:\n${commLines.join('\n')}`);
    }

    if (highlightsFeed.items.length > 0) {
      const hlLines = highlightsFeed.items
        .slice(0, 5)
        .map(
          (h) =>
            `[${h.ballNumber || 'HL'}] (${h.type}) ${h.batsmanName} vs ${h.bowlerName} — ${h.commentary}`
        );
      lines.push(`KEY MATCH MOMENTS:\n${hlLines.join('\n')}`);
    }

    if (recentMatches.length > 0) {
      const histLines = recentMatches.map(
        (m) =>
          `- ${m.matchTitle || m.series} (${m.format}): ${m.team1.name} ${m.team1.scoreStr} vs ${m.team2.name} ${m.team2.scoreStr} -> ${m.resultSummary}`
      );
      lines.push(`RECENT COMPLETED MATCHES:\n${histLines.join('\n')}`);
    }

    return {
      contextText: lines.join('\n'),
      matchTitle: matchState?.title || null
    };
  }

  private buildSystemInstruction(contextText: string, language: ChatbotLanguage, userQuestion: string): string {
    const langRule = detectLanguageInstruction(language, userQuestion);
    return [
      'You are the official AI Cricket Match Assistant for Live Cricket HD & Studio.',
      'Answer user questions accurately using ONLY the live CREX scoreboard, scorecard, recent balls, commentary, and match history provided below.',
      'Rules:',
      '1. Never invent scores, overs, wickets, targets, or player stats that are not present in the CREX context below.',
      '2. If no live match is currently active or a requested stat is unavailable, state that clearly and share whatever recent/upcoming CREX info is available.',
      '3. Keep answers crisp, helpful, and easy to scan (2-5 short sentences or neat bullet points).',
      `4. LANGUAGE REQUIREMENT: ${langRule}`,
      '',
      '--- LIVE CREX MATCH CONTEXT ---',
      contextText
    ].join('\n');
  }

  private async callGeminiPrimary(
    systemInstruction: string,
    history: ChatbotHistoryItem[],
    userMessage: string
  ): Promise<string> {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not set');
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });

    const contents = [
      ...history.map((h) => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.text }]
      })),
      {
        role: 'user',
        parts: [{ text: userMessage }]
      }
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW
        }
      }
    });

    const reply = (response.text || '').trim();
    if (!reply) {
      throw new Error('Gemini returned an empty response');
    }
    return reply;
  }

  private async callFreeLlmBackup(
    systemInstruction: string,
    history: ChatbotHistoryItem[],
    userMessage: string
  ): Promise<string> {
    const backupKey = process.env.FREE_LLM_API_KEY?.trim();
    if (!backupKey) {
      throw new Error('FREE_LLM_API_KEY is not configured on the server');
    }

    const preset = this.config.backupPreset || 'freellmapi_cloud';
    const presetDefaults = BACKUP_PRESET_DEFAULTS[preset];

    const cleanedAdminUrl = (this.config.backupUrl || '').trim();
    const cleanedEnvUrl = (process.env.FREE_LLM_API_URL || '')
      .trim()
      .replace(/^["']|["']$/g, '')
      .trim();

    let rawUrl = '';
    if (cleanedAdminUrl) {
      rawUrl = cleanedAdminUrl;
    } else if (preset !== 'freellmapi_cloud' && presetDefaults.url) {
      rawUrl = presetDefaults.url;
    } else {
      rawUrl = cleanedEnvUrl || presetDefaults.url || 'https://apifreellm.com/api/v1/chat';
    }

    let parsedUrl: URL;
    try {
      const normalized = validateAndNormalizeBackupUrl(rawUrl, preset);
      parsedUrl = new URL(normalized || 'https://apifreellm.com/api/v1/chat');
    } catch (err: any) {
      throw new Error(
        err?.message ||
          'Backup Endpoint URL is invalid. Select a provider preset in Admin Studio or set a valid https:// URL.'
      );
    }

    const configuredModel =
      this.config.backupModel?.trim() ||
      process.env.FREE_LLM_API_MODEL?.trim() ||
      presetDefaults.model ||
      '';
    const isOpenAiFormat =
      preset !== 'freellmapi_cloud' || /\/chat\/completions\/?$/i.test(parsedUrl.pathname);

    const requestBody = isOpenAiFormat
      ? {
          model: configuredModel || 'auto',
          messages: [
            { role: 'system', content: systemInstruction },
            ...history.map((h) => ({
              role: h.role === 'assistant' ? 'assistant' : 'user',
              content: h.text
            })),
            { role: 'user', content: userMessage }
          ]
        }
      : {
          message: [
            systemInstruction,
            history.length > 0
              ? `\nRecent conversation:\n${history
                  .map((h) => `${h.role === 'assistant' ? 'Assistant' : 'User'}: ${h.text}`)
                  .join('\n')}`
              : '',
            `\nUser question: ${userMessage}`
          ]
            .filter(Boolean)
            .join('\n'),
          ...(configuredModel ? { model: configuredModel } : {})
        };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25_000);

    try {
      const res = await fetch(parsedUrl.toString(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${backupKey}`
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });

      const rawText = await res.text();
      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      const isHtmlUpstream =
        contentType.includes('text/html') || /^\s*(?:<!doctype\b|<html\b)/i.test(rawText);

      let json: any = null;
      if (!isHtmlUpstream) {
        try {
          json = JSON.parse(rawText);
        } catch {
          // non-JSON body
        }
      }

      if (!res.ok) {
        const errDetail = isHtmlUpstream
          ? `Upstream returned an HTML page instead of JSON (blocked or invalid endpoint at ${parsedUrl.origin}).`
          : json?.error?.message || json?.error || json?.message || rawText.slice(0, 200) || `HTTP ${res.status}`;
        throw new Error(`FreeLLMAPI error (${res.status}): ${errDetail}`);
      }

      if (isHtmlUpstream) {
        throw new Error(
          `FreeLLMAPI returned an HTML page (HTTP ${res.status}) instead of JSON from ${parsedUrl.origin}.`
        );
      }

      const reply = String(
        json?.choices?.[0]?.message?.content ||
          json?.response ||
          json?.reply ||
          json?.text ||
          json?.answer ||
          json?.message ||
          ''
      ).trim();

      if (!reply) {
        throw new Error('FreeLLMAPI returned an empty response');
      }
      return reply;
    } finally {
      clearTimeout(timer);
    }
  }

  public async askQuestion(params: {
    message: string;
    language?: ChatbotLanguage;
    history?: ChatbotHistoryItem[];
  }): Promise<ChatbotAskResponse> {
    if (!this.config.enabled) {
      throw new Error('Cricket AI Chatbot is currently turned OFF by the Admin.');
    }

    const cleanMessage = String(params.message || '').trim().slice(0, 500);
    if (!cleanMessage) {
      throw new Error('Please enter a cricket question.');
    }

    const language: ChatbotLanguage =
      params.language === 'en' || params.language === 'ur' || params.language === 'hi'
        ? params.language
        : 'auto';

    const cleanHistory: ChatbotHistoryItem[] = Array.isArray(params.history)
      ? params.history
          .slice(-6)
          .filter(
            (h): h is ChatbotHistoryItem =>
              Boolean(h) &&
              (h.role === 'user' || h.role === 'assistant') &&
              typeof h.text === 'string' &&
              h.text.trim().length > 0
          )
          .map((h) => ({
            role: h.role,
            text: h.text.trim().slice(0, 600)
          }))
      : [];

    const { contextText, matchTitle } = this.buildCrexMatchContext();
    const systemInstruction = this.buildSystemInstruction(contextText, language, cleanMessage);

    const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());
    const hasBackup = Boolean(process.env.FREE_LLM_API_KEY?.trim());
    const inGeminiCooldown = Date.now() < this.geminiCooldownUntil;

    let providerUsed: ChatbotProvider = 'gemini';
    let failoverUsed = false;
    let reply = '';
    let primaryErrorMsg = '';

    // 1. Primary AI: Gemini (unless missing key or currently in quota cooldown with backup available)
    if (hasGemini && !(inGeminiCooldown && hasBackup)) {
      try {
        reply = await this.callGeminiPrimary(systemInstruction, cleanHistory, cleanMessage);
        providerUsed = 'gemini';
        this.geminiCooldownUntil = 0;
      } catch (err) {
        const info = isQuotaOrFailoverError(err);
        primaryErrorMsg = info.reason;
        if (info.isQuota) {
          // Put Gemini on a 5-minute cooldown so requests route cleanly to FreeLLMAPI backup
          this.geminiCooldownUntil = Date.now() + 5 * 60_000;
          console.warn('[CHATBOT] Gemini quota reached — switching automatically to FreeLLMAPI backup.');
        } else {
          console.warn('[CHATBOT] Gemini primary failed, attempting FreeLLMAPI backup:', info.reason);
        }
      }
    } else if (!hasGemini) {
      primaryErrorMsg = 'GEMINI_API_KEY is not configured';
    } else if (inGeminiCooldown && hasBackup) {
      primaryErrorMsg = 'Gemini quota cooldown active';
    }

    // 2. Backup AI: FreeLLMAPI (automatic failover when Gemini fails or quota exhausted)
    if (!reply) {
      if (!hasBackup) {
        if (!hasGemini) {
          throw new Error(
            'No AI keys configured yet. Set GEMINI_API_KEY (primary) and FREE_LLM_API_KEY (backup) in server secrets.'
          );
        }
        throw new Error(
          `Gemini AI unavailable (${primaryErrorMsg || 'quota limit reached'}) and FreeLLMAPI backup key (FREE_LLM_API_KEY) is not set yet.`
        );
      }

      try {
        reply = await this.callFreeLlmBackup(systemInstruction, cleanHistory, cleanMessage);
        providerUsed = 'freellmapi';
        failoverUsed = true;
      } catch (backupErr: any) {
        const backupMsg = backupErr?.message || 'FreeLLMAPI request failed';
        throw new Error(
          primaryErrorMsg
            ? `Primary Gemini failed (${primaryErrorMsg}) and FreeLLMAPI backup failed (${backupMsg}).`
            : backupMsg
        );
      }
    }

    return {
      success: true,
      reply,
      provider: providerUsed,
      failoverUsed,
      matchTitle,
      language
    };
  }

  public async testBackupProvider(params?: {
    message?: string;
    language?: ChatbotLanguage;
  }): Promise<ChatbotAskResponse> {
    const hasBackup = Boolean(process.env.FREE_LLM_API_KEY?.trim());
    if (!hasBackup) {
      throw new Error('FREE_LLM_API_KEY is not configured on the server.');
    }

    const cleanMessage =
      String(params?.message || '').trim().slice(0, 500) ||
      'What is the current live score and match situation? Reply in 2 short lines.';
    const language: ChatbotLanguage =
      params?.language === 'en' || params?.language === 'ur' || params?.language === 'hi'
        ? params.language
        : 'auto';

    const { contextText, matchTitle } = this.buildCrexMatchContext();
    const systemInstruction = this.buildSystemInstruction(contextText, language, cleanMessage);

    const reply = await this.callFreeLlmBackup(systemInstruction, [], cleanMessage);
    return {
      success: true,
      reply,
      provider: 'freellmapi',
      failoverUsed: true,
      matchTitle,
      language
    };
  }
}

export const chatbotService = new CricketChatbotService();
