export function loadConfig(env = process.env) {
  const playerTokenSecret = String(env.PLAYER_TOKEN_SECRET || '').trim();
  if (!playerTokenSecret) {
    throw new Error('PLAYER_TOKEN_SECRET is required. Copy .env.example to .env and set a long random value.');
  }
  return {
    port: Number(env.PORT || 3000),
    host: env.API_HOST || '127.0.0.1',
    databaseUrl: env.DATABASE_URL || 'postgres://wordwarden:wordwarden@db:5432/wordwarden',
    aiProvider: (env.AI_PROVIDER || 'ollama').toLowerCase(),
    ollamaUrl: (env.OLLAMA_URL || 'http://ai:11434').replace(/\/+$/, ''),
    ollamaModel: env.OLLAMA_MODEL || 'llama3.2:3b',
    geminiApiKey: env.GEMINI_API_KEY || '',
    geminiModel: env.GEMINI_MODEL || 'gemini-2.5-flash',
    openaiApiKey: env.OPENAI_API_KEY || '',
    openaiModel: env.OPENAI_MODEL || 'gpt-4o-mini',
    playerTokenSecret,
    playerTokenTtlSeconds: Math.max(300, Math.min(7 * 24 * 60 * 60, Number(env.PLAYER_TOKEN_TTL_SECONDS || 24 * 60 * 60)))
  };
}
