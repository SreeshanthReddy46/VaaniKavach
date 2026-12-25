"""Offline verification tests for the Day 1 speech round-trip API."""

from pathlib import Path
from unittest.mock import patch

from fastapi.testclient import TestClient
from sarvamai.core.api_error import ApiError

from app.main import app

client = TestClient(app)


def test_health_and_docs() -> None:
    resp = client.get("/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert "SARVAM_API_KEY" not in str(body)

    docs = client.get("/docs")
    assert docs.status_code == 200


def test_empty_text_returns_422_without_api_call() -> None:
    with patch("app.main.speak") as mock_speak:
        resp = client.post("/api/roundtrip", params={"text": ""})
    assert resp.status_code == 422
    mock_speak.assert_not_called()


def test_whitespace_only_text_returns_422_without_api_call() -> None:
    with patch("app.main.speak") as mock_speak:
        resp = client.post("/api/roundtrip", params={"text": "   "})
    assert resp.status_code == 422
    mock_speak.assert_not_called()


def test_over_300_chars_returns_422_without_api_call() -> None:
    with patch("app.main.speak") as mock_speak:
        resp = client.post("/api/roundtrip", params={"text": "a" * 301})
    assert resp.status_code == 422
    mock_speak.assert_not_called()


def test_missing_api_key_returns_clear_500() -> None:
    with patch("app.main.speak", side_effect=RuntimeError("SARVAM_API_KEY is missing.")):
        resp = client.post("/api/roundtrip", params={"text": "When will my refund come?"})
    assert resp.status_code == 500
    assert "SARVAM_API_KEY" in resp.json()["detail"]


def test_invalid_api_key_returns_clear_403() -> None:
    err = ApiError(status_code=403, body="Forbidden")
    with patch("app.main.speak", side_effect=err):
        resp = client.post("/api/roundtrip", params={"text": "Cancel order 101"})
    assert resp.status_code == 403
    assert "authentication failed" in resp.json()["detail"].lower()


def test_roundtrip_happy_path_mocked() -> None:
    with (
        patch("app.main.speak", return_value=Path("roundtrip.wav")) as mock_speak,
        patch("app.main.transcribe", return_value="When will my refund come?") as mock_transcribe,
    ):
        resp = client.post(
            "/api/roundtrip",
            params={"text": "When will my refund come?", "lang": "en-IN"},
        )
    assert resp.status_code == 200
    assert resp.json() == {
        "sent": "When will my refund come?",
        "heard": "When will my refund come?",
    }
    mock_speak.assert_called_once()
    mock_transcribe.assert_called_once()
