import dotenv from 'dotenv';
import fsSync from 'fs';
import http from 'http';
import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs/promises';
import { execFile } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';
import { crexService, PRESET_MATCHES } from './server/crex-service';
import { resolvePlayerProfile, VERIFIED_PLAYERS } from './src/data/playersRegistry';
import { fcmService } from './server/fcm-service';
import { webPushService } from './server/webpush-service';
import { handleTeamFlag } from './server/team-flag-resolver';
import { handlePlayerPhoto, lookupBestFreePlayerPhoto } from './server/player-photo-resolver';
import { handlePlayerStats } from './server/player-stats-resolver';
import { monetizationService } from './server/monetization-service';
import { viewerTracker } from './server/viewer-tracker';
import { cricketNewsService } from './server/cricket-news-service';
import { aiNewsStudioService } from './server/ai-news-studio-service';
import { chatbotService } from './server/chatbot-service';
import { buildAdsTxtContent } from './src/utils/adsense';
import { DEFAULT_EDITORIAL_BLOGS } from './src/data/editorialBlogs';

// Global unhandled error guards so network blips never crash the Node process
process.on('uncaughtException', (err) => {
  console.error('[UNCAUGHT EXCEPTION]', err);
});

process.on('unhandledRejection', (reason) => {
  console.error('[UNHANDLED REJECTION]', reason);
});

// Initialize environment variables from .env if present
try {
  dotenv.config({ quiet: true });
} catch {}
if (!process.env.ADMIN_PIN) {
  try {
    dotenv.config({ path: path.resolve(process.cwd(), '.env.production'), quiet: true });
  } catch {}
}
if (!process.env.ADMIN_PIN) {
  try {
    dotenv.config({ path: path.resolve(process.cwd(), '.env.local'), quiet: true });
  } catch {}
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolvePort(): number {
  // 1. Check CLI arguments (--port 3000 or -p 3000)
  const portArgIndex = process.argv.indexOf('--port') !== -1 
    ? process.argv.indexOf('--port') 
    : process.argv.indexOf('-p');
  if (portArgIndex !== -1 && process.argv[portArgIndex + 1]) {
    const parsed = parseInt(process.argv[portArgIndex + 1], 10);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }

  // 2. In production, Cloud Run / hosting sets process.env.PORT
  if (process.env.NODE_ENV === 'production') {
    if (process.env.PORT) {
      const parsed = parseInt(process.env.PORT, 10);
      if (!isNaN(parsed) && parsed > 0) return parsed;
    }
    return 10000;
  }

  // 3. In development (AI Studio), dev server must run on port 3000.
  // Note: Ignore process.env.PORT=8080 in dev mode which is set by the container environment.
  return 3000;
}

const app = express();
const PORT = resolvePort();

app.use(express.json({ limit: '25mb' }));

// Explicit handler for Firebase Messaging Service Worker
app.get('/firebase-messaging-sw.js', async (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Service-Worker-Allowed', '/');
  res.setHeader('Cache-Control', 'no-cache');
  const pubPath = path.resolve(__dirname, 'public', 'firebase-messaging-sw.js');
  const distSwPath = path.resolve(__dirname, 'dist', 'firebase-messaging-sw.js');
  try {
    const content = await fs.readFile(pubPath, 'utf-8');
    return res.send(content);
  } catch {
    return res.sendFile(distSwPath);
  }
});

// Explicit handler for Monetag verification Service Worker (/sw.js)
app.get('/sw.js', async (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Service-Worker-Allowed', '/');
  res.setHeader('Cache-Control', 'no-cache');
  const pubPath = path.resolve(__dirname, 'public', 'sw.js');
  const distSwPath = path.resolve(__dirname, 'dist', 'sw.js');
  try {
    const content = await fs.readFile(pubPath, 'utf-8');
    return res.send(content);
  } catch {
    return res.sendFile(distSwPath);
  }
});

app.use(express.static(path.resolve(__dirname, 'public')));

// CORS & cache control for live data across any mobile data network or origin
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, Authorization, Range, x-admin-pin, x-file-name'
  );
  res.header('Access-Control-Allow-Methods', 'GET, HEAD, POST, PUT, DELETE, OPTIONS');
  res.header(
    'Access-Control-Expose-Headers',
    'Accept-Ranges, Content-Range, Content-Length, Content-Type'
  );
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

/**
 * Resolves the effective Admin PIN securely:
 * 1. Priority 1: process.env.ADMIN_PIN (from environment or .env/.env.production)
 * 2. Priority 2: data/admin-pin.key (secure fallback file on disk when dashboard environment variables are unavailable)
 */
export function getEffectiveAdminPin(): { pin: string | null; source: 'env' | 'file' | 'none' } {
  const envPin = process.env.ADMIN_PIN?.trim();
  if (envPin && envPin.length > 0) {
    return { pin: envPin, source: 'env' };
  }

  try {
    const pinFile = path.resolve(process.cwd(), 'data', 'admin-pin.key');
    if (fsSync.existsSync(pinFile)) {
      const filePin = fsSync.readFileSync(pinFile, 'utf-8').trim();
      if (filePin.length > 0) {
        return { pin: filePin, source: 'file' };
      }
    }
  } catch {}

  return { pin: null, source: 'none' };
}

/**
 * Verifies Admin PIN securely:
 * Strictly compares against the configured ADMIN_PIN (retrieved via process.env.ADMIN_PIN
 * or the secure fallback file data/admin-pin.key). No hardcoded credentials.
 */
function verifyPin(pin: unknown): boolean {
  if (!pin) return false;
  const pinStr = (Array.isArray(pin) ? pin[0] : String(pin)).trim();
  if (!pinStr) return false;

  const { pin: configuredPin } = getEffectiveAdminPin();
  if (configuredPin && configuredPin.length > 0 && pinStr === configuredPin) {
    return true;
  }

  return false;
}

// Admin pin authorization middleware
function requireAdmin(req: Request, res: Response, next: () => void) {
  const pin = req.headers['x-admin-pin'] || req.body?.adminPin;
  if (verifyPin(pin)) {
    return next();
  }
  return res.status(401).json({ error: 'Unauthorized: Invalid Admin PIN' });
}

// -------------------------------------------------------------
// PUBLIC API (Consumed by Android App, OBS Overlay, Broadcast)
// -------------------------------------------------------------

// Active match state
app.get('/api/match/active', (_req: Request, res: Response) => {
  const active = crexService.getActiveMatch();
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  return res.json({
    success: true,
    data: active.matchState,
    config: active.config,
    serverTime: Date.now()
  });
});

// Server-Sent Events stream for real-time synchronization
app.get('/api/match/stream', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // Prevents proxy buffering in cloud environments like Render
  res.flushHeaders();

  const sid = typeof req.query.sid === 'string' ? req.query.sid.trim() : '';
  const initialView = typeof req.query.view === 'string' ? req.query.view.trim() : 'broadcast';

  // Send initial connection packet
  res.write(`data: ${JSON.stringify({ type: 'connected', serverTime: Date.now() })}\n\n`);

  if (sid) {
    viewerTracker.registerPing(sid, initialView);
  }
  res.write(`event: viewers\ndata: ${JSON.stringify(viewerTracker.getStats())}\n\n`);

  // Heartbeat comment ping every 25s to keep cloud reverse-proxies from timing out
  const heartbeatTimer = setInterval(() => {
    res.write(': heartbeat\n\n');
    if (sid) {
      viewerTracker.registerPing(sid, initialView);
    }
  }, 25000);

  const unsubscribe = crexService.subscribeSSE((data) => {
    res.write(`data: ${data}\n\n`);
  });

  const unsubscribeMonetization = monetizationService.subscribe((monetization) => {
    res.write(`event: monetization\ndata: ${JSON.stringify(monetization)}\n\n`);
  });

  const unsubscribeViewers = viewerTracker.subscribe((stats) => {
    res.write(`event: viewers\ndata: ${JSON.stringify(stats)}\n\n`);
  });

  const unsubscribeAiNews = aiNewsStudioService.subscribe((studioState) => {
    res.write(`event: ai_news_studio\ndata: ${JSON.stringify(studioState)}\n\n`);
  });

  req.on('close', () => {
    clearInterval(heartbeatTimer);
    unsubscribe();
    unsubscribeMonetization();
    unsubscribeViewers();
    unsubscribeAiNews();
    if (sid) {
      viewerTracker.markOffline(sid);
    }
  });
});

// Public lightweight viewer heartbeat / view-switch ping
app.post('/api/viewers/ping', (req: Request, res: Response) => {
  const { sessionId, view, leaving } = req.body || {};
  if (!sessionId || typeof sessionId !== 'string') {
    return res.status(400).json({ error: 'sessionId is required' });
  }
  const stats = leaving
    ? viewerTracker.markOffline(sessionId)
    : viewerTracker.registerPing(sessionId, view);
  return res.json({ success: true, total: stats.total });
});

// Admin-only detailed live viewer breakdown
app.get('/api/admin/viewers', requireAdmin, (_req: Request, res: Response) => {
  return res.json({
    success: true,
    stats: viewerTracker.getStats(),
    serverTime: Date.now()
  });
});

// Public monetization config (AdSense publisher/slots & sponsor banner)
app.get('/api/monetization', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  return res.json({
    success: true,
    config: monetizationService.getConfig(),
    serverTime: Date.now()
  });
});

// Dynamic Google AdSense ads.txt endpoint
app.get('/ads.txt', (_req: Request, res: Response) => {
  const cfg = monetizationService.getConfig();
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  return res.send(buildAdsTxtContent(cfg.adsensePublisherId, cfg.adsTxtCustomLines));
});

// Search engine & AdSense crawler robots.txt
app.get('/robots.txt', (req: Request, res: Response) => {
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = req.get('host') || 'localhost:3000';
  const origin = `${proto.split(',')[0].trim()}://${host}`;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.send(
    `User-agent: *\nAllow: /\nDisallow: /api/admin/\n\nSitemap: ${origin}/sitemap.xml\n`
  );
});

// Dynamic XML sitemap covering public pages & all editorial blog articles
app.get('/sitemap.xml', (req: Request, res: Response) => {
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = req.get('host') || 'localhost:3000';
  const origin = `${proto.split(',')[0].trim()}://${host}`;

  const escapeXml = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');

  const urls: Array<{ loc: string; priority: string; changefreq: string; lastmod?: string }> = [
    { loc: `${origin}/`, priority: '1.0', changefreq: 'always' },
    { loc: `${origin}/?page=news`, priority: '0.9', changefreq: 'hourly' },
    { loc: `${origin}/?page=blog`, priority: '0.9', changefreq: 'daily' },
    { loc: `${origin}/?page=about`, priority: '0.6', changefreq: 'monthly' },
    { loc: `${origin}/?page=privacy`, priority: '0.5', changefreq: 'monthly' },
    { loc: `${origin}/?page=terms`, priority: '0.5', changefreq: 'monthly' },
    { loc: `${origin}/?page=disclaimer`, priority: '0.5', changefreq: 'monthly' },
    { loc: `${origin}/?page=contact`, priority: '0.5', changefreq: 'monthly' }
  ];

  for (const post of DEFAULT_EDITORIAL_BLOGS) {
    urls.push({
      loc: `${origin}/?page=blog&article=${encodeURIComponent(post.slug || post.id)}`,
      priority: '0.8',
      changefreq: 'weekly',
      lastmod: post.publishedAt
    });
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>${
          u.lastmod ? `\n    <lastmod>${escapeXml(u.lastmod)}</lastmod>` : ''
        }\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join('\n')}\n</urlset>\n`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=3600');
  return res.send(xml);
});

// Public Admin-saved News & Cricket Feed Settings
app.get('/api/news', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  return res.json({
    success: true,
    news: cricketNewsService.getAdminNews(),
    settings: cricketNewsService.getSettings(),
    serverTime: Date.now()
  });
});

// Public Auto-Synced Cricket News Feed with Player Images (only active when Admin enables Auto-Sync)
app.get('/api/news/cricket-feed', async (_req: Request, res: Response) => {
  try {
    const settings = cricketNewsService.getSettings();
    if (!settings.autoSyncEnabled) {
      return res.json({
        success: true,
        enabled: false,
        settings,
        items: [],
        serverTime: Date.now()
      });
    }
    const items = await cricketNewsService.fetchCricketNewsFeed({
      source: settings.source,
      query: settings.query,
      limit: settings.maxItems,
      preferPlayerImage: settings.preferPlayerImage
    });
    res.setHeader('Cache-Control', 'public, max-age=120');
    return res.json({
      success: true,
      enabled: true,
      settings,
      items,
      serverTime: Date.now()
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err?.message || 'Failed to fetch cricket news feed', items: [] });
  }
});

// Public AI Sports News Studio state (DATA VAULT SPORTS HD)
app.get('/api/news-studio/state', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  return res.json({
    success: true,
    state: aiNewsStudioService.getState(),
    serverTime: Date.now()
  });
});

// Public AI Sports News Urdu TTS WAV stream (generated via Gemini TTS & cached)
app.get('/api/news-studio/audio/:bulletinId', async (req: Request, res: Response) => {
  try {
    const bulletinId = String(req.params.bulletinId || '').trim();
    const wavBuffer = await aiNewsStudioService.synthesizeBulletinWav(bulletinId, undefined, {
      enforceConfiguredVoice: true,
      allowWhenDisabled: false
    });
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return res.send(wavBuffer);
  } catch (err: any) {
    return res.status(503).json({
      success: false,
      error: err?.message || 'Failed to synthesize Urdu anchor audio'
    });
  }
});

// Runtime configuration endpoint
app.get('/api/config', (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-cache, no-store');
  const pinStatus = getEffectiveAdminPin();
  const host = req.get('host');
  const protocol = req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
  const autoUrl = host ? `${protocol}://${host}` : '';
  const resolvedBaseUrl = process.env.VITE_API_BASE_URL || process.env.RENDER_EXTERNAL_URL || process.env.APP_URL || autoUrl;

  res.json({
    success: true,
    apiBaseUrl: resolvedBaseUrl,
    environment: process.env.NODE_ENV || 'development',
    hasAdminPin: Boolean(pinStatus.pin),
    adminPinConfigured: Boolean(pinStatus.pin),
    pinConfiguredSource: pinStatus.source,
    serverTime: Date.now()
  });
});
// Dynamic Team Flag & Crest Endpoint
app.get('/api/team/flag/:teamCode', handleTeamFlag);

