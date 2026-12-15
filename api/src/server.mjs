import { loadConfig } from './config.mjs';
import { createDb } from './db.mjs';
import { createApp } from './app.mjs';

const config = loadConfig();
const db = await createDb(config.databaseUrl);
const server = createApp({ db, config });

server.listen(config.port, '0.0.0.0', () => {
  console.log(`Wordwarden API listening on :${config.port} (AI_PROVIDER=${config.aiProvider})`);
});

async function shutdown() {
  server.close(async () => {
    await db.close();
    process.exit(0);
  });
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
