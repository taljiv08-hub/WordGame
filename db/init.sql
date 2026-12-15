CREATE TABLE IF NOT EXISTS players (
  id TEXT PRIMARY KEY,
  name VARCHAR(32) NOT NULL DEFAULT 'Warden',
  xp BIGINT NOT NULL DEFAULT 0,
  level INT NOT NULL DEFAULT 1,
  best_wpm INT NOT NULL DEFAULT 0,
  best_wave INT NOT NULL DEFAULT 0,
  kills INT NOT NULL DEFAULT 0,
  words INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id BIGSERIAL PRIMARY KEY,
  player_id TEXT NOT NULL REFERENCES players(id) ON DELETE CASCADE,
  mode VARCHAR(24) NOT NULL,
  deck VARCHAR(64),
  diff VARCHAR(24),
  reason VARCHAR(24),
  wpm INT NOT NULL DEFAULT 0,
  accuracy INT NOT NULL DEFAULT 100,
  kills INT NOT NULL DEFAULT 0,
  clean_words INT NOT NULL DEFAULT 0,
  best_combo INT NOT NULL DEFAULT 0,
  duration_sec INT NOT NULL DEFAULT 0,
  xp_earned INT NOT NULL DEFAULT 0,
  missed_keys JSONB NOT NULL DEFAULT '{}'::jsonb,
  confusions JSONB NOT NULL DEFAULT '{}'::jsonb,
  weak_commands JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_players_xp_desc ON players (xp DESC);
CREATE INDEX IF NOT EXISTS idx_sessions_player_created ON sessions (player_id, created_at DESC);