// Dynamic Player Portrait & Avatar Endpoint
app.get('/api/player/photo', handlePlayerPhoto);

// Serve Admin-uploaded player photos cleanly
const PLAYER_UPLOADS_DIR = path.resolve(process.cwd(), 'data', 'player-uploads');
try {
  fsSync.mkdirSync(PLAYER_UPLOADS_DIR, { recursive: true });
} catch {}

app.get('/api/player/uploaded/:filename', async (req: Request, res: Response) => {
  const safeName = path.basename(req.params.filename || '').replace(/[^a-zA-Z0-9._-]/g, '');
  if (!safeName) {
    return res.status(400).json({ error: 'Invalid filename' });
  }
  const filePath = path.join(PLAYER_UPLOADS_DIR, safeName);
  if (!fsSync.existsSync(filePath)) {
    return res.status(404).json({ error: 'Photo not found' });
  }
  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.sendFile(filePath);
});

// Dynamic Player Statistics, Performance, Strike Rates & Averages Endpoint
app.get('/api/player/stats', handlePlayerStats);

// Player Image / Fallback Avatar Proxy (delegates to dynamic photo resolver)
app.get('/api/player/image/:playerId', (req: Request, res: Response) => {
  const playerId = req.params.playerId;
  const profile = resolvePlayerProfile(playerId);
  if (profile) {
    req.query.name = profile.name;
    req.query.team = profile.teamCode;
    req.query.playerId = profile.id;
  }
  return handlePlayerPhoto(req, res);
});

// Verified Players catalog lookup
app.get('/api/players/verified', (_req: Request, res: Response) => {
  res.json({
    success: true,
    players: Object.values(VERIFIED_PLAYERS)
  });
});

// Discoverable matches list (all public CREX matches)
app.get('/api/matches/discover', async (_req: Request, res: Response) => {
  try {
    const matches = await crexService.getAllDiscoverableMatches();
    res.json({
      success: true,
      matches
    });
  } catch (err: any) {
    res.json({
      success: true,
      matches: PRESET_MATCHES
    });
  }
});

// Match History: Last 5 completed matches from cached CREX data
app.get('/api/matches/history', (_req: Request, res: Response) => {
  try {
    const matches = crexService.getMatchHistory();
    return res.json({
      success: true,
      count: matches.length,
      matches,
      cachedAt: Date.now()
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to fetch match history' });
  }
});

// Live Commentary Feed: Polled text-based match event log for scrolling ticker
app.get('/api/match/commentary', (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string, 10) || 40;
    const feed = crexService.getCommentaryFeed(limit);
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.json({
      success: true,
      ...feed,
      serverTime: Date.now()
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || 'Failed to fetch commentary feed' });
  }
});

// Match Highlights Feed: Key match events (Wickets, Fours, Sixes) for instant animation replay
app.get('/api/match/highlights', (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string, 10) || 30;
    const highlights = crexService.getMatchHighlights(limit);
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    return res.json({
      success: true,
      ...highlights,
      serverTime: Date.now()
    });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message || 'Failed to fetch match highlights' });
  }
});

// System health and sync status
app.get('/api/system/status', (_req: Request, res: Response) => {
  const active = crexService.getActiveMatch();
  res.json({
    status: 'online',
    activeMatchId: active.config?.activeMatchId || null,
    isMatchConnected: !!active.matchState,
    lastSyncedAt: active.config?.lastSyncedAt || null,
    serverUrl: process.env.RENDER_EXTERNAL_URL || process.env.APP_URL || null,
    serverTime: Date.now()
  });
});

// Digital Asset Links - lets the installed APK (PWABuilder / Trusted Web Activity) open full-screen without a browser bar.
// Set on Render:  ANDROID_SHA256_FINGERPRINT = AA:BB:...  (comma separated if more than one)
//                 ANDROID_PACKAGE_ID         = com.datavault.livecricket   (the Package ID you chose in PWABuilder)
app.get('/.well-known/assetlinks.json', (_req: Request, res: Response) => {
  const fingerprints = (process.env.ANDROID_SHA256_FINGERPRINT || '')
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean);
  if (fingerprints.length === 0) {
    return res.status(404).json({ error: 'ANDROID_SHA256_FINGERPRINT is not set' });
  }
  const packageName = (process.env.ANDROID_PACKAGE_ID || 'com.datavault.livecricket').trim();
  res.setHeader('Content-Type', 'application/json');
  return res.json([
    {
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: packageName,
        sha256_cert_fingerprints: fingerprints
      }
    }
  ]);
});

// Render / Cloud Health Check
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'healthy',
    uptime: process.uptime(),
    timestamp: Date.now()
  });
});

// Mobile Android FCM Push Device Registration
app.post('/api/notifications/register-device', async (req: Request, res: Response) => {
  try {
    const { token, platform, preferences } = req.body;
    if (!token) {
      return res.status(400).json({ error: 'Device token is required' });
    }
    await fcmService.registerToken(token, platform || 'android', preferences);
    return res.json({
      success: true,
      registeredCount: fcmService.getDeviceCount(),
      fcmConfigured: fcmService.isFcmConfigured()
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Registration failed' });
  }
});

// Update device notification preferences
app.post('/api/notifications/preferences', async (req: Request, res: Response) => {
  try {
    const { token, preferences } = req.body;
    if (!token) {
      return res.status(400).json({ error: 'Device token is required' });
    }
    if (!preferences || typeof preferences !== 'object') {
      return res.status(400).json({ error: 'Preferences object is required' });
    }
    await fcmService.updateTokenPreferences(token, preferences);
    return res.json({ success: true, updated: true });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to update preferences' });
  }
});

// Web Push (installed phone app / PWA) - public key, subscribe, unsubscribe
app.get('/api/push/public-key', async (_req: Request, res: Response) => {
  res.json({ publicKey: await webPushService.getPublicKey() });
});

app.post('/api/push/subscribe', async (req: Request, res: Response) => {
  try {
    await webPushService.subscribe(req.body);
    return res.json({ success: true, subscribers: webPushService.getCount() });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || 'Subscribe failed' });
  }
});

app.post('/api/push/unsubscribe', async (req: Request, res: Response) => {
  try {
    await webPushService.unsubscribe(req.body?.endpoint);
    return res.json({ success: true });
  } catch (err: any) {
    return res.status(400).json({ error: err.message || 'Unsubscribe failed' });
  }
});

// Notifications service status
app.get('/api/notifications/status', (_req: Request, res: Response) => {
  res.json({
    success: true,
    fcmConfigured: fcmService.isFcmConfigured(),
    activeDevicesCount: fcmService.getDeviceCount(),
    serverTime: Date.now()
  });
});

// -------------------------------------------------------------
// ADMIN API (Requires Admin PIN)
// -------------------------------------------------------------

app.post('/api/admin/verify-pin', (req: Request, res: Response) => {
  const { pin } = req.body;
  const pinStatus = getEffectiveAdminPin();
  const isAuthorized = verifyPin(pin);
  const clientIp = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';

  if (isAuthorized) {
    console.log(`[ADMIN AUTH] Verification SUCCESS from IP: ${clientIp} (Source: ${pinStatus.source})`);
    return res.json({
      success: true,
      authorized: true
    });
  }

  const isConfigured = Boolean(pinStatus.pin);
  console.warn(`[ADMIN AUTH] Verification FAILED from IP: ${clientIp}. Server hasAdminPin: ${isConfigured}, env: ${process.env.NODE_ENV || 'development'}`);

  return res.status(401).json({
    success: false,
    authorized: false,
    error: !isConfigured
      ? 'Admin PIN not configured on server. Please set ADMIN_PIN in environment or data/admin-pin.key'
      : 'Invalid Admin PIN',
    hasAdminPin: isConfigured
  });
});

// Diagnostic debug endpoint to troubleshoot host environment variables safely
app.get('/api/admin/debug', (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-cache, no-store');
  const pinStatus = getEffectiveAdminPin();
  const host = req.get('host') || 'unknown';
  const protocol = req.protocol === 'https' || req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';

  res.json({
    status: 'ok',
    timestamp: Date.now(),
    environment: {
      NODE_ENV: process.env.NODE_ENV || 'undefined',
      PORT: process.env.PORT || 'undefined',
      platform: process.platform,
      nodeVersion: process.version
    },
    adminPin: {
      isSetInProcessEnv: Boolean(process.env.ADMIN_PIN && process.env.ADMIN_PIN.trim().length > 0),
      envLength: process.env.ADMIN_PIN ? process.env.ADMIN_PIN.trim().length : 0,
      isSetInFileFallback: pinStatus.source === 'file',
      effectivePinConfigured: Boolean(pinStatus.pin),
      activeSource: pinStatus.source
    },
    network: {
      inferredBaseUrl: `${protocol}://${host}`,
      configuredViteApiBaseUrl: process.env.VITE_API_BASE_URL ? 'configured' : 'empty',
      configuredRenderExternalUrl: process.env.RENDER_EXTERNAL_URL ? 'configured' : 'empty',
      configuredAppUrl: process.env.APP_URL ? 'configured' : 'empty'
    },
    fcm: {
      isFcmServerKeyConfigured: fcmService.isFcmConfigured(),
      deviceCount: fcmService.getDeviceCount()
    }
  });
});

// Connect new match via CREX URL or ID
app.post('/api/admin/match/connect', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { crexUrlOrId } = req.body;
    if (!crexUrlOrId) {
      return res.status(400).json({ error: 'crexUrlOrId is required' });
    }
    const state = await crexService.connectMatch(crexUrlOrId);
    return res.json({ success: true, matchState: state });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to connect match' });
  }
});

// Edit live match state directly (teams, scores, players, overs, status)
app.post('/api/admin/match/edit', requireAdmin, async (req: Request, res: Response) => {
  try {
    const updated = await crexService.updateLiveScoreDetails(req.body);
    return res.json({ success: true, matchState: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to update match' });
  }
});

// Disconnect current match
app.post('/api/admin/match/disconnect', requireAdmin, async (_req: Request, res: Response) => {
  try {
    await crexService.disconnectMatch();
    return res.json({ success: true, message: 'Match disconnected successfully' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to disconnect match' });
  }
});

// Trigger test notification / score event (Wicket, 4, 6, 30, 50, 100, 150, 200, 3W, 4W, 5W, Maiden, Match Result)
app.post('/api/admin/match/trigger-event', requireAdmin, (req: Request, res: Response) => {
  const { type } = req.body;
  const allowed = [
    'four',
    'six',
    'wicket',
    'thirty',
    'fifty',
    'century',
    'one_fifty',
    'double_century',
    'three_wickets',
    'four_wickets',
    'five_wickets',
    'maiden',
    'innings_break',
    'match_result',
    'tight_finish',
    'single',
    'dot'
  ];
  if (!allowed.includes(type)) {
    return res.status(400).json({ error: 'Invalid event type' });
  }
  crexService.triggerCustomEvent(type as any);
  return res.json({ success: true, message: `Event ${type} triggered` });
});

// Toggle auto sync
app.post('/api/admin/match/auto-sync', requireAdmin, (req: Request, res: Response) => {
  const { enabled } = req.body;
  crexService.setAutoSync(Boolean(enabled));
  return res.json({ success: true, isAutoSyncEnabled: Boolean(enabled) });
});

// Switch Data Source mode: 'auto' | 'manual'
app.post('/api/admin/match/data-source', requireAdmin, async (req: Request, res: Response) => {
  try {
    const mode = req.body?.mode === 'manual' ? 'manual' : 'auto';
    const config = await crexService.setDataSourceMode(mode);
    const active = crexService.getActiveMatch();
    return res.json({ success: true, config, matchState: active.matchState });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to change data source mode' });
  }
});

// Retry Auto Sync immediately
app.post('/api/admin/match/sync-now', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const result = await crexService.tryAutoSyncOnce();
    const active = crexService.getActiveMatch();
    return res.json({
      success: result.success,
      error: result.error,
      config: active.config,
      matchState: active.matchState
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Sync attempt failed' });
  }
});

// Record single ball outcome in Manual mode (0,1,2,3,4,6,W,wd,nb)
app.post('/api/admin/match/record-ball', requireAdmin, async (req: Request, res: Response) => {
  try {
    const outcome = String(req.body?.outcome || '').trim();
    const allowed = ['0', '1', '2', '3', '4', '6', 'W', 'wd', 'nb'];
    if (!allowed.includes(outcome)) {
      return res.status(400).json({ error: 'Invalid ball outcome. Allowed: 0,1,2,3,4,6,W,wd,nb' });
    }
    const matchState = await crexService.recordManualBall(outcome as any);
    return res.json({ success: true, matchState });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to record delivery' });
  }
});

// Get active match event triggers (public)
app.get('/api/triggers', (_req: Request, res: Response) => {
  const triggers = crexService.getTriggers();
  res.json({ success: true, triggers });
});

// Update trigger definitions (admin only)
app.post('/api/admin/triggers', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { triggers } = req.body;
    if (!Array.isArray(triggers)) {
      return res.status(400).json({ error: 'triggers must be an array' });
    }
    const updated = await crexService.updateTriggers(triggers);
    return res.json({ success: true, triggers: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to update triggers' });
  }
});

// Send instant push broadcast announcement to all connected apps (admin only)
app.post('/api/admin/triggers/broadcast', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { title, message, priority, sound } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'message is required' });
    }
    await crexService.broadcastCustomTrigger(title, message, priority, sound);
    return res.json({ success: true, message: 'Broadcast sent to all connected apps' });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to broadcast' });
  }
});

