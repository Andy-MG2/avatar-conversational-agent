#!/usr/bin/env bash
# Lint + format checks for both projects (what CI runs).
# Usage: ./scripts/check.sh [--fix]
source "$(dirname "$0")/_common.sh"

resolve_pnpm
fix="${1:-}"

info "agents: ruff"
cd "$AGENTS_DIR"
if [ "$fix" = "--fix" ]; then
  uv run ruff check --fix . && uv run ruff format .
else
  uv run ruff check . && uv run ruff format --check .
fi

info "frontend: eslint + prettier"
cd "$FRONTEND_DIR"
"${PNPM[@]}" lint
if [ "$fix" = "--fix" ]; then "${PNPM[@]}" format; else "${PNPM[@]}" format:check; fi

ok "All checks passed."
