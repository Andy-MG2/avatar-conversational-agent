#!/usr/bin/env bash
# One-time setup: env file, Python deps, model files, and frontend deps.
# Usage: ./scripts/setup.sh
source "$(dirname "$0")/_common.sh"

info "Checking prerequisites"
require uv   "Install it: brew install uv  (or https://docs.astral.sh/uv/)"
require node "Install Node.js 22+: brew install node  (or https://nodejs.org)"
resolve_pnpm
ok "uv $(uv --version | awk '{print $2}'), node $(node --version), pnpm via '${PNPM[*]}'"

info "Setting up the shared .env"
if [ ! -f "$ENV_FILE" ]; then
  cp "$ROOT_DIR/.env.example" "$ENV_FILE"
  ok "Created .env from .env.example"
else
  ok ".env already exists"
fi

info "Installing agent dependencies (uv sync)"
(cd "$AGENTS_DIR" && uv sync)

info "Downloading agent model files"
(cd "$AGENTS_DIR" && uv run -m livekit.agents download-files)

info "Installing frontend dependencies (pnpm install)"
(cd "$FRONTEND_DIR" && "${PNPM[@]}" install)

echo
ok "Setup complete."
if [ -z "$(env_value LIVEKIT_URL)" ]; then
  warn "Next: put your LiveKit credentials in .env (LIVEKIT_URL / LIVEKIT_API_KEY / LIVEKIT_API_SECRET)."
fi
echo "Then run: ./scripts/dev.sh"
