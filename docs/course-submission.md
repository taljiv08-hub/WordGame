# Course submission overview

## Course information

- Student/team: Yahel, Tal, Yahav
- Course: DevOps
- Institution: Kinneret
- Submission: Not provided

- Public-deployment data retention: until manual deletion.

Remove this section if the repository is intended for a context without course identifiers.

## Implemented

- Browser game served through Docker/Nginx.
- Optional Electron desktop wrapper and cross-platform installer configuration.
- PostgreSQL persistence for players and sessions.
- Container health checks and startup dependencies.
- REST API for sessions, leaderboard, private player statistics, AI coaching, and Study URL fetching.
- Signed anonymous player identities.
- Optional Ollama, Gemini, or OpenAI coaching with a built-in fallback.
- SSRF and redirect protections for Study URL fetching.
- API validation and rate limiting.
- Automated lint, unit/integration tests, image builds, and Compose health/database smoke checks.

## Architecture evidence

See [architecture.md](architecture.md) for the container diagram, roles, networks, volumes, and request flow.

## Known scope and limitations

- The anonymous leaderboard is not an account-authenticated or server-authoritative competitive ranking.
- The default Compose deployment is HTTP-only and bound to localhost.
- Public deployment requires HTTPS/TLS, secure secret management, and an appropriate reverse proxy.
- AI cloud providers receive session metrics and study items when selected.
- Desktop cloud features require the API; local gameplay/save data can continue without it.
