# Wordwarden

A typing defense & course-study game (Cisco IOS, Linux, SQL, Git, Python, Cybersecurity, Networking, Electrical Engineering) that runs **on every computer via Docker + Web**, with an optional **Electron desktop** wrapper.

---

## Container Architecture

```mermaid
flowchart LR
  User["Player Browser (Any OS)"] -->|"HTTP :8080 -> :80"| Web["web (Nginx)\nServes static game UI\n& proxies /api/*"]
  Web -->|"/api/* reverse proxy"| Api["api (Node.js 22)\nLeaderboard, sessions,\nURL proxy, AI router"]
  Api -->|"TCP :5432"| Db[("db (PostgreSQL 16)\nPlayers, sessions,\nkey errors, weak cmds")]
  Db --- Vol[("pg_data volume")]
  Api -->|"HTTP :11434 (or HTTPS)"| Ai["ai (Ollama / Cloud LLM)\nOn-demand session\nsummary & coaching"]
```

### Container Roles
| Service | Image / Base | Role |
| :--- | :--- | :--- |
| **`web`** | `nginx:1.27-alpine` | Serves the modular web game (`src/`) and reverse-proxies `/api/*` to `api:3000`. |
| **`api`** | `node:22-alpine` | REST API for leaderboard, session telemetry, SSRF-safe Study URL fetching, and AI coaching. |
| **`db`** | `postgres:16-alpine` | Persistent PostgreSQL database initialized via `db/init.sql` (`players`, `sessions`). |
| **`ai`** | `ollama/ollama` *(optional profile)* | Local LLM container for 100% offline AI session summaries. Can also use Gemini or OpenAI via `.env`. |

---

## Quick Start (Docker Compose)

1. Copy the environment template:
   ```bash
   cp .env.example .env
   ```
2. Start the web app, API, and PostgreSQL database:
   ```bash
   docker compose up --build
   ```
3. Open **http://localhost:8080** in any browser on Windows, macOS, or Linux.

### Enabling the AI Coach
* **Option A — Local Ollama container (free & offline):**
  ```bash
  docker compose --profile ollama up --build -d
  docker compose exec ai ollama pull llama3.2:3b
  ```
* **Option B — Cloud LLM (Gemini or OpenAI):**
  Set `AI_PROVIDER=gemini` (and `GEMINI_API_KEY=...`) or `AI_PROVIDER=openai` (and `OPENAI_API_KEY=...`) in `.env`, then restart `api`.
* If no LLM is running, the backend automatically uses the built-in heuristic coach so the "Summarize session" button always works.

---

## Development & Tests

```bash
npm run lint   # Syntax check all JS/MJS files
npm test       # Run API unit & integration tests (node:test)
```

---

## Optional: Desktop App (`.exe` / `.dmg` / `.AppImage`)

The Electron shell (`src/main.js`, `src/preload.js`) is still supported for offline desktop builds:
```bash
npm install
npm start          # Run desktop window locally
npm run dist:win   # Build Windows installer & portable .exe
```
Or trigger `.github/workflows/build.yml` in GitHub Actions to build Windows, macOS, and Linux installers.
