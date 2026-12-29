# Wordwarden

Wordwarden is a typing-defense and course-study game. Type the words or commands shown on incoming enemies before they reach your keep. It includes five game modes, study decks for Cisco IOS, Linux, SQL, Git, Python, cybersecurity, networking, and electrical engineering, unlockable perks, achievements, a lexicon, and optional AI session coaching.

The project runs in a modern browser through Docker or as an optional Electron desktop application.

![Wordwarden main menu](docs/screenshots/wordwarden-home.png)

![Wordwarden gameplay results](docs/screenshots/wordwarden-results.png)

## How to play

1. Open the game at <http://localhost:8080> after starting the Docker stack.
2. Optionally enter a callsign. Quick Play starts with no callsign required.
3. Choose:
   - **Mode:** Waves, Timed, Sprint, Study, or Zen.
   - **Deck:** Common words or a course topic.
   - **Difficulty:** Beginner through Arcane.
   - **Challenge modifiers:** Optional difficulty modifiers.
4. Select **Start Quick Play**, **Choose Study Deck**, **Configure Run**, or press **Enter** from the existing setup.
5. Type the text displayed on each enemy. Correct text destroys it; missed enemies damage your keep or break your combo depending on the mode.
6. Use the controls shown below:

| Control | Action |
| --- | --- |
| Type normally | Attack the selected enemy |
| `Tab` | Cycle the active target |
| `Esc` | Pause or resume |
| `Enter` | Activate Nova or start again from results |
| Arrow keys | Use unlocked abilities |
| `R` | Restart from the pause menu |
| `E` | End the run and bank earned XP |
| `Q` | Quit without banking the run |

### Game modes

- **Waves:** Defend against successive enemy waves. Every fifth wave includes a boss.
- **Timed:** Defeat as many enemies as possible before the timer ends.
- **Sprint:** Defeat a fixed number of enemies as quickly as possible.
- **Study:** Practice commands, formulas, and terms from the selected course deck.
- **Zen:** A no-pressure mode with no hearts or clock.

At the end of a run, review your WPM, accuracy, XP, trouble keys, and study items. Use the recommended next run to act on the session, or select **Summarize session** for optional AI feedback.

## Run the game

### 1. Install the required software

Install these once:

