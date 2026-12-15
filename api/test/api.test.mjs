import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.mjs';
import { loadConfig } from '../src/config.mjs';
import { isPrivateIp } from '../src/fetchGuard.mjs';

function createMemoryDb() {
  const players = new Map();
  const sessions = [];
  return {
    async ping() { return true; },
    async getLeaderboard(limit = 30) {
      return [...players.values()]
        .filter(p => p.xp > 0)
        .sort((a, b) => b.xp - a.xp)
        .slice(0, limit);
    },
    async recordSession(payload) {
      const prev = players.get(payload.uid) || {
        id: payload.uid,
        name: payload.name,
        xp: 0,
        level: 1,
        bestWpm: 0,
        bestWave: 0,
        kills: 0,
        words: 0
      };
      players.set(payload.uid, {
        id: payload.uid,
        name: payload.name,
        xp: Math.max(prev.xp, payload.xp),
        level: Math.max(prev.level, payload.level),
        bestWpm: Math.max(prev.bestWpm, payload.bestWpm),
        bestWave: Math.max(prev.bestWave, payload.bestWave),
        kills: Math.max(prev.kills, payload.kills),
        words: Math.max(prev.words, payload.words)
      });
      if (payload.session) {
        sessions.push({ playerId: payload.uid, ...payload.session });
      }
    },
    async getPlayerStats(uid) {
      const player = players.get(uid) || null;
      return {
        player,
        recentSessions: sessions.filter(s => s.playerId === uid).slice(-10).reverse()
      };
    }
  };
}

async function withServer(opts, fn) {
  const db = opts.db || createMemoryDb();
  const config = loadConfig({ AI_PROVIDER: opts.aiProvider || 'heuristic' });
  const server = createApp({
    db,
    config,
    fetchFn: opts.fetchFn,
    lookupFn: opts.lookupFn
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  try {
    await fn(baseUrl, db);
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
}

test('GET /api/health returns ok', async () => {
  await withServer({}, async baseUrl => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
  });
});

test('POST /api/sessions saves player & updates leaderboard', async () => {
  await withServer({}, async baseUrl => {
    const postRes = await fetch(`${baseUrl}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        uid: 'player-1',
        name: 'Alice',
        xp: 1200,
        level: 4,
        bestWpm: 72,
        bestWave: 6,
        kills: 50,
        words: 18,
        session: {
          mode: 'study',
          deck: 'study_linux',
          wpm: 72,
          accuracy: 91,
          kills: 20,
          missedKeys: { j: 4 },
          confusions: { 'j->k': 3 },
          weakCommands: [{ word: 'chmod 755', def: 'Set permissions' }]
        }
      })
    });
    assert.equal(postRes.status, 201);
    const body = await postRes.json();
    assert.equal(body.ok, true);
    assert.equal(body.leaderboard.length, 1);
    assert.equal(body.leaderboard[0].name, 'Alice');

    const statsRes = await fetch(`${baseUrl}/api/players/player-1/stats`);
    assert.equal(statsRes.status, 200);
    const stats = await statsRes.json();
    assert.equal(stats.player.xp, 1200);
    assert.equal(stats.recentSessions.length, 1);
  });
});

test('POST /api/sessions rejects missing uid', async () => {
  await withServer({}, async baseUrl => {
    const res = await fetch(`${baseUrl}/api/sessions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'NoUid', xp: 100 })
    });
    assert.equal(res.status, 400);
  });
});

test('POST /api/ai/summary returns targeted typing & study feedback', async () => {
  await withServer({}, async baseUrl => {
    const res = await fetch(`${baseUrl}/api/ai/summary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mode: 'study',
        deck: 'study_linux',
        wpm: 58,
        accuracy: 89,
        kills: 20,
        missedKeys: { j: 5 },
        confusions: { 'j->k': 4 },
        weakCommands: [{ word: 'chmod 755', def: 'Sets permissions' }]
      })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.match(data.summary, /58 WPM/);
    assert.ok(data.tips.some(t => t.includes("'j'") && t.includes("'k'")));
    assert.ok(data.tips.some(t => t.includes('chmod 755')));
  });
});

test('POST /api/ai/summary uses Ollama when configured', async () => {
  const mockFetch = async () => ({
    ok: true,
    json: async () => ({
      response: JSON.stringify({
        summary: 'Great Linux study run at 65 WPM.',
        tips: ['Watch out for the j/k keys.', 'Practice chmod 755 again.']
      })
    })
  });
  await withServer({ aiProvider: 'ollama', fetchFn: mockFetch }, async baseUrl => {
    const res = await fetch(`${baseUrl}/api/ai/summary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'study', wpm: 65, accuracy: 95, kills: 20 })
    });
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.summary, 'Great Linux study run at 65 WPM.');
    assert.match(data.provider, /^ollama:/);
  });
});

test('isPrivateIp and /api/fetch-url block SSRF targets', async () => {
  assert.equal(isPrivateIp('127.0.0.1'), true);
  assert.equal(isPrivateIp('169.254.169.254'), true);
  assert.equal(isPrivateIp('10.0.0.5'), true);
  assert.equal(isPrivateIp('93.184.216.34'), false);

  await withServer({}, async baseUrl => {
    for (const badUrl of ['http://127.0.0.1:5432', 'http://localhost/admin', 'http://169.254.169.254/latest/meta-data/']) {
      const res = await fetch(`${baseUrl}/api/fetch-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: badUrl })
      });
      assert.equal(res.status, 400);
    }
  });
});
