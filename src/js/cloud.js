(() => {
  'use strict';

  const UID_KEY = 'wordwarden.uid';
  const API_BASE = '/api';

  function getUid() {
    try {
      let id = localStorage.getItem(UID_KEY);
      if (!id) {
        id = (typeof crypto !== 'undefined' && crypto.randomUUID)
          ? crypto.randomUUID()
          : 'ww-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
        localStorage.setItem(UID_KEY, id);
      }
      return id;
    } catch (e) {
      return 'ww-anon-' + Date.now().toString(36);
    }
  }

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

  window.wwCloud = {
    uid: getUid,
    async fetchLeaderboard(limit = 30) {
      return apiJson('/leaderboard?limit=' + encodeURIComponent(limit));
    },
    async submitSession(payload) {
      return apiJson('/sessions', {
        method: 'POST',
        body: { uid: getUid(), ...payload }
      });
    },
    async requestAiSummary(payload) {
      return apiJson('/ai/summary', {
        method: 'POST',
        timeoutMs: 45000,
        body: { uid: getUid(), ...payload }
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