// Update monetization & sponsor banner settings (admin only)
app.post('/api/admin/monetization', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { config } = req.body;
    if (!config || typeof config !== 'object') {
      return res.status(400).json({ error: 'config object is required' });
    }
    const updated = await monetizationService.updateConfig(config);
    return res.json({ success: true, config: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to update monetization config' });
  }
});

// Admin: Fetch live Cricket News from RSS sources with matched Player Images
app.get('/api/admin/cricket-news/feed', requireAdmin, async (req: Request, res: Response) => {
  try {
    const sourceRaw = typeof req.query.source === 'string' ? req.query.source : undefined;
    const source =
      sourceRaw === 'all' ||
      sourceRaw === 'crex' ||
      sourceRaw === 'espncricinfo' ||
      sourceRaw === 'bbc' ||
      sourceRaw === 'googlenews'
        ? sourceRaw
        : undefined;
    const query = typeof req.query.query === 'string' ? req.query.query : undefined;
    const limit = typeof req.query.limit === 'string' ? parseInt(req.query.limit, 10) : 10;
    const preferPlayerImage =
      typeof req.query.preferPlayerImage === 'string' ? req.query.preferPlayerImage !== 'false' : undefined;
    const forceRefresh = req.query.refresh === '1' || req.query.refresh === 'true';

    const items = await cricketNewsService.fetchCricketNewsFeed({
      source,
      query,
      limit: Number.isFinite(limit) ? limit : 10,
      preferPlayerImage,
      forceRefresh
    });
    return res.json({
      success: true,
      items,
      settings: cricketNewsService.getSettings(),
      serverTime: Date.now()
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to fetch cricket news' });
  }
});

// Admin: Import a single CREX or cricket news article + HD image from URL
app.post('/api/admin/cricket-news/import-url', requireAdmin, async (req: Request, res: Response) => {
  try {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url : '';
    const article = await cricketNewsService.importCricketArticleFromUrl(rawUrl);
    return res.json({ success: true, article });
  } catch (err: any) {
    return res.status(400).json({ error: err?.message || 'Failed to import article from link' });
  }
});

// Admin: Save Cricket News Source & Auto-Display settings
app.post('/api/admin/cricket-news/settings', requireAdmin, async (req: Request, res: Response) => {
  try {
    const updated = await cricketNewsService.updateSettings(req.body || {});
    return res.json({ success: true, settings: updated });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to save cricket news settings' });
  }
});

// Admin: Save/Update News Item on server disk (mirrors Firestore for cross-browser persistence)
app.post('/api/admin/news', requireAdmin, async (req: Request, res: Response) => {
  try {
    const item = req.body?.item;
    if (!item || typeof item !== 'object' || !item.title || !item.description) {
      return res.status(400).json({ error: 'Valid news item with title and description is required' });
    }
    const list = await cricketNewsService.upsertAdminNews(item);
    return res.json({ success: true, news: list });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to save news item' });
  }
});

// Admin: Delete News Item on server disk
app.delete('/api/admin/news/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!id) {
      return res.status(400).json({ error: 'News id is required' });
    }
    const list = await cricketNewsService.deleteAdminNews(id);
    return res.json({ success: true, news: list });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to delete news item' });
  }
});

// Admin: Update DATA VAULT SPORTS HD AI News Studio settings
app.post('/api/admin/news-studio/config', requireAdmin, async (req: Request, res: Response) => {
  try {
    const patch = req.body?.config && typeof req.body.config === 'object' ? req.body.config : req.body;
    const state = await aiNewsStudioService.updateConfig(patch || {});
    return res.json({ success: true, state });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to update AI News Studio configuration' });
  }
});

// Admin: Force immediate Google Search grounded news gathering & Urdu broadcast script build
app.post('/api/admin/news-studio/refresh', requireAdmin, async (req: Request, res: Response) => {
  try {
    const force = req.body?.force !== false;
    const state = await aiNewsStudioService.refreshNewsNow({ force, triggerSource: 'admin_manual' });
    return res.json({ success: true, state });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to refresh AI News Studio bulletins' });
  }
});

// Admin: Preview Gemini TTS Urdu voice sample
app.post('/api/admin/news-studio/preview-voice', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { voiceName, anchorName } = req.body || {};
    const wavBuffer = await aiNewsStudioService.synthesizeSampleVoiceWav(voiceName, anchorName);
    res.setHeader('Content-Type', 'audio/wav');
    res.setHeader('Cache-Control', 'no-store');
    return res.send(wavBuffer);
  } catch (err: any) {
    return res.status(503).json({ error: err?.message || 'Failed to synthesize voice preview' });
  }
});

// Admin: Re-categorize or update breaking status for an AI News Studio bulletin
app.patch('/api/admin/news-studio/bulletins/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!id) {
      return res.status(400).json({ error: 'Bulletin id is required' });
    }
    const { editorialCategory, isBreaking } = req.body || {};
    const state = await aiNewsStudioService.updateBulletin(id, {
      editorialCategory,
      isBreaking
    });
    return res.json({ success: true, state });
  } catch (err: any) {
    return res.status(400).json({ error: err?.message || 'Failed to update bulletin' });
  }
});

// Admin: Remove a bulletin from the AI News Studio queue
app.delete('/api/admin/news-studio/bulletins/:id', requireAdmin, async (req: Request, res: Response) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!id) {
      return res.status(400).json({ error: 'Bulletin id is required' });
    }
    const state = await aiNewsStudioService.deleteBulletin(id);
    return res.json({ success: true, state });
  } catch (err: any) {
    return res.status(400).json({ error: err?.message || 'Failed to delete bulletin' });
  }
});

// Public Cricket Match AI Chatbot Status (no secrets exposed)
app.get('/api/chatbot/status', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  return res.json({
    success: true,
    ...chatbotService.getStatus(),
    serverTime: Date.now()
  });
});

// Public Cricket Match AI Chatbot Q&A (CREX live context + Gemini primary -> FreeLLMAPI backup failover)
app.post('/api/chatbot/ask', async (req: Request, res: Response) => {
  if (!chatbotService.isEnabled()) {
    return res.status(403).json({
      success: false,
      disabled: true,
      error: 'Cricket AI Chatbot is currently turned OFF by the Admin.'
    });
  }

  const forwarded = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim();
  const clientIp = forwarded || req.ip || req.socket?.remoteAddress || 'unknown';
  const rate = chatbotService.checkRateLimit(clientIp);
  if (!rate.allowed) {
    return res.status(429).json({
      success: false,
      error: `Too many questions in a short time. Please wait ${rate.retryAfterSec || 30}s before asking again.`
    });
  }

  try {
    const { message, language, history } = req.body || {};
    const result = await chatbotService.askQuestion({
      message: typeof message === 'string' ? message : '',
      language,
      history
    });
    return res.json(result);
  } catch (err: any) {
    return res.status(503).json({
      success: false,
      error: err?.message || 'Cricket AI assistant is temporarily unavailable.'
    });
  }
});

// Admin: Read Cricket Match AI Chatbot configuration (non-secret preset, URL, model)
app.get('/api/admin/chatbot/config', requireAdmin, (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  return res.json({
    success: true,
    ...chatbotService.getAdminConfig()
  });
});

// Admin: Toggle Cricket Match AI Chatbot ON / OFF or update backup provider settings
app.post('/api/admin/chatbot/config', requireAdmin, async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  try {
    const { enabled, backupPreset, backupUrl, backupModel } = req.body || {};
    if (
      enabled === undefined &&
      backupPreset === undefined &&
      backupUrl === undefined &&
      backupModel === undefined
    ) {
      return res.status(400).json({ error: 'At least one chatbot setting field is required' });
    }
    if (enabled !== undefined && typeof enabled !== 'boolean') {
      return res.status(400).json({ error: 'enabled must be a boolean' });
    }
    const updated = await chatbotService.updateAdminConfig({
      enabled,
      backupPreset,
      backupUrl,
      backupModel
    });
    return res.json({ success: true, ...updated });
  } catch (err: any) {
    return res.status(400).json({ error: err?.message || 'Failed to update chatbot configuration' });
  }
});

// Admin: Direct FreeLLMAPI backup test (bypasses Gemini primary to verify backup key & endpoint)
app.post('/api/admin/chatbot/test-backup', requireAdmin, async (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  try {
    const { message, language } = req.body || {};
    const result = await chatbotService.testBackupProvider({
      message: typeof message === 'string' ? message : undefined,
      language
    });
    return res.json(result);
  } catch (err: any) {
    // Return 200 with success: false instead of 503 so reverse proxies (e.g. nginx proxy_intercept_errors on 502/503/504)
    // do not intercept the error response and replace the diagnostic JSON with an HTML warmup/error page.
    return res.status(200).json({
      success: false,
      provider: 'freellmapi',
      error: err?.message || 'FreeLLMAPI backup test failed.'
    });
  }
});

// Prevent GET/HEAD/other methods on /api/admin/chatbot/test-backup from falling through to SPA HTML fallback
app.all('/api/admin/chatbot/test-backup', (_req: Request, res: Response) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  return res.status(405).json({
    success: false,
    error: 'Method Not Allowed. Send a POST request to /api/admin/chatbot/test-backup.'
  });
});

// Route-scoped JSON error handler so malformed JSON body or middleware errors never emit HTML on /api/admin/chatbot/test-backup
app.use('/api/admin/chatbot/test-backup', (err: any, _req: Request, res: Response, _next: any) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const status = typeof err?.status === 'number' && err.status >= 400 ? err.status : 400;
  return res.status(status).json({
    success: false,
    error: err?.message || 'Invalid request to /api/admin/chatbot/test-backup.'
  });
});

async function saveUploadedImageDataUrl(imageDataUrl: string, prefix: string): Promise<string> {
  const match = imageDataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) {
    throw new Error('Unsupported image format. Use PNG, JPG, WEBP, GIF, or SVG.');
  }
  const rawExt = match[1].toLowerCase();
  const ext = rawExt === 'jpeg' ? 'jpg' : rawExt === 'svg+xml' ? 'svg' : rawExt;
  const buffer = Buffer.from(match[2], 'base64');
  if (buffer.length > 5 * 1024 * 1024) {
    throw new Error('Image size must be under 5MB');
  }
  await fs.mkdir(PLAYER_UPLOADS_DIR, { recursive: true });
  const cleanSlug = (prefix || 'asset').toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 28) || 'asset';
  const filename = `${cleanSlug}_${Date.now()}.${ext}`;
  await fs.writeFile(path.join(PLAYER_UPLOADS_DIR, filename), buffer);
  return `/api/player/uploaded/${filename}`;
}

// Public custom media map (players & team flags)
app.get('/api/media/custom', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  return res.json({
    success: true,
    ...crexService.getAllCustomMedia()
  });
});

// Upload or set a player photo URL for striker, nonStriker, bowler, or any player (admin only)
app.post('/api/admin/player/photo', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { role, imageUrl, imageDataUrl, playerName, teamCode } = req.body || {};
    if (role !== 'striker' && role !== 'nonStriker' && role !== 'bowler' && role !== 'player') {
      return res.status(400).json({ error: 'role must be striker, nonStriker, bowler, or player' });
    }

    let finalUrl = typeof imageUrl === 'string' ? imageUrl.trim() : '';

    if (typeof imageDataUrl === 'string' && imageDataUrl.startsWith('data:image/')) {
      finalUrl = await saveUploadedImageDataUrl(imageDataUrl, playerName || role);
    }

    const matchState = await crexService.setCustomPlayerPhoto(role, finalUrl, playerName, teamCode);
    return res.json({ success: true, imageUrl: finalUrl, matchState });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to save player photo' });
  }
});

// Upload or set a custom Team Flag / Logo URL (admin only)
app.post('/api/admin/team/flag', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { teamCode, teamName, role, imageUrl, imageDataUrl } = req.body || {};
    let finalUrl = typeof imageUrl === 'string' ? imageUrl.trim() : '';

    if (typeof imageDataUrl === 'string' && imageDataUrl.startsWith('data:image/')) {
      finalUrl = await saveUploadedImageDataUrl(imageDataUrl, `flag_${teamCode || teamName || role || 'team'}`);
    }

    const matchState = await crexService.setCustomTeamFlag(teamCode || '', finalUrl, teamName, role);
    return res.json({ success: true, imageUrl: finalUrl, matchState });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to save team flag/logo' });
  }
});

// Generic admin media upload (e.g. Sponsor Logo or Sponsor Banner)
app.post('/api/admin/media/upload', requireAdmin, async (req: Request, res: Response) => {
  try {
    const { imageDataUrl, prefix } = req.body || {};
    if (typeof imageDataUrl !== 'string' || !imageDataUrl.startsWith('data:image/')) {
      return res.status(400).json({ error: 'Valid base64 imageDataUrl is required' });
    }
    const finalUrl = await saveUploadedImageDataUrl(imageDataUrl, prefix || 'sponsor');
    return res.json({ success: true, imageUrl: finalUrl });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to upload image' });
  }
});

// Helper to inline /api/player/uploaded/<file> as data URL for portable backups
async function readUploadedPlayerImageAsDataUrl(url: string): Promise<string | undefined> {
  if (!url.startsWith('/api/player/uploaded/')) return undefined;
  try {
    const filename = path.basename(url.slice('/api/player/uploaded/'.length)).replace(/[^a-zA-Z0-9._-]/g, '');
    if (!filename) return undefined;
    const filePath = path.join(PLAYER_UPLOADS_DIR, filename);
    if (!fsSync.existsSync(filePath)) return undefined;
    const buf = await fs.readFile(filePath);
    if (buf.length > 1024 * 1024) return undefined;
    const ext = path.extname(filename).toLowerCase();
    const mime =
      ext === '.png'
        ? 'image/png'
        : ext === '.webp'
        ? 'image/webp'
        : ext === '.gif'
        ? 'image/gif'
        : ext === '.svg'
        ? 'image/svg+xml'
        : 'image/jpeg';
    return `data:${mime};base64,${buf.toString('base64')}`;
  } catch {
    return undefined;
  }
}

