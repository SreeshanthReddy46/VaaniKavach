"""Saaras v4 speech-to-text client wrapper."""

import logging
from pathlib import Path
from typing import Any

from app.config import STT_MODEL, get_client

logger = logging.getLogger(__name__)

DEFAULT_KEYTERMS: list[str] = [
    "order",
    "cancel",
    "refund",
    "delivery",
    "status",
    "dispatched",
    "OTP",
    "PIN",
    "101",
    "102",
    "999",
]


def transcribe_detailed(
    path: str | Path,
    mode: str = "transcribe",
    keyterms: list[str] | None = None,
) -> dict[str, Any]:
    """Transcribe an audio file with Saaras v4 and return transcript + metadata.

    Supports modes: ``transcribe``, ``translate``, ``verbatim``, ``translit``, ``codemix``.
    ``keyterms`` prompting biases recognition toward domain terms (Saaras v4 only, max 50).
    """
    audio_path = Path(path)
    client = get_client()
    kwargs: dict[str, Any] = {
        "model": STT_MODEL,
        "mode": mode,
    }
    terms = DEFAULT_KEYTERMS if keyterms is None else keyterms
    if terms and STT_MODEL == "saaras:v4":
        kwargs["keyterms"] = terms[:50]

    with audio_path.open("rb") as audio_file:
        result = client.speech_to_text.transcribe(file=audio_file, **kwargs)

    request_id = getattr(result, "request_id", None)
    if request_id:
        logger.info("Saaras STT completed (request_id=%s, mode=%s)", request_id, mode)

    return {
        "transcript": result.transcript,
        "language_code": getattr(result, "language_code", None),
        "language_probability": getattr(result, "language_probability", None),
        "request_id": request_id,
    }


def transcribe(
    path: str | Path,
    mode: str = "transcribe",
    keyterms: list[str] | None = None,
) -> str:
    """Transcribe an audio file with Saaras v4 and return only the transcript text."""
    return str(transcribe_detailed(path, mode=mode, keyterms=keyterms)["transcript"])
