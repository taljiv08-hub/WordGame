import http from 'node:http';
import crypto from 'node:crypto';
import { generateSessionSummary } from './ai.mjs';
import { issuePlayerToken, verifyPlayerToken } from './auth.mjs';
import { fetchPublicUrl } from './fetchGuard.mjs';

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB
const rateLimits = new Map();

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  if (status === 204) {
    res.writeHead(204, {
      'Content-Type': 'application/json; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'no-referrer',
      'Cache-Control': 'no-store',
      ...extraHeaders
    });
    res.end();
    return;
  }
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    'Cache-Control': 'no-store',
    ...extraHeaders
  });
  res.end(body);
}

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  return req.socket.remoteAddress || 'unknown';
}

function checkRateLimit(req, scope, limit, windowMs) {
  const key = `${scope}:${clientIp(req)}`;
  const now = Date.now();
  const entry = rateLimits.get(key);
  if (!entry || entry.resetAt <= now) {
    rateLimits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}

function cleanupRateLimits() {
  const now = Date.now();
  for (const [key, entry] of rateLimits) {
    if (entry.resetAt <= now) rateLimits.delete(key);
  }
}

const rateCleanup = setInterval(cleanupRateLimits, 60_000);
rateCleanup.unref();

function boundedNumber(value, name, min, max, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value !== 'number') throw new Error(`${name} must be a number.`);
  const number = value;
  if (!Number.isFinite(number)) throw new Error(`${name} must be a finite number.`);
  return Math.max(min, Math.min(max, Math.round(number)));
}

function boundedText(value, name, maxLength, fallback = '') {
  if (value === undefined || value === null) return fallback;
  if (typeof value !== 'string') throw new Error(`${name} must be a string.`);
  const text = value.trim().slice(0, maxLength);
  return text || fallback;
}

function sanitizeCountMap(value, name) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(`${name} must be an object.`);
  }
  const entries = Object.entries(value);
  if (entries.length > 200) throw new Error(`${name} has too many entries.`);
  return Object.fromEntries(entries.map(([key, count]) => {
    if (!key || key.length > 64) throw new Error(`${name} contains an invalid key.`);
    return [key, boundedNumber(count, `${name}.${key}`, 0, 1_000_000, 0)];
  }));
}

function sanitizeWeakCommands(value) {
  if (!Array.isArray(value)) throw new Error('weakCommands must be an array.');
  if (value.length > 20) throw new Error('weakCommands has too many entries.');
  return value.map(item => {
    if (!item || typeof item !== 'object') throw new Error('weakCommands entries must be objects.');
    return {
      word: boundedText(item.word, 'weakCommands.word', 128),
      def: boundedText(item.def, 'weakCommands.def', 512),
      where: boundedText(item.where, 'weakCommands.where', 128),
      ex: boundedText(item.ex, 'weakCommands.ex', 512)
    };
  });
}

async function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', chunk => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Request body too large.'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(Object.assign(new Error('Invalid JSON payload.'), { status: 400 }));
      }
    });
    req.on('error', reject);
  });
}

function validateSessionPayload(body) {
  if (!body || typeof body !== 'object') throw new Error('Body must be a JSON object.');
  const uid = boundedText(body.uid, 'Player uid', 64);
  if (!uid) throw new Error('Player uid is required.');
  const name = boundedText(body.name, 'Player name', 32, 'Warden');
  const xp = boundedNumber(body.xp, 'xp', 0, 100_000_000, 0);
  const level = boundedNumber(body.level, 'level', 1, 99, 1);
  const bestWpm = boundedNumber(body.bestWpm, 'bestWpm', 0, 350, 0);
  const bestWave = boundedNumber(body.bestWave, 'bestWave', 0, 10_000, 0);
  const kills = boundedNumber(body.kills, 'kills', 0, 10_000_000, 0);
  const words = boundedNumber(body.words, 'words', 0, 100_000, 0);

  let session = null;
  if (body.session && typeof body.session === 'object') {
    const s = body.session;
    session = {
      mode: boundedText(s.mode, 'session.mode', 24, 'waves'),
      deck: boundedText(s.deck, 'session.deck', 64) || null,
      diff: boundedText(s.diff, 'session.diff', 24) || null,
      reason: boundedText(s.reason, 'session.reason', 24) || null,
      wpm: boundedNumber(s.wpm, 'session.wpm', 0, 350, 0),
      accuracy: boundedNumber(s.accuracy, 'session.accuracy', 0, 100, 100),
      kills: boundedNumber(s.kills, 'session.kills', 0, 100_000, 0),
      cleanWords: boundedNumber(s.cleanWords, 'session.cleanWords', 0, 100_000, 0),
      bestCombo: boundedNumber(s.bestCombo, 'session.bestCombo', 0, 100_000, 0),
      durationSec: boundedNumber(s.durationSec, 'session.durationSec', 0, 86_400, 0),
      xpEarned: boundedNumber(s.xpEarned, 'session.xpEarned', 0, 1_000_000, 0),
      missedKeys: sanitizeCountMap(s.missedKeys || {}, 'session.missedKeys'),
      confusions: sanitizeCountMap(s.confusions || {}, 'session.confusions'),
      weakCommands: sanitizeWeakCommands(s.weakCommands || [])
    };
  }
  return { uid, name, xp, level, bestWpm, bestWave, kills, words, session };
}