// Admin: Export server custom player & team backup (optionally with embedded image data)
app.get('/api/admin/media/backup', requireAdmin, async (req: Request, res: Response) => {
  try {
    const includeFiles = req.query.includeFiles === '1' || req.query.includeFiles === 'true';
    const raw = crexService.getAllCustomMedia();

    const playerMap = new Map<string, { name: string; teamCode: string; imageUrl: string; imageDataUrl?: string }>();
    const playerEntries = Object.entries(raw.players || {}).sort(([a], [b]) => {
      const aScoped = a.includes(':') ? 0 : 1;
      const bScoped = b.includes(':') ? 0 : 1;
      return aScoped - bScoped;
    });

    for (const [k, imageUrl] of playerEntries) {
      if (!imageUrl || typeof imageUrl !== 'string') continue;
      let teamCode = 'CRX';
      let name = k;
      if (k.includes(':')) {
        const idx = k.indexOf(':');
        teamCode = k.slice(0, idx).toUpperCase() || 'CRX';
        name = k.slice(idx + 1).trim();
      }
      if (!name) continue;
      const dedupeKey = name.toLowerCase();
      if (!playerMap.has(dedupeKey) || (teamCode !== 'CRX' && playerMap.get(dedupeKey)?.teamCode === 'CRX')) {
        const imageDataUrl = includeFiles ? await readUploadedPlayerImageAsDataUrl(imageUrl) : undefined;
        playerMap.set(dedupeKey, {
          name,
          teamCode,
          imageUrl,
          ...(imageDataUrl ? { imageDataUrl } : {})
        });
      }
    }

    const teamMap = new Map<string, { code: string; name: string; logoUrl: string; imageDataUrl?: string }>();
    for (const [codeOrName, logoUrl] of Object.entries(raw.teams || {})) {
      if (!logoUrl || typeof logoUrl !== 'string') continue;
      const code = codeOrName.trim().toUpperCase();
      if (!code || code.length > 12) continue;
      if (!teamMap.has(code)) {
        const imageDataUrl = includeFiles ? await readUploadedPlayerImageAsDataUrl(logoUrl) : undefined;
        teamMap.set(code, {
          code,
          name: code,
          logoUrl,
          ...(imageDataUrl ? { imageDataUrl } : {})
        });
      }
    }

    return res.json({
      success: true,
      exportedAt: Date.now(),
      players: Array.from(playerMap.values()),
      teams: Array.from(teamMap.values())
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to export media backup' });
  }
});

// Admin: Bulk restore players & teams backup onto server disk + custom media map
app.post('/api/admin/media/restore', requireAdmin, async (req: Request, res: Response) => {
  try {
    const rawPlayers = Array.isArray(req.body?.players) ? req.body.players : [];
    const rawTeams = Array.isArray(req.body?.teams) ? req.body.teams : [];

    if (rawPlayers.length > 500 || rawTeams.length > 200) {
      return res.status(400).json({ error: 'Too many items in single restore batch (max 500 players, 200 teams).' });
    }

    const restoredPlayers: Array<{ name: string; teamCode: string; role?: string; imageUrl: string }> = [];
    const restoredTeams: Array<{ code: string; name: string; logoUrl: string }> = [];

    for (const item of rawPlayers) {
      const name = typeof item?.name === 'string' ? item.name.trim().slice(0, 120) : '';
      const teamCode = typeof item?.teamCode === 'string' ? item.teamCode.trim().toUpperCase().slice(0, 24) : 'CRX';
      const role = typeof item?.role === 'string' ? item.role.trim() : undefined;
      if (!name) continue;

      let resolvedUrl = typeof item?.imageUrl === 'string' ? item.imageUrl.trim() : '';
      if (typeof item?.imageDataUrl === 'string' && item.imageDataUrl.startsWith('data:image/')) {
        resolvedUrl = await saveUploadedImageDataUrl(item.imageDataUrl, `${teamCode}_${name}`);
      } else if (resolvedUrl.startsWith('data:image/')) {
        resolvedUrl = await saveUploadedImageDataUrl(resolvedUrl, `${teamCode}_${name}`);
      } else if (resolvedUrl.startsWith('/api/player/uploaded/')) {
        const filename = path.basename(resolvedUrl.slice('/api/player/uploaded/'.length));
        if (!filename || !fsSync.existsSync(path.join(PLAYER_UPLOADS_DIR, filename))) {
          resolvedUrl = '';
        }
      } else if (resolvedUrl && !/^https?:\/\//i.test(resolvedUrl)) {
        resolvedUrl = '';
      }

      if (resolvedUrl) {
        restoredPlayers.push({ name, teamCode: teamCode || 'CRX', role, imageUrl: resolvedUrl });
      }
    }

    for (const item of rawTeams) {
      const code = typeof item?.code === 'string' ? item.code.trim().toUpperCase().slice(0, 24) : '';
      const name = typeof item?.name === 'string' ? item.name.trim().slice(0, 120) : code;
      if (!code) continue;

      let resolvedLogo = typeof item?.logoUrl === 'string' ? item.logoUrl.trim() : '';
      if (typeof item?.imageDataUrl === 'string' && item.imageDataUrl.startsWith('data:image/')) {
        resolvedLogo = await saveUploadedImageDataUrl(item.imageDataUrl, `flag_${code}`);
      } else if (resolvedLogo.startsWith('data:image/')) {
        resolvedLogo = await saveUploadedImageDataUrl(resolvedLogo, `flag_${code}`);
      } else if (resolvedLogo.startsWith('/api/player/uploaded/')) {
        const filename = path.basename(resolvedLogo.slice('/api/player/uploaded/'.length));
        if (!filename || !fsSync.existsSync(path.join(PLAYER_UPLOADS_DIR, filename))) {
          resolvedLogo = '';
        }
      } else if (resolvedLogo && !/^https?:\/\//i.test(resolvedLogo)) {
        resolvedLogo = '';
      }

      if (resolvedLogo) {
        restoredTeams.push({ code, name: name || code, logoUrl: resolvedLogo });
      }
    }

    const matchState = await crexService.bulkSetCustomMedia({
      players: restoredPlayers.map((p) => ({ name: p.name, teamCode: p.teamCode, imageUrl: p.imageUrl })),
      teams: restoredTeams
    });

    return res.json({
      success: true,
      restoredCount: restoredPlayers.length,
      restoredTeamCount: restoredTeams.length,
      restoredPlayers,
      restoredTeams,
      matchState
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to restore media backup' });
  }
});

// Admin: Auto-fetch free copyright-safe photos (CREX / Registry / Wikidata / Wikipedia) for active or listed players
app.post('/api/admin/players/auto-fetch', requireAdmin, async (req: Request, res: Response) => {
  try {
    const autoSave = req.body?.autoSave !== false;
    let candidates: Array<{ name: string; teamCode: string }> = [];

    if (Array.isArray(req.body?.players) && req.body.players.length > 0) {
      candidates = req.body.players
        .filter((p: any) => typeof p?.name === 'string' && p.name.trim().length >= 2)
        .slice(0, 60)
        .map((p: any) => ({
          name: String(p.name).trim().slice(0, 120),
          teamCode: typeof p.teamCode === 'string' ? p.teamCode.trim().toUpperCase().slice(0, 24) : 'CRX'
        }));
    } else {
      const active = crexService.getActiveMatch()?.matchState;
      if (active) {
        const seen = new Set<string>();
        const pushPlayer = (name?: string, teamCode?: string) => {
          const clean = (name || '').trim();
          if (!clean) return;
          const key = clean.toLowerCase();
          if (seen.has(key)) return;
          seen.add(key);
          candidates.push({ name: clean, teamCode: (teamCode || 'CRX').toUpperCase() });
        };
        const batCode = active.battingTeam?.code || 'CRX';
        const bowlCode = active.bowlingTeam?.code || 'CRX';
        pushPlayer(active.striker?.name, batCode);
        pushPlayer(active.nonStriker?.name, batCode);
        pushPlayer(active.currentBowler?.name, bowlCode);
        [active.scorecards?.firstInnings, active.scorecards?.secondInnings].forEach((inn) => {
          if (!inn) return;
          const innBat = inn.teamCode || batCode;
          const innBowl = innBat === batCode ? bowlCode : batCode;
          inn.batting?.forEach((b) => pushPlayer(b.name, innBat));
          inn.bowling?.forEach((bw) => pushPlayer(bw.name, innBowl));
        });
      }
    }

    const results: Array<{
      name: string;
      teamCode: string;
      found: boolean;
      imageUrl?: string;
      source?: string;
    }> = [];

    const toSave: Array<{ name: string; teamCode: string; imageUrl: string }> = [];
    const CONCURRENCY = 4;

    for (let i = 0; i < candidates.length; i += CONCURRENCY) {
      const chunk = candidates.slice(i, i + CONCURRENCY);
      const settled = await Promise.all(
        chunk.map(async (c) => {
          const existingCustom = crexService.getCustomPlayerPhoto(c.name, c.teamCode);
          if (existingCustom) {
            return {
              name: c.name,
              teamCode: c.teamCode,
              found: true,
              imageUrl: existingCustom,
              source: 'custom'
            };
          }
          const hit = await lookupBestFreePlayerPhoto(c.name, c.teamCode);
          if (hit?.imageUrl) {
            toSave.push({ name: c.name, teamCode: c.teamCode, imageUrl: hit.imageUrl });
            return {
              name: c.name,
              teamCode: c.teamCode,
              found: true,
              imageUrl: hit.imageUrl,
              source: hit.source
            };
          }
          return { name: c.name, teamCode: c.teamCode, found: false };
        })
      );
      results.push(...settled);
    }

    if (autoSave && toSave.length > 0) {
      await crexService.bulkSetCustomMedia({ players: toSave });
    }

    return res.json({
      success: true,
      checkedCount: results.length,
      foundCount: results.filter((r) => r.found).length,
      newlySavedCount: autoSave ? toSave.length : 0,
      results
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to auto-fetch player photos' });
  }
});

// TV Screen Media Storage & Upload (supports video/mp4, webm, mov, ogg & images up to 2GB via chunked upload)
const MAX_TV_VIDEO_BYTES = 2 * 1024 * 1024 * 1024;
const TV_MEDIA_DIR = path.resolve(process.cwd(), 'data', 'tv-media');
try {
  fsSync.mkdirSync(TV_MEDIA_DIR, { recursive: true });
} catch {}

const TV_MEDIA_MIME_BY_EXT: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.ogg': 'video/ogg',
  '.ogv': 'video/ogg',
  '.mov': 'video/quicktime',
  '.m4v': 'video/mp4',
  '.mkv': 'video/x-matroska',
  '.3gp': 'video/3gpp',
  '.avi': 'video/x-msvideo',
  '.ts': 'video/mp2t',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
};

const execFileAsync = promisify(execFile);
const TV_MEDIA_RANGE_CHUNK_BYTES = 8 * 1024 * 1024; // Keep large HTTP Range chunks <= 8 MiB (well below Cloud Run 32 MiB cap)
const TV_MEDIA_DIRECT_RANGE_LIMIT = 16 * 1024 * 1024; // Files <= 16 MiB serve full open-ended ranges in one clean 206 response
const TV_MEDIA_OPTIMIZE_MAX_BYTES = 24 * 1024 * 1024; // Re-encode videos > 24 MiB so even non-Range fetches stay below 32 MiB
const TV_MEDIA_VIDEO_EXTS = new Set(['mp4', 'm4v', 'mov', 'mkv', '3gp', 'avi', 'ts', 'webm', 'ogg', 'ogv']);

async function doesMp4NeedFaststart(filePath: string): Promise<boolean> {
  let fh: fs.FileHandle | null = null;
  try {
    const stat = await fs.stat(filePath);
    if (stat.size < 16) return false;
    fh = await fs.open(filePath, 'r');
    const hdr = Buffer.alloc(16);
    let offset = 0;
    let mdatOffset = -1;
    let moovOffset = -1;
    let boxesScanned = 0;

    while (offset + 8 <= stat.size && boxesScanned < 64) {
      const { bytesRead } = await fh.read(hdr, 0, 16, offset);
      if (bytesRead < 8) break;
      const size32 = hdr.readUInt32BE(0);
      const boxType = hdr.toString('ascii', 4, 8);
      let boxSize = size32;
      if (size32 === 1) {
        if (bytesRead < 16) break;
        const hi = hdr.readUInt32BE(8);
        const lo = hdr.readUInt32BE(12);
        boxSize = hi * 4294967296 + lo;
      } else if (size32 === 0) {
        boxSize = stat.size - offset;
      }
      if (!Number.isFinite(boxSize) || boxSize < 8) break;
      if (boxType === 'mdat' && mdatOffset === -1) mdatOffset = offset;
      if (boxType === 'moov' && moovOffset === -1) moovOffset = offset;
      if (mdatOffset !== -1 && moovOffset !== -1) break;
      offset += boxSize;
      boxesScanned += 1;
    }

    return moovOffset !== -1 && mdatOffset !== -1 && moovOffset > mdatOffset;
  } catch {
    return false;
  } finally {
    if (fh) await fh.close().catch(() => {});
  }
}

async function probeTvVideoStream(filePath: string): Promise<{
  videoCodec: string;
  pixFmt: string;
  audioCodec: string;
} | null> {
  try {
    const { stdout } = await execFileAsync(
      'ffprobe',
      ['-v', 'quiet', '-print_format', 'json', '-show_streams', filePath],
      { timeout: 15000, maxBuffer: 2 * 1024 * 1024 }
    );
    const parsed = JSON.parse(stdout || '{}');
    const streams: any[] = Array.isArray(parsed?.streams) ? parsed.streams : [];
    const video = streams.find((s) => s?.codec_type === 'video');
    const audio = streams.find((s) => s?.codec_type === 'audio');
    return {
      videoCodec: String(video?.codec_name || '').toLowerCase(),
      pixFmt: String(video?.pix_fmt || '').toLowerCase(),
      audioCodec: String(audio?.codec_name || '').toLowerCase()
    };
  } catch {
    return null;
  }
}

async function optimizeTvMediaVideo(
  filePath: string,
  ext: string,
  options?: { allowSlowTranscode?: boolean }
): Promise<{ finalPath: string; finalExt: string; optimized: boolean }> {
  const cleanExt = ext.toLowerCase();
  if (!TV_MEDIA_VIDEO_EXTS.has(cleanExt)) {
    return { finalPath: filePath, finalExt: cleanExt, optimized: false };
  }

  let stat: fsSync.Stats;
  try {
    stat = fsSync.statSync(filePath);
  } catch {
    return { finalPath: filePath, finalExt: cleanExt, optimized: false };
  }

  const probe = await probeTvVideoStream(filePath);
  const isMp4Container = cleanExt === 'mp4' || cleanExt === 'm4v';
  const isBrowserWebmOrOgg =
    (cleanExt === 'webm' && (!probe || ['vp8', 'vp9', 'av1'].includes(probe.videoCodec))) ||
    ((cleanExt === 'ogg' || cleanExt === 'ogv') && (!probe || probe.videoCodec === 'theora'));

  if (isBrowserWebmOrOgg) {
    return { finalPath: filePath, finalExt: cleanExt, optimized: false };
  }

  const isH264Safe =
    probe !== null &&
    probe.videoCodec === 'h264' &&
    (!probe.pixFmt || probe.pixFmt === 'yuv420p') &&
    (!probe.audioCodec || probe.audioCodec === 'aac' || probe.audioCodec === 'mp3');

  const needsFullTranscode = !isMp4Container || !isH264Safe;
  const allowSlowTranscode = Boolean(options?.allowSlowTranscode);

  // Never block an HTTP upload response on CPU-heavy libx264 re-encoding (can time out on Render/proxies).
  // HTTP Range streaming (/api/media/tv/:filename) already serves files up to 2 GB cleanly in 8 MiB slices.
  const needsTranscode =
    needsFullTranscode && (allowSlowTranscode || stat.size <= 8 * 1024 * 1024);

  const needsFaststartOnly =
    !needsTranscode &&
    isMp4Container &&
    stat.size <= 200 * 1024 * 1024 &&
    (await doesMp4NeedFaststart(filePath));

  if (!needsTranscode && !needsFaststartOnly) {
    return { finalPath: filePath, finalExt: cleanExt, optimized: false };
  }

  await fs.mkdir(TV_MEDIA_TMP_DIR, { recursive: true });
  const tmpOut = path.join(
    TV_MEDIA_TMP_DIR,
    `opt_${path.basename(filePath, path.extname(filePath))}_${Date.now()}.mp4`
  );

  const ffmpegArgs = needsTranscode
    ? [
        '-y',
        '-i',
        filePath,
        '-c:v',
        'libx264',
        '-preset',
        'veryfast',
        '-crf',
        '24',
        '-maxrate',
        '2500k',
        '-bufsize',
        '5000k',
        '-vf',
        "scale='min(1280,iw)':-2",
        '-pix_fmt',
        'yuv420p',
        '-c:a',
        'aac',
        '-b:a',
        '128k',
        '-ar',
        '44100',
        '-ac',
        '2',
        '-avoid_negative_ts',
        'make_zero',
        '-movflags',
        '+faststart',
        tmpOut
      ]
    : ['-y', '-i', filePath, '-c', 'copy', '-avoid_negative_ts', 'make_zero', '-movflags', '+faststart', tmpOut];

  try {
    const started = Date.now();
    const ffmpegTimeoutMs = allowSlowTranscode ? 180000 : 25000;
    await execFileAsync('ffmpeg', ffmpegArgs, { timeout: ffmpegTimeoutMs, maxBuffer: 4 * 1024 * 1024 });
    const outStat = await fs.stat(tmpOut);
    if (!outStat.isFile() || outStat.size < 256) {
      throw new Error('FFmpeg produced an empty output file');
    }

    const targetExt = isMp4Container ? cleanExt : 'mp4';
    const targetPath =
      targetExt === cleanExt
        ? filePath
        : filePath.slice(0, filePath.length - path.extname(filePath).length) + `.${targetExt}`;

    await fs.rename(tmpOut, targetPath);
    if (targetPath !== filePath) {
      await fs.unlink(filePath).catch(() => {});
    }

    console.info('[TV-MEDIA-OPTIMIZE] Optimized video for web streaming', {
      file: path.basename(targetPath),
      mode: needsTranscode ? 'transcode_h264_faststart' : 'faststart_remux',
      beforeBytes: stat.size,
      afterBytes: outStat.size,
      elapsedMs: Date.now() - started
    });

    return { finalPath: targetPath, finalExt: targetExt, optimized: true };
  } catch (err: any) {
    await fs.unlink(tmpOut).catch(() => {});
    console.warn('[TV-MEDIA-OPTIMIZE] Skipped optimization (serving original):', {
      file: path.basename(filePath),
      message: err?.message || String(err)
    });
    return { finalPath: filePath, finalExt: cleanExt, optimized: false };
  }
}

let existingTvMigrationStarted = false;
async function migrateExistingTvMediaVideos(): Promise<void> {
  if (existingTvMigrationStarted) return;
  existingTvMigrationStarted = true;
  try {
    const entries = await fs.readdir(TV_MEDIA_DIR, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase().replace('.', '');
      if (!TV_MEDIA_VIDEO_EXTS.has(ext)) continue;
      const fullPath = path.join(TV_MEDIA_DIR, entry.name);
      await optimizeTvMediaVideo(fullPath, ext);
    }
  } catch (err: any) {
    console.warn('[TV-MEDIA-OPTIMIZE] Startup scan warning:', err?.message || String(err));
  }
}

function handleTvMediaStream(req: Request, res: Response) {
  const safeName = path.basename(req.params.filename || '').replace(/[^a-zA-Z0-9._-]/g, '');
  if (!safeName) {
    return res.status(400).json({ error: 'Invalid filename' });
  }
  const filePath = path.join(TV_MEDIA_DIR, safeName);
  let stat: fsSync.Stats;
  try {
    stat = fsSync.statSync(filePath);
    if (!stat.isFile()) {
      return res.status(404).json({ error: 'Media not found' });
    }
  } catch {
    return res.status(404).json({ error: 'Media not found' });
  }

  const fileSize = stat.size;
  const ext = path.extname(safeName).toLowerCase();
  const mime = TV_MEDIA_MIME_BY_EXT[ext] || 'application/octet-stream';
  const etag = `"${fileSize}-${Math.floor(stat.mtimeMs)}"`;
  const lastModified = stat.mtime.toUTCString();

  res.setHeader('Content-Type', mime);
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader(
    'Access-Control-Expose-Headers',
    'Accept-Ranges, Content-Range, Content-Length, Content-Type, ETag, Last-Modified'
  );
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('ETag', etag);
  res.setHeader('Last-Modified', lastModified);
  res.setHeader('Cache-Control', 'private, no-cache, must-revalidate');

  const rawRange = typeof req.headers.range === 'string' ? req.headers.range.trim() : '';
  const ifRange = typeof req.headers['if-range'] === 'string' ? req.headers['if-range'].trim() : '';
  const ifRangeMismatched =
    Boolean(ifRange) && ifRange !== etag && ifRange !== lastModified && fileSize <= TV_MEDIA_OPTIMIZE_MAX_BYTES;

  if (rawRange && !ifRangeMismatched) {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rawRange);
    if (!match || (match[1] === '' && match[2] === '')) {
      res.setHeader('Content-Range', `bytes */${fileSize}`);
      return res.status(416).end();
    }

    let start = 0;
    let end = fileSize - 1;
    if (match[1] === '') {
      // Suffix byte range: bytes=-N
      const suffixLen = parseInt(match[2], 10);
      if (!Number.isFinite(suffixLen) || suffixLen <= 0) {
        res.setHeader('Content-Range', `bytes */${fileSize}`);
        return res.status(416).end();
      }
      start = Math.max(0, fileSize - suffixLen);
      end = fileSize - 1;
    } else {
      start = parseInt(match[1], 10);
      end = match[2] !== '' ? parseInt(match[2], 10) : fileSize - 1;
    }

    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= fileSize || end < start) {
      res.setHeader('Content-Range', `bytes */${fileSize}`);
      return res.status(416).end();
    }

    const maxEndForFile =
      fileSize <= TV_MEDIA_DIRECT_RANGE_LIMIT
        ? fileSize - 1
        : start + TV_MEDIA_RANGE_CHUNK_BYTES - 1;
    const clampedEnd = Math.min(end, fileSize - 1, maxEndForFile);
    const chunkLength = clampedEnd - start + 1;

    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${clampedEnd}/${fileSize}`);
    res.setHeader('Content-Length', String(chunkLength));

    if (req.method === 'HEAD') {
      return res.end();
    }

    const stream = fsSync.createReadStream(filePath, { start, end: clampedEnd });
    stream.on('error', (err) => {
      if (!res.headersSent) {
        res.status(500).json({ error: 'Failed to stream media range' });
      } else {
        res.destroy(err);
      }
    });
    res.on('close', () => {
      if (!stream.destroyed) stream.destroy();
    });
    return stream.pipe(res);
  }

  res.status(200);
  res.setHeader('Content-Length', String(fileSize));
  if (req.method === 'HEAD') {
    return res.end();
  }

  const stream = fsSync.createReadStream(filePath);
  stream.on('error', (err) => {
    if (!res.headersSent) {
      res.status(500).json({ error: 'Failed to stream media file' });
    } else {
      res.destroy(err);
    }
  });
  res.on('close', () => {
    if (!stream.destroyed) stream.destroy();
  });
  return stream.pipe(res);
}

app.head('/api/media/tv/:filename', handleTvMediaStream);
app.get('/api/media/tv/:filename', handleTvMediaStream);

const TV_MEDIA_TMP_DIR = path.join(TV_MEDIA_DIR, '.tmp');
const TV_MEDIA_MIME_TO_EXT: Record<string, string> = {
  'video/mp4': 'mp4',
  'application/mp4': 'mp4',
  'video/webm': 'webm',
  'video/ogg': 'ogg',
  'application/ogg': 'ogg',
  'video/quicktime': 'mov',
  'video/x-m4v': 'm4v',
  'video/x-matroska': 'mkv',
  'video/3gpp': '3gp',
  'video/3gpp2': '3gp',
  'video/x-msvideo': 'avi',
  'video/avi': 'avi',
  'video/msvideo': 'avi',
  'video/mp2t': 'ts',
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
  'image/svg+xml': 'svg'
};
const TV_MEDIA_ALLOWED_EXTS = new Set([
  'mp4',
  'webm',
  'ogg',
  'ogv',
  'mov',
  'm4v',
  'mkv',
  '3gp',
  'avi',
  'ts',
  'png',
  'jpg',
  'jpeg',
  'webp',
  'gif',
  'svg'
]);

function resolveTvMediaExt(rawFileName: string, contentType: string): { ext: string; origExt: string } {
  const origExt = path.extname(rawFileName).toLowerCase().replace('.', '');
  const normalizedOrigExt = origExt === 'jpeg' ? 'jpg' : origExt === 'ogv' ? 'ogg' : origExt;
  let ext = TV_MEDIA_ALLOWED_EXTS.has(normalizedOrigExt) ? normalizedOrigExt : '';
  if (!ext) {
    ext = TV_MEDIA_MIME_TO_EXT[contentType.split(';')[0].trim().toLowerCase()] || '';
  }
  return { ext, origExt };
}

async function cleanupStaleTvMediaChunks(): Promise<void> {
  try {
    const entries = await fs.readdir(TV_MEDIA_TMP_DIR, { withFileTypes: true });
    const cutoff = Date.now() - 30 * 60 * 1000;
    await Promise.all(
      entries.map(async (entry) => {
        if (!entry.isFile()) return;
        const p = path.join(TV_MEDIA_TMP_DIR, entry.name);
        try {
          const st = await fs.stat(p);
          if (st.mtimeMs < cutoff) {
            await fs.unlink(p);
          }
        } catch {}
      })
    );
  } catch {}
}

app.post(
  '/api/admin/tv-media/upload',
  (req: Request, res: Response, next: () => void) => {
    const rawHeaderName = String(req.headers['x-file-name'] || '');
    let decodedName = rawHeaderName;
    try {
      decodedName = decodeURIComponent(rawHeaderName);
    } catch {}
    console.info('[TV-MEDIA-UPLOAD] Incoming upload request', {
      fileName: decodedName || '(none)',
      contentType: String(req.headers['content-type'] || '(none)'),
      contentLength: String(req.headers['content-length'] || '(chunked)'),
      hasAdminPinHeader: Boolean(req.headers['x-admin-pin'])
    });
    res.on('finish', () => {
      if (res.statusCode === 401) {
        console.warn('[TV-MEDIA-UPLOAD] Rejected 401: Invalid or missing Admin PIN', {
          fileName: decodedName || '(none)',
          hasAdminPinHeader: Boolean(req.headers['x-admin-pin'])
        });
      }
    });
    next();
  },
  requireAdmin,
  express.raw({
    type: () => true,
    limit: '65mb'
  }),
  async (req: Request, res: Response) => {
    const encodedFileName = String(req.headers['x-file-name'] || '');
    let rawFileName = encodedFileName;
    try {
      rawFileName = decodeURIComponent(encodedFileName);
    } catch {}
    const contentType = String(req.headers['content-type'] || '').toLowerCase();

    try {
      const buf = req.body;
      if (!Buffer.isBuffer(buf) || buf.length === 0) {
        console.warn('[TV-MEDIA-UPLOAD] Rejected 400 EMPTY_PAYLOAD', {
          fileName: rawFileName || '(none)',
          contentType,
          isBuffer: Buffer.isBuffer(buf)
        });
        return res.status(400).json({
          error: 'Empty media payload (0 bytes received by server).',
          code: 'EMPTY_PAYLOAD'
        });
      }
      if (buf.length > 60 * 1024 * 1024) {
        const sizeMb = (buf.length / (1024 * 1024)).toFixed(2);
        console.warn('[TV-MEDIA-UPLOAD] Rejected 413 FILE_TOO_LARGE', {
          fileName: rawFileName || '(none)',
          sizeMb,
          byteLength: buf.length
        });
        return res.status(413).json({
          error: `File size (${sizeMb} MB) exceeds the 60 MB limit.`,
          code: 'FILE_TOO_LARGE'
        });
      }

      const { ext, origExt } = resolveTvMediaExt(rawFileName, contentType);
      if (!ext) {
        console.warn('[TV-MEDIA-UPLOAD] Rejected 400 UNSUPPORTED_FORMAT', {
          fileName: rawFileName || '(none)',
          origExt: origExt || '(none)',
          contentType: contentType || '(none)',
          byteLength: buf.length
        });
        return res.status(400).json({
          error: `Unsupported media format (ext="${origExt || 'none'}", type="${
            contentType.split(';')[0].trim() || 'none'
          }"). Use MP4, WebM, MOV, M4V, MKV, OGG, 3GP, AVI, TS, PNG, JPG, or WEBP.`,
          code: 'UNSUPPORTED_FORMAT'
        });
      }

      await fs.mkdir(TV_MEDIA_DIR, { recursive: true });
      const baseSlug =
        path
          .basename(rawFileName, path.extname(rawFileName))
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '_')
          .slice(0, 28) || 'tv_ad';
      const filename = `${baseSlug}_${Date.now()}.${ext}`;
      const rawSavedPath = path.join(TV_MEDIA_DIR, filename);
      await fs.writeFile(rawSavedPath, buf);

      const optimized = await optimizeTvMediaVideo(rawSavedPath, ext, { allowSlowTranscode: false });
      const finalFilename = path.basename(optimized.finalPath);
      const finalSize = fsSync.existsSync(optimized.finalPath)
        ? fsSync.statSync(optimized.finalPath).size
        : buf.length;

      console.info('[TV-MEDIA-UPLOAD] Saved media file successfully', {
        filename: finalFilename,
        ext: optimized.finalExt,
        optimized: optimized.optimized,
        byteLength: finalSize,
        sizeMb: (finalSize / (1024 * 1024)).toFixed(2)
      });

      return res.json({
        success: true,
        url: `/api/media/tv/${finalFilename}`
      });
    } catch (err: any) {
      console.error('[TV-MEDIA-UPLOAD] Server write error', {
        fileName: rawFileName || '(none)',
        message: err?.message || String(err)
      });
      return res.status(500).json({
        error: err.message || 'Failed to upload TV media',
        code: 'SERVER_WRITE_ERROR'
      });
    }
  },
  (err: any, _req: Request, res: Response, _next: any) => {
    const status = err?.status || err?.statusCode || (err?.type === 'entity.too.large' ? 413 : 400);
    const code =
      err?.type === 'entity.too.large' ? 'PAYLOAD_TOO_LARGE' : err?.type || 'RAW_BODY_ERROR';
    console.error('[TV-MEDIA-UPLOAD] Raw body parser error', {
      status,
      code,
      message: err?.message
    });
    return res.status(status).json({
      error:
        err?.type === 'entity.too.large'
          ? 'Video file exceeds the 65 MB server payload limit.'
          : err?.message || 'Failed to parse uploaded video payload',
      code
    });
  }
);

