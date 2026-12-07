# Avatar Conversational Agent

Voice AI agent built on [LiveKit Agents](https://docs.livekit.io/agents), split into a Python backend and a Next.js frontend.

```
.
├── agents/      # Python agent (from livekit-examples/agent-starter-python)
├── frontend/    # Next.js web app (from livekit-examples/agent-starter-react)
├── scripts/     # One-command setup / run / check helpers
├── .github/     # CI workflows + README assets
└── .env.example # Shared config for both sides
```

## Prerequisites

- [uv](https://docs.astral.sh/uv/) (`brew install uv`)
- Node.js 22+ (pnpm is picked up automatically via corepack if it isn't installed)
- A [LiveKit Cloud](https://cloud.livekit.io) project

## Quick start

```bash
./scripts/setup.sh   # creates .env, installs Python + JS deps, downloads model files
# fill in LIVEKIT_URL / LIVEKIT_API_KEY / LIVEKIT_API_SECRET in .env
./scripts/dev.sh     # runs the agent + frontend together -> http://localhost:3000
```

There's one `.env` at the repo root. Both the frontend ([next.config.ts](frontend/next.config.ts)) and the agent ([agent.py](agents/src/agent.py)) load it directly, so they share the same credentials and the same `AGENT_NAME` (the frontend dispatches the agent by that name). `.env.example` is the committed template.

## Scripts

| Command                                       | What it does                                                       |
| --------------------------------------------- | ------------------------------------------------------------------ |
| `./scripts/setup.sh`                          | First-time setup (safe to re-run)                                  |
| `./scripts/dev.sh`                            | Agent + frontend together, prefixed logs, Ctrl-C stops both        |
| `./scripts/agent.sh [dev\|console\|start]`    | Agent only. `console` lets you talk to it in the terminal, no UI   |
| `./scripts/agent.sh download-files`           | Re-download the agent's model files                                |
| `./scripts/frontend.sh [dev\|build\|start]`   | Frontend only (any `pnpm` script works)                            |
| `./scripts/check.sh [--fix]`                  | Ruff + ESLint + Prettier, same as CI                               |

## More detail

- Agent: [agents/README.md](agents/README.md); edit [agents/src/agent.py](agents/src/agent.py) to change models, prompt, tools, or add an avatar.
- Frontend: [frontend/README.md](frontend/README.md).
