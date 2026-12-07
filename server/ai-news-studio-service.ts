import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import crypto from 'crypto';
import { load } from 'cheerio';
import { GoogleGenAI, Type } from '@google/genai';
import {
  AI_NEWS_CATEGORIES,
  AI_NEWS_EDITORIAL_CATEGORIES,
  AI_NEWS_VOICES,
  AiNewsAnchorId,
  AiNewsBulletin,
  AiNewsCategory,
  AiNewsEditorialCategory,
  AiNewsSourceAttribution,
  AiNewsStudioConfig,
  AiNewsStudioState,
  AiNewsVoiceName,
  BroadcastTickerMode
} from '../src/types/cricket';
import { VERIFIED_PLAYERS } from '../src/data/playersRegistry';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STUDIO_STATE_FILE = path.join(DATA_DIR, 'ai-news-studio.json');
const AUDIO_CACHE_DIR = path.join(DATA_DIR, 'ai-news-audio');

const DEFAULT_CONFIG: AiNewsStudioConfig = {
  enabled: true,
  autoSwitchOnNoMatch: true,
  companyName: 'ADVERTISEMENT SCREEN',
  logoUrl: '',
  anchorId: 'male_pk',
  anchorName: 'Zain Tariq',
  anchorTitle: 'Senior Sports Anchor',
  customAnchorImageUrl: '',
  voiceName: 'Charon',
  voiceStyle: 'Authoritative, clear Pakistani Urdu television sports news anchor',
  speechRate: 1.0,
  autoSpeak: false,
  tickerSpeed: 'normal',
  broadcastTickerEnabled: true,
  broadcastTickerMode: 'auto',
  broadcastTickerBreakingOnly: true,
  broadcastTickerManualText: '',
  broadcastCategoryFilter: 'All',
  refreshIntervalMinutes: 60,
  bulletinDurationSec: 22,
  categories: [
    'pakistan_cricket',
    'international_cricket',
    'leagues',
    'players',
    'match_schedules',
    'transfers',
    'injuries',
    'major_sports'
  ],
  showSourcesOnScreen: true,
  sponsorAdEnabled: false,
  sponsorAdCompanyName: '',
  sponsorAdVideoUrl: '',
  sponsorAdLinkUrl: '',
  sponsorAdCaption: '',
  sponsorAdAutoplay: false,
  sponsorAdModestBranding: true,
  sponsorAdRelZero: true,
  updatedAt: 0
};

const VALID_CATEGORY_IDS = new Set<AiNewsCategory>(AI_NEWS_CATEGORIES.map((c) => c.id));
const VALID_EDITORIAL_CATEGORIES = new Set<AiNewsEditorialCategory>(
  AI_NEWS_EDITORIAL_CATEGORIES.map((c) => c.id)
);
const VALID_VOICE_IDS = new Set<AiNewsVoiceName>(AI_NEWS_VOICES.map((v) => v.id));

const CATEGORY_MAP = new Map(AI_NEWS_CATEGORIES.map((c) => [c.id, c]));

function normalizeEditorialCategory(
  raw: unknown,
  topicCategory: AiNewsCategory = 'pakistan_cricket',
  textHint: string = '',
  isBreaking: boolean = false
): AiNewsEditorialCategory {
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (VALID_EDITORIAL_CATEGORIES.has(trimmed as AiNewsEditorialCategory)) {
      return trimmed as AiNewsEditorialCategory;
    }
    const lower = trimmed.toLowerCase();
    if (lower === 'transfer' || lower.includes('transfer') || lower.includes('squad') || lower.includes('draft') || lower.includes('signing')) {
      return 'Transfers';
    }
    if (lower.includes('domestic') || lower.includes('psl') || lower.includes('ipl') || lower.includes('bbl') || lower.includes('league')) {
      return 'Domestic';
    }
    if (lower.includes('icc')) return 'ICC';
    if (lower.includes('injur') || lower.includes('fitness')) return 'Injuries';
    if (lower.includes('internat')) return 'International';
    if (lower.includes('break')) return 'Breaking';
    if (lower.includes('match')) return 'Match Update';
  }

  const combined = `${textHint || ''}`.toLowerCase();
  if (/\b(transfer|signing|signed|draft|auction|retained|released|replacement|trade|squad announced|named squad)\b/i.test(combined)) {
    return 'Transfers';
  }
  if (/\b(injur|ruled out|hamstring|knee|fracture|fitness|rehab|recovery|scan)\b/i.test(combined)) {
    return 'Injuries';
  }
  if (/\b(icc|world cup|champions trophy|wtc|rankings|test championship)\b/i.test(combined)) {
    return 'ICC';
  }
  if (/\b(psl|ipl|bbl|sa20|ilt20|cpl|quaid-e-azam|national t20|champions cup|domestic|county|franchise)\b/i.test(combined)) {
    return 'Domestic';
  }
  if (isBreaking) {
    return 'Breaking';
  }

  switch (topicCategory) {
    case 'transfers':
      return 'Transfers';
    case 'injuries':
      return 'Injuries';
    case 'leagues':
      return 'Domestic';
    case 'international_cricket':
    case 'pakistan_cricket':
      return 'International';
    case 'match_schedules':
      return 'Match Update';
    default:
      return 'General';
  }
}

const CATEGORY_SEARCH_DESCRIPTIONS: Record<AiNewsCategory, string> = {
  pakistan_cricket: 'Pakistan cricket team, PCB, PSL, Babar Azam, Shaheen Afridi, Mohammad Rizwan, Pakistan tours and squad updates',
  international_cricket: 'International cricket bilateral series, ICC events, India, Australia, England, New Zealand, South Africa, Sri Lanka match results',
  leagues: 'Franchise T20 and cricket leagues such as PSL, IPL, BBL, SA20, ILT20, CPL, The Hundred',
  players: 'Cricket player milestones, rankings, form updates, captaincy news, and standout performances',
  match_schedules: 'Upcoming cricket match schedules, fixtures, tour itineraries, and series dates',
  transfers: 'Player signings, franchise drafts, auctions, team transfers, and squad replacements',
  injuries: 'Cricketer injury reports, medical updates, fitness recoveries, and player unavailability',
  major_sports: 'Major global and Pakistani sports headlines including football, hockey, squash, javelin, Olympics'
};