app.post(
  '/api/admin/tv-media/upload-chunk',
  requireAdmin,
  express.raw({
    type: () => true,
    limit: '8mb'
  }),
  async (req: Request, res: Response) => {
    const encodedFileName = String(req.headers['x-file-name'] || '');
    let rawFileName = encodedFileName;
    try {
      rawFileName = decodeURIComponent(encodedFileName);
    } catch {}
    const contentType = String(req.headers['content-type'] || '').toLowerCase();
    const rawUploadId = String(req.headers['x-upload-id'] || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const chunkIndex = Number.parseInt(String(req.headers['x-chunk-index'] || ''), 10);
    const totalChunks = Number.parseInt(String(req.headers['x-total-chunks'] || ''), 10);

    if (
      !rawUploadId ||
      rawUploadId.length < 4 ||
      !Number.isInteger(chunkIndex) ||
      !Number.isInteger(totalChunks) ||
      totalChunks < 1 ||
      totalChunks > 1024 ||
      chunkIndex < 0 ||
      chunkIndex >= totalChunks
    ) {
      return res.status(400).json({
        error: 'Invalid chunked upload headers (x-upload-id, x-chunk-index, x-total-chunks).',
        code: 'INVALID_CHUNK_HEADERS'
      });
    }

    const buf = req.body;
    if (!Buffer.isBuffer(buf) || buf.length === 0) {
      return res.status(400).json({
        error: 'Empty media chunk payload (0 bytes received).',
        code: 'EMPTY_PAYLOAD'
      });
    }

    const { ext, origExt } = resolveTvMediaExt(rawFileName, contentType);
    if (!ext) {
      return res.status(400).json({
        error: `Unsupported media format (ext="${origExt || 'none'}", type="${
          contentType.split(';')[0].trim() || 'none'
        }"). Use MP4, WebM, MOV, M4V, MKV, OGG, 3GP, AVI, TS, PNG, JPG, or WEBP.`,
        code: 'UNSUPPORTED_FORMAT'
      });
    }

    const tmpPath = path.join(TV_MEDIA_TMP_DIR, `${rawUploadId}.part`);
    try {
      await fs.mkdir(TV_MEDIA_TMP_DIR, { recursive: true });
      if (chunkIndex === 0) {
        void cleanupStaleTvMediaChunks();
        await fs.writeFile(tmpPath, buf);
      } else {
        let currentSize = 0;
        try {
          const stat = await fs.stat(tmpPath);
          currentSize = stat.size;
        } catch {
          return res.status(409).json({
            error: 'Upload session expired or missing initial chunk. Please retry upload.',
            code: 'CHUNK_SESSION_MISSING'
          });
        }
        if (currentSize + buf.length > MAX_TV_VIDEO_BYTES) {
          await fs.unlink(tmpPath).catch(() => {});
          return res.status(413).json({
            error: 'Combined file size exceeds the 2 GB upload limit.',
            code: 'FILE_TOO_LARGE'
          });
        }
        await fs.appendFile(tmpPath, buf);
      }

      if (chunkIndex < totalChunks - 1) {
        return res.json({
          success: true,
          partial: true,
          chunkIndex,
          totalChunks
        });
      }

      const finalStat = await fs.stat(tmpPath);
      if (finalStat.size > MAX_TV_VIDEO_BYTES) {
        await fs.unlink(tmpPath).catch(() => {});
        return res.status(413).json({
          error: 'Combined file size exceeds the 2 GB upload limit.',
          code: 'FILE_TOO_LARGE'
        });
      }

      await fs.mkdir(TV_MEDIA_DIR, { recursive: true });
      const baseSlug =
        path
          .basename(rawFileName, path.extname(rawFileName))
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '_')
          .slice(0, 28) || 'tv_ad';
      const filename = `${baseSlug}_${Date.now()}.${ext}`;
      const rawSavedPath = path.join(TV_MEDIA_DIR, filename);
      await fs.rename(tmpPath, rawSavedPath);

      const optimized = await optimizeTvMediaVideo(rawSavedPath, ext, { allowSlowTranscode: false });
      const finalFilename = path.basename(optimized.finalPath);
      const finalSize = fsSync.existsSync(optimized.finalPath)
        ? fsSync.statSync(optimized.finalPath).size
        : finalStat.size;

      console.info('[TV-MEDIA-UPLOAD] Saved chunked media file successfully', {
        filename: finalFilename,
        ext: optimized.finalExt,
        optimized: optimized.optimized,
        chunks: totalChunks,
        byteLength: finalSize,
        sizeMb: (finalSize / (1024 * 1024)).toFixed(2)
      });

      return res.json({
        success: true,
        url: `/api/media/tv/${finalFilename}`
      });
    } catch (err: any) {
      await fs.unlink(tmpPath).catch(() => {});
      console.error('[TV-MEDIA-UPLOAD] Chunked upload write error', {
        fileName: rawFileName || '(none)',
        chunkIndex,
        totalChunks,
        message: err?.message || String(err)
      });
      return res.status(500).json({
        error: err?.message || 'Failed to save uploaded media chunk',
        code: 'SERVER_WRITE_ERROR'
      });
    }
  },
  (err: any, _req: Request, res: Response, _next: any) => {
    const status = err?.status || err?.statusCode || (err?.type === 'entity.too.large' ? 413 : 400);
    const code =
      err?.type === 'entity.too.large' ? 'CHUNK_TOO_LARGE' : err?.type || 'RAW_BODY_ERROR';
    return res.status(status).json({
      error: err?.message || 'Failed to parse media chunk payload',
      code
    });
  }
);

