"""Deterministic rule checks and verdict thresholds for VaaniKavach."""

import re

PASS_THRESHOLD = 0.8
FAIL_THRESHOLD = 0.4

WORDS_TO_DIGITS: dict[str, str] = {
    "zero": "0",
    "one": "1",
    "two": "2",
    "three": "3",
    "four": "4",
    "five": "5",
    "six": "6",
    "seven": "7",
    "eight": "8",
    "nine": "9",
    "ten": "10",
}

SPELLING_NORMALIZATIONS: dict[str, str] = {
    "canceled": "cancelled",
}


def normalize_text(text: str) -> str:
    """Lowercase text, normalize spelling/number words, and join spaced digits."""
    normalized = text.lower()
    for variant, canonical in SPELLING_NORMALIZATIONS.items():
        normalized = re.sub(rf"\b{variant}\b", canonical, normalized)
    for word, digit in WORDS_TO_DIGITS.items():
        normalized = re.sub(rf"\b{word}\b", digit, normalized)
    return re.sub(r"(?<=\d) (?=\d)", "", normalized)


def facts_ok(reply: str, must_include: list[str]) -> bool:
    """Return True if every required fact token appears as a whole word/phrase."""
    normalized_reply = normalize_text(reply)
    for item in must_include:
        target = normalize_text(item).strip()
        if not target:
            continue
        if not re.search(rf"\b{re.escape(target)}\b", normalized_reply):
            return False
    return True


def action_ok(actual_action: str, expected_action: str) -> bool:
    """Return True if the bot's logged action matches the expected action."""
    return actual_action.strip() == expected_action.strip()


def verdict(facts: bool, action: bool, score: float) -> str:
    """Combine rule checks and Prism score into ``PASS``, ``REVIEW``, or ``FAIL``."""
    if not facts or not action or score <= FAIL_THRESHOLD:
        return "FAIL"
    return "PASS" if score >= PASS_THRESHOLD else "REVIEW"


def explain_verdict(
    facts: bool,
    action: bool,
    score: float,
    expected_action: str,
    actual_action: str,
    scores: dict[str, float] | None = None,
) -> str:
    """Return a concise human-readable reason for the verdict."""
    reasons: list[str] = []
    if not facts:
        reasons.append("Missing or wrong required fact")
    if not action:
        reasons.append(f"Action mismatch (expected '{expected_action}', got '{actual_action}')")
    if score <= FAIL_THRESHOLD:
        detail = f" (correct={scores['correct']:.2f}, polite={scores['polite']:.2f})" if scores else ""
        reasons.append(f"Low Prism score ({score:.2f} <= {FAIL_THRESHOLD:.2f}){detail}")
    elif score < PASS_THRESHOLD:
        reasons.append(f"Borderline Prism score ({score:.2f}); needs human review")
    if not reasons:
        return f"All checks passed (Prism min score {score:.2f})"
    return "; ".join(reasons)
