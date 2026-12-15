(() => {
  'use strict';

  const UID_KEY = 'wordwarden.uid';
  const API_BASE = (window.wwDesktop && window.wwDesktop.apiBaseUrl
    ? window.wwDesktop.apiBaseUrl()
    : '/api').replace(/\/+$/, '');
  const TOKEN_KEY = 'wordwarden.player-token';

  async function apiJson(path, options = {}) {
    const ctl = new AbortController();
    const timeout = setTimeout(() => ctl.abort(), options.timeoutMs || 15000);
    try {
      const res = await fetch(API_BASE + path, {
        method: options.method || 'GET',
        headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
        body: options.body ? JSON.stringify(options.body) : undefined,
        signal: ctl.signal
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || ('Request failed with status ' + res.status));
      return data;
    } finally {
      clearTimeout(timeout);
    }
  }

  function cachedIdentity() {
    try {
      const uid = localStorage.getItem(UID_KEY);
      const token = localStorage.getItem(TOKEN_KEY);
      return uid && token ? { uid, token } : null;
    } catch {
      return null;
    }
  }

  function saveIdentity(identity) {
    try {
      localStorage.setItem(UID_KEY, identity.uid);
      localStorage.setItem(TOKEN_KEY, identity.token);
    } catch {
      // The in-memory identity remains available for this page session.
    }
  }

  let identityPromise;
  async function playerIdentity() {
    if (identityPromise) return identityPromise;
    const existing = cachedIdentity();
    if (existing) return existing;

    identityPromise = apiJson('/player-token', {
      method: 'POST'
    }).then(identity => {
      if (!identity.uid || !identity.token) throw new Error('Invalid player identity response.');
      saveIdentity(identity);
      return identity;
    }).finally(() => {
      identityPromise = null;
    });
    return identityPromise;
  }

  async function renewPlayerIdentity() {
    const existing = cachedIdentity();
    const result = await apiJson('/player-token', {
      method: 'POST',
      headers: existing ? { Authorization: 'Bearer ' + existing.token } : {}
    });
    if (!result.uid || !result.token) throw new Error('Invalid player identity response.');
    saveIdentity(result);
    return result;
  }

  window.wwCloud = {
    uid: async () => (await playerIdentity()).uid,
    async fetchLeaderboard(limit = 30) {
      return apiJson('/leaderboard?limit=' + encodeURIComponent(limit));
    },
    async submitSession(payload) {
      let identity = await playerIdentity();
      try {
        return await apiJson('/sessions', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + identity.token },
          body: { uid: identity.uid, ...payload }
        });
      } catch (err) {
        if (!/valid player token/i.test(err.message)) throw err;
        try {
          localStorage.removeItem(UID_KEY);
          localStorage.removeItem(TOKEN_KEY);
        } catch {
          // Continue with a fresh identity.
        }
        identity = await renewPlayerIdentity();
        return apiJson('/sessions', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + identity.token },
          body: { uid: identity.uid, ...payload }
        });
      }
    },
    async requestAiSummary(payload) {
      return apiJson('/ai/summary', {
        method: 'POST',
        timeoutMs: 45000,
        body: payload
      });
    },
    async fetchStudyUrl(url) {
      return apiJson('/fetch-url', {
        method: 'POST',
        timeoutMs: 22000,
        body: { url }
      });
    }
  };
})();
