export async function createDb(databaseUrl) {
  const { Pool } = await import('pg');
  const pool = new Pool({ connectionString: databaseUrl });

  return {
    async ping() {
      await pool.query('SELECT 1');
      return true;
    },
    async getLeaderboard(limit = 30) {
      const safeLimit = Math.min(100, Math.max(1, Number(limit) || 30));
      const { rows } = await pool.query(
        `SELECT id, name, level, xp, best_wpm AS "bestWpm", best_wave AS "bestWave", kills, words
         FROM players
         WHERE xp > 0
         ORDER BY xp DESC
         LIMIT $1`,
        [safeLimit]
      );
      return rows.map(r => ({
        id: r.id,
        name: r.name,
        level: Number(r.level),
        xp: Number(r.xp),
        bestWpm: Number(r.bestWpm),
        bestWave: Number(r.bestWave),
        kills: Number(r.kills),
        words: Number(r.words)
      }));
    },
    async recordSession(payload) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(
          `INSERT INTO players (id, name, xp, level, best_wpm, best_wave, kills, words, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
           ON CONFLICT (id) DO UPDATE SET
             name = EXCLUDED.name,
             xp = GREATEST(players.xp, EXCLUDED.xp),
             level = GREATEST(players.level, EXCLUDED.level),
             best_wpm = GREATEST(players.best_wpm, EXCLUDED.best_wpm),
             best_wave = GREATEST(players.best_wave, EXCLUDED.best_wave),
             kills = GREATEST(players.kills, EXCLUDED.kills),
             words = GREATEST(players.words, EXCLUDED.words),
             updated_at = NOW()`,
          [
            payload.uid,
            payload.name,
            payload.xp,
            payload.level,
            payload.bestWpm,
            payload.bestWave,
            payload.kills,
            payload.words
          ]
        );

        if (payload.session) {
          const s = payload.session;
          await client.query(
            `INSERT INTO sessions
               (player_id, mode, deck, diff, reason, wpm, accuracy, kills, clean_words, best_combo, duration_sec, xp_earned, missed_keys, confusions, weak_commands)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)`,
            [
              payload.uid,
              s.mode,
              s.deck || null,
              s.diff || null,
              s.reason || null,
              s.wpm,
              s.accuracy,
              s.kills,
              s.cleanWords,
              s.bestCombo,
              s.durationSec,
              s.xpEarned,
              JSON.stringify(s.missedKeys || {}),
              JSON.stringify(s.confusions || {}),
              JSON.stringify(s.weakCommands || [])
            ]
          );
        }
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
    },
    async getPlayerStats(uid) {
      const { rows: playerRows } = await pool.query(
        'SELECT id, name, xp, level, best_wpm AS "bestWpm", best_wave AS "bestWave", kills, words FROM players WHERE id = $1',
        [uid]
      );
      const { rows: sessions } = await pool.query(
        `SELECT mode, deck, diff, wpm, accuracy, kills, duration_sec AS "durationSec", missed_keys AS "missedKeys", confusions, weak_commands AS "weakCommands", created_at AS "createdAt"
         FROM sessions WHERE player_id = $1 ORDER BY created_at DESC LIMIT 10`,
        [uid]
      );
      return { player: playerRows[0] || null, recentSessions: sessions };
    },
    async deletePlayer(uid) {
      await pool.query('DELETE FROM players WHERE id = $1', [uid]);
    },
    async close() {
      await pool.end();
    }
  };
}
