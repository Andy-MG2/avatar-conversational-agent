# Latency test results: round 1

**Date:** 2026-12-09. **Setup:** voice only (no avatar), 8 short questions per run.
**Raw data:** [`agents/metrics/turns.jsonl`](../agents/metrics/turns.jsonl). Rerun the numbers with `./scripts/latency-report.sh`.

## Targets

- **Reply time ≤ 1.5 s** (NFR1a): from the user stopping speaking to the agent starting its answer.
- **LLM first word ≤ 0.5 s** (NFR1b): how long the language model takes to start its reply.

## Runs

| Run | Change | Reply time (median) | LLM first word (median) | Cut-offs | Interruptions |
| --- | --- | --- | --- | --- | --- |
| A | Baseline: 0.55 s silence wait, turn detector on | **1.15 s** ✅ | 0.56 s ❌ | 0 | 0 |
| B | Shorter 0.3 s silence wait | 1.54 s ❌ | 0.90 s ❌ | 0 | 0 |
| C | Turn detector off | 1.40 s ✅ | 0.66 s ❌ | 0 | 1 (on purpose) |

## What it shows

1. **The reply-time target is met** in the baseline (1.15 s).
2. **The LLM is the slowest part.** Reply time follows the LLM's speed, not the silence wait.
3. **A shorter silence wait didn't help.** It saved about 0.2 s of waiting, but the LLM was slower in that run, so replies were slower overall.
4. **The agent never cut the user off,** and when the user interrupted, it stopped talking.

## Next steps

- Try a faster LLM to meet the 0.5 s target (change `LLM_MODEL` in `.env`).
- Keep the 0.55 s silence wait and the turn detector on.
- Repeat with the avatar on, over 20 turns.

*Note: 8 turns per run is a small sample, so treat these numbers as indicative.*
