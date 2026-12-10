"""Summarise agents/metrics/turns.jsonl: median and p95 per stage, grouped by config.

Usage: uv run python latency_report.py [--last N] [--file PATH]
"""

import argparse
import json
import statistics
from collections import defaultdict
from pathlib import Path

DEFAULT_FILE = Path(__file__).resolve().parent / "metrics" / "turns.jsonl"
STAGES = [
    ("reply_latency", "Reply (NFR1a <=1.5s)"),
    ("end_of_turn_delay", "End-of-turn wait"),
    ("transcription_delay", "STT final transcript"),
    ("llm_ttft", "LLM TTFT (NFR1b <=0.5s)"),
    ("llm_ttfs", "LLM first sentence"),
    ("tts_ttfb", "TTS first audio"),
    ("playback_latency", "Avatar playback"),
]


def p95(values: list[float]) -> float:
    if len(values) == 1:
        return values[0]
    return statistics.quantiles(values, n=20, method="inclusive")[18]


def fmt_ms(seconds: float) -> str:
    return f"{seconds * 1000:7.0f} ms"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--file", type=Path, default=DEFAULT_FILE)
    parser.add_argument("--last", type=int, default=0, help="only the last N turns")
    args = parser.parse_args()

    if not args.file.exists():
        raise SystemExit(
            f"No measurements yet: {args.file} does not exist. Talk to the agent first."
        )
    rows = [
        json.loads(line) for line in args.file.read_text().splitlines() if line.strip()
    ]
    for row in rows:
        # Older rows added the avatar playback delay on top of e2e_latency, which
        # already includes it. Recompute so all rows use the same definition.
        if row.get("e2e_latency") is not None:
            row["reply_latency"] = row["e2e_latency"]
    if args.last:
        rows = rows[-args.last :]

    # Cut-offs logged before a session's first real turn happened during the greeting
    # (older data, before the agent ignored that period), so they don't count.
    first_turn_ts: dict[str, float] = {}
    for row in rows:
        if row.get("event", "turn") == "turn":
            first_turn_ts[row["room"]] = min(
                row["ts"], first_turn_ts.get(row["room"], row["ts"])
            )

    groups: dict[str, list[dict]] = defaultdict(list)
    for row in rows:
        groups[json.dumps(row["config"], sort_keys=True)].append(row)

    for key, rows_for_cfg in groups.items():
        cfg = json.loads(key)
        turns = [r for r in rows_for_cfg if r.get("event", "turn") == "turn"]
        cutoffs = sum(
            1
            for r in rows_for_cfg
            if r.get("event") == "early_cutoff"
            and r["ts"] > first_turn_ts.get(r["room"], float("inf"))
        )
        print("\n" + "=" * 72)
        print(
            f"stt={cfg['stt']}  llm={cfg['llm']}  tts={cfg['tts']}  "
            f"voice={cfg.get('voice', 'not recorded')}\n"
            f"silence={cfg['eot_min_delay']}s  turn_detector={cfg['turn_detector']}  "
            f"preemptive={cfg['preemptive']}  avatar={cfg['avatar']}"
        )
        interrupted = sum(1 for t in turns if t.get("interrupted"))
        print(
            f"turns={len(turns)}  agent cut you off={cutoffs}  "
            f"replies interrupted by you={interrupted}"
        )
        print(f"{'stage':<26}{'median':>11}{'p95':>11}{'n':>5}")
        for field, label in STAGES:
            values = [t[field] for t in turns if t.get(field) is not None]
            if not values:
                continue
            print(
                f"{label:<26}{fmt_ms(statistics.median(values)):>11}{fmt_ms(p95(values)):>11}{len(values):>5}"
            )
        if len(turns) < 20:
            print(f"(note: {len(turns)} turns; the design calls for 20)")


if __name__ == "__main__":
    main()
