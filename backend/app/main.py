"""VaaniKavach FastAPI application (Day 1 + Day 2)."""

import json
import logging
from pathlib import Path
from typing import Any, NoReturn

from fastapi import FastAPI, HTTPException, Query
from sarvamai.core.api_error import ApiError

from app.config import AUDIO_OUTPUT_PATH, LLM_MODEL, PRISM_MODEL, ROOT_DIR, STT_MODEL, TTS_MODEL
from app.evaluator.runner import run as run_case
from app.sarvam.prism import check
from app.sarvam.stt import transcribe
from app.sarvam.tts import speak

logger = logging.getLogger(__name__)

DATA_DIR = ROOT_DIR / "backend" / "data"
DAY2_CASES_PATH = DATA_DIR / "day2_cases.json"

app = FastAPI(
    title="VaaniKavach",
    description=(
        "Mock exam for voice bots — speech round trip (Bulbul v4 Pro + Saaras v4), "
        "demo delivery bot (Sarvam 105B), and calibrated evaluation (Sarvam Prism)."
    ),
    version="0.2.0",
)


def _raise_for_sarvam_error(exc: ApiError) -> NoReturn:
    """Translate a Sarvam ApiError into a safe HTTPException without leaking secrets."""
    status = exc.status_code or 502
    logger.error("Sarvam API error (status=%s)", status)
    if status in (401, 403):
        detail = "Sarvam API authentication failed. Check SARVAM_API_KEY in .env."
    elif status == 402:
        detail = "Sarvam API credits exhausted."
    elif status == 429:
        detail = "Sarvam API rate limit reached. Wait a moment and retry."
    elif status in (400, 422):
        detail = "Sarvam API rejected the request. Check model IDs in .env."
    else:
        detail = f"Sarvam API error (HTTP {status})."
    raise HTTPException(status_code=status, detail=detail) from exc


def load_cases(cases_path: Path = DAY2_CASES_PATH) -> list[dict[str, Any]]:
    """Load test cases from JSON."""
    with cases_path.open(encoding="utf-8") as handle:
        return list(json.load(handle))


@app.get("/health")
def health() -> dict[str, str]:
    """Basic readiness check without exposing any secrets."""
    return {
        "status": "ok",
        "tts_model": TTS_MODEL,
        "stt_model": STT_MODEL,
        "llm_model": LLM_MODEL,
        "prism_model": PRISM_MODEL,
    }


@app.post("/api/roundtrip")
def roundtrip(
    text: str = Query(..., min_length=1, max_length=300),
    lang: str = Query("te-IN", pattern=r"^[a-z]{2}-[A-Z]{2}$"),
) -> dict[str, str]:
    """Convert text to speech (Bulbul v4 Pro), then transcribe it back to text (Saaras v4)."""
    if not text.strip():
        raise HTTPException(status_code=422, detail="text must not be blank.")

    try:
        audio_path = speak(text, AUDIO_OUTPUT_PATH, lang=lang)
        heard = transcribe(audio_path)
    except RuntimeError as exc:
        logger.error("Configuration error: %s", exc)
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except ApiError as exc:
        _raise_for_sarvam_error(exc)

    return {"sent": text, "heard": heard}


@app.post("/api/check")
def check_reply(
    reply: str = Query(..., min_length=1, max_length=300),
) -> dict[str, float]:
    """Check whether a bot reply agrees with the refund policy using Sarvam Prism."""
    if not reply.strip():
        raise HTTPException(status_code=422, detail="reply must not be blank.")

    try:
        score = check(reply)
    except RuntimeError as exc:
        logger.error("Configuration error: %s", exc)
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except ApiError as exc:
        _raise_for_sarvam_error(exc)

    return {"score": score}


@app.post("/api/run/{case_id}")
def run_one(case_id: str, buggy: bool = False) -> dict[str, Any]:
    """Run a single Day 2 test case end to end."""
    for case in load_cases():
        if case["id"] == case_id:
            try:
                return run_case(case, buggy=buggy)
            except RuntimeError as exc:
                logger.error("Configuration error: %s", exc)
                raise HTTPException(status_code=500, detail=str(exc)) from exc
            except ApiError as exc:
                _raise_for_sarvam_error(exc)
    raise HTTPException(status_code=404, detail=f"Unknown test case: {case_id}")


@app.post("/api/run-all")
def run_all(buggy: bool = False) -> list[dict[str, Any]]:
    """Run all Day 2 test cases and save the results to JSON."""
    results: list[dict[str, Any]] = []
    for case in load_cases():
        try:
            results.append(run_case(case, buggy=buggy))
        except Exception as exc:
            logger.error("Test case %s failed with %s", case.get("id"), type(exc).__name__)
            results.append(
                {
                    "id": case.get("id"),
                    "verdict": "ERROR",
                    "error": type(exc).__name__,
                }
            )

    DATA_DIR.mkdir(parents=True, exist_ok=True)
    output_name = "buggy_run.json" if buggy else "sample_run.json"
    output_path = DATA_DIR / output_name
    with output_path.open("w", encoding="utf-8") as handle:
        json.dump(results, handle, ensure_ascii=False, indent=2)
    return results