const TEAM_KEYWORD_PATTERNS: Array<{ pattern: RegExp; code: string }> = [
  { pattern: /\b(pakistan|pcb|pakistani|psl|lahore qalandars|karachi kings|peshawar zalmi|islamabad united|multan sultans|quetta gladiators)\b/i, code: 'PAK' },
  { pattern: /\b(india|indian|bcci|ipl)\b/i, code: 'IND' },
  { pattern: /\b(australia|australian|aussies|bbl)\b/i, code: 'AUS' },
  { pattern: /\b(england|english|ecb)\b/i, code: 'ENG' },
  { pattern: /\b(new zealand|black caps|kiwis)\b/i, code: 'NZ' },
  { pattern: /\b(south africa|proteas|sa20)\b/i, code: 'SA' },
  { pattern: /\b(sri lanka|sri lankan)\b/i, code: 'SL' },
  { pattern: /\b(bangladesh|bangladeshi|bpl)\b/i, code: 'BAN' },
  { pattern: /\b(west indies|windies|cpl)\b/i, code: 'WI' },
  { pattern: /\b(afghanistan|afghan)\b/i, code: 'AFG' },
  { pattern: /\b(ireland|irish)\b/i, code: 'IRE' },
  { pattern: /\b(zimbabwe)\b/i, code: 'ZIM' }
];

const KNOWN_SEARCH_PLAYERS: Array<{ name: string; teamCode: string }> = [
  ...Object.values(VERIFIED_PLAYERS).map((p) => ({ name: p.name, teamCode: p.teamCode })),
  { name: 'Babar Azam', teamCode: 'PAK' },
  { name: 'Mohammad Rizwan', teamCode: 'PAK' },
  { name: 'Shaheen Shah Afridi', teamCode: 'PAK' },
  { name: 'Naseem Shah', teamCode: 'PAK' },
  { name: 'Fakhar Zaman', teamCode: 'PAK' },
  { name: 'Saim Ayub', teamCode: 'PAK' },
  { name: 'Salman Ali Agha', teamCode: 'PAK' },
  { name: 'Haris Rauf', teamCode: 'PAK' },
  { name: 'Shadab Khan', teamCode: 'PAK' },
  { name: 'Saud Shakeel', teamCode: 'PAK' },
  { name: 'Shan Masood', teamCode: 'PAK' },
  { name: 'Virat Kohli', teamCode: 'IND' },
  { name: 'Rohit Sharma', teamCode: 'IND' },
  { name: 'Jasprit Bumrah', teamCode: 'IND' },
  { name: 'Shubman Gill', teamCode: 'IND' },
  { name: 'Pat Cummins', teamCode: 'AUS' },
  { name: 'Steve Smith', teamCode: 'AUS' },
  { name: 'Travis Head', teamCode: 'AUS' },
  { name: 'Mitchell Starc', teamCode: 'AUS' },
  { name: 'Ben Stokes', teamCode: 'ENG' },
  { name: 'Joe Root', teamCode: 'ENG' },
  { name: 'Jos Buttler', teamCode: 'ENG' },
  { name: 'Kane Williamson', teamCode: 'NZ' },
  { name: 'Rashid Khan', teamCode: 'AFG' },
  { name: 'Kagiso Rabada', teamCode: 'SA' }
];

interface PersistedStudioData {
  config: AiNewsStudioConfig;
  bulletins: AiNewsBulletin[];
  coveredHistory: string[];
  lastFetchedAt: number;
  lastError: string | null;
  nextScheduledFetchAt: number;
}

function normalizeTitleFingerprint(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\b(the|a|an|in|on|at|for|to|of|and|with|vs|after|over|from)\b/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 96);
}

function sanitizeHttpUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(https?:\/\/|\/)/i.test(trimmed)) {
    return trimmed.slice(0, 2000);
  }
  return '';
}

function sanitizeSponsorVideoInput(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  let trimmed = raw.trim();
  if (!trimmed) return '';

  if (/<iframe\b/i.test(trimmed)) {
    const match = trimmed.match(/<iframe\b[^>]*\bsrc\s*=\s*(['"])(.*?)\1/i);
    if (match?.[2]) {
      trimmed = match[2].trim();
    }
  }

  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed) && trimmed.toLowerCase() !== 'videoseries') {
    return `https://www.youtube.com/embed/${trimmed}`;
  }

  if (/^(?:PL|UU|FL|RD|OLAK5uy_)[a-zA-Z0-9_-]{10,}$/.test(trimmed)) {
    return `https://www.youtube.com/playlist?list=${trimmed}`;
  }

  return sanitizeHttpUrl(trimmed);
}

interface ClassifiedGeminiError {
  code: number;
  status: string;
  isQuotaOrRateLimit: boolean;
  isAuthOrKeyError: boolean;
  isModelNotFound: boolean;
  isTransient: boolean;
  retryAfterMs: number;
  userMessage: string;
}

function classifyGeminiError(err: unknown): ClassifiedGeminiError {
  const rawMessage =
    typeof err === 'string'
      ? err
      : typeof (err as any)?.message === 'string'
      ? (err as any).message
      : String(err || 'Unknown Gemini API error');

  let code = Number((err as any)?.status || (err as any)?.code || 0);
  let status = String((err as any)?.statusText || '').toUpperCase();
  let innerMessage = rawMessage;
  let retryDelayMs = 0;

  const trimmed = rawMessage.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      const errObj = parsed?.error || parsed;
      if (typeof errObj?.code === 'number') code = errObj.code;
      if (typeof errObj?.status === 'string') status = errObj.status.toUpperCase();
      if (typeof errObj?.message === 'string') innerMessage = errObj.message;
      const details = Array.isArray(errObj?.details) ? errObj.details : [];
      for (const d of details) {
        if (typeof d?.retryDelay === 'string') {
          const secMatch = d.retryDelay.match(/(\d+(?:\.\d+)?)s/i);
          if (secMatch) {
            retryDelayMs = Math.max(retryDelayMs, Math.ceil(Number(secMatch[1]) * 1000));
          }
        }
      }
    } catch {
      // ignore non-JSON message
    }
  }

  const lower = `${status} ${innerMessage}`.toLowerCase();
  const isMissingKey = lower.includes('gemini_api_key is not set');
  const isQuotaOrRateLimit =
    code === 429 ||
    status === 'RESOURCE_EXHAUSTED' ||
    lower.includes('resource_exhausted') ||
    lower.includes('exceeded your current quota') ||
    lower.includes('rate limit') ||
    lower.includes('rate-limit');
  const isAuthOrKeyError =
    isMissingKey ||
    code === 401 ||
    code === 403 ||
    status === 'PERMISSION_DENIED' ||
    lower.includes('api_key_invalid') ||
    lower.includes('permission_denied') ||
    lower.includes('api key not valid');
  const isModelNotFound =
    code === 404 || status === 'NOT_FOUND' || lower.includes('not_found');
  const isTransient =
    !isQuotaOrRateLimit &&
    !isAuthOrKeyError &&
    !isModelNotFound &&
    (code === 500 ||
      code === 502 ||
      code === 503 ||
      code === 504 ||
      lower.includes('unavailable') ||
      lower.includes('timeout') ||
      lower.includes('econnreset') ||
      lower.includes('fetch failed'));

  if (isQuotaOrRateLimit) {
    return {
      code: code || 429,
      status: status || 'RESOURCE_EXHAUSTED',
      isQuotaOrRateLimit: true,
      isAuthOrKeyError: false,
      isModelNotFound: false,
      isTransient: false,
      retryAfterMs: Math.max(30 * 60_000, retryDelayMs),
      userMessage:
        'Gemini API quota limit reached (429 RESOURCE_EXHAUSTED). Automatic AI news refresh is paused during cooldown. Check your rate limits or select a billing-enabled API key in Settings > Secrets.'
    };
  }

  if (isAuthOrKeyError) {
    return {
      code: code || 403,
      status: status || 'PERMISSION_DENIED',
      isQuotaOrRateLimit: false,
      isAuthOrKeyError: true,
      isModelNotFound: false,
      isTransient: false,
      retryAfterMs: 30 * 60_000,
      userMessage:
        'Gemini API key is missing, invalid, or lacks permission. Please verify or select an API key in Settings > Secrets.'
    };
  }

  if (isModelNotFound) {
    return {
      code: 404,
      status: 'NOT_FOUND',
      isQuotaOrRateLimit: false,
      isAuthOrKeyError: false,
      isModelNotFound: true,
      isTransient: false,
      retryAfterMs: 30 * 60_000,
      userMessage:
        'Configured Gemini model was not found (404 NOT_FOUND). Please verify the model name.'
    };
  }

  return {
    code: code || 500,
    status: status || 'ERROR',
    isQuotaOrRateLimit: false,
    isAuthOrKeyError: false,
    isModelNotFound: false,
    isTransient,
    retryAfterMs: 10 * 60_000,
      userMessage: innerMessage.slice(0, 320) || 'Failed to generate Urdu sports news bulletins.'
    };
  }

