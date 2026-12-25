"""VaaniKavach Day 1 FastAPI application."""

import logging

from fastapi import FastAPI, HTTPException, Query
from sarvamai.core.api_error import ApiError

from app.config import AUDIO_OUTPUT_PATH, PRISM_MODEL, STT_MODEL, TTS_MODEL
from app.sarvam.prism import check
from app.sarvam.stt import transcribe
from app.sarvam.tts import speak

logger = logging.getLogger(__name__)

app = FastAPI(
    title="VaaniKavach",
    description=(
        "Mock exam for voice bots — Day 1 speech round trip (Bulbul v4 Pro + Saaras v4) "
        "and policy reply check (Sarvam Prism)."
    ),
    version="0.1.0",
)


def _raise_for_sarvam_error(exc: ApiError) -> None:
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


@app.get("/health")
def health() -> dict[str, str]:
    """Basic readiness check without exposing any secrets."""
    return {
        "status": "ok",
        "tts_model": TTS_MODEL,
        "stt_model": STT_MODEL,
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
