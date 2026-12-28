# Wordwarden architecture

## Container diagram

```mermaid
flowchart LR
  User["Player browser or desktop"] -->|"HTTP(S)"| Web["web / Nginx\nServes static game\nReverse-proxies /api/*"]
  Web -->|"/api/*"| Api["api / Node.js\nIdentity tokens\nSessions and leaderboard\nAI router\nStudy URL proxy"]
  Api -->|"PostgreSQL protocol"| Db[("db / PostgreSQL\nPlayers and sessions")]
  Db --- Vol[("pg_data volume")]
  Api -->|"Private Docker network"| Ai["ai / Ollama\nOptional local LLM"]
  Api -.->|"Optional HTTPS"| Cloud["Gemini or OpenAI"]
```

## Container roles

| Container | Role |
| --- | --- |
| `web` | Serves the browser game and forwards API requests to `api`. |
| `api` | Handles identity tokens, session writes, leaderboard reads, player statistics, AI summaries, and protected Study URL fetches. |
| `db` | Stores player totals and session telemetry. |
| `ai` | Optional Ollama profile for local AI coaching. |

## Networks and storage

- `frontend` connects `web` and `api`.
- `backend` connects `api`, `db`, and optional `ai`.
- `pg_data` persists PostgreSQL data.
- `ollama_data` persists downloaded Ollama models.

## Request flow

1. The browser receives a server-generated opaque player UUID and signed anonymous bearer token.
2. The game submits a session through Nginx to `/api/sessions`.
3. The API validates the payload and confirms that the bearer token belongs to the submitted UUID.
4. The API stores player totals and session telemetry in PostgreSQL.
5. The results page can request an AI summary. The API uses Ollama, Gemini, OpenAI, or the built-in fallback.
6. Study URLs are fetched only through the API after DNS, redirect, and IP-range checks.
