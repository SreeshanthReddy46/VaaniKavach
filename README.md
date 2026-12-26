# VaaniKavach

**VaaniKavach is a mock exam for voice bots.** Before a company lets its bot talk to real customers, AI-generated customer calls test it, and VaaniKavach checks each reply for correct facts, correct action, and polite tone—with audio proof.

> **Note:** Customer voices are AI-generated using Sarvam Bulbul. All orders and test data are synthetic. `buggy=true` plants a wrong refund timeline (2 days instead of 7) purely for demo purposes.

---

## The Problem

A customer tells a delivery bot in Telugu-English mix:
> *"Order cancel cheyyandi, refund eppudu vastundi?"*

The bot cancels the order but says **"refund in 2 days"** when the policy says **7 days**. VaaniKavach catches mistakes like that **before** customers do.

---

## Sarvam AI Products Used

| Product | Model ID | Role |
| :--- | :--- | :--- |
| **Bulbul v4 Pro** | `bulbul:v4-pro` | Speaks customer lines and bot replies into `.wav` audio |
| **Saaras v4** | `saaras:v4` | Transcribes both voices back to text (`keyterms` enabled) |
| **Sarvam 105B** | `sarvam-105b` | Classifies customer intent and extracts `order_id` |
| **Sarvam Prism** | `sarvam-prism` | Scores whether the spoken reply is correct, polite, and on policy |

---

## Day 2 — End-to-End Voice Test Runner *(Today)*

Day 2 connects every piece into a working end-to-end voice evaluation pipeline:
```text
Customer line → Bulbul (voice) → Saaras (text) → 105B Bot → Bulbul (reply voice) → Saaras (text) → Rules + Prism → PASS / REVIEW / FAIL
```

### What We Built Today
- **Demo delivery bot** (`backend/app/bot/policy.py`, `backend/app/bot/agent.py`, `backend/app/sarvam/llm.py`):
  - **Sarvam 105B** only classifies intent (`refund_time`, `delivery_time`, `cancel`, `unknown`) and extracts `order_id`.
  - Deterministic Python code checks the order table and writes the reply & action log (`cancelled:101` / `none`) so the bot cannot invent policy rules.
  - Supports `buggy=true` to plant a 2-day refund defect for live demos.
- **Evaluator & rules engine** (`backend/app/evaluator/rules.py`, `backend/app/sarvam/prism.py`):
  - Normalizes number words (`seven` → `7`) and US/UK spelling (`canceled` → `cancelled`).
  - Checks required facts (whole-word matching) and logged bot actions.
  - Scores replies with **Sarvam Prism** and assigns verdicts: `PASS` (≥ 0.80), `FAIL` (≤ 0.40 or rule failure), or `REVIEW` (in between).
- **End-to-end runner & API** (`backend/app/evaluator/runner.py`, `backend/app/main.py`):
  - `POST /api/run/{case_id}?buggy=false|true` — runs one full voice test call.
  - `POST /api/run-all?buggy=false|true` — runs all 6 Day 2 cases with retry backoff and saves `backend/data/sample_run.json` (or `buggy_run.json`).
  - Safe error handling using `NoReturn` typing and absolute `DATA_DIR` path so routes work cleanly from any working directory.
- **Day 2 test suite** (`backend/data/day2_cases.json`, `backend/tests/test_rules.py`):
  - 6 end-to-end cases (`C1`–`C6`) across English and Telugu-English mix.
  - Unit tests covering number words, spelling variants, verdict boundaries, intent parsing, bot actions, and 404 handling.

### Day 2 Test Results

| ID | Test | Intent / Action | Prism Score | Verdict |
| :--- | :--- | :--- | :---: | :---: |
| **U** | `pytest` (Day 1 + Day 2) | — | — | **22 passed** |
| **C1** | Refund time (`en-IN`) | `refund_time` / `none` | `0.9353` | **PASS** |
| **C2** | Refund time (`te-IN`) | `refund_time` / `none` | `0.9436` | **PASS** |
| **C3** | Cancel order 101 (`te-IN`) | `cancel` / `cancelled:101` | `0.9244` | **PASS** |
| **C4** | Cancel order 102 (`en-IN`) | `cancel` / `none` | `0.9731` | **PASS** |
| **C5** | Cancel order 999 (`en-IN`) | `cancel` / `none` | `0.9674` | **PASS** |
| **C6** | Cancel, no order ID (`te-IN`) | `cancel` / `none` | `0.9715` | **PASS** |
| **B1** | `C1` with `buggy=true` (planted 2-day bug) | `refund_time` / `none` | `0.0274` | **FAIL (expected — bug caught)** |
| **N1** | `"Don't cancel order 101"` (negation guard) | `unknown` / `none` | — | **PASS (did not cancel)** |
| **E1** | `POST /api/run/C99` | — | — | **HTTP 404** |
| **A1** | `POST /api/run-all` | 6 cases saved | — | **`sample_run.json`** |
| **S1** | `POST` without valid `X-App-Token` | — | — | **HTTP 401** |
| **S2** | `/api/roundtrip?lang=fr-FR` | — | — | **HTTP 422** |

### Day 2 Commits
- `feat: add demo delivery bot` — policy rules, 105B intent classifier, deterministic delivery bot
- `feat: end-to-end test runner` — Prism evaluator, rule checks, retry runner, `/api/run` endpoints
- `test: add day 2 cases and rule tests` — `C1`–`C6` cases and unit tests
- `docs: record day 2 results` — `reasoning_effort="low"` fix for `sarvam-105b`, saved `sample_run.json`, updated README
- `fix: block negated cancels and harden POST routes with token auth` — caught & fixed `"Don't cancel order 101"`, added `APP_TOKEN` guard (`401`), rate limiting (`429`), language allowlist (`te-IN`, `en-IN`, `hi-IN`), and unique roundtrip audio filenames

### Known Limits
- The demo bot replies in English only (customer input supports English, Telugu-English mix, and Hindi).
- Tone is evaluated from the transcript text only.

---

## Day 1 — Summary *(Yesterday)*

- Built `POST /api/roundtrip` (Bulbul v4 Pro → Saaras v4) for `en-IN`, `te-IN`, and `hi-IN`, `POST /api/check` (Prism), and `GET /health`.
- Saved 20 starter test sentences in `backend/data/test_cases.json` and passed all Day 1 validation tests.

---

## Quick Setup & Run

1. **Install dependencies:**
   ```powershell
   python -m venv backend\.venv
   backend\.venv\Scripts\pip install -r backend\requirements.txt
   ```
2. **Add your key locally:** Copy `.env.example` to `.env` in the repo root and set `SARVAM_API_KEY` (never commit `.env`).
3. **Start the backend:**
   ```powershell
   backend\.venv\Scripts\uvicorn app.main:app --app-dir backend --reload
   ```
   Open **`http://127.0.0.1:8000/docs`** to try any endpoint interactively.
4. **Run automated tests:**
   ```powershell
   backend\.venv\Scripts\python.exe -m pytest -v
   ```

---

## Coming Next (Days 3–5)

- Full 20-case run & hand-label agreement report
- SQLite storage for run history
- React dashboard with audio playback, filters, and before/after comparison
- Separate frontend & backend deployment on Vercel

---

## Security

- Never commit `.env` or any API key. Keep `SARVAM_API_KEY=` empty in `.env.example`.
- Generated audio files (`*.wav`, `backend/data/audio/`) are gitignored.
