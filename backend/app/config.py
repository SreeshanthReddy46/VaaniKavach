"""Application configuration and lazy Sarvam AI client factory."""

import os
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv
from sarvamai import SarvamAI

ROOT_DIR = Path(__file__).resolve().parents[2]
load_dotenv(ROOT_DIR / ".env")

IS_VERCEL: bool = bool(os.getenv("VERCEL"))
DATA_DIR: Path = ROOT_DIR / "backend" / "data"
WRITABLE_DATA_DIR: Path = Path("/tmp/vaanikavach/data") if IS_VERCEL else DATA_DIR
AUDIO_DIR: Path = Path("/tmp/vaanikavach/audio") if IS_VERCEL else DATA_DIR / "audio"
ALLOWED_ORIGINS: list[str] = [
    origin.strip()
    for origin in os.getenv(
        "ALLOWED_ORIGINS",
        "https://vaanikavach.pages.dev,http://localhost:3000",
    ).split(",")
    if origin.strip()
]

TTS_MODEL: str = os.getenv("TTS_MODEL", "bulbul:v4-pro").strip() or "bulbul:v4-pro"
TTS_SPEAKER_EN: str = os.getenv("TTS_SPEAKER_EN", "neha_en_customer").strip() or "neha_en_customer"
TTS_SPEAKER_TE: str = os.getenv("TTS_SPEAKER_TE", "kavitha_te_narration").strip() or "kavitha_te_narration"
TTS_SPEAKER_HI: str = os.getenv("TTS_SPEAKER_HI", "aparna_hi_customer").strip() or "aparna_hi_customer"
TTS_TIMEOUT_SECONDS: float = float(os.getenv("TTS_TIMEOUT_SECONDS", "90").strip() or "90")
STT_MODEL: str = os.getenv("STT_MODEL", "saaras:v4").strip() or "saaras:v4"
LLM_MODEL: str = os.getenv("LLM_MODEL", "sarvam-105b").strip() or "sarvam-105b"
PRISM_MODEL: str = os.getenv("PRISM_MODEL", "sarvam-prism").strip() or "sarvam-prism"
AUDIO_OUTPUT_PATH: str = os.getenv("AUDIO_OUTPUT_PATH", "roundtrip.wav").strip() or "roundtrip.wav"


def get_default_speaker(lang: str) -> str:
    """Return a Bulbul v4 Pro-compatible speaker voice ID for the given language code."""
    if lang.startswith("te"):
        return TTS_SPEAKER_TE
    if lang.startswith("hi"):
        return TTS_SPEAKER_HI
    return TTS_SPEAKER_EN


def get_api_key() -> str:
    """Return the configured Sarvam API key or raise a clear error."""
    api_key = os.getenv("SARVAM_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError(
            "SARVAM_API_KEY is missing. Copy .env.example to .env at the repo root and set your key."
        )
    return api_key


@lru_cache(maxsize=1)
def _build_client(api_key: str, timeout: float) -> SarvamAI:
    return SarvamAI(api_subscription_key=api_key, timeout=timeout)


def get_client() -> SarvamAI:
    """Return a cached SarvamAI client configured with the recommended timeout."""
    return _build_client(get_api_key(), TTS_TIMEOUT_SECONDS)
