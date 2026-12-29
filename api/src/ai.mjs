export function buildCoachPrompt(session) {
  const missed = Object.entries(session.missedKeys || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([k, n]) => `${k} (${n}x)`)
    .join(', ') || 'none';

  const confusions = Object.entries(session.confusions || {})
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([pair, n]) => `${pair} (${n}x)`)
    .join(', ') || 'none';

  const weak = (session.weakCommands || [])
    .slice(0, 5)
    .map(c => `${c.word}${c.def ? ` — ${c.def}` : ''}`)
    .join('; ') || 'none';

  return [
    'You are a concise, encouraging typing & study coach for the game Wordwarden.',
    'Analyze this session and return valid JSON with keys: "summary" (1-2 sentences) and "tips" (array of 2-4 short actionable strings).',
    `Mode: ${session.mode || 'unknown'} | Deck: ${session.deck || 'general'} | Difficulty: ${session.diff || 'normal'}`,
    `WPM: ${session.wpm ?? 0} | Accuracy: ${session.accuracy ?? 100}% | Words/Commands cleared: ${session.kills ?? 0} | Best combo: ${session.bestCombo ?? 0}`,
    `Most missed keys: ${missed}`,
    `Key confusions (expected->typed): ${confusions}`,
    `Missed study commands/terms: ${weak}`
  ].join('\n');
}

export function heuristicCoach(session) {
  const wpm = Number(session.wpm || 0);
  const acc = Number(session.accuracy ?? 100);
  const missed = Object.entries(session.missedKeys || {}).sort((a, b) => b[1] - a[1]);
  const confusions = Object.entries(session.confusions || {}).sort((a, b) => b[1] - a[1]);
  const weak = Array.isArray(session.weakCommands) ? session.weakCommands : [];

  const summary = `You finished ${session.mode || 'this'} mode at ${wpm} WPM with ${acc}% accuracy (${session.kills || 0} cleared).`;
  const tips = [];

  if (missed.length) {
    const [topKey, count] = missed[0];
    let msg = `Most missed key: '${topKey}' (${count} miss${count === 1 ? '' : 'es'}).`;
    const pair = confusions.find(([k]) => k.startsWith(topKey + '->'));
    if (pair) {
      const typed = pair[0].split('->')[1];
      msg += ` You tended to hit '${typed}' instead — try pausing a beat before '${topKey}'.`;
    }
    tips.push(msg);
  } else {
    tips.push('Zero key misses recorded — great finger accuracy on this run.');
  }

  if (weak.length) {
    const first = weak[0];
    tips.push(
      `Study focus: review "${first.word}"${first.def ? ` (${first.def})` : ''}.` +
      (weak.length > 1 ? ` ${weak.length - 1} more command(s) queued for extra practice.` : '')
    );
  }

  if (acc < 92) {
    tips.push('Accuracy dipped below 92%. Prioritize clean keystrokes over raw speed to protect your combo multiplier.');
  } else if (wpm > 0 && wpm < 45) {
    tips.push('Your accuracy is solid — try pushing rhythm slightly faster on familiar words.');
  } else {
    tips.push('Strong pacing and control. Try Hard or a mutator on your next run for bonus XP.');
  }

  return { summary, tips, provider: 'built-in-coach' };
}

function parseAiJson(rawText, fallbackSession) {
  try {
    const match = rawText.match(/\{[\s\S]*\}/);
    if (match) {
      const parsed = JSON.parse(match[0]);
      if (typeof parsed.summary === 'string' && Array.isArray(parsed.tips)) {
        return {
          summary: parsed.summary.trim(),
          tips: parsed.tips.map(t => String(t).trim()).filter(Boolean).slice(0, 4)
        };
      }
    }
  } catch {
    // fall through
  }
  const lines = String(rawText || '').split('\n').map(l => l.replace(/^[-*•\d.)\s]+/, '').trim()).filter(Boolean);
  if (lines.length >= 2) {
    return { summary: lines[0], tips: lines.slice(1, 5) };
  }
  return heuristicCoach(fallbackSession);
}

async function fetchWithTimeout(fetchFn, url, options, timeoutMs = 30_000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchFn(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function generateSessionSummary(session, config, fetchFn = fetch) {
  const provider = config.aiProvider;
  const prompt = buildCoachPrompt(session);

  try {
    if (provider === 'ollama') {
      const res = await fetchWithTimeout(fetchFn, `${config.ollamaUrl}/api/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: config.ollamaModel, prompt, stream: false, format: 'json' })
      });
      if (!res.ok) throw new Error('Ollama status ' + res.status);
      const data = await res.json();
      return { ...parseAiJson(data.response, session), provider: `ollama:${config.ollamaModel}` };
    }

    if (provider === 'gemini' && config.geminiApiKey) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(config.geminiModel)}:generateContent?key=${encodeURIComponent(config.geminiApiKey)}`;
      const res = await fetchWithTimeout(fetchFn, url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' }
        })
      });
      if (!res.ok) throw new Error('Gemini status ' + res.status);
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      return { ...parseAiJson(text, session), provider: `gemini:${config.geminiModel}` };
    }

    if (provider === 'openai' && config.openaiApiKey) {
      const res = await fetchWithTimeout(fetchFn, 'https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.openaiApiKey}`
        },
        body: JSON.stringify({
          model: config.openaiModel,
          input: prompt,
          text: { format: { type: 'json_object' } }
        })
      });
      if (!res.ok) throw new Error('OpenAI status ' + res.status);
      const data = await res.json();
      const text = data?.output_text || data?.output?.find(part => part?.type === 'message')?.content?.find(part => part?.type === 'output_text')?.text || '';
      return { ...parseAiJson(text, session), provider: `openai:${config.openaiModel}` };
    }
  } catch {
    // Graceful fallback so players always receive useful feedback
  }

  return heuristicCoach(session);
}
