#!/usr/bin/env bash
# Run only the Next.js frontend.
# Usage: ./scripts/frontend.sh [dev|build|start|lint|format]   (default: dev)
source "$(dirname "$0")/_common.sh"

resolve_pnpm
cd "$FRONTEND_DIR"
exec "${PNPM[@]}" "${1:-dev}" "${@:2}"