const RSS_NEWS_FEEDS: Array<{ sourceName: string; url: string }> = [
  { sourceName: 'BBC Sport Cricket', url: 'https://feeds.bbci.co.uk/sport/cricket/rss.xml' },
  { sourceName: 'ESPNcricinfo', url: 'https://www.espncricinfo.com/rss/content/story/feeds/0.xml' },
  { sourceName: 'Dawn Sports', url: 'https://www.dawn.com/feeds/sport' },
  { sourceName: 'Sky Sports Cricket', url: 'https://www.skysports.com/rss/12123' }
];

interface RssHeadlineItem {
  title: string;
  summary: string;
  url: string;
  sourceName: string;
  publishedAt: string;
  publishedTs: number;
}

function stripRssHtmlText(raw: string): string {
  if (!raw) return '';
  try {
    const $ = load(raw);
    return $.text().replace(/\s+/g, ' ').trim().slice(0, 320);
  } catch {
    return raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 320);
  }
}

function parseRssDate(rawDate: string, fallbackIso: string): { iso: string; ts: number } {
  if (!rawDate) return { iso: fallbackIso, ts: 0 };
  const parsed = Date.parse(rawDate);
  if (!Number.isNaN(parsed)) {
    return {
      iso: new Date(parsed).toISOString().slice(0, 10),
      ts: parsed
    };
  }
  return { iso: fallbackIso, ts: 0 };
}

async function fetchSingleRssFeed(
  feed: { sourceName: string; url: string },
  fallbackIso: string
): Promise<RssHeadlineItem[]> {
  try {
    const res = await fetch(feed.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; LiveCricketHD/2.0; +https://livecricket.app)',
        Accept: 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*'
      },
      signal: AbortSignal.timeout(7000)
    });
    if (!res.ok) return [];
    const xml = await res.text();
    if (!xml || !xml.includes('<')) return [];

    const $ = load(xml, { xmlMode: true });
    const items: RssHeadlineItem[] = [];

    const nodes = $('item').length > 0 ? $('item') : $('entry');
    nodes.each((_idx, el) => {
      if (items.length >= 10) return false;
      const node = $(el);
      const title = node.find('title').first().text().replace(/\s+/g, ' ').trim().slice(0, 180);
      if (!title) return;

      const rawLink =
        node.find('link').first().text().trim() ||
        node.find('link').first().attr('href')?.trim() ||
        '';
      const url = sanitizeHttpUrl(rawLink) || feed.url;

      const rawDesc =
        node.find('description').first().text() ||
        node.find('summary').first().text() ||
        node.find('content\\:encoded').first().text() ||
        '';
      const summary = stripRssHtmlText(rawDesc) || title;

      const rawDate =
        node.find('pubDate').first().text().trim() ||
        node.find('dc\\:date').first().text().trim() ||
        node.find('published').first().text().trim() ||
        node.find('updated').first().text().trim();
      const { iso, ts } = parseRssDate(rawDate, fallbackIso);

      items.push({
        title,
        summary,
        url,
        sourceName: feed.sourceName,
        publishedAt: iso,
        publishedTs: ts
      });
    });

    return items;
  } catch {
    return [];
  }
}

async function fetchRssCricketHeadlines(fallbackIso: string): Promise<RssHeadlineItem[]> {
  const settled = await Promise.allSettled(
    RSS_NEWS_FEEDS.map((feed) => fetchSingleRssFeed(feed, fallbackIso))
  );

  const perFeedLists: RssHeadlineItem[][] = settled.map((r) =>
    r.status === 'fulfilled' ? r.value : []
  );

  // Interleave headlines across feeds so every source gets fair representation, deduplicated by title
  const interleaved: RssHeadlineItem[] = [];
  const seenFingerprints = new Set<string>();
  const maxLen = Math.max(0, ...perFeedLists.map((list) => list.length));

  for (let i = 0; i < maxLen; i++) {
    for (const list of perFeedLists) {
      const candidate = list[i];
      if (!candidate) continue;
      const fp = normalizeTitleFingerprint(candidate.title);
      if (!fp || seenFingerprints.has(fp)) continue;
      seenFingerprints.add(fp);
      interleaved.push(candidate);
    }
  }

  return interleaved;
}

