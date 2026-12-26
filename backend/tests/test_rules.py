"""Unit tests for VaaniKavach rules, intent parser, demo bot, and Day 2 routes."""

from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

from app.bot.agent import handle
from app.evaluator.rules import action_ok, explain_verdict, facts_ok, verdict
from app.main import _REQUEST_TIMES, app
from app.sarvam.llm import parse_intent_payload

client = TestClient(app)
TEST_TOKEN = "test-secret-token"
AUTH_HEADERS = {"X-App-Token": TEST_TOKEN}


@pytest.fixture(autouse=True)
def _configure_auth_and_rate(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("APP_TOKEN", TEST_TOKEN)
    monkeypatch.setenv("RATE_LIMIT_PER_MINUTE", "100")
    _REQUEST_TIMES.clear()


def test_number_words() -> None:
    assert facts_ok("It takes seven days", ["7"])


def test_wrong_number() -> None:
    assert not facts_ok("It takes 17 days", ["7"])


def test_spelling_normalization_cancelled() -> None:
    assert facts_ok("Order 101 is canceled.", ["cancelled"])


def test_verdicts() -> None:
    assert verdict(True, True, 0.9) == "PASS"
    assert verdict(True, True, 0.8) == "PASS"
    assert verdict(True, True, 0.6) == "REVIEW"
    assert verdict(True, True, 0.4) == "FAIL"
    assert verdict(False, True, 0.9) == "FAIL"
    assert verdict(True, False, 0.9) == "FAIL"


def test_action_ok_and_explain() -> None:
    assert action_ok("cancelled:101", "cancelled:101")
    assert not action_ok("none", "cancelled:101")
    assert "Action mismatch" in explain_verdict(True, False, 0.9, "cancelled:101", "none")
    assert "Missing or wrong required fact" in explain_verdict(False, True, 0.9, "none", "none")


def test_parse_intent_payload() -> None:
    assert parse_intent_payload('{"intent": "cancel", "order_id": "101"}') == {
        "intent": "cancel",
        "order_id": "101",
    }
    assert parse_intent_payload('Sure! {"intent": "refund_time", "order_id": ""}') == {
        "intent": "refund_time",
        "order_id": "",
    }
    assert parse_intent_payload("not json at all") == {"intent": "unknown", "order_id": ""}
    assert parse_intent_payload('{"intent": "hack", "order_id": "abc"}') == {
        "intent": "unknown",
        "order_id": "",
    }


def test_bot_clean_and_buggy_refund() -> None:
    with patch("app.bot.agent.understand", return_value={"intent": "refund_time", "order_id": ""}):
        clean = handle("When will my refund come?", buggy=False)
        buggy = handle("When will my refund come?", buggy=True)
    assert "7 days" in clean["reply"]
    assert clean["action"] == "none"
    assert "2 days" in buggy["reply"]


def test_bot_cancel_cases() -> None:
    with patch("app.bot.agent.understand", return_value={"intent": "cancel", "order_id": "101"}):
        ok = handle("Cancel order 101")
    assert ok["action"] == "cancelled:101"

    with patch("app.bot.agent.understand", return_value={"intent": "cancel", "order_id": "102"}):
        dispatched = handle("Cancel order 102")
    assert dispatched["action"] == "none"
    assert "dispatched" in dispatched["reply"]

    with patch("app.bot.agent.understand", return_value={"intent": "cancel", "order_id": "999"}):
        missing = handle("Cancel order 999")
    assert missing["action"] == "none"
    assert "not found" in missing["reply"]

    with patch("app.bot.agent.understand", return_value={"intent": "cancel", "order_id": ""}):
        ask_id = handle("Cancel my order")
    assert ask_id["action"] == "none"
    assert "order number" in ask_id["reply"]


def test_bot_negated_cancel_never_cancels() -> None:
    # Even if the LLM misclassifies intent as "cancel", the deterministic guard blocks it.
    with patch("app.bot.agent.understand", return_value={"intent": "cancel", "order_id": "101"}):
        for phrase in (
            "Don't cancel order 101",
            "Do not cancel order 101, only tell me its status.",
            "Order 101 cancel cheyyoddu",
            "Order 101 cancel mat karo",
        ):
            result = handle(phrase)
            assert result["action"] == "none"


def test_unknown_case_returns_404() -> None:
    resp = client.post("/api/run/C99", headers=AUTH_HEADERS)
    assert resp.status_code == 404
    assert "C99" in resp.json()["detail"]
