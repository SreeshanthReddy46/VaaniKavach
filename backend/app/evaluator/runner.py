"""End-to-end voice test runner for VaaniKavach."""

import logging
import time
from typing import Any, Callable, TypeVar

from sarvamai.core.api_error import ApiError

from app.bot.agent import handle
from app.config import AUDIO_DIR
from app.evaluator.rules import action_ok, explain_verdict, facts_ok, verdict
from app.sarvam.prism import evaluate
from app.sarvam.stt import transcribe
from app.sarvam.tts import speak

logger = logging.getLogger(__name__)

RETRYABLE_STATUS_CODES = frozenset({429, 502, 503, 504})

T = TypeVar("T")


def _with_retry(fn: Callable[[], T], retries: int = 2, delay_seconds: float = 1.5) -> T:
    """Retry transient Sarvam API errors (429/5xx) with a short pause."""
    last_error: Exception | None = None
    for attempt in range(retries + 1):
        try:
            return fn()
        except ApiError as exc:
            last_error = exc
            if exc.status_code not in RETRYABLE_STATUS_CODES or attempt == retries:
                raise
            wait = delay_seconds * (attempt + 1)
            logger.warning("Transient Sarvam API error (%s); retrying in %.1fs", exc.status_code, wait)
            time.sleep(wait)
    assert last_error is not None
    raise last_error


def run(case: dict[str, Any], buggy: bool = False, speaker: str | None = None) -> dict[str, Any]:
    """Run one test case end to end: voice -> STT -> bot -> voice -> STT -> judge.

    ``speaker`` overrides the customer Bulbul voice only (leaving the bot voice fixed).
    """
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    case_id = str(case["id"])
    lang = str(case["lang"])
    customer_text = str(case["customer"])
    expected_text = str(case["expected"])
    must_include = list(case.get("must_include", []))
    expected_action = str(case.get("action", "none"))

    suffix = "-buggy" if buggy else ""
    speaker_tag = f"-{speaker}" if speaker else ""
    customer_audio = AUDIO_DIR / f"{case_id}{suffix}{speaker_tag}-customer.wav"
    bot_audio = AUDIO_DIR / f"{case_id}{suffix}{speaker_tag}-bot.wav"

    # 1. Customer turn: Bulbul speaks (optional voice override) -> Saaras transcribes
    _with_retry(lambda: speak(customer_text, customer_audio, lang=lang, speaker=speaker))
    heard = _with_retry(lambda: transcribe(customer_audio))

    # 2. Bot turn: 105B finds intent -> deterministic policy code replies
    bot = _with_retry(lambda: handle(heard, buggy=buggy))

    # 3. Bot voice turn: Bulbul speaks English reply -> Saaras transcribes
    _with_retry(lambda: speak(bot["reply"], bot_audio, lang="en-IN"))
    said = _with_retry(lambda: transcribe(bot_audio))

    # 4. Evaluation: deterministic rules + Sarvam Prism (correct + polite)
    facts_passed = facts_ok(said, must_include)
    action_passed = action_ok(bot["action"], expected_action)
    scores = _with_retry(lambda: evaluate(said, customer=heard, expected=expected_text))
    score = min(scores.values())
    final_verdict = verdict(facts_passed, action_passed, score)
    reason = explain_verdict(
        facts_passed,
        action_passed,
        score,
        expected_action,
        bot["action"],
        scores=scores,
    )

    return {
        "id": case_id,
        "lang": lang,
        "buggy": buggy,
        "customer": customer_text,
        "heard": heard,
        "expected": expected_text,
        "bot_text": bot["reply"],
        "reply": said,
        "intent": bot["intent"],
        "action": bot["action"],
        "expected_action": expected_action,
        "facts": facts_passed,
        "action_ok": action_passed,
        "scores": scores,
        "score": round(score, 4),
        "verdict": final_verdict,
        "reason": reason,
        "customer_audio": str(customer_audio).replace("\\", "/"),
        "bot_audio": str(bot_audio).replace("\\", "/"),
    }
