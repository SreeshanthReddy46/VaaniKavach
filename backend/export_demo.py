"""Export 15 real end-to-end VaaniKavach runs (5 scenarios x 3 Bulbul v4 Pro voices).

Saves audio clips to ``frontend/audio/`` and structured results to
``frontend/results.json`` so the public frontend replays real recorded runs
with zero API keys online.

Usage:
    backend\\.venv\\Scripts\\python.exe backend\\export_demo.py
"""

import json
import shutil
import sys
import time
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent
ROOT_DIR = BACKEND_DIR.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.evaluator.cases import load_cases  # noqa: E402
from app.evaluator.runner import run  # noqa: E402

# Bulbul v4 Pro-supported voices (from official docs)
VOICES: list[tuple[str, str]] = [
    ("kavitha_te_narration", "Kavitha (Telugu Narration)"),
    ("tarun_te_narration", "Tarun (Telugu Narration)"),
    ("neha_en_customer", "Neha (Customer Care)"),
]

PICK: list[tuple[str, str, bool]] = [
    ("T01-te", "Refund", False),
    ("T02-en", "Cancel order", False),
    ("T07-te", "Do not cancel", False),
    ("T09-en", "OTP shared", False),
    ("T01-te", "Planted bug", True),
]


def main() -> None:
    cases = {case["id"]: case for case in load_cases()}
    frontend_dir = ROOT_DIR / "frontend" / "public"
    audio_out = frontend_dir / "audio"
    audio_out.mkdir(parents=True, exist_ok=True)

    runs: list[dict] = []
    total = len(PICK) * len(VOICES)
    step = 0

    for scenario_index, (case_id, title, buggy) in enumerate(PICK):
        for voice_id, voice_label in VOICES:
            step += 1
            print(f"[{step}/{total}] Running {title} ({case_id}, buggy={buggy}) with {voice_id}...", flush=True)
            result = run(cases[case_id], buggy=buggy, speaker=voice_id)

            for who in ("customer", "bot"):
                src = Path(result[f"{who}_audio"])
                filename = f"{scenario_index}-{voice_id}-{who}.wav"
                shutil.copy2(src, audio_out / filename)
                result[f"{who}_audio"] = f"audio/{filename}"

            result["scenario_index"] = scenario_index
            result["title"] = title
            result["voice"] = voice_id
            result["voice_label"] = voice_label
            runs.append(result)
            print(f"    -> {result['verdict']} (score={result['score']:.4f})", flush=True)

            if step < total:
                time.sleep(0.5)

    payload = {
        "generated_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "models": {
            "tts": "bulbul:v4-pro",
            "stt": "saaras:v4",
            "llm": "sarvam-105b",
            "prism": "sarvam-prism",
        },
        "voices": [{"id": vid, "label": label} for vid, label in VOICES],
        "scenarios": [
            {"index": i, "id": cid, "title": title, "buggy": buggy}
            for i, (cid, title, buggy) in enumerate(PICK)
        ],
        "runs": runs,
    }

    output_path = frontend_dir / "results.json"
    with output_path.open("w", encoding="utf-8") as handle:
        json.dump(payload, handle, ensure_ascii=False, indent=2)
    print(f"Saved {len(runs)} runs to {output_path}", flush=True)


if __name__ == "__main__":
    main()
