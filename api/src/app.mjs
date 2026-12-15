import http from 'node:http';
import { generateSessionSummary } from './ai.mjs';
import { validatePublicUrl } from './fetchGuard.mjs';

const MAX_BODY_BYTES = 1024 * 1024; // 1 MB

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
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
  const uid = String(body.uid || '').trim().slice(0, 64);
  if (!uid) throw new Error('Player uid is required.');
  const name = String(body.name || 'Warden').trim().slice(0, 32) || 'Warden';
  const xp = Math.max(0, Math.min(100_000_000, Math.round(Number(body.xp || 0))));
  const level = Math.max(1, Math.min(99, Math.round(Number(body.level || 1))));
  const bestWpm = Math.max(0, Math.min(350, Math.round(Number(body.bestWpm || 0))));
  const bestWave = Math.max(0, Math.min(10_000, Math.round(Number(body.bestWave || 0))));
  const kills = Math.max(0, Math.min(10_000_000, Math.round(Number(body.kills || 0))));
  const words = Math.max(0, Math.min(100_000, Math.round(Number(body.words || 0))));

  let session = null;
  if (body.session && typeof body.session === 'object') {
    const s = body.session;
    session = {
      mode: String(s.mode || 'waves').slice(0, 24),
      deck: s.deck ? String(s.deck).slice(0, 64) : null,
      diff: s.diff ? String(s.diff).slice(0, 24) : null,
      reason: s.reason ? String(s.reason).slice(0, 24) : null,
      wpm: Math.max(0, Math.min(350, Math.round(Number(s.wpm || 0)))),
      accuracy: Math.max(0, Math.min(100, Math.round(Number(s.accuracy ?? 100)))),
      kills: Math.max(0, Math.min(100_000, Math.round(Number(s.kills || 0)))),
      cleanWords: Math.max(0, Math.min(100_000, Math.round(Number(s.cleanWords || 0)))),
      bestCombo: Math.max(0, Math.min(100_000, Math.round(Number(s.bestCombo || 0)))),
      durationSec: Math.max(0, Math.min(86400, Math.round(Number(s.durationSec || 0)))),
      xpEarned: Math.max(0, Math.min(1_000_000, Math.round(Number(s.xpEarned || 0)))),
      missedKeys: s.missedKeys && typeof s.missedKeys === 'object' ? s.missedKeys : {},
      confusions: s.confusions && typeof s.confusions === 'object' ? s.confusions : {},
      weakCommands: Array.isArray(s.weakCommands) ? s.weakCommands.slice(0, 20) : []
    };
  }
  return { uid, name, xp, level, bestWpm, bestWave, kills, words, session };
}

export function createApp({ db, config, fetchFn = fetch, lookupFn }) {
  return http.createServer(async (req, res) => {
    const url = new URL(req.url || '/', 'http://localhost');
    const path = url.pathname;

    try {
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
        const body = await readJsonBody(req);
        const validated = validateSessionPayload(body);
        await db.recordSession(validated);
        const leaderboard = await db.getLeaderboard(30);
        return sendJson(res, 201, { ok: true, leaderboard });
      }

      const statsMatch = path.match(/^\/api\/players\/([^/]+)\/stats$/);
      if (req.method === 'GET' && statsMatch) {
        const uid = decodeURIComponent(statsMatch[1]);
        const stats = await db.getPlayerStats(uid);
        if (!stats.player) return sendJson(res, 404, { error: 'Player not found.' });
        return sendJson(res, 200, stats);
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
        const target = await validatePublicUrl(body.url, lookupFn);
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 15000);
        try {
          const upstream = await fetchFn(target.href, {
            signal: ctl.signal,
            redirect: 'follow',
            headers: {
              'User-Agent': 'Mozilla/5.0 (compatible; Wordwarden)',
              Accept: 'text/html,text/plain;q=0.9,*/*;q=0.5'
            }
          });
          if (!upstream.ok) {
            return sendJson(res, 502, { error: `The site answered with status ${upstream.status}.` });
          }
          const type = upstream.headers.get('content-type') || '';
          if (!/html|text|xml/i.test(type)) {
            return sendJson(res, 415, { error: 'Target URL is not a web page or text document.' });
          }
          const buf = Buffer.from(await upstream.arrayBuffer());
          if (buf.length > 6e6) {
            return sendJson(res, 413, { error: 'Target page is too large.' });
          }
          const charsetMatch = type.match(/charset=([\w-]+)/i);
          const cs = charsetMatch ? charsetMatch[1] : 'utf-8';
          let text;
          try {
            text = new TextDecoder(cs).decode(buf);
          } catch {
            text = buf.toString('utf8');
          }
          return sendJson(res, 200, { text, type, url: upstream.url || target.href });
        } finally {
          clearTimeout(timer);
        }
      }

      return sendJson(res, 404, { error: 'Not found.' });
    } catch (err) {
      const status = err.status || (err.message && /required|invalid|blocked|format/i.test(err.message) ? 400 : 500);
      return sendJson(res, status, { error: err.message || 'Internal server error.' });
    }
  });
}
