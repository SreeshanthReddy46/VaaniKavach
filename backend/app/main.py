"""VaaniKavach Day 1 FastAPI application."""

import logging

from fastapi import FastAPI, HTTPException, Query
from sarvamai.core.api_error import ApiError

from app.config import AUDIO_OUTPUT_PATH, STT_MODEL, TTS_MODEL
from app.sarvam.stt import transcribe
from app.sarvam.tts import speak

logger = logging.getLogger(__name__)

app = FastAPI(
    title="VaaniKavach",
    description="Mock exam for voice bots — Day 1 speech round-trip API (Bulbul + Saaras).",
    version="0.1.0",
)


@app.get("/health")
def health() -> dict[str, str]:
    """Basic readiness check without exposing any secrets."""
    return {
        "status": "ok",
        "tts_model": TTS_MODEL,
        "stt_model": STT_MODEL,
    }


@app.post("/api/roundtrip")
def roundtrip(
    text: str = Query(..., min_length=1, max_length=300),
    lang: str = Query("te-IN", pattern=r"^[a-z]{2}-[A-Z]{2}$"),
) -> dict[str, str]:
    """Convert text to speech (Bulbul), then transcribe it back to text (Saaras)."""
    if not text.strip():
        raise HTTPException(status_code=422, detail="text must not be blank.")

    try:
        audio_path = speak(text, AUDIO_OUTPUT_PATH, lang=lang)
        heard = transcribe(audio_path)
    except RuntimeError as exc:
        logger.error("Configuration error: %s", exc)
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    except ApiError as exc:
        status = exc.status_code or 502
        logger.error("Sarvam API error (status=%s)", status)
        if status in (401, 403):
            detail = "Sarvam API authentication failed. Check SARVAM_API_KEY in .env."
        elif status == 402:
            detail = "Sarvam API credits exhausted."
        elif status == 429:
            detail = "Sarvam API rate limit reached. Wait a moment and retry."
        elif status in (400, 422):
            detail = "Sarvam API rejected the request. Check TTS_MODEL/STT_MODEL IDs in .env."
        else:
            detail = f"Sarvam API error (HTTP {status})."
        raise HTTPException(status_code=status, detail=detail) from exc

    return {"sent": text, "heard": heard}