- [Git](https://git-scm.com/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/) on Windows or macOS, or Docker Engine with Docker Compose on Linux
- A modern browser

Start Docker Desktop or the Docker service before continuing.

### 2. Download the project

Open a terminal and run:

```bash
git clone https://github.com/taljiv08-hub/WordGame.git
cd WordGame
```

If you already downloaded the project, open its folder in a terminal instead.

### 3. Create the local configuration

Copy `.env.example` to `.env`:

**macOS or Linux:**

```bash
cp .env.example .env
```

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

Open `.env` and replace the empty `PLAYER_TOKEN_SECRET=` line with a random 64-character value. On macOS or Linux, you can generate one with:

```bash
openssl rand -hex 32
```

On Windows PowerShell, generate a 64-character value with:

```powershell
-join ((1..64) | ForEach-Object { '{0:x}' -f (Get-Random -Minimum 0 -Maximum 16) })
```

You can leave the other values unchanged for local play.

Set `POSTGRES_PASSWORD=` to a unique local database password as well. The Compose configuration does not provide a fallback database password.

### 4. Start the game

```bash
docker compose up --build
```

Wait until Docker shows that `web`, `api`, and `db` are running. Then open <http://localhost:8080>.

To stop the game, press `Ctrl+C` in the terminal, then run:

```bash
docker compose down
```

### Start it again later

After the first setup, run these commands from the project folder:

```bash
docker compose up -d
```

Then open <http://localhost:8080>.

To stop it:

```bash
docker compose down
```

### Common Docker commands

| Task | Command |
| --- | --- |
| Start with rebuilt containers | `docker compose up --build -d` |
| Start already-built containers | `docker compose up -d` |
| Stop containers and keep saved data | `docker compose down` |
| Stop containers and delete saved game data | `docker compose down --volumes` |
| View running containers | `docker compose ps` |
| View logs | `docker compose logs -f` |

### Default network behavior

The web service binds to `127.0.0.1` by default, so it is available only on the computer running Docker. This is intentional for a safe local deployment.

To expose it on another interface, set `WEB_BIND_ADDRESS=0.0.0.0`, but only behind a trusted HTTPS reverse proxy. Never expose the HTTP service directly to the public internet.

## Container architecture

The tracked Mermaid diagram and request-flow summary are maintained in [docs/architecture.md](docs/architecture.md).

See [docs/course-submission.md](docs/course-submission.md) for a concise course-project summary and known limitations.

| Service | Image | Responsibility |
| --- | --- | --- |
| `web` | `nginx@sha256:713fc2ebfd92e8217db451477182ee91944b123d2b1ee9fd5a8c6e91ca6c3a11` | Serves static files and proxies `/api/*` to the API. |
| `api` | `node@sha256:83d923b3c7447fd998cbada9d918d67f64efc7375a104f4ce681f0e8cd496400` | Validates requests, signs anonymous identities, serves the leaderboard, stores sessions, fetches Study URLs, and routes AI requests. |
| `db` | `postgres@sha256:38fc304aa5b136f221507ef048367b45c83eb46f171b72bb944de128966a79d6` | Persists players and session telemetry in a named volume. |
| `ai` | `ollama/ollama@sha256:668c3d617fb5909328accbb74eb435e2fde5573a6b8227636c6d90fa0abf52b5` | Optional local LLM, enabled with the `ollama` Compose profile. |

## AI coach

The coach is optional and runs only when you select **Summarize session**.

### Local Ollama

```bash
docker compose --profile ollama up --build -d
docker compose exec ai ollama pull gemma4:e4b
```

The default model is `gemma4:e4b`. Ollama runs inside the private backend network and does not require a cloud API key.

### Gemini or OpenAI

Set one of these configurations in `.env`:

```env
AI_PROVIDER=gemini
GEMINI_API_KEY=your-key
GEMINI_MODEL=gemini-helium
```

or:

```env
AI_PROVIDER=openai
OPENAI_API_KEY=your-key
OPENAI_MODEL=gpt-6-luna
```

Restart the API afterward:

```bash
docker compose restart api
```

If the selected provider is unavailable or not configured, Wordwarden uses the built-in heuristic coach. The fallback analyzes WPM, accuracy, missed keys, key confusions, and weak study items without contacting an external service.

## Desktop application

The desktop wrapper provides local gameplay and save storage. It expects the API at `http://127.0.0.1:8080/api` by default.

```bash
npm install
npm start
```

To use a different HTTP(S) API:

```bash
WORDWARDEN_API_URL=https://your-api.example/api npm start
```

The packaged desktop page allows HTTP and HTTPS API connections, but the target must be reachable and HTTPS is strongly preferred.

Build installers:

```bash
npm run dist:win
npm run dist:mac
npm run dist:linux
```

The desktop executable is not a standalone cloud-enabled application. Leaderboard access, session persistence, AI summaries, and Study URL fetching require the API. Local gameplay and save data continue to work without the API.

## Security and privacy

- Each browser or desktop installation receives a server-generated opaque UUID and a short-lived, server-signed bearer token.
- Session submissions and private player statistics require a matching token. Caller-selected IDs are ignored.
- The leaderboard is public, but it is not an authenticated competitive ranking. A determined user can still fabricate gameplay results; production rankings require accounts and server-authoritative gameplay.
- API requests are rate-limited, request bodies are size-limited, and session fields are validated.
- Study URL fetching blocks local/internal targets, validates every DNS answer and redirect hop, pins connections to validated addresses, limits response size, and applies a timeout.
- The API stores player names, XP, level, performance totals, session mode/deck/difficulty, WPM, accuracy, missed keys, key confusions, weak study items, and timestamps.
- The browser stores its identity and local game save in browser storage. The desktop app stores its save in the Electron user-data directory.
- AI summaries send session metrics and study items to the selected provider. Local Ollama keeps this traffic inside the Docker network; Gemini or OpenAI sends it to the selected cloud provider.
- Study URL fetching sends the requested URL to the API and retrieves the resulting page on the user's behalf.
- `.env` contains local configuration and must never be committed. API keys and `PLAYER_TOKEN_SECRET` must remain private.
- Player/session data can be exported through the token-authorized player stats endpoint (`GET /api/players/<uid>/stats`) and removed through `DELETE /api/players/<uid>`. Remove the Docker volume with `docker compose down --volumes` to delete all locally stored database records.
- This project does not define an automated public-retention period. Public deployments must choose and document a retention period, deletion/export process, and cloud-provider data handling policy.
- The default Compose deployment is HTTP-only and local-only. Public deployments require HTTPS termination, a trusted reverse proxy, and secure secret management.
- Direct API execution binds to `127.0.0.1` by default. Compose explicitly sets the internal API bind address to `0.0.0.0` so Nginx can reach it; port 3000 is not published to the host.

## Development and tests

```bash
npm run lint
npm test
docker compose config -q
docker compose up --build -d
curl -fsS http://localhost:8080/api/health
docker compose down
```

The CI workflow runs linting, API tests, container builds, a live health check, and a database-backed session test.

## Project files

- `compose.yaml` — container orchestration and networks.
- `web.Dockerfile` / `nginx/default.conf` — browser frontend.
- `api/src/` — API, authentication, database, AI, and SSRF protections.
- `db/init.sql` — PostgreSQL schema.
- `src/js/game.js` — game logic and UI behavior.
- `src/js/cloud.js` — browser/API integration.
- `src/main.js` / `src/preload.js` — optional Electron wrapper.
- `.github/workflows/` — CI and desktop build automation.
- `docs/architecture.md` — tracked architecture diagram and request flow.
- `docs/course-submission.md` — course-submission overview and limitations.
- `docs/screenshots/wordwarden-home.png` — main-menu screenshot.
- `docs/screenshots/wordwarden-results.png` — real gameplay/results screenshot.
