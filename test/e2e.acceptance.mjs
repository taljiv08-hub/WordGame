const baseUrl = (process.env.WORDWARDEN_E2E_URL || 'http://127.0.0.1:8080').replace(/\/+$/, '');

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const text = await response.text();
  let body = {};
  if (text) body = JSON.parse(text);
  if (!response.ok) throw new Error(`${options.method || 'GET'} ${path} returned ${response.status}: ${text}`);
  return body;
}

const health = await request('/api/health');
if (health.ok !== true) throw new Error('Health endpoint did not return ok=true.');

const identity = await request('/api/player-token', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ uid: 'caller-selected-id-must-be-ignored' })
});
if (!identity.uid || !identity.token || identity.uid === 'caller-selected-id-must-be-ignored') {
  throw new Error('Player token endpoint returned an invalid server-generated identity.');
}

await request('/api/sessions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${identity.token}`
  },
  body: JSON.stringify({
    uid: identity.uid,
    name: 'Acceptance',
    xp: 100,
    level: 1,
    bestWpm: 40,
    bestWave: 1,
    kills: 5,
    words: 4,
    session: { mode: 'study', wpm: 40, accuracy: 95, kills: 5 }
  })
});

const stats = await request(`/api/players/${identity.uid}/stats`, {
  headers: { Authorization: `Bearer ${identity.token}` }
});
if (stats.player?.name !== 'Acceptance' || stats.recentSessions?.length !== 1) {
  throw new Error('Database-backed acceptance flow did not persist the session.');
}

console.log('Acceptance E2E flow passed.');
