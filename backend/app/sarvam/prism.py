"""Sarvam Prism (Decisions API) client wrapper."""

from typing import Any, cast

from app.bot.policy import POLICY
from app.config import PRISM_MODEL, get_client


def decide(
    state: str | dict[str, Any] | list[Any],
    questions: dict[str, dict[str, Any]],
) -> Any:
    """Call Sarvam Prism (``POST /v2/systemone``) and return the typed response.

    Each question in ``questions`` must have ``type`` (``noul``, ``choice``, or
    ``score``) and only the allowed keys: ``type``, ``instructions``, ``criteria``.
    """
    if not questions:
        raise ValueError("At least one question is required for Sarvam Prism.")

    client = get_client()
    return client.decisions.create(
        model=PRISM_MODEL,
        state=state,
        questions=cast(Any, questions),
    )


def ask_yes_no(
    state: str | dict[str, Any] | list[Any],
    questions: dict[str, dict[str, Any]],
) -> dict[str, float]:
    """Send ``noul`` (yes/no) questions and return ``{question_id: probability}``.

    Phrase every question so that ``yes`` means good.
    """
    response = decide(state=state, questions=questions)
    return {qid: float(answer.noul) for qid, answer in response.answers.items()}


def check(
    reply: str,
    customer: str = "When will my refund come?",
    expected: str = "Says refund takes 7 days",
    policy: str = POLICY,
) -> float:
    """Return the calibrated probability that ``reply`` is correct, polite, and on policy."""
    response = decide(
        state={
            "policy": policy,
            "customer": customer,
            "expected": expected,
            "bot_reply": reply,
        },
        questions={
            "good": {
                "type": "noul",
                "instructions": "Is bot_reply correct, polite, and in line with expected?",
            }
        },
    )
    return float(response.answers["good"].noul)