function extractJsonFromModelText(raw: string): { bulletins?: Array<Record<string, any>> } | null {
  const cleaned = raw.trim();
  if (!cleaned) return null;

  const candidates: string[] = [];
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch?.[1]) {
    candidates.push(fenceMatch[1].trim());
  }
  candidates.push(cleaned);

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    candidates.push(cleaned.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate);
      if (parsed && Array.isArray(parsed.bulletins)) {
        return parsed;
      }
      if (Array.isArray(parsed)) {
        return { bulletins: parsed };
      }
    } catch {
      // try next candidate
    }
  }
  return null;
}

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set on the server. AI Urdu bulletin writer & TTS require a valid Gemini API key.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build'
      }
    }
  });
}

function detectTeamAndPlayer(
  headline: string,
  hintPlayer?: string,
  hintTeamCode?: string
): { playerName?: string; teamCode?: string; imageUrl?: string } {
  const cleanHintPlayer = (hintPlayer || '').trim();
  const cleanHintTeam = (hintTeamCode || '').trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);

  let matchedPlayer: { name: string; teamCode: string } | undefined;

  if (cleanHintPlayer) {
    matchedPlayer = KNOWN_SEARCH_PLAYERS.find(
      (p) =>
        p.name.toLowerCase() === cleanHintPlayer.toLowerCase() ||
        cleanHintPlayer.toLowerCase().includes(p.name.toLowerCase()) ||
        p.name.toLowerCase().includes(cleanHintPlayer.toLowerCase())
    );
    if (!matchedPlayer && cleanHintPlayer.length >= 4) {
      matchedPlayer = {
        name: cleanHintPlayer,
        teamCode: cleanHintTeam || 'CRX'
      };
    }
  }

  if (!matchedPlayer) {
    const lowerHeadline = headline.toLowerCase();
    matchedPlayer = KNOWN_SEARCH_PLAYERS.find((p) => lowerHeadline.includes(p.name.toLowerCase()));
  }

  let teamCode = cleanHintTeam || matchedPlayer?.teamCode || '';
  if (!teamCode) {
    for (const rule of TEAM_KEYWORD_PATTERNS) {
      if (rule.pattern.test(headline)) {
        teamCode = rule.code;
        break;
      }
    }
  }

  let imageUrl = '';
  if (matchedPlayer) {
    const sp = new URLSearchParams();
    sp.set('name', matchedPlayer.name);
    if (teamCode) sp.set('team', teamCode);
    imageUrl = `/api/player/photo?${sp.toString()}`;
  } else if (teamCode && teamCode !== 'CRX') {
    imageUrl = `/api/team/flag/${encodeURIComponent(teamCode)}`;
  }

  return {
    playerName: matchedPlayer?.name,
    teamCode: teamCode || undefined,
    imageUrl: imageUrl || undefined
  };
}

class AiNewsStudioService {
  private data: PersistedStudioData = {
    config: structuredClone(DEFAULT_CONFIG),
    bulletins: [],
    coveredHistory: [],
    lastFetchedAt: 0,
    lastError: null,
    nextScheduledFetchAt: 0
  };

  private isFetching = false;
  private consecutiveQuotaErrors = 0;
  private schedulerTimer: ReturnType<typeof setInterval> | null = null;
  private listeners = new Set<(state: AiNewsStudioState) => void>();
  private initialized = false;

  constructor() {
    this.init();
  }

  private async init() {
    await this.loadFromDisk();
    this.initialized = true;
    this.startScheduler();
    // Kick off initial news gather shortly after boot ONLY if enabled and cooldown has elapsed
    setTimeout(() => {
      if (!this.data.config.enabled || this.isFetching) return;
      const now = Date.now();
      if (now < this.data.nextScheduledFetchAt) return;
      if (this.data.bulletins.length === 0 || now >= this.data.nextScheduledFetchAt) {
        this.refreshNewsNow({ triggerSource: 'startup' }).catch(() => {});
      }
    }, 4000);
  }

  private async loadFromDisk() {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.mkdir(AUDIO_CACHE_DIR, { recursive: true });
      const raw = await fs.readFile(STUDIO_STATE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<PersistedStudioData>;
      let normalizedError = typeof parsed.lastError === 'string' ? parsed.lastError : null;
      let shouldSaveNormalized = false;

      if (normalizedError && normalizedError.trim().startsWith('{')) {
        normalizedError = classifyGeminiError(normalizedError).userMessage;
        shouldSaveNormalized = true;
      }

      const mergedConfig = this.mergeConfig(parsed.config);
      if (
        typeof parsed.config?.companyName === 'string' &&
        (parsed.config.companyName.trim().toUpperCase() === 'DATA VAULT SPORTS HD' ||
          parsed.config.companyName.trim().toUpperCase() === 'ADVERTISEMENT MACHINE')
      ) {
        mergedConfig.companyName = 'ADVERTISEMENT SCREEN';
        shouldSaveNormalized = true;
      }

      this.data = {
        config: mergedConfig,
        bulletins: Array.isArray(parsed.bulletins)
          ? parsed.bulletins.slice(0, 12).map((b) => ({
              ...b,
              editorialCategory: normalizeEditorialCategory(
                b.editorialCategory,
                b.category,
                b.englishHeadline,
                b.isBreaking
              )
            }))
          : [],
        coveredHistory: Array.isArray(parsed.coveredHistory) ? parsed.coveredHistory.slice(0, 80) : [],
        lastFetchedAt: typeof parsed.lastFetchedAt === 'number' ? parsed.lastFetchedAt : 0,
        lastError: normalizedError,
        nextScheduledFetchAt: typeof parsed.nextScheduledFetchAt === 'number' ? parsed.nextScheduledFetchAt : 0
      };

      if (shouldSaveNormalized) {
        await this.saveToDisk();
      }
    } catch {
      this.data = {
        config: structuredClone(DEFAULT_CONFIG),
        bulletins: [],
        coveredHistory: [],
        lastFetchedAt: 0,
        lastError: null,
        nextScheduledFetchAt: 0
      };
      await this.saveToDisk();
    }
  }

