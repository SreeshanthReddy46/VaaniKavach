"""Saaras speech-to-text client wrapper."""

from pathlib import Path

from app.config import STT_MODEL, get_client


def transcribe(path: str | Path, mode: str = "transcribe") -> str:
    """Transcribe an audio file with Saaras and return the transcript text."""
    audio_path = Path(path)
    client = get_client()
    with audio_path.open("rb") as audio_file:
        result = client.speech_to_text.transcribe(
            file=audio_file,
            model=STT_MODEL,
            mode=mode,
        )
    return result.transcript