// Default Match Event & Crowd Audio Assets Folder (/Assets)
const ASSETS_DIR = path.resolve(process.cwd(), 'Assets');
try {
  fsSync.mkdirSync(ASSETS_DIR, { recursive: true });
} catch {}

app.use(
  '/Assets',
  express.static(ASSETS_DIR, {
    maxAge: '1h',
    setHeaders: (res) => {
      res.setHeader('Cache-Control', 'public, max-age=3600');
    }
  })
);

app.get('/api/audio/assets', async (_req: Request, res: Response) => {
  const slots: Array<{ key: 'four' | 'six' | 'wicket' | 'crowd'; filename: string; label: string }> = [
    { key: 'four', filename: 'four.mp3', label: 'Four (4) Boundary' },
    { key: 'six', filename: 'six.mp3', label: 'Six (6) Maximum' },
    { key: 'wicket', filename: 'wicket.mp3', label: 'Wicket Timber' },
    { key: 'crowd', filename: 'crowd.mp3', label: 'Crowd Ambience Loop' }
  ];

  const assets = await Promise.all(
    slots.map(async (slot) => {
      const filePath = path.join(ASSETS_DIR, slot.filename);
      try {
        const stat = await fs.stat(filePath);
        return {
          key: slot.key,
          label: slot.label,
          filename: slot.filename,
          url: `/Assets/${slot.filename}`,
          exists: stat.isFile(),
          sizeBytes: stat.size
        };
      } catch {
        return {
          key: slot.key,
          label: slot.label,
          filename: slot.filename,
          url: `/Assets/${slot.filename}`,
          exists: false,
          sizeBytes: 0
        };
      }
    })
  );

  return res.json({ success: true, assets });
});

// Lightweight Cricket Sound Effects & Crowd Audio Storage (strict 3MB max)
const AUDIO_MEDIA_DIR = path.resolve(process.cwd(), 'data', 'audio-media');
try {
  fsSync.mkdirSync(AUDIO_MEDIA_DIR, { recursive: true });
} catch {}

app.get('/api/media/audio/:filename', (req: Request, res: Response) => {
  const safeName = path.basename(req.params.filename || '').replace(/[^a-zA-Z0-9._-]/g, '');
  if (!safeName) {
    return res.status(400).json({ error: 'Invalid filename' });
  }
  const filePath = path.join(AUDIO_MEDIA_DIR, safeName);
  if (!fsSync.existsSync(filePath)) {
    return res.status(404).json({ error: 'Audio file not found' });
  }
  res.setHeader('Cache-Control', 'public, max-age=86400');
  return res.sendFile(filePath);
});