  private async saveToDisk() {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(STUDIO_STATE_FILE, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('[AI-NEWS-STUDIO] Failed to save studio state to disk:', err);
    }
  }

  private mergeConfig(patch?: Partial<AiNewsStudioConfig> | null): AiNewsStudioConfig {
    const base = this.data?.config || DEFAULT_CONFIG;
    if (!patch || typeof patch !== 'object') return structuredClone(base);

    const anchorId: AiNewsAnchorId =
      patch.anchorId === 'male_pk' || patch.anchorId === 'female_pk' || patch.anchorId === 'custom'
        ? patch.anchorId
        : base.anchorId;

    const voiceName: AiNewsVoiceName =
      patch.voiceName && VALID_VOICE_IDS.has(patch.voiceName) ? patch.voiceName : base.voiceName;

    const categories: AiNewsCategory[] = Array.isArray(patch.categories)
      ? Array.from(new Set(patch.categories.filter((c): c is AiNewsCategory => VALID_CATEGORY_IDS.has(c))))
      : base.categories;

    const safeCategories = categories.length > 0 ? categories : base.categories;

    const refreshIntervalMinutes = Number.isFinite(Number(patch.refreshIntervalMinutes))
      ? Math.max(5, Math.min(180, Math.round(Number(patch.refreshIntervalMinutes))))
      : base.refreshIntervalMinutes;

    const bulletinDurationSec = Number.isFinite(Number(patch.bulletinDurationSec))
      ? Math.max(10, Math.min(90, Math.round(Number(patch.bulletinDurationSec))))
      : base.bulletinDurationSec;

    const speechRate = Number.isFinite(Number(patch.speechRate))
      ? Math.round(Math.max(0.75, Math.min(1.4, Number(patch.speechRate))) * 100) / 100
      : base.speechRate;

    const tickerSpeed =
      patch.tickerSpeed === 'slow' || patch.tickerSpeed === 'normal' || patch.tickerSpeed === 'fast'
        ? patch.tickerSpeed
        : base.tickerSpeed;

    const broadcastTickerMode: BroadcastTickerMode =
      patch.broadcastTickerMode === 'auto' ||
      patch.broadcastTickerMode === 'manual' ||
      patch.broadcastTickerMode === 'combined'
        ? patch.broadcastTickerMode
        : base.broadcastTickerMode || 'auto';

    const broadcastTickerManualText =
      typeof patch.broadcastTickerManualText === 'string'
        ? patch.broadcastTickerManualText.trim().slice(0, 800)
        : base.broadcastTickerManualText || '';

    const broadcastCategoryFilter: 'All' | AiNewsEditorialCategory =
      patch.broadcastCategoryFilter === 'All' ||
      (typeof patch.broadcastCategoryFilter === 'string' &&
        VALID_EDITORIAL_CATEGORIES.has(patch.broadcastCategoryFilter as AiNewsEditorialCategory))
        ? (patch.broadcastCategoryFilter as 'All' | AiNewsEditorialCategory)
        : base.broadcastCategoryFilter || 'All';

    return {
      enabled: typeof patch.enabled === 'boolean' ? patch.enabled : base.enabled,
      autoSwitchOnNoMatch:
        typeof patch.autoSwitchOnNoMatch === 'boolean'
          ? patch.autoSwitchOnNoMatch
          : base.autoSwitchOnNoMatch,
      companyName:
        typeof patch.companyName === 'string' && patch.companyName.trim()
          ? patch.companyName.trim().slice(0, 60)
          : base.companyName,
      logoUrl:
        typeof patch.logoUrl === 'string' ? sanitizeHttpUrl(patch.logoUrl) : base.logoUrl,
      anchorId,
      anchorName:
        typeof patch.anchorName === 'string' && patch.anchorName.trim()
          ? patch.anchorName.trim().slice(0, 60)
          : anchorId === 'female_pk' && base.anchorName === 'Zain Tariq'
          ? 'Ayesha Khan'
          : anchorId === 'male_pk' && base.anchorName === 'Ayesha Khan'
          ? 'Zain Tariq'
          : base.anchorName,
      anchorTitle:
        typeof patch.anchorTitle === 'string' && patch.anchorTitle.trim()
          ? patch.anchorTitle.trim().slice(0, 80)
          : base.anchorTitle,
      customAnchorImageUrl:
        typeof patch.customAnchorImageUrl === 'string'
          ? sanitizeHttpUrl(patch.customAnchorImageUrl)
          : base.customAnchorImageUrl,
      voiceName,
      voiceStyle:
        typeof patch.voiceStyle === 'string' && patch.voiceStyle.trim()
          ? patch.voiceStyle.trim().slice(0, 200)
          : base.voiceStyle,
      speechRate,
      autoSpeak: typeof patch.autoSpeak === 'boolean' ? patch.autoSpeak : base.autoSpeak,
      tickerSpeed,
      broadcastTickerEnabled:
        typeof patch.broadcastTickerEnabled === 'boolean'
          ? patch.broadcastTickerEnabled
          : base.broadcastTickerEnabled ?? true,
      broadcastTickerMode,
      broadcastTickerBreakingOnly:
        typeof patch.broadcastTickerBreakingOnly === 'boolean'
          ? patch.broadcastTickerBreakingOnly
          : base.broadcastTickerBreakingOnly ?? true,
      broadcastTickerManualText,
      broadcastCategoryFilter,
      refreshIntervalMinutes,
      bulletinDurationSec,
      categories: safeCategories,
      showSourcesOnScreen:
        typeof patch.showSourcesOnScreen === 'boolean'
          ? patch.showSourcesOnScreen
          : base.showSourcesOnScreen,
      sponsorAdEnabled:
        typeof patch.sponsorAdEnabled === 'boolean'
          ? patch.sponsorAdEnabled
          : base.sponsorAdEnabled ?? false,
      sponsorAdCompanyName:
        typeof patch.sponsorAdCompanyName === 'string'
          ? patch.sponsorAdCompanyName.trim().slice(0, 60)
          : base.sponsorAdCompanyName || '',
      sponsorAdVideoUrl:
        typeof patch.sponsorAdVideoUrl === 'string'
          ? sanitizeSponsorVideoInput(patch.sponsorAdVideoUrl)
          : base.sponsorAdVideoUrl || '',
      sponsorAdLinkUrl:
        typeof patch.sponsorAdLinkUrl === 'string'
          ? sanitizeHttpUrl(patch.sponsorAdLinkUrl)
          : base.sponsorAdLinkUrl || '',
      sponsorAdCaption:
        typeof patch.sponsorAdCaption === 'string'
          ? patch.sponsorAdCaption.trim().slice(0, 140)
          : base.sponsorAdCaption || '',
      sponsorAdAutoplay:
        typeof patch.sponsorAdAutoplay === 'boolean'
          ? patch.sponsorAdAutoplay
          : base.sponsorAdAutoplay ?? false,
      sponsorAdModestBranding:
        typeof patch.sponsorAdModestBranding === 'boolean'
          ? patch.sponsorAdModestBranding
          : base.sponsorAdModestBranding ?? true,
      sponsorAdRelZero:
        typeof patch.sponsorAdRelZero === 'boolean'
          ? patch.sponsorAdRelZero
          : base.sponsorAdRelZero ?? true,
      updatedAt: Date.now()
    };
  }

