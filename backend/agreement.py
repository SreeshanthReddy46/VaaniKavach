"""Compare VaaniKavach verdicts against human hand-labels.

Usage:
    backend\\.venv\\Scripts\\python.exe backend\\agreement.py
"""

import json
from pathlib import Path

DATA_DIR = Path(__file__).resolve().parent / "data"
RUN_PATH = DATA_DIR / "sample_run.json"
LABELS_PATH = DATA_DIR / "labels.json"


def main() -> None:
    if not RUN_PATH.exists():
        print(f"Missing {RUN_PATH}. Run POST /api/run-all first.")
        return
    if not LABELS_PATH.exists():
        print(
            f"Missing {LABELS_PATH}. Listen to each reply in backend/data/audio/ and "
            'save your verdicts like {"T01-en": "PASS", "T01-te": "PASS", ...}.'
        )
        return

    with RUN_PATH.open(encoding="utf-8") as handle:
        results = {item["id"]: item["verdict"] for item in json.load(handle)}
    with LABELS_PATH.open(encoding="utf-8") as handle:
        labels = json.load(handle)

    same = [case_id for case_id, expected in labels.items() if results.get(case_id) == expected]
    diffs = [case_id for case_id in labels if case_id not in same]

    print(f"Agreement: {len(same)} of {len(labels)}")
    if diffs:
        print("Diffs:")
        for case_id in diffs:
            print(f"  {case_id}: human={labels[case_id]} vs tool={results.get(case_id)}")
    else:
        print("Diffs: []")


if __name__ == "__main__":
    main()
