"""Offline verification tests for the Day 1 API endpoints and security guards."""

from pathlib import Path
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient
from sarvamai.core.api_error import ApiError

from app.config import get_default_speaker
from app.main import _REQUEST_TIMES, app

client = TestClient(app)
TEST_TOKEN = "test-secret-token"
AUTH_HEADERS = {"X-App-Token": TEST_TOKEN}


@pytest.fixture(autouse=True)
def _configure_auth_and_rate(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("APP_TOKEN", TEST_TOKEN)
    monkeypatch.setenv("RATE_LIMIT_PER_MINUTE", "100")
    _REQUEST_TIMES.clear()


def test_health_and_docs() -> None:
    root = client.get("/")
    assert root.status_code == 200
    assert root.json()["status"] == "ok"

    resp = client.get("/health")
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ok"
    assert body["prism_model"] == "sarvam-prism"
    assert "SARVAM_API_KEY" not in str(body)

    docs = client.get("/docs")
    assert docs.status_code == 200


def test_post_routes_require_valid_app_token() -> None:
    for path in ("/api/roundtrip?text=hi", "/api/check?reply=hi", "/api/run/C1", "/api/run-all"):
        assert client.post(path).status_code == 401
        assert client.post(path, headers={"X-App-Token": "wrong"}).status_code == 401


def test_roundtrip_rejects_disallowed_language() -> None:
    with patch("app.main.speak") as mock_speak:
        resp = client.post(
            "/api/roundtrip",
            params={"text": "Bonjour", "lang": "fr-FR"},
            headers=AUTH_HEADERS,
        )
    assert resp.status_code == 422
    mock_speak.assert_not_called()


def test_default_speakers_for_languages() -> None:
    assert get_default_speaker("en-IN") == "neha_en_customer"
    assert get_default_speaker("te-IN") == "kavitha_te_narration"
    assert get_default_speaker("hi-IN") == "aparna_hi_customer"


def test_empty_text_returns_422_without_api_call() -> None:
    with patch("app.main.speak") as mock_speak:
        resp = client.post("/api/roundtrip", params={"text": ""}, headers=AUTH_HEADERS)
    assert resp.status_code == 422
    mock_speak.assert_not_called()


def test_whitespace_only_text_returns_422_without_api_call() -> None:
    with patch("app.main.speak") as mock_speak:
        resp = client.post("/api/roundtrip", params={"text": "   "}, headers=AUTH_HEADERS)
    assert resp.status_code == 422
    mock_speak.assert_not_called()


def test_over_300_chars_returns_422_without_api_call() -> None:
    with patch("app.main.speak") as mock_speak:
        resp = client.post("/api/roundtrip", params={"text": "a" * 301}, headers=AUTH_HEADERS)
    assert resp.status_code == 422
    mock_speak.assert_not_called()


def test_missing_api_key_returns_clear_500() -> None:
    with patch("app.main.speak", side_effect=RuntimeError("SARVAM_API_KEY is missing.")):
        resp = client.post(
            "/api/roundtrip",
            params={"text": "When will my refund come?"},
            headers=AUTH_HEADERS,
        )
    assert resp.status_code == 500
    assert "SARVAM_API_KEY" in resp.json()["detail"]


def test_invalid_api_key_returns_clear_403() -> None:
    err = ApiError(status_code=403, body="Forbidden")
    with patch("app.main.speak", side_effect=err):
        resp = client.post(
            "/api/roundtrip",
            params={"text": "Cancel order 101"},
            headers=AUTH_HEADERS,
        )
    assert resp.status_code == 403
    assert "authentication failed" in resp.json()["detail"].lower()


def test_roundtrip_uses_unique_audio_filenames() -> None:
    with (
        patch("app.main.speak", return_value=Path("roundtrip.wav")),
        patch("app.main.transcribe", return_value="When will my refund come?"),
    ):
        r1 = client.post(
            "/api/roundtrip",
            params={"text": "When will my refund come?", "lang": "hi-IN"},
            headers=AUTH_HEADERS,
        )
        r2 = client.post(
            "/api/roundtrip",
            params={"text": "When will my refund come?", "lang": "en-IN"},
            headers=AUTH_HEADERS,
        )
    assert r1.status_code == 200
    assert r2.status_code == 200
    assert r1.json()["audio"] != r2.json()["audio"]


def test_check_endpoint_happy_path_and_validation() -> None:
    with patch("app.main.check", return_value=0.95) as mock_check:
        resp = client.post(
            "/api/check",
            params={"reply": "Refunds take 7 days."},
            headers=AUTH_HEADERS,
        )
    assert resp.status_code == 200
    assert resp.json() == {"score": 0.95}
    mock_check.assert_called_once_with("Refunds take 7 days.")

    with patch("app.main.check") as mock_check:
        empty = client.post("/api/check", params={"reply": ""}, headers=AUTH_HEADERS)
        too_long = client.post("/api/check", params={"reply": "a" * 301}, headers=AUTH_HEADERS)
    assert empty.status_code == 422
    assert too_long.status_code == 422
    mock_check.assert_not_called()


def test_rate_limit_blocks_excess_requests(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("RATE_LIMIT_PER_MINUTE", "2")
    with patch("app.main.check", return_value=0.95):
        assert client.post("/api/check", params={"reply": "ok"}, headers=AUTH_HEADERS).status_code == 200
        assert client.post("/api/check", params={"reply": "ok"}, headers=AUTH_HEADERS).status_code == 200
        assert client.post("/api/check", params={"reply": "ok"}, headers=AUTH_HEADERS).status_code == 429