  private startScheduler() {
    if (this.schedulerTimer) {
      clearInterval(this.schedulerTimer);
    }
    this.schedulerTimer = setInterval(() => {
      if (!this.initialized || !this.data.config.enabled || this.isFetching) return;
      const now = Date.now();
      if (now >= this.data.nextScheduledFetchAt) {
        this.refreshNewsNow({ triggerSource: 'scheduler' }).catch(() => {});
      }
    }, 60_000);
  }

  private emitState() {
    const snapshot = this.getState();
    for (const listener of this.listeners) {
      try {
        listener(snapshot);
      } catch {}
    }
  }

  public subscribe(listener: (state: AiNewsStudioState) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): AiNewsStudioState {
    return {
      config: structuredClone(this.data.config),
      bulletins: structuredClone(this.data.bulletins),
      coveredHistoryCount: this.data.coveredHistory.length,
      isFetching: this.isFetching,
      lastFetchedAt: this.data.lastFetchedAt,
      lastError: this.data.lastError,
      nextScheduledFetchAt: this.data.nextScheduledFetchAt
    };
  }

  public async updateConfig(patch: Partial<AiNewsStudioConfig>): Promise<AiNewsStudioState> {
    const prevEnabled = this.data.config.enabled;
    const prevInterval = this.data.config.refreshIntervalMinutes;
    this.data.config = this.mergeConfig(patch);

    if (!this.data.config.enabled) {
      this.data.nextScheduledFetchAt = 0;
      if (prevEnabled) {
        this.data.lastError = null;
      }
    } else if (!prevEnabled && this.data.config.enabled) {
      this.data.lastError = null;
      this.data.nextScheduledFetchAt = 0;
    } else if (prevInterval !== this.data.config.refreshIntervalMinutes && this.data.lastFetchedAt > 0) {
      this.data.nextScheduledFetchAt =
        this.data.lastFetchedAt + this.data.config.refreshIntervalMinutes * 60_000;
    }

    await this.saveToDisk();
    this.emitState();
    return this.getState();
  }

  public async updateBulletin(
    bulletinId: string,
    patch: { editorialCategory?: AiNewsEditorialCategory; isBreaking?: boolean }
  ): Promise<AiNewsStudioState> {
    const cleanId = bulletinId.replace(/[^a-zA-Z0-9_-]/g, '');
    const idx = this.data.bulletins.findIndex((b) => b.id === cleanId);
    if (idx < 0) {
      throw new Error('News bulletin not found.');
    }
    const existing = this.data.bulletins[idx];
    const nextBreaking =
      typeof patch.isBreaking === 'boolean' ? patch.isBreaking : existing.isBreaking;
    const nextEditorial =
      patch.editorialCategory && VALID_EDITORIAL_CATEGORIES.has(patch.editorialCategory)
        ? patch.editorialCategory
        : existing.editorialCategory;

    this.data.bulletins[idx] = {
      ...existing,
      editorialCategory: nextEditorial,
      isBreaking: nextBreaking
    };
    await this.saveToDisk();
    this.emitState();
    return this.getState();
  }

  public async deleteBulletin(bulletinId: string): Promise<AiNewsStudioState> {
    const cleanId = bulletinId.replace(/[^a-zA-Z0-9_-]/g, '');
    const before = this.data.bulletins.length;
    this.data.bulletins = this.data.bulletins.filter((b) => b.id !== cleanId);
    if (this.data.bulletins.length === before) {
      throw new Error('News bulletin not found.');
    }
    await this.saveToDisk();
    await this.cleanupOldAudioCache(new Set(this.data.bulletins.map((b) => b.id)));
    this.emitState();
    return this.getState();
  }

  private async cleanupOldAudioCache(keepIds: Set<string>) {
    try {
      const files = await fs.readdir(AUDIO_CACHE_DIR);
      for (const file of files) {
        const idPrefix = file.split('__')[0];
        if (!keepIds.has(idPrefix)) {
          await fs.unlink(path.join(AUDIO_CACHE_DIR, file)).catch(() => {});
        }
      }
    } catch {}
  }

  private async generateWithTransientRetry<T>(fn: () => Promise<T>): Promise<T> {
    try {
      return await fn();
    } catch (err) {
      const classified = classifyGeminiError(err);
      if (classified.isTransient) {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        return await fn();
      }
      throw err;
    }
  }

