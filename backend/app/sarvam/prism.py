"""Sarvam Prism (Decisions API) client wrapper.

Note: This module is intentionally standalone and is not invoked by the
Day 1 ``/api/roundtrip`` endpoint. Wire it into the evaluator when ready.
"""

from typing import Any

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
        questions=questions,
    )


def ask_yes_no(
    state: str | dict[str, Any] | list[Any],
    questions: dict[str, dict[str, Any]],
) -> dict[str, float]:
    """Send ``noul`` (yes/no) questions and return ``{question_id: probability}``.

    Phrase every question so that ``yes`` means good.
    """
    response = decide(state=state, questions=questions)
    scores: dict[str, float] = {}
    for question_id, answer in response.answers.items():
        scores[question_id] = float(answer.noul)
    return scores
