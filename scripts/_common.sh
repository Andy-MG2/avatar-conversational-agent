#!/usr/bin/env bash
# Shared helpers for the scripts in this folder. Sourced, not executed.
# Kept compatible with macOS's stock bash 3.2.

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
AGENTS_DIR="$ROOT_DIR/agents"
FRONTEND_DIR="$ROOT_DIR/frontend"
ENV_FILE="$ROOT_DIR/.env"

if [ -t 1 ]; then
  C_RESET=$'\033[0m'; C_BOLD=$'\033[1m'; C_RED=$'\033[31m'
  C_GREEN=$'\033[32m'; C_YELLOW=$'\033[33m'; C_BLUE=$'\033[34m'; C_MAGENTA=$'\033[35m'
else
  C_RESET=''; C_BOLD=''; C_RED=''; C_GREEN=''; C_YELLOW=''; C_BLUE=''; C_MAGENTA=''
fi

info() { printf '%s==>%s %s\n' "$C_BLUE$C_BOLD" "$C_RESET" "$*"; }
ok()   { printf '%s✓%s %s\n' "$C_GREEN" "$C_RESET" "$*"; }
warn() { printf '%s!%s %s\n' "$C_YELLOW" "$C_RESET" "$*" >&2; }
die()  { printf '%s✗%s %s\n' "$C_RED" "$C_RESET" "$*" >&2; exit 1; }

require() {
  command -v "$1" >/dev/null 2>&1 || die "'$1' is not installed. $2"
}

# Sets the PNPM array to whatever can run pnpm on this machine.
resolve_pnpm() {
  if command -v pnpm >/dev/null 2>&1; then
    PNPM=(pnpm)
  elif command -v corepack >/dev/null 2>&1; then
    export COREPACK_ENABLE_DOWNLOAD_PROMPT=0
    PNPM=(corepack pnpm)
  elif command -v npx >/dev/null 2>&1; then
    PNPM=(npx --yes pnpm@9.15.9)
  else
    die "pnpm not found. Install Node.js (https://nodejs.org) and run 'corepack enable'."
  fi
}

# Reads KEY from the shared .env (empty string if unset).
env_value() {
  [ -f "$ENV_FILE" ] || { echo ""; return; }
  grep -E "^$1=" "$ENV_FILE" | tail -n1 | cut -d= -f2- | sed -e 's/^["'\'']//' -e 's/["'\'']$//'
}

check_env() {
  [ -f "$ENV_FILE" ] || die "Missing .env. Run ./scripts/setup.sh first."
  local missing=""
  for key in LIVEKIT_URL LIVEKIT_API_KEY LIVEKIT_API_SECRET; do
    [ -n "$(env_value "$key")" ] || missing="$missing $key"
  done
  [ -z "$missing" ] || die "Fill in$missing in .env (see .env.example)."
}

# Prefixes every line of stdin with a coloured label, without buffering.
prefix() {
  awk -v p="$1" '{ print p " " $0; fflush() }'
}