  public async refreshNewsNow(options: { force?: boolean; triggerSource?: string } = {}): Promise<AiNewsStudioState> {
    if (this.isFetching) {
      return this.getState();
    }

    if (!this.data.config.enabled && !options.force) {
      return this.getState();
    }

    if (!options.force && Date.now() < this.data.nextScheduledFetchAt) {
      return this.getState();
    }

    this.isFetching = true;
    this.data.lastError = null;
    this.emitState();

    const intervalMs = Math.max(5, this.data.config.refreshIntervalMinutes) * 60_000;

    try {
      const todayIso = new Date().toISOString().slice(0, 10);
      const selectedCats =
        this.data.config.categories.length > 0
          ? this.data.config.categories
          : DEFAULT_CONFIG.categories;

      // 1. Fetch verified headlines directly from RSS feeds (zero Gemini Search Grounding usage)
      const allRssHeadlines = await fetchRssCricketHeadlines(todayIso);
      if (allRssHeadlines.length === 0) {
        throw new Error(
          'Could not fetch headlines from BBC Sport Cricket, ESPNcricinfo, Dawn Sports, or Sky Sports Cricket RSS feeds.'
        );
      }

      const historySet = new Set(this.data.coveredHistory);
      const unvisitedRss = allRssHeadlines.filter((h) => !historySet.has(normalizeTitleFingerprint(h.title)));
      const rssPool = (unvisitedRss.length >= 4 ? unvisitedRss : allRssHeadlines).slice(0, 14);

      const extractedSources: AiNewsSourceAttribution[] = rssPool.map((item) => ({
        name: item.sourceName,
        url: item.url
      }));

      const rssFeedDigest = rssPool
        .map(
          (item, idx) =>
            `[${idx}] Source: ${item.sourceName} | Date: ${item.publishedAt} | Headline: ${item.title} | Summary: ${item.summary}`
        )
        .join('\n');

      const catPromptList = selectedCats
        .map((c) => `- ${c}: ${CATEGORY_SEARCH_DESCRIPTIONS[c]}`)
        .join('\n');

      // 2. Use Gemini ONLY to write the Urdu bulletins from the fetched RSS headlines (no search tools)
      const ai = getAiClient();
      const urduWriterPrompt = `Current date: ${todayIso}.
You are the Senior Urdu Sports News Producer at "${this.data.config.companyName}".

Below are verified sports & cricket headlines just fetched from official RSS feeds (BBC Sport Cricket, ESPNcricinfo, Dawn Sports, Sky Sports Cricket):

${rssFeedDigest}

Requested editorial focus categories:
${catPromptList}

TASK:
Select up to 6 distinct, high-interest stories from the numbered RSS headlines above and write crisp Pakistani TV Urdu sports bulletins.
- Base every fact strictly on the RSS headlines and summaries provided above. Never invent scores, quotes, dates, or match details.
- Story 0 may open its urduScript with: ناظرین، ${this.data.config.companyName} کے نیوز بلیٹن میں خوش آمدید!
- Set sourceIndices to the exact [index] number(s) of the matching RSS item(s) above.
- Keep englishHeadline concise (max 110 chars), urduHeadline crisp in Urdu script (max 140 chars), urduScript 2 to 4 natural TV anchor sentences in clear Urdu script, and provide 2 short Urdu summary points plus short Urdu and English ticker headlines.`;

      const scriptResponse = await this.generateWithTransientRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: urduWriterPrompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                bulletins: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      category: { type: Type.STRING },
                      editorialCategory: { type: Type.STRING },
                      isBreaking: { type: Type.BOOLEAN },
                      englishHeadline: { type: Type.STRING },
                      urduHeadline: { type: Type.STRING },
                      urduScript: { type: Type.STRING },
                      urduSummaryPoints: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                      },
                      tickerUrdu: { type: Type.STRING },
                      tickerEnglish: { type: Type.STRING },
                      matchedPlayerName: { type: Type.STRING },
                      matchedTeamCode: { type: Type.STRING },
                      sourceIndices: {
                        type: Type.ARRAY,
                        items: { type: Type.INTEGER }
                      },
                      publishedAt: { type: Type.STRING }
                    },
                    required: [
                      'category',
                      'editorialCategory',
                      'isBreaking',
                      'englishHeadline',
                      'urduHeadline',
                      'urduScript',
                      'urduSummaryPoints',
                      'tickerUrdu',
                      'tickerEnglish',
                      'sourceIndices',
                      'publishedAt'
                    ]
                  }
                }
              },
              required: ['bulletins']
            }
          }
        })
      );

      const rawJson = (scriptResponse.text || '').trim();
      const parsed = extractJsonFromModelText(rawJson);
      const rawItems = Array.isArray(parsed?.bulletins) ? parsed.bulletins : [];

      if (rawItems.length === 0) {
        throw new Error('AI Urdu Bulletin Writer did not return any bulletins.');
      }

      const freshBulletins: AiNewsBulletin[] = [];
      const fallbackBulletins: AiNewsBulletin[] = [];

      for (const item of rawItems) {
        const englishHeadline = String(item.englishHeadline || '').trim().slice(0, 140);
        const urduHeadline = String(item.urduHeadline || '').trim().slice(0, 180);
        const urduScript = String(item.urduScript || '').trim().slice(0, 1400);
        if (!englishHeadline || !urduHeadline || !urduScript) continue;

        const catRaw = String(item.category || '').trim() as AiNewsCategory;
        const category: AiNewsCategory = VALID_CATEGORY_IDS.has(catRaw)
          ? catRaw
          : selectedCats[0] || 'pakistan_cricket';
        const catMeta = CATEGORY_MAP.get(category) || {
          id: category,
          label: 'Sports Update',
          urduLabel: 'اسپورٹس اپڈیٹ'
        };

        const srcIndices: number[] = Array.isArray(item.sourceIndices)
          ? item.sourceIndices.filter((n: any) => Number.isInteger(n) && n >= 0 && n < extractedSources.length)
          : [];
        const sources: AiNewsSourceAttribution[] =
          srcIndices.length > 0
            ? srcIndices.slice(0, 3).map((idx) => extractedSources[idx])
            : extractedSources.slice(0, 2);

        const primaryRssItem = srcIndices.length > 0 ? rssPool[srcIndices[0]] : undefined;

        const detection = detectTeamAndPlayer(
          `${englishHeadline} ${item.matchedPlayerName || ''}`,
          item.matchedPlayerName,
          item.matchedTeamCode
        );

        const hash = crypto
          .createHash('sha1')
          .update(`${normalizeTitleFingerprint(englishHeadline)}_${Date.now()}`)
          .digest('hex')
          .slice(0, 12);

        const editorialCategory = normalizeEditorialCategory(
          item.editorialCategory,
          category,
          `${englishHeadline} ${item.tickerEnglish || ''}`,
          Boolean(item.isBreaking)
        );

        const bulletin: AiNewsBulletin = {
          id: `nb_${hash}`,
          category,
          editorialCategory,
          categoryLabel: catMeta.label,
          categoryUrdu: catMeta.urduLabel,
          isBreaking: Boolean(item.isBreaking),
          englishHeadline,
          urduHeadline,
          urduScript,
          urduSummaryPoints: Array.isArray(item.urduSummaryPoints)
            ? item.urduSummaryPoints
                .filter((p: any) => typeof p === 'string' && p.trim().length > 0)
                .map((p: string) => p.trim().slice(0, 180))
                .slice(0, 3)
            : [],
          tickerUrdu: String(item.tickerUrdu || urduHeadline).trim().slice(0, 200),
          tickerEnglish: String(item.tickerEnglish || englishHeadline).trim().slice(0, 180),
          matchedPlayerName: detection.playerName,
          matchedTeamCode: detection.teamCode,
          imageUrl: detection.imageUrl,
          sources,
          publishedAt: String(item.publishedAt || primaryRssItem?.publishedAt || todayIso).trim().slice(0, 32),
          createdAt: Date.now()
        };

        const fp = normalizeTitleFingerprint(englishHeadline);
        if (!options.force && fp && historySet.has(fp)) {
          fallbackBulletins.push(bulletin);
        } else {
          freshBulletins.push(bulletin);
        }
      }

      const chosen = freshBulletins.length > 0 ? freshBulletins : fallbackBulletins;
      if (chosen.length === 0) {
        throw new Error('No valid Urdu bulletins could be constructed from RSS headlines.');
      }

      const updatedHistory = [...this.data.coveredHistory];
      for (const b of chosen) {
        const fp = normalizeTitleFingerprint(b.englishHeadline);
        if (fp && !updatedHistory.includes(fp)) {
          updatedHistory.unshift(fp);
        }
      }

      this.consecutiveQuotaErrors = 0;
      this.data.bulletins = chosen.slice(0, 8);
      this.data.coveredHistory = updatedHistory.slice(0, 80);
      this.data.lastFetchedAt = Date.now();
      this.data.lastError = null;
      this.data.nextScheduledFetchAt = Date.now() + intervalMs;

      await this.saveToDisk();
      await this.cleanupOldAudioCache(new Set(this.data.bulletins.map((b) => b.id)));

      console.log(
        `[AI-NEWS-STUDIO] Synced ${this.data.bulletins.length} Urdu bulletins from ${rssPool.length} RSS headlines (${options.triggerSource || 'manual'}).`
      );
    } catch (err: any) {
      const classified = classifyGeminiError(err);
      this.data.lastError = classified.userMessage;

      if (classified.isQuotaOrRateLimit || classified.isAuthOrKeyError || classified.isModelNotFound) {
        this.consecutiveQuotaErrors += 1;
        const backoffFactor = Math.pow(2, Math.min(this.consecutiveQuotaErrors - 1, 2));
        const cooldownMs = Math.min(120 * 60_000, classified.retryAfterMs * backoffFactor);
        this.data.nextScheduledFetchAt = Date.now() + cooldownMs;
        console.warn(`[AI-NEWS-STUDIO] News refresh paused (${classified.status}): ${classified.userMessage}`);
      } else {
        this.data.nextScheduledFetchAt = Date.now() + Math.max(intervalMs, 10 * 60_000);
        console.warn(`[AI-NEWS-STUDIO] News refresh deferred: ${classified.userMessage}`);
      }

      await this.saveToDisk();
    } finally {
      this.isFetching = false;
      this.emitState();
    }

    return this.getState();
  }

  public async synthesizeBulletinWav(
    bulletinId: string,
    requestedVoice?: string,
    options?: { allowWhenDisabled?: boolean; enforceConfiguredVoice?: boolean }
  ): Promise<Buffer> {
    const cleanId = bulletinId.replace(/[^a-zA-Z0-9_-]/g, '');
    const bulletin = this.data.bulletins.find((b) => b.id === cleanId);
    if (!bulletin) {
      throw new Error('News bulletin not found.');
    }

    const voiceName: AiNewsVoiceName =
      !options?.enforceConfiguredVoice &&
      requestedVoice &&
      VALID_VOICE_IDS.has(requestedVoice as AiNewsVoiceName)
        ? (requestedVoice as AiNewsVoiceName)
        : this.data.config.voiceName;

    const cachePath = path.join(AUDIO_CACHE_DIR, `${cleanId}__${voiceName}.wav`);
    if (fsSync.existsSync(cachePath)) {
      return fs.readFile(cachePath);
    }

    if (!this.data.config.enabled && !options?.allowWhenDisabled) {
      throw new Error('AI News Studio is turned OFF. Gemini TTS synthesis is paused to protect your API key.');
    }

    const wavBuffer = await this.generateUrduTtsWav(
      bulletin.urduScript,
      voiceName,
      this.data.config.voiceStyle
    );

    await fs.mkdir(AUDIO_CACHE_DIR, { recursive: true });
    await fs.writeFile(cachePath, wavBuffer);
    return wavBuffer;
  }

  public async synthesizeSampleVoiceWav(voiceNameInput?: string, anchorNameInput?: string): Promise<Buffer> {
    const voiceName: AiNewsVoiceName =
      voiceNameInput && VALID_VOICE_IDS.has(voiceNameInput as AiNewsVoiceName)
        ? (voiceNameInput as AiNewsVoiceName)
        : this.data.config.voiceName;
    const anchor = (anchorNameInput || this.data.config.anchorName || 'Zain Tariq').trim();
    const company = this.data.config.companyName || 'ADVERTISEMENT SCREEN';
    const sampleText = `السلام علیکم ناظرین، میں ہوں ${anchor} اور آپ دیکھ رہے ہیں ${company}۔ تازہ ترین کرکٹ اور اسپورٹس خبروں کے ساتھ ہم آپ کے ساتھ موجود ہیں۔`;
    return this.generateUrduTtsWav(sampleText, voiceName, this.data.config.voiceStyle);
  }

  private async generateUrduTtsWav(
    urduText: string,
    voiceName: AiNewsVoiceName,
    styleDescription: string
  ): Promise<Buffer> {
    try {
      const ai = getAiClient();
      const response = await this.generateWithTransientRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: urduText,
                  speechMetadata: {
                    style:
                      styleDescription ||
                      'Authoritative, natural, clear Pakistani Urdu television sports news presenter'
                  }
                } as any
              ]
            }
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName
                }
              }
            }
          } as any
        })
      );

      const parts = response.candidates?.[0]?.content?.parts || [];
      const audioPart = parts.find((p: any) => p?.inlineData?.data);
      const b64 = audioPart?.inlineData?.data;
      if (!b64) {
        throw new Error('Gemini TTS did not return audio bytes.');
      }

      return Buffer.from(b64, 'base64');
    } catch (err: any) {
      const classified = classifyGeminiError(err);
      throw new Error(classified.userMessage);
    }
  }
}

export const aiNewsStudioService = new AiNewsStudioService();
