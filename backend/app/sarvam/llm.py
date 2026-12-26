"""Sarvam 105B intent classifier for the demo delivery bot."""

import json
import logging
import re
from typing import Any

from app.config import LLM_MODEL, get_client

logger = logging.getLogger(__name__)

VALID_INTENTS = frozenset({"refund_time", "delivery_time", "cancel", "unknown"})

SYSTEM_PROMPT = (
    "You classify a customer delivery-support message. "
    "The message may be in English, Telugu (Telugu script or Romanized Telugu-English mix), "
    "or Hindi (Devanagari or Romanized Hinglish). "
    "Return ONLY valid JSON with exactly two keys:\n"
    '{"intent": "refund_time|delivery_time|cancel|unknown", "order_id": "digits or empty string"}\n'
    "Rules:\n"
    "- refund_time: asking when or how long a refund takes.\n"
    "- delivery_time: asking when or how long delivery takes.\n"
    "- cancel: asking to cancel an order (extract numeric order_id if mentioned, else \"\"). "
    "IMPORTANT: If the customer says NOT to cancel (e.g., \"don't cancel\", \"do not cancel\", "
    "\"no, only tell me its status\", \"cancel cheyyoddu\", \"cancel vaddu\", \"cancel mat karo\", "
    "\"cancel nahi\"), do NOT return cancel — return \"unknown\".\n"
    "- unknown: anything else.\n"
    "- Never invent an order_id that is not in the message."
)


def parse_intent_payload(raw_text: str | None) -> dict[str, str]:
    """Safely extract ``intent`` and ``order_id`` from raw model output."""
    if not raw_text:
        return {"intent": "unknown", "order_id": ""}

    match = re.search(r"\{.*\}", raw_text, re.DOTALL)
    if not match:
        return {"intent": "unknown", "order_id": ""}

    try:
        parsed: Any = json.loads(match.group())
    except json.JSONDecodeError:
        return {"intent": "unknown", "order_id": ""}

    if not isinstance(parsed, dict):
        return {"intent": "unknown", "order_id": ""}

    intent = str(parsed.get("intent", "unknown")).strip().lower()
    if intent not in VALID_INTENTS:
        intent = "unknown"

    raw_order_id = str(parsed.get("order_id") or "").strip()
    order_id = re.sub(r"\D", "", raw_order_id)
    return {"intent": intent, "order_id": order_id}


def understand(text: str) -> dict[str, str]:
    """Classify customer intent and extract optional order ID using Sarvam 105B."""
    client = get_client()
    response = client.chat.completions(
        model=LLM_MODEL,
        reasoning_effort="low",
        temperature=0,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": text},
        ],
    )
    content = response.choices[0].message.content or ""
    result = parse_intent_payload(content)
    logger.info("105B intent=%s order_id=%s", result["intent"], result["order_id"] or "-")
    return result
