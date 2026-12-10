#!/usr/bin/env bash
# Median / p95 latency per pipeline stage from agents/metrics/turns.jsonl.
# Usage: ./scripts/latency-report.sh [--last N]
source "$(dirname "$0")/_common.sh"
cd "$AGENTS_DIR"
exec uv run python latency_report.py "$@"