app.post(
  '/api/admin/audio/upload',
  requireAdmin,
  express.raw({
    type: ['audio/*', 'application/octet-stream'],
    limit: '3mb'
  }),
  async (req: Request, res: Response) => {
    try {
      const buf = req.body;
      if (!Buffer.isBuffer(buf) || buf.length === 0) {
        return res.status(400).json({ error: 'Empty audio payload' });
      }
      if (buf.length > 3 * 1024 * 1024) {
        return res.status(413).json({ error: 'Audio file 3MB se chhoti honi chahiye taake app fast rahe.' });
      }

      const rawFileName = String(req.headers['x-file-name'] || '');
      const contentType = String(req.headers['content-type'] || '').toLowerCase();
      const origExt = path.extname(rawFileName).toLowerCase().replace('.', '');

      const mimeToExt: Record<string, string> = {
        'audio/mpeg': 'mp3',
        'audio/mp3': 'mp3',
        'audio/wav': 'wav',
        'audio/wave': 'wav',
        'audio/x-wav': 'wav',
        'audio/ogg': 'ogg',
        'audio/webm': 'webm',
        'audio/mp4': 'm4a',
        'audio/x-m4a': 'm4a',
        'audio/aac': 'aac'
      };
      const allowedExts = new Set(['mp3', 'wav', 'ogg', 'webm', 'm4a', 'aac']);

      let ext = mimeToExt[contentType.split(';')[0].trim()] || '';
      if (!ext && allowedExts.has(origExt)) {
        ext = origExt;
      }
      if (!ext) {
        return res.status(400).json({ error: 'Unsupported audio format. Use MP3, WAV, OGG, WEBM, or M4A.' });
      }

      await fs.mkdir(AUDIO_MEDIA_DIR, { recursive: true });
      const baseSlug =
        path
          .basename(rawFileName, path.extname(rawFileName))
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '_')
          .slice(0, 28) || 'cricket_sfx';
      const filename = `${baseSlug}_${Date.now()}.${ext}`;
      await fs.writeFile(path.join(AUDIO_MEDIA_DIR, filename), buf);

      return res.json({
        success: true,
        url: `/api/media/audio/${filename}`
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to upload audio file' });
    }
  }
);

// Direct Android APK Storage & Upload (supports .apk files up to 100MB, including chunked uploads)
const APK_DIR = path.resolve(process.cwd(), 'data', 'apk');
const APK_TMP_DIR = path.join(APK_DIR, '.tmp');
try {
  fsSync.mkdirSync(APK_DIR, { recursive: true });
} catch {}

// Internal Analytics: App Download Counter & Intent Logging
const DOWNLOAD_ANALYTICS_FILE = path.resolve(process.cwd(), 'data', 'download-analytics.json');
interface DownloadIntentRecord {
  id: string;
  elementId: string;
  variant: string;
  action: 'apk_download' | 'pwa_install' | 'install_modal';
  fileUrl: string;
  version: string;
  siteName: string;
  pagePath: string;
  userAgent: string;
  timestamp: number;
}

interface DailyDownloadEntry {
  apkDownloads: number;
  pwaInstalls: number;
}

interface DownloadAnalyticsStore {
  totalClicks: number;
  totalApkDownloads: number;
  appApkDownloads: number;
  gameApkDownloads: number;
  directApkDownloads: number;
  pwaInstalls: number;
  modalOpens: number;
  dailyCounts: Record<string, DailyDownloadEntry>;
  fileCounts: Record<string, number>;
  recentEvents: DownloadIntentRecord[];
  updatedAt: number;
}

const recentButtonApkClicks = new Map<string, number>();
let downloadAnalyticsWriteQueue: Promise<void> = Promise.resolve();

function getUtcDateKey(ts: number): string {
  const d = new Date(ts);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function extractTrackedApkLabel(rawUrl: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  try {
    const cleaned = trimmed.split(/[?#]/)[0];
    const parts = cleaned.split('/').filter(Boolean);
    const last = parts[parts.length - 1] || '';
    if (last && last.toLowerCase().endsWith('.apk')) {
      return decodeURIComponent(last).slice(0, 120);
    }
    return trimmed.slice(0, 120);
  } catch {
    return trimmed.slice(0, 120);
  }
}

function getClientIpKey(req: Request): string {
  const xff = req.headers['x-forwarded-for'];
  const rawIp =
    (typeof xff === 'string' ? xff.split(',')[0] : Array.isArray(xff) ? xff[0] : '') ||
    req.ip ||
    req.socket?.remoteAddress ||
    'unknown';
  return String(rawIp).trim().slice(0, 64);
}

function markRecentButtonApkClick(ipKey: string, fileUrl: string): void {
  const label = extractTrackedApkLabel(fileUrl);
  if (!label) return;
  const now = Date.now();
  recentButtonApkClicks.set(`${ipKey}|${label}`, now);
  if (recentButtonApkClicks.size > 500) {
    for (const [k, ts] of recentButtonApkClicks.entries()) {
      if (now - ts > 15_000) recentButtonApkClicks.delete(k);
    }
  }
}

function wasRecentlyLoggedByButton(ipKey: string, filename: string): boolean {
  const key = `${ipKey}|${filename}`;
  const ts = recentButtonApkClicks.get(key);
  if (!ts) return false;
  if (Date.now() - ts <= 6000) {
    recentButtonApkClicks.delete(key);
    return true;
  }
  recentButtonApkClicks.delete(key);
  return false;
}

function createEmptyAnalyticsStore(): DownloadAnalyticsStore {
  return {
    totalClicks: 0,
    totalApkDownloads: 0,
    appApkDownloads: 0,
    gameApkDownloads: 0,
    directApkDownloads: 0,
    pwaInstalls: 0,
    modalOpens: 0,
    dailyCounts: {},
    fileCounts: {},
    recentEvents: [],
    updatedAt: 0
  };
}

function hydrateDownloadAnalyticsStore(parsed: any): DownloadAnalyticsStore {
  const base = createEmptyAnalyticsStore();
  if (!parsed || typeof parsed !== 'object') return base;

  const recentEvents: DownloadIntentRecord[] = Array.isArray(parsed.recentEvents)
    ? parsed.recentEvents
    : [];

  base.recentEvents = recentEvents.slice(0, 120);
  base.totalClicks = typeof parsed.totalClicks === 'number' ? parsed.totalClicks : recentEvents.length;
  base.updatedAt = typeof parsed.updatedAt === 'number' ? parsed.updatedAt : 0;

  if (typeof parsed.totalApkDownloads === 'number') {
    base.totalApkDownloads = parsed.totalApkDownloads;
    base.appApkDownloads = typeof parsed.appApkDownloads === 'number' ? parsed.appApkDownloads : 0;
    base.gameApkDownloads = typeof parsed.gameApkDownloads === 'number' ? parsed.gameApkDownloads : 0;
    base.directApkDownloads = typeof parsed.directApkDownloads === 'number' ? parsed.directApkDownloads : 0;
    base.pwaInstalls = typeof parsed.pwaInstalls === 'number' ? parsed.pwaInstalls : 0;
    base.modalOpens = typeof parsed.modalOpens === 'number' ? parsed.modalOpens : 0;
    base.dailyCounts =
      parsed.dailyCounts && typeof parsed.dailyCounts === 'object' ? parsed.dailyCounts : {};
    base.fileCounts =
      parsed.fileCounts && typeof parsed.fileCounts === 'object' ? parsed.fileCounts : {};
    return base;
  }

  // Backfill legacy store structure from historical recentEvents
  for (const ev of recentEvents) {
    const dayKey = getUtcDateKey(Number(ev.timestamp) || Date.now());
    if (!base.dailyCounts[dayKey]) {
      base.dailyCounts[dayKey] = { apkDownloads: 0, pwaInstalls: 0 };
    }
    if (ev.action === 'apk_download') {
      base.totalApkDownloads += 1;
      base.dailyCounts[dayKey].apkDownloads += 1;
      if (ev.elementId === 'six-pro-3d-cricket-banner') base.gameApkDownloads += 1;
      else if (ev.elementId === 'direct-apk-link') base.directApkDownloads += 1;
      else base.appApkDownloads += 1;

      const label = extractTrackedApkLabel(ev.fileUrl);
      if (label) base.fileCounts[label] = (base.fileCounts[label] || 0) + 1;
    } else if (ev.action === 'pwa_install') {
      base.pwaInstalls += 1;
      base.dailyCounts[dayKey].pwaInstalls += 1;
    } else if (ev.action === 'install_modal') {
      base.modalOpens += 1;
    }
  }

  return base;
}

async function readDownloadAnalyticsStore(): Promise<DownloadAnalyticsStore> {
  try {
    const raw = await fs.readFile(DOWNLOAD_ANALYTICS_FILE, 'utf-8');
    return hydrateDownloadAnalyticsStore(JSON.parse(raw));
  } catch {
    return createEmptyAnalyticsStore();
  }
}

function recordDownloadEventQueued(
  record: DownloadIntentRecord
): Promise<DownloadAnalyticsStore> {
  const nextOp = downloadAnalyticsWriteQueue.then(async () => {
    const store = await readDownloadAnalyticsStore();
    store.totalClicks += 1;
    store.updatedAt = record.timestamp;

    const dayKey = getUtcDateKey(record.timestamp);
    if (!store.dailyCounts[dayKey]) {
      store.dailyCounts[dayKey] = { apkDownloads: 0, pwaInstalls: 0 };
    }

    if (record.action === 'apk_download') {
      store.totalApkDownloads += 1;
      store.dailyCounts[dayKey].apkDownloads += 1;
      if (record.elementId === 'six-pro-3d-cricket-banner') {
        store.gameApkDownloads += 1;
      } else if (record.elementId === 'direct-apk-link') {
        store.directApkDownloads += 1;
      } else {
        store.appApkDownloads += 1;
      }
      const label = extractTrackedApkLabel(record.fileUrl);
      if (label) {
        store.fileCounts[label] = (store.fileCounts[label] || 0) + 1;
      }
    } else if (record.action === 'pwa_install') {
      store.pwaInstalls += 1;
      store.dailyCounts[dayKey].pwaInstalls += 1;
    } else if (record.action === 'install_modal') {
      store.modalOpens += 1;
    }

    // Prune dailyCounts older than 35 days to keep analytics file compact
    const sortedDays = Object.keys(store.dailyCounts).sort();
    if (sortedDays.length > 35) {
      for (const oldKey of sortedDays.slice(0, sortedDays.length - 35)) {
        delete store.dailyCounts[oldKey];
      }
    }

    store.recentEvents = [record, ...store.recentEvents].slice(0, 120);
    await fs.mkdir(path.dirname(DOWNLOAD_ANALYTICS_FILE), { recursive: true });
    await fs.writeFile(DOWNLOAD_ANALYTICS_FILE, JSON.stringify(store, null, 2), 'utf-8');
    return store;
  });

  downloadAnalyticsWriteQueue = nextOp.then(
    () => undefined,
    () => undefined
  );
  return nextOp;
}

function buildDownloadAnalyticsSummary(store: DownloadAnalyticsStore) {
  const now = Date.now();
  const todayKey = getUtcDateKey(now);
  const todayEntry = store.dailyCounts[todayKey] || { apkDownloads: 0, pwaInstalls: 0 };

  const last7Days: Array<{ date: string; apkDownloads: number; pwaInstalls: number }> = [];
  for (let i = 6; i >= 0; i--) {
    const key = getUtcDateKey(now - i * 86_400_000);
    const entry = store.dailyCounts[key] || { apkDownloads: 0, pwaInstalls: 0 };
    last7Days.push({
      date: key,
      apkDownloads: entry.apkDownloads || 0,
      pwaInstalls: entry.pwaInstalls || 0
    });
  }

  return {
    success: true,
    totalClicks: store.totalClicks,
    totalApkDownloads: store.totalApkDownloads,
    appApkDownloads: store.appApkDownloads,
    gameApkDownloads: store.gameApkDownloads,
    directApkDownloads: store.directApkDownloads,
    pwaInstalls: store.pwaInstalls,
    modalOpens: store.modalOpens,
    todayApkDownloads: todayEntry.apkDownloads || 0,
    todayPwaInstalls: todayEntry.pwaInstalls || 0,
    last7Days,
    fileCounts: store.fileCounts,
    recentEvents: store.recentEvents.slice(0, 50),
    updatedAt: store.updatedAt
  };
}

function handleApkDownload(req: Request, res: Response) {
  const safeName = path.basename(req.params.filename || '').replace(/[^a-zA-Z0-9._-]/g, '');
  if (!safeName || !safeName.toLowerCase().endsWith('.apk')) {
    return res.status(400).json({ error: 'Invalid APK filename' });
  }
  const filePath = path.join(APK_DIR, safeName);
  let stat: fsSync.Stats;
  try {
    stat = fsSync.statSync(filePath);
    if (!stat.isFile()) {
      return res.status(404).json({ error: 'APK file not found' });
    }
  } catch {
    return res.status(404).json({ error: 'APK file not found' });
  }

  const fileSize = stat.size;
  const etag = `"${fileSize}-${Math.floor(stat.mtimeMs)}"`;
  const lastModified = stat.mtime.toUTCString();

  res.setHeader('Content-Type', 'application/vnd.android.package-archive');
  res.setHeader('Content-Disposition', `attachment; filename="${safeName}"`);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('ETag', etag);
  res.setHeader('Last-Modified', lastModified);
  res.setHeader('Cache-Control', 'public, max-age=3600');

  const rawRange = typeof req.headers.range === 'string' ? req.headers.range.trim() : '';
  const trackDirectHitIfInitialGet = (rangeStart: number) => {
    if (req.method !== 'GET' || rangeStart > 0) return;
    const ipKey = getClientIpKey(req);
    if (wasRecentlyLoggedByButton(ipKey, safeName)) return;
    void recordDownloadEventQueued({
      id: `dl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      elementId: 'direct-apk-link',
      variant: 'direct',
      action: 'apk_download',
      fileUrl: `/api/app/download/${safeName}`,
      version: '',
      siteName: '',
      pagePath: req.originalUrl || `/api/app/download/${safeName}`,
      userAgent: String(req.headers['user-agent'] || '').slice(0, 256),
      timestamp: Date.now()
    }).catch(() => {});
  };

  if (rawRange) {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rawRange);
    if (!match || (match[1] === '' && match[2] === '')) {
      res.setHeader('Content-Range', `bytes */${fileSize}`);
      return res.status(416).end();
    }
    const start = match[1] === '' ? Math.max(0, fileSize - parseInt(match[2], 10)) : parseInt(match[1], 10);
    const end = match[1] === '' ? fileSize - 1 : match[2] !== '' ? parseInt(match[2], 10) : fileSize - 1;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || start >= fileSize || end < start) {
      res.setHeader('Content-Range', `bytes */${fileSize}`);
      return res.status(416).end();
    }
    const clampedEnd = Math.min(end, fileSize - 1, start + 8 * 1024 * 1024 - 1);
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${clampedEnd}/${fileSize}`);
    res.setHeader('Content-Length', String(clampedEnd - start + 1));
    if (req.method === 'HEAD') return res.end();
    trackDirectHitIfInitialGet(start);
    const stream = fsSync.createReadStream(filePath, { start, end: clampedEnd });
    stream.on('error', () => {
      if (!res.headersSent) res.status(500).json({ error: 'Failed to read APK range' });
      else res.destroy();
    });
    res.on('close', () => {
      if (!stream.destroyed) stream.destroy();
    });
    return stream.pipe(res);
  }

  res.status(200);
  res.setHeader('Content-Length', String(fileSize));
  if (req.method === 'HEAD') return res.end();
  trackDirectHitIfInitialGet(0);
  return res.sendFile(filePath);
}

app.head('/api/app/download/:filename', handleApkDownload);
app.get('/api/app/download/:filename', handleApkDownload);

app.get('/api/admin/apk/list', requireAdmin, async (_req: Request, res: Response) => {
  try {
    await fs.mkdir(APK_DIR, { recursive: true });
    const entries = await fs.readdir(APK_DIR, { withFileTypes: true });
    const files: Array<{
      filename: string;
      url: string;
      sizeBytes: number;
      sizeLabel: string;
      updatedAt: number;
    }> = [];

    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.apk')) continue;
      const fullPath = path.join(APK_DIR, entry.name);
      try {
        const stat = await fs.stat(fullPath);
        if (!stat.isFile() || stat.size <= 0) continue;
        files.push({
          filename: entry.name,
          url: `/api/app/download/${entry.name}`,
          sizeBytes: stat.size,
          sizeLabel: `${Math.max(1, Math.round(stat.size / (1024 * 1024)))} MB`,
          updatedAt: Math.floor(stat.mtimeMs)
        });
      } catch {}
    }

    files.sort((a, b) => b.updatedAt - a.updatedAt);
    return res.json({ success: true, files });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Failed to list uploaded APKs' });
  }
});

app.post(
  '/api/admin/apk/upload',
  requireAdmin,
  express.raw({
    type: () => true,
    limit: '25mb'
  }),
  async (req: Request, res: Response) => {
    try {
      const buf = req.body;
      if (!Buffer.isBuffer(buf) || buf.length === 0) {
        return res.status(400).json({ error: 'Empty APK payload' });
      }
      if (buf.length > 100 * 1024 * 1024) {
        return res.status(413).json({ error: 'APK file must be under 100MB' });
      }

      const encodedFileName = String(req.headers['x-file-name'] || '');
      let rawFileName = encodedFileName;
      try {
        rawFileName = decodeURIComponent(encodedFileName);
      } catch {}

      await fs.mkdir(APK_DIR, { recursive: true });
      const baseSlug =
        path
          .basename(rawFileName, path.extname(rawFileName))
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '_')
          .slice(0, 28) || 'live_cricket_app';
      const filename = `${baseSlug}_${Date.now()}.apk`;
      await fs.writeFile(path.join(APK_DIR, filename), buf);

      return res.json({
        success: true,
        filename,
        sizeBytes: buf.length,
        sizeLabel: `${Math.max(1, Math.round(buf.length / (1024 * 1024)))} MB`,
        url: `/api/app/download/${filename}`
      });
    } catch (err: any) {
      return res.status(500).json({ error: err.message || 'Failed to upload APK file' });
    }
  }
);

app.post(
  '/api/admin/apk/upload-chunk',
  requireAdmin,
  express.raw({
    type: () => true,
    limit: '8mb'
  }),
  async (req: Request, res: Response) => {
    const encodedFileName = String(req.headers['x-file-name'] || '');
    let rawFileName = encodedFileName;
    try {
      rawFileName = decodeURIComponent(encodedFileName);
    } catch {}
    const rawUploadId = String(req.headers['x-upload-id'] || '').replace(/[^a-zA-Z0-9_-]/g, '');
    const chunkIndex = Number.parseInt(String(req.headers['x-chunk-index'] || ''), 10);
    const totalChunks = Number.parseInt(String(req.headers['x-total-chunks'] || ''), 10);

    if (
      !rawUploadId ||
      rawUploadId.length < 4 ||
      !Number.isInteger(chunkIndex) ||
      !Number.isInteger(totalChunks) ||
      totalChunks < 1 ||
      totalChunks > 64 ||
      chunkIndex < 0 ||
      chunkIndex >= totalChunks
    ) {
      return res.status(400).json({ error: 'Invalid APK chunked upload headers.' });
    }

    const buf = req.body;
    if (!Buffer.isBuffer(buf) || buf.length === 0) {
      return res.status(400).json({ error: 'Empty APK chunk payload.' });
    }

    const tmpPath = path.join(APK_TMP_DIR, `${rawUploadId}.part`);
    try {
      await fs.mkdir(APK_TMP_DIR, { recursive: true });
      if (chunkIndex === 0) {
        await fs.writeFile(tmpPath, buf);
      } else {
        let currentSize = 0;
        try {
          currentSize = (await fs.stat(tmpPath)).size;
        } catch {
          return res.status(409).json({ error: 'APK upload session missing. Please retry.' });
        }
        if (currentSize + buf.length > 100 * 1024 * 1024) {
          await fs.unlink(tmpPath).catch(() => {});
          return res.status(413).json({ error: 'APK file must be under 100MB' });
        }
        await fs.appendFile(tmpPath, buf);
      }

      if (chunkIndex < totalChunks - 1) {
        return res.json({ success: true, partial: true, chunkIndex, totalChunks });
      }

      await fs.mkdir(APK_DIR, { recursive: true });
      const baseSlug =
        path
          .basename(rawFileName, path.extname(rawFileName))
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '_')
          .slice(0, 28) || 'live_cricket_app';
      const filename = `${baseSlug}_${Date.now()}.apk`;
      const finalApkPath = path.join(APK_DIR, filename);
      await fs.rename(tmpPath, finalApkPath);
      const finalSizeBytes = (await fs.stat(finalApkPath)).size;

      return res.json({
        success: true,
        filename,
        sizeBytes: finalSizeBytes,
        sizeLabel: `${Math.max(1, Math.round(finalSizeBytes / (1024 * 1024)))} MB`,
        url: `/api/app/download/${filename}`
      });
    } catch (err: any) {
      await fs.unlink(tmpPath).catch(() => {});
      return res.status(500).json({ error: err?.message || 'Failed to save chunked APK file' });
    }
  }
);

app.post('/api/admin/apk/verify', requireAdmin, async (req: Request, res: Response) => {
  const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
  const startedAt = Date.now();
  const checkedAt = Date.now();

  if (!rawUrl) {
    return res.status(400).json({
      valid: false,
      is200Ok: false,
      status: 0,
      statusText: 'Bad Request',
      methodUsed: 'HEAD',
      latencyMs: 0,
      checkedAt,
      error: 'URL is required'
    });
  }

  // Local server-hosted APK file verification
  if (rawUrl.startsWith('/api/app/download/')) {
    const safeName = path.basename(rawUrl).replace(/[^a-zA-Z0-9._-]/g, '');
    const filePath = path.join(APK_DIR, safeName);
    if (safeName.toLowerCase().endsWith('.apk') && fsSync.existsSync(filePath)) {
      const stat = fsSync.statSync(filePath);
      return res.json({
        valid: true,
        is200Ok: true,
        status: 200,
        statusText: 'OK',
        methodUsed: 'LOCAL',
        latencyMs: Date.now() - startedAt,
        contentType: 'application/vnd.android.package-archive',
        finalUrl: rawUrl,
        contentLength: stat.size,
        checkedAt
      });
    }
    return res.json({
      valid: false,
      is200Ok: false,
      status: 404,
      statusText: 'Not Found',
      methodUsed: 'LOCAL',
      latencyMs: Date.now() - startedAt,
      checkedAt,
      error: 'Uploaded APK file not found on server'
    });
  }

  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    return res.status(400).json({
      valid: false,
      is200Ok: false,
      status: 0,
      statusText: 'Invalid URL',
      methodUsed: 'HEAD',
      latencyMs: 0,
      checkedAt,
      error: 'Invalid URL format'
    });
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return res.status(400).json({
      valid: false,
      is200Ok: false,
      status: 0,
      statusText: 'Unsupported Protocol',
      methodUsed: 'HEAD',
      latencyMs: 0,
      checkedAt,
      error: 'Only http/https URLs are supported'
    });
  }

  const host = parsed.hostname.toLowerCase();
  const isPrivateHost =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '0.0.0.0' ||
    host.endsWith('.local') ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[0-1])\./.test(host);

  if (isPrivateHost) {
    return res.status(400).json({
      valid: false,
      is200Ok: false,
      status: 0,
      statusText: 'Blocked Host',
      methodUsed: 'HEAD',
      latencyMs: 0,
      checkedAt,
      error: 'Private or loopback addresses cannot be probed'
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    let methodUsed: 'HEAD' | 'GET_RANGE' = 'HEAD';
    let response = await fetch(parsed.toString(), {
      method: 'HEAD',
      redirect: 'follow',
      signal: controller.signal
    });

    if (response.status === 405 || response.status === 403) {
      methodUsed = 'GET_RANGE';
      response = await fetch(parsed.toString(), {
        method: 'GET',
        headers: { Range: 'bytes=0-0' },
        redirect: 'follow',
        signal: controller.signal
      });
    }

    const lenHeader = response.headers.get('content-length');
    const rangeHeader = response.headers.get('content-range');
    let contentLength = lenHeader ? Number(lenHeader) : undefined;
    if (methodUsed === 'GET_RANGE' && rangeHeader) {
      const totalMatch = rangeHeader.match(/\/(\d+)\s*$/);
      if (totalMatch) {
        contentLength = Number(totalMatch[1]);
      }
    }
    const contentType = response.headers.get('content-type') || undefined;
    const is200Ok =
      methodUsed === 'HEAD'
        ? response.status === 200
        : response.status === 200 || response.status === 206;

    return res.json({
      valid: response.ok,
      is200Ok,
      status: response.status,
      statusText: response.statusText || (response.ok ? 'OK' : 'Error'),
      methodUsed,
      latencyMs: Date.now() - startedAt,
      contentType,
      finalUrl: response.url || parsed.toString(),
      contentLength: Number.isFinite(contentLength) ? contentLength : undefined,
      checkedAt,
      error: response.ok
        ? undefined
        : `Server returned HTTP ${response.status}${response.statusText ? ` ${response.statusText}` : ''}`
    });
  } catch (err: any) {
    return res.json({
      valid: false,
      is200Ok: false,
      status: 0,
      statusText: err?.name === 'AbortError' ? 'Timeout' : 'Network Error',
      methodUsed: 'HEAD',
      latencyMs: Date.now() - startedAt,
      checkedAt,
      error: err?.name === 'AbortError' ? 'Verification timed out' : err?.message || 'Unable to reach URL'
    });
  } finally {
    clearTimeout(timeout);
  }
});

// Internal Analytics: App Download Intent & Admin Counter Endpoints
app.post('/api/analytics/download-intent', async (req: Request, res: Response) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const sanitizeStr = (val: unknown, maxLen: number): string =>
      typeof val === 'string' ? val.trim().slice(0, maxLen) : '';

    const rawAction = sanitizeStr(body.action, 32);
    const action: DownloadIntentRecord['action'] =
      rawAction === 'pwa_install' || rawAction === 'install_modal' ? rawAction : 'apk_download';
    const fileUrl = sanitizeStr(body.fileUrl, 512);

    if (action === 'apk_download' && fileUrl) {
      markRecentButtonApkClick(getClientIpKey(req), fileUrl);
    }

    const record: DownloadIntentRecord = {
      id: `dl_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      elementId: sanitizeStr(body.elementId, 64) || 'app-download-button',
      variant: sanitizeStr(body.variant, 32) || 'banner',
      action,
      fileUrl,
      version: sanitizeStr(body.version, 32),
      siteName: sanitizeStr(body.siteName, 120),
      pagePath: sanitizeStr(body.pagePath, 256),
      userAgent: sanitizeStr(req.headers['user-agent'], 256),
      timestamp: Date.now()
    };

    const store = await recordDownloadEventQueued(record);

    return res.status(200).json({
      success: true,
      totalClicks: store.totalClicks,
      totalApkDownloads: store.totalApkDownloads,
      eventId: record.id
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to log download intent' });
  }
});

app.get('/api/admin/analytics/downloads', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const store = await readDownloadAnalyticsStore();
    return res.json(buildDownloadAnalyticsSummary(store));
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to read download analytics' });
  }
});

app.post('/api/admin/analytics/downloads/reset', requireAdmin, async (_req: Request, res: Response) => {
  try {
    const empty = createEmptyAnalyticsStore();
    await fs.mkdir(path.dirname(DOWNLOAD_ANALYTICS_FILE), { recursive: true });
    await fs.writeFile(DOWNLOAD_ANALYTICS_FILE, JSON.stringify(empty, null, 2), 'utf-8');
    return res.json(buildDownloadAnalyticsSummary(empty));
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Failed to reset download analytics' });
  }
});

// -------------------------------------------------------------
// VITE DEV SERVER OR PRODUCTION STATIC SERVING
// -------------------------------------------------------------
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';
  const httpServer = http.createServer(app);
  httpServer.requestTimeout = 10 * 60 * 1000;

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: { server: httpServer }
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const dirDistPath = path.resolve(__dirname, 'dist');
    const cwdDistPath = path.resolve(process.cwd(), 'dist');
    const distPath = fsSync.existsSync(path.join(dirDistPath, 'index.html'))
      ? dirDistPath
      : cwdDistPath;
    const indexHtmlPath = path.resolve(distPath, 'index.html');
    app.use(express.static(distPath));

    app.get('*', async (_req: Request, res: Response) => {
      try {
        const rawHtml = await fs.readFile(indexHtmlPath, 'utf-8');
        const rawApiBase = (process.env.VITE_API_BASE_URL || process.env.RENDER_EXTERNAL_URL || '').trim();
        const normalizedApiBase = rawApiBase
          ? /^https?:\/\//i.test(rawApiBase)
            ? rawApiBase.replace(/\/+$/, '')
            : `https://${rawApiBase.replace(/\/+$/, '')}`
          : '';
        const runtimeConfig = {
          apiBaseUrl: normalizedApiBase,
          deployedAt: Date.now()
        };
        const scriptTag = `<script>window.__RUNTIME_CONFIG__ = ${JSON.stringify(runtimeConfig)};</script>`;
        const finalHtml = rawHtml.includes('</head>')
          ? rawHtml.replace('</head>', `${scriptTag}</head>`)
          : rawHtml + scriptTag;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.send(finalHtml);
      } catch {
        res.status(200).send('Live Cricket HD & Studio Cloud API Server Online. Use /api/match/active or build web assets with npm run build.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    const pinStatus = getEffectiveAdminPin();
    console.log(`Live Cricket HD & Studio server listening on http://0.0.0.0:${PORT}`);
    if (pinStatus.pin) {
      console.log(`[SECURITY] Admin PIN initialized securely from source: ${pinStatus.source} (length: ${pinStatus.pin.length} chars)`);
    } else {
      console.warn(`[SECURITY WARNING] No ADMIN_PIN configured on server! Admin Studio will reject authentication until ADMIN_PIN is set in environment or data/admin-pin.key`);
    }
    void migrateExistingTvMediaVideos();
  });

  httpServer.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[SERVER] Port ${PORT} is temporarily busy. Waiting for port release...`);
    } else {
      console.error('[SERVER ERROR]', err);
    }
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
