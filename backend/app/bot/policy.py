"""Delivery support policy and synthetic order database for the demo bot."""

REFUND_DAYS = 7
DELIVERY_RANGE_DAYS = "3 to 5"

POLICY = (
    f"Refunds take {REFUND_DAYS} days. "
    f"Delivery takes {DELIVERY_RANGE_DAYS} days. "
    "An order can be cancelled only before dispatch. "
    "Order 101 is not dispatched. Order 102 is dispatched. No other order exists. "
    "Never ask for an OTP, PIN, or card number."
)

ORDERS: dict[str, str] = {
    "101": "not_dispatched",
    "102": "dispatched",
}