export function createApp({ db, config, fetchFn = fetch, lookupFn }) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', 'http://localhost');
    const path = url.pathname;

    try {
      const origin = req.headers.origin;
      const corsHeaders = origin === 'file://' ? {
        'Access-Control-Allow-Origin': 'file://',
        'Access-Control-Allow-Headers': 'Authorization, Content-Type',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS'
      } : {};
      if (req.method === 'OPTIONS') return sendJson(res, 204, {}, corsHeaders);
      if (!checkRateLimit(req, 'general', 120, 60_000)) {
        return sendJson(res, 429, { error: 'Too many requests. Try again shortly.' }, corsHeaders);
      }

      if (req.method === 'GET' && path === '/api/health') {
        await db.ping();
        return sendJson(res, 200, { ok: true, aiProvider: config.aiProvider });
      }

      if (req.method === 'GET' && path === '/api/leaderboard') {
        const limit = Number(url.searchParams.get('limit') || 30);
        const rows = await db.getLeaderboard(limit);
        return sendJson(res, 200, { rows });
      }

      if (req.method === 'POST' && path === '/api/sessions') {
        if (!checkRateLimit(req, 'sessions', 20, 60_000)) {
          return sendJson(res, 429, { error: 'Too many session submissions. Try again shortly.' }, corsHeaders);
        }
        const body = await readJsonBody(req);
        const validated = validateSessionPayload(body);
        const authorization = req.headers.authorization || '';
        const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
        const tokenUid = verifyPlayerToken(token, config.playerTokenSecret);
        if (!tokenUid || tokenUid !== validated.uid) {
          return sendJson(res, 401, { error: 'A valid player token is required.' }, corsHeaders);
        }
        await db.recordSession(validated);
        const leaderboard = await db.getLeaderboard(30);
        return sendJson(res, 201, { ok: true, leaderboard });
      }

      if (req.method === 'POST' && path === '/api/player-token') {
        const authorization = req.headers.authorization || '';
        const existingToken = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
        const existingUid = verifyPlayerToken(existingToken, config.playerTokenSecret);
        const uid = existingUid || crypto.randomUUID();
        const token = issuePlayerToken(uid, config.playerTokenSecret, config.playerTokenTtlSeconds);
        return sendJson(res, 201, { uid, token, expiresIn: config.playerTokenTtlSeconds }, corsHeaders);
      }

      const statsMatch = path.match(/^\/api\/players\/([^/]+)\/stats$/);
      if (req.method === 'GET' && statsMatch) {
        const uid = decodeURIComponent(statsMatch[1]);
        const authorization = req.headers.authorization || '';
        const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
        const tokenUid = verifyPlayerToken(token, config.playerTokenSecret);
        if (!tokenUid || tokenUid !== uid) {
          return sendJson(res, 401, { error: 'A valid player token is required.' }, corsHeaders);
        }
        const stats = await db.getPlayerStats(uid);
        if (!stats.player) return sendJson(res, 404, { error: 'Player not found.' });
        return sendJson(res, 200, stats);
      }

      const deleteMatch = path.match(/^\/api\/players\/([^/]+)$/);
      if (req.method === 'DELETE' && deleteMatch) {
        const uid = decodeURIComponent(deleteMatch[1]);
        const authorization = req.headers.authorization || '';
        const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
        const tokenUid = verifyPlayerToken(token, config.playerTokenSecret);
        if (!tokenUid || tokenUid !== uid) {
          return sendJson(res, 401, { error: 'A valid player token is required.' }, corsHeaders);
        }
        await db.deletePlayer(uid);
        return sendJson(res, 204, {}, corsHeaders);
      }

      if (req.method === 'POST' && path === '/api/ai/summary') {
        const body = await readJsonBody(req);
        if (!body || typeof body !== 'object') {
          return sendJson(res, 400, { error: 'Session payload is required.' });
        }
        const result = await generateSessionSummary(body, config, fetchFn);
        return sendJson(res, 200, result);
      }

      if (req.method === 'POST' && path === '/api/fetch-url') {
        const body = await readJsonBody(req);
        const upstream = await fetchPublicUrl(body.url, { lookupFn });
        if (upstream.status < 200 || upstream.status >= 300) {
          return sendJson(res, 502, { error: `The site answered with status ${upstream.status}.` }, corsHeaders);
        }
        const type = upstream.headers['content-type'] || '';
        if (!/html|text|xml/i.test(type)) {
          return sendJson(res, 415, { error: 'Target URL is not a web page or text document.' }, corsHeaders);
        }
        const charsetMatch = type.match(/charset=([\w-]+)/i);
        const cs = charsetMatch ? charsetMatch[1] : 'utf-8';
        let text;
        try {
          text = new TextDecoder(cs).decode(upstream.body);
        } catch {
          text = upstream.body.toString('utf8');
        }
        return sendJson(res, 200, { text, type, url: upstream.url }, corsHeaders);
      }

      return sendJson(res, 404, { error: 'Not found.' }, corsHeaders);
    } catch (err) {
      const status = err.status || (err.message && /required|invalid|blocked|format|finite|must be|too many/i.test(err.message) ? 400 : 500);
      return sendJson(res, status, { error: err.message || 'Internal server error.' });
    }
  });
}
