export function loadConfig(env = process.env) {
  return {
    port: Number(env.PORT || 3000),
    databaseUrl: env.DATABASE_URL || 'postgres://wordwarden:wordwarden@db:5432/wordwarden',
    aiProvider: (env.AI_PROVIDER || 'ollama').toLowerCase(),
    ollamaUrl: (env.OLLAMA_URL || 'http://ai:11434').replace(/\/+$/, ''),
    ollamaModel: env.OLLAMA_MODEL || 'llama3.2:3b',
    geminiApiKey: env.GEMINI_API_KEY || '',
    geminiModel: env.GEMINI_MODEL || 'gemini-2.5-flash',
    openaiApiKey: env.OPENAI_API_KEY || '',
    openaiModel: env.OPENAI_MODEL || 'gpt-4o-mini'
  };
}
