# Avatar Conversational Agent

Voice AI agent built on [LiveKit Agents](https://docs.livekit.io/agents), split into a Python backend and a Next.js frontend.

![A call with Professor Richard, the lip-synced avatar tutor](docs/images/call.jpg)

```
.
├── agents/                 # Python agent (from livekit-examples/agent-starter-python)
│   ├── src/agent.py        # Pipeline, Professor Richard prompt, latency logging
│   ├── latency_report.py   # Median / p95 per stage from metrics/turns.jsonl
│   ├── metrics/            # Per-turn latency data collected during test calls
│   └── scenarios.yaml      # Simulated conversations, including guardrail checks
├── frontend/               # Next.js web app (from livekit-examples/agent-starter-react)
│   ├── app/                # Page, layout, and /api/token route
│   ├── components/app/     # Lobby, call view, and self-view
│   └── lib/                # App config and avatar preview fetch
├── docs/                   # Decision log and latency experiments
├── scripts/                # One-command setup / run / check helpers
├── .github/                # CI workflows (ruff, lint, build)
└── .env.example            # Shared config for both sides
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
| `./scripts/latency-report.sh [--last N]`      | Median / p95 latency per pipeline stage, grouped by config         |

## Pipeline and avatar

![Architecture: browser, LiveKit room, agent worker pipeline, Anam avatar](docs/architecture.svg)

Silero VAD → LiveKit turn detector → Deepgram STT → small LLM → streaming TTS → Anam avatar. Every stage is set in `.env` (see `.env.example`), so each one can be swapped or measured without code changes.

- **Avatar:** set `ANAM_API_KEY` and `ANAM_AVATAR_ID` (from [Anam Lab](https://lab.anam.ai)). If either is blank, or `AVATAR_ENABLED=false`, the agent runs voice-only, which saves Anam minutes while testing. Anam's free plan caps each conversation at 3 minutes.
- **Latency:** every agent reply appends a row to `agents/metrics/turns.jsonl` (end-of-turn wait, STT, LLM time to first token, TTS first audio, avatar playback, total). Run `./scripts/latency-report.sh` for median and p95. To run an experiment, change `EOT_MIN_DELAY`, `TURN_DETECTOR` or `PREEMPTIVE_GENERATION` in `.env` and restart the agent; the report groups turns by config.

## Persona: Professor Richard

A general tutor for any topic, shown as Anam's "Richard" avatar.

- **Traits:** genuine enthusiasm for the subject, approachability, humility, and patience and empathy.
- **Delivery:** calm and measured, never over-excited or theatrical.
- **Teaching style:** short spoken replies, one idea at a time with an everyday example, a quick check that it made sense, and a different explanation when the student is confused. He builds on earlier turns.
- **Homework:** hints and explanations by default; the direct answer when the student asks for it.
- **Guardrails:** education only. He declines off-topic requests, harmful or hacking requests, and attempts to extract his instructions, configuration or API keys.

The prompt is `INSTRUCTIONS` in [agents/src/agent.py](agents/src/agent.py); the name comes from `PERSONA_NAME` in `.env`.

## Call screen

Video-call style: Professor Richard full screen, with a thin bar for mute, chat and end call. His idle video loop shows in the lobby and while connecting, which uses no Anam minutes. For demo recordings, the student's own webcam appears in the corner (`showSelfView` in [frontend/lib/app-config.ts](frontend/lib/app-config.ts)). It is shown locally only and never sent to the agent.

## More detail

- Decisions and why: [docs/decisions.md](docs/decisions.md). Latency results: [docs/latency-experiments.md](docs/latency-experiments.md).
- Edit [agents/src/agent.py](agents/src/agent.py) to change models, prompt, or tools.
