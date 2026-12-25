"""Bulbul text-to-speech client wrapper (supports Bulbul v4 Pro)."""

import logging
from pathlib import Path

from sarvamai.play import save

from app.config import TTS_MODEL, get_client, get_default_speaker

logger = logging.getLogger(__name__)


def speak(
    text: str,
    path: str | Path,
    lang: str = "te-IN",
    speaker: str | None = None,
) -> Path:
    """Synthesize speech with Bulbul and save it to ``path``.

    Always passes ``language_code`` and ``speaker`` as recommended for ``bulbul:v4-pro``.
    Logs ``warnings`` and ``request_id`` if returned by the API.
    """
    output_path = Path(path)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    selected_speaker = speaker or get_default_speaker(lang)

    client = get_client()
    audio = client.text_to_speech.convert(
        text=text,
        language_code=lang,
        model=TTS_MODEL,
        speaker=selected_speaker,
    )

    warnings = getattr(audio, "warnings", None)
    request_id = getattr(audio, "request_id", None)
    if warnings:
        logger.warning("Bulbul TTS warnings (request_id=%s): %s", request_id, warnings)
    elif request_id:
        logger.info("Bulbul TTS completed (request_id=%s)", request_id)

    save(audio, str(output_path))
    return output_path
