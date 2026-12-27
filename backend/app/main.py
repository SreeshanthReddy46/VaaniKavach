"""VaaniKavach FastAPI application (Day 1–3, hardened)."""

import json
import logging
import os
import secrets
import time
import uuid
from collections import deque
from threading import Lock
from typing import Any, Literal, NoReturn

from fastapi import Depends, FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sarvamai.core.api_error import ApiError

from app.config import (
    ALLOWED_ORIGINS,
    AUDIO_DIR,
    LLM_MODEL,
    PRISM_MODEL,
    STT_MODEL,
    TTS_MODEL,
    WRITABLE_DATA_DIR,
)
from app.evaluator.cases import load_cases
from app.evaluator.runner import run as run_case
from app.sarvam.prism import check
from app.sarvam.stt import transcribe
from app.sarvam.tts import speak

logger = logging.getLogger(__name__)

AllowedLang = Literal["te-IN", "en-IN", "hi-IN"]

_RATE_LOCK = Lock()
_REQUEST_TIMES: deque[float] = deque()

app = FastAPI(
    title="VaaniKavach",
    description=(
        "Mock exam for voice bots — speech round trip (Bulbul v4 Pro + Saaras v4), "
        "10-scenario demo delivery bot (Sarvam 105B), and calibrated fact/action/tone "
        "evaluation (Sarvam Prism)."
    ),
    version="0.3.1",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


def guard(x_app_token: str = Header(default="")) -> None:
    """Require a valid ``X-App-Token`` header matching ``APP_TOKEN`` in the environment."""
    token = os.getenv("APP_TOKEN", "")
    if not token or not secrets.compare_digest(x_app_token.encode(), token.encode()):
        raise HTTPException(status_code=401, detail="Not allowed")


def rate_limit() -> None:
    """Enforce a simple sliding-window rate limit on POST endpoints."""
    limit = max(1, int(os.getenv("RATE_LIMIT_PER_MINUTE", "20")))
    now = time.monotonic()
    cutoff = now - 60.0
    with _RATE_LOCK:
        while _REQUEST_TIMES and _REQUEST_TIMES[0] < cutoff:
            _REQUEST_TIMES.popleft()
        if len(_REQUEST_TIMES) >= limit:
            raise HTTPException(status_code=429, detail="Rate limit exceeded. Wait a minute and retry.")
        _REQUEST_TIMES.append(now)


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


@app.get("/")
def root() -> dict[str, str]:
    """Welcome endpoint so the live backend URL returns 200 instead of 404."""
    return {
        "service": "VaaniKavach API",
        "status": "ok",
        "health": "/health",
        "docs": "/docs",
    }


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


@app.post("/api/roundtrip", dependencies=[Depends(guard), Depends(rate_limit)])
def roundtrip(
    text: str = Query(..., min_length=1, max_length=300),
    lang: AllowedLang = Query("te-IN"),
) -> dict[str, str]:
    """Convert text to speech (Bulbul v4 Pro), then transcribe it back to text (Saaras v4)."""
    if not text.strip():
        raise HTTPException(status_code=422, detail="text must not be blank.")

    audio_target = AUDIO_DIR / f"roundtrip-{uuid.uuid4().hex[:12]}.wav"
    try:
        audio_path = speak(text, audio_target, lang=lang)
        heard = transcribe(audio_path)
    except RuntimeError as exc:
        logger.error("Configuration error: %s", exc)
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except ApiError as exc:
        _raise_for_sarvam_error(exc)

    return {"sent": text, "heard": heard, "audio": f"backend/data/audio/{audio_target.name}"}


@app.post("/api/check", dependencies=[Depends(guard), Depends(rate_limit)])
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


@app.post("/api/run/{case_id}", dependencies=[Depends(guard), Depends(rate_limit)])
def run_one(case_id: str, buggy: bool = False) -> dict[str, Any]:
    """Run a single test case (T01-en .. T10-te) end to end."""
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


@app.post("/api/run-all", dependencies=[Depends(guard), Depends(rate_limit)])
def run_all(buggy: bool = False) -> list[dict[str, Any]]:
    """Run all 20 test cases and save results to JSON."""
    results: list[dict[str, Any]] = []
    for index, case in enumerate(load_cases()):
        if index > 0:
            time.sleep(0.3)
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

    WRITABLE_DATA_DIR.mkdir(parents=True, exist_ok=True)
    output_name = "buggy_run.json" if buggy else "sample_run.json"
    output_path = WRITABLE_DATA_DIR / output_name
    with output_path.open("w", encoding="utf-8") as handle:
        json.dump(results, handle, ensure_ascii=False, indent=2)
    return results
