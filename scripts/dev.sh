#!/usr/bin/env bash
# Run the Python agent and the Next.js frontend together. Ctrl-C stops both.
# Usage: ./scripts/dev.sh
source "$(dirname "$0")/_common.sh"

check_env
resolve_pnpm
[ -d "$AGENTS_DIR/.venv" ]          || die "Agent deps missing. Run ./scripts/setup.sh first."
[ -d "$FRONTEND_DIR/node_modules" ] || die "Frontend deps missing. Run ./scripts/setup.sh first."

PIDS=""
kill_tree() {
  local child
  for child in $(pgrep -P "$1" 2>/dev/null); do kill_tree "$child"; done
  kill -TERM "$1" 2>/dev/null || true
}
cleanup() {
  trap - INT TERM EXIT
  echo
  info "Stopping..."
  local child
  for child in $(pgrep -P $$ 2>/dev/null); do kill_tree "$child"; done
  wait 2>/dev/null || true
}
trap "cleanup; exit 130" INT
trap "cleanup; exit 143" TERM
trap cleanup EXIT

info "Starting agent '$(env_value AGENT_NAME)' and frontend (http://localhost:${PORT:-3000})"

( cd "$AGENTS_DIR" && PYTHONUNBUFFERED=1 exec uv run python src/agent.py dev ) 2>&1 \
  | prefix "${C_MAGENTA}[agent]${C_RESET}" &
PIDS="$PIDS $!"

( cd "$FRONTEND_DIR" && exec "${PNPM[@]}" dev ) 2>&1 \
  | prefix "${C_BLUE}[web]  ${C_RESET}" &
PIDS="$PIDS $!"

# bash 3.2 has no `wait -n`: poll so that if either process exits, we stop both.
while :; do
  for pid in $PIDS; do
    kill -0 "$pid" 2>/dev/null || { warn "A process exited; shutting down."; exit 1; }
  done
  sleep 1
done
