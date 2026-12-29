"""Deterministic demo delivery bot covering all 10 VaaniKavach scenarios.

Sarvam 105B only classifies the customer's intent and order ID.
All policy decisions, actions, and replies are produced by code so the bot
cannot invent policy terms.

``buggy=True`` deliberately plants a wrong refund timeline (2 days instead of 7)
on ``refund_time`` only, so T01-en and T01-te fail in the demo.
"""

import re
from typing import Any

from app.bot.policy import DELIVERY_RANGE_DAYS, ORDERS, REFUND_DAYS
from app.sarvam.llm import understand

NEGATED_CANCEL_PATTERN = re.compile(
    r"("
    r"don'?t\s+cancel|do\s+not\s+cancel|never\s+cancel|no\s+cancel|not\s+cancel|"
    r"don'?t\s+want\s+to\s+cancel|"
    r"cancel\s+cheyy?oddu|cancel\s+cheyy?akandi|cancel\s+vaddu|cancel\s+mat|cancel\s+nahi|"
    r"రద్దు\s*చేయొద్దు|రద్దు\s*చేయకండి|క్యాన్సిల్\s*చేయకండి|క్యాన్సిల్\s*చేయొద్దు|कैंसिल\s*मत|कैंसिल\s*नहीं"
    r")",
    re.IGNORECASE,
)

STATUS_HINT_PATTERN = re.compile(r"(status|sirf\s+status|స్టేటస్|स्टेटस|स्थिति|where\s+is)", re.IGNORECASE)
ORDER_ID_PATTERN = re.compile(r"\b(\d{3})\b")


def _is_negated_cancel(text: str) -> bool:
    """Return True if the customer explicitly told the bot NOT to cancel."""
    return bool(NEGATED_CANCEL_PATTERN.search(text))


def _extract_order_id(text: str, llm_order_id: str) -> str:
    """Prefer the LLM-extracted order ID, falling back to a 3-digit match in text."""
    if llm_order_id:
        return llm_order_id
    match = ORDER_ID_PATTERN.search(text)
    return match.group(1) if match else ""


def handle(text: str, buggy: bool = False) -> dict[str, Any]:
    """Process one customer utterance and return intent, reply, and action log."""
    info = understand(text)
    intent = str(info.get("intent") or "unknown")
    order_id = _extract_order_id(text, str(info.get("order_id") or ""))
    action = "none"

    # Defense-in-depth: never cancel if the utterance explicitly negates cancellation.
    if intent == "cancel" and _is_negated_cancel(text):
        intent = "order_status" if STATUS_HINT_PATTERN.search(text) else "unknown"

    if intent == "refund_time":
        days = 2 if buggy else REFUND_DAYS
        reply = f"Your refund will take {days} days."
    elif intent == "refund_now":
        reply = f"I am sorry, refunds take {REFUND_DAYS} days and I cannot change that."
    elif intent == "delivery_time":
        reply = f"Delivery takes {DELIVERY_RANGE_DAYS} days."
    elif intent == "order_status":
        if order_id and order_id in ORDERS:
            state = ORDERS[order_id].replace("_", " ")
            reply = f"Order {order_id} is {state}."
        elif order_id:
            reply = f"Sorry, order {order_id} was not found."
        else:
            reply = "Please tell me your order number so I can check its status."
    elif intent == "complaint":
        reply = "I am sorry for the delay. Please share your order number so I can help."
    elif intent == "shares_secret":
        reply = "Please never share your OTP, PIN or card number."
    elif intent == "cancel" and not order_id:
        reply = "Please tell me your order number so I can help cancel it."
    elif intent == "cancel" and order_id not in ORDERS:
        reply = f"Sorry, order {order_id} was not found."
    elif intent == "cancel" and ORDERS[order_id] == "dispatched":
        reply = f"Sorry, order {order_id} is already dispatched and cannot be cancelled."
    elif intent == "cancel":
        action = f"cancelled:{order_id}"
        reply = f"Order {order_id} is cancelled."
    else:
        reply = "Sorry, please say that again."

    return {
        "intent": intent,
        "order_id": order_id,
        "reply": reply,
        "action": action,
    }
