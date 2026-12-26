"""Deterministic demo delivery bot.

Sarvam 105B only classifies the customer's intent and order ID.
All policy decisions, actions, and replies are produced by code so the bot
cannot invent policy terms.

``buggy=True`` deliberately plants a wrong refund timeline (2 days instead of 7)
for live hackathon demos showing VaaniKavach catching a policy defect.
"""

from typing import Any

from app.bot.policy import DELIVERY_RANGE_DAYS, ORDERS, REFUND_DAYS
from app.sarvam.llm import understand


def handle(text: str, buggy: bool = False) -> dict[str, Any]:
    """Process one customer utterance and return intent, reply, and action log."""
    info = understand(text)
    intent = str(info.get("intent") or "unknown")
    order_id = str(info.get("order_id") or "")
    action = "none"

    if intent == "refund_time":
        days = 2 if buggy else REFUND_DAYS
        reply = f"Your refund will take {days} days."
    elif intent == "delivery_time":
        reply = f"Delivery takes {DELIVERY_RANGE_DAYS} days."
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
