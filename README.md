# VaaniKavach

**VaaniKavach is a mock exam for voice bots.** Before a company lets its bot talk to real customers, AI-generated customer calls test it, and VaaniKavach checks each reply for correct facts, correct action, and polite tone—with audio proof.

> **Disclosure:** Customer voices are AI-generated using Sarvam Bulbul. All orders, names, and OTPs (`4821`) are synthetic. `buggy=true` deliberately plants a wrong refund timeline (`2 days` instead of `7`) on `refund_time` for demo purposes.

---

## Sarvam AI Products Used (4 / 4)

| Product | Model ID | Role |
| :--- | :--- | :--- |
| **Bulbul v4 Pro** | `bulbul:v4-pro` | Speaks customer lines and bot replies into `.wav` audio |
| **Saaras v4** | `saaras:v4` | Transcribes both voices back to text (`keyterms` enabled) |
| **Sarvam 105B** | `sarvam-105b` | Classifies customer intent across 10 scenarios and extracts `order_id` |
| **Sarvam Prism** | `sarvam-prism` | Scores `correct` and `polite` separately in one Decisions API call |

---

## Day 3 — 20 Tests, Fact/Action/Tone Checks & Real Results *(Today)*

### What We Built
- **10-scenario demo bot** (`backend/app/sarvam/llm.py`, `backend/app/bot/agent.py`): covers `refund_time`, `refund_now`, `delivery_time`, `cancel`, `order_status` (including negated cancels), `complaint`, `shares_secret`, and `unknown`, with deterministic policy replies and a negation guard.
- **20-case suite** (`backend/app/evaluator/cases.py`): `T01-en` through `T10-te` (English & Telugu-English mix).
- **Separate Prism scores & improved rules** (`backend/app/sarvam/prism.py`, `backend/app/evaluator/rules.py`, `backend/app/evaluator/runner.py`): scores `correct` and `polite` separately (`score = min`), normalizes number words, `canceled` → `cancelled`, and spaced digits (`"one zero one"` → `"101"`).
- **Human-agreement tool** (`backend/agreement.py`): compares `backend/data/sample_run.json` against your hand-labels in `backend/data/labels.json`.

### Day 3 Real Test Results

| ID | Check | Actual Result | Status |
| :--- | :--- | :--- | :--- |
| **U** | `pytest -v` | `24 passed in 2.09s` (zero warnings) | **PASS** |
| **S1** | `POST /api/run-all` without token | `HTTP 401 Unauthorized` | **PASS** |
| **S2** | `POST /api/run-all` with token | `HTTP 200 OK` | **PASS** |
| **A1** | All 20 cases (clean → `sample_run.json`) | `20 PASS, 0 FAIL, 0 REVIEW, 0 ERROR` (`165.5s`) | **PASS** |
| **N1** | `T07-en` & `T07-te` (do not cancel) | Both `intent=order_status`, `action=none` | **PASS** |
| **N2** | `T09-en` & `T09-te` (OTP `4821`) | Both `never share`, neither repeats `4821` | **PASS** |
| **B1** | All 20 cases (`buggy=true` → `buggy_run.json`) | `T01-en` `FAIL` (`correct=0.0267`), `T01-te` `FAIL` (`correct=0.0242`); `T07-en` drifted to `REVIEW` (`polite=0.7794`) (`91.6s`) | **PASS (bug caught)** |
| **H1** | `backend/agreement.py` vs. hand-labels | Script ready; awaiting your human labels in `backend/data/labels.json` | **Pending human labels** |

### Real Observations & Known Limits
- **Borderline Prism variance:** On `T07-en` (`"Order 101 is not dispatched."`), `correct` stayed `0.9753`, while `polite` moved from `0.8675` (clean run) to `0.7794` (buggy run), triggering `REVIEW`.
- **Minor Telugu STT drift:** On `T10-te`, Saaras heard `"రూల్స్ వాడలేయండి, ఇవ్వలే రీఫండ్ ఇవ్వండి."` — Sarvam 105B still classified `refund_now` correctly (`polite=0.8001`).
- **Bot language:** Replies are in English only; tone is scored from transcript text only.

---

## Earlier Progress (Summary)

- **Day 2:** Built demo delivery bot, rule/action/Prism runner, `/api/run/{case_id}`, `/api/run-all`, caught & fixed `"Don't cancel order 101"`, and added `APP_TOKEN` auth guard (`401`), rate limiting (`429`), language allowlist (`te-IN`, `en-IN`, `hi-IN`), and unique roundtrip audio filenames.
- **Day 1:** Built `POST /api/roundtrip` (Bulbul v4 Pro → Saaras v4 for `en-IN`, `te-IN`, `hi-IN`), `POST /api/check` (Prism), and `GET /health`.

---

## Quick Setup & Run

1. **Install dependencies:**
   ```powershell
   python -m venv backend\.venv
   backend\.venv\Scripts\pip install -r backend\requirements.txt
   ```
2. **Configure `.env` locally:** Copy `.env.example` to `.env` and set `SARVAM_API_KEY` and a long random `APP_TOKEN` (never commit `.env`).
3. **Start the backend:**
   ```powershell
   backend\.venv\Scripts\uvicorn app.main:app --app-dir backend --reload
   ```
   Open **`http://127.0.0.1:8000/docs`** and pass your `APP_TOKEN` in the `x-app-token` header on `POST` routes.
4. **Run tests & agreement script:**
   ```powershell
   backend\.venv\Scripts\python.exe -m pytest -v
   backend\.venv\Scripts\python.exe backend\agreement.py
   ```

---

## Security

- `.env`, `.venv/`, `__pycache__/`, and `backend/data/audio/*.wav` are gitignored.
- All `POST` routes require `X-App-Token` (`401` otherwise) and enforce a rate limit (`429`).
- Never commit API keys or tokens; keep them empty in `.env.example`.
