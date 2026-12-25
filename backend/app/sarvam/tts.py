"""Bulbul text-to-speech client wrapper."""

from pathlib import Path

from sarvamai.play import save

from app.config import TTS_MODEL, get_client


def speak(text: str, path: str | Path, lang: str = "te-IN") -> Path:
    """Synthesize speech with Bulbul and save it to ``path``.

    Uses ``language_code`` as required by ``sarvamai>=0.1.52``.
    """
    output_path = Path(path)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    client = get_client()
    audio = client.text_to_speech.convert(
        text=text,
        language_code=lang,
        model=TTS_MODEL,
    )
    save(audio, str(output_path))
    return output_path
