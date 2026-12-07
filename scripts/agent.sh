#!/usr/bin/env bash
# Run only the Python agent.
# Usage: ./scripts/agent.sh [dev|console|start|download-files]   (default: dev)
#   dev            connect to LiveKit, hot-reload on file changes
#   console        talk to the agent in this terminal with your mic (no frontend needed)
#   start          production mode
source "$(dirname "$0")/_common.sh"

mode="${1:-dev}"; shift || true
cd "$AGENTS_DIR"
if [ "$mode" = "download-files" ]; then
  exec uv run -m livekit.agents download-files
fi
check_env
exec uv run python src/agent.py "$mode" "$@"
