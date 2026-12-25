"""Application configuration and lazy Sarvam AI client factory."""

import os
from functools import lru_cache
from pathlib import Path

from dotenv import load_dotenv
from sarvamai import SarvamAI

ROOT_DIR = Path(__file__).resolve().parents[2]
load_dotenv(ROOT_DIR / ".env")

TTS_MODEL: str = os.getenv("TTS_MODEL", "bulbul:v3").strip() or "bulbul:v3"
STT_MODEL: str = os.getenv("STT_MODEL", "saaras:v4").strip() or "saaras:v4"
AUDIO_OUTPUT_PATH: str = os.getenv("AUDIO_OUTPUT_PATH", "roundtrip.wav").strip() or "roundtrip.wav"


def get_api_key() -> str:
    """Return the configured Sarvam API key or raise a clear error."""
    # Re-read .env if the key was added/restored after startup? Keep env check explicit.
    api_key = os.getenv("SARVAM_API_KEY", "").strip()
    if not api_key:
        raise RuntimeError(
            "SARVAM_API_KEY is missing. Copy .env.example to .env at the repo root and set your key."
        )
    return api_key


@lru_cache(maxsize=1)
def _build_client(api_key: str) -> SarvamAI:
    return SarvamAI(api_subscription_key=api_key)


def get_client() -> SarvamAI:
    """Return a cached SarvamAI client using the current SARVAM_API_KEY."""
    return _build_client(get_api_key())
