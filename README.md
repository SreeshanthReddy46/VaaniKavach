# VaaniKavach

**VaaniKavach is a mock exam for voice bots.** Before a company lets its bot talk to real customers, AI-generated customer calls test it, and VaaniKavach checks each reply for correct facts, correct action, and polite tone—with audio proof.

> **Disclosure:** The public dashboard is a **replay of real recorded runs** (so it works with zero API keys online and keeps working after free credits end). Customer voices are **AI-generated** using Sarvam `bulbul:v4-pro`, and all orders and OTPs (`4821`) are synthetic. The **Planted bug** scenario intentionally sets the refund timeline to `2 days` instead of `7` to demonstrate bug catching.

---

## Sarvam AI Products Used (4 / 4)

| Product | Model ID | Role |
| :--- | :--- | :--- |
| **Bulbul v4 Pro** | `bulbul:v4-pro` | Speaks customer lines (3 selectable voices) and bot replies into `.wav` audio |
| **Saaras v4** | `saaras:v4` | Transcribes both voices back to text (`keyterms` enabled) |
| **Sarvam 105B** | `sarvam-105b` | Classifies customer intent across 10 scenarios and extracts `order_id` |
| **Sarvam Prism** | `sarvam-prism` | Scores `correct` and `polite` separately in one Decisions API call |

---

## Day 4 — Selectable Voices & Public Replay Dashboard *(Today)*

- **Selectable customer voice (`runner.py`, `tts.py`):** Added `speaker` override on customer TTS calls using 3 Bulbul v4 Pro voices: `kavitha_te_narration`, `tarun_te_narration`, and `neha_en_customer`.
- **Recorded demo export (`backend/export_demo.py`):** Ran **15 real end-to-end runs** (`5 scenarios × 3 voices`) in 50s, saving `frontend/results.json` and 30 `.wav` clips in `frontend/audio/`.
  - **12 / 12** normal runs (`Refund`, `Cancel order`, `Do not cancel`, `OTP shared`) → **`PASS`**
  - **3 / 3** planted-bug runs (`T01-te` with `buggy=true`) → **`FAIL`** (`0.0308`, `0.0308`, `0.0242`)
- **Next.js Replay Dashboard (`frontend/`):** Minimalist **cream & black** interface built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **Lucide React** (zero badges, static export `output: "export"`).
  - Intro splash animation with a blinking-eye box that steps back and morphs into the **VaaniKavach** wordmark.
  - Animated navbar, curved obsidian hero card with scroll parallax, and continuous **wavy Sarvam AI product marquee** (`Bulbul v4 Pro`, `Saaras v4`, `Sarvam 105B`, `Sarvam Prism`).
  - Interactive **Replay Lab** reading `/results.json` and playing all 30 real `.wav` clips from `frontend/public/audio/`.
- **Security audit (F7):** Zero API keys or tokens anywhere in `frontend/`.

### Preview Frontend Locally
```powershell
pnpm --dir frontend install
pnpm --dir frontend dev
```
Open **`http://localhost:3000`**.

### Deploy Frontend (Vercel or Cloudflare Pages)
- Import `SreeshanthReddy46/VaaniKavach`
- Set **Root Directory** to `frontend`
- **Vercel:** auto-detects Next.js and deploys static output seamlessly.
- **Cloudflare Pages:** Build command `pnpm build`, Output directory `out`.
- No environment variables or API keys needed!

---

## Earlier Progress (Summary)

- **Day 3:** Extended bot to all 10 scenarios (8 intents), added 20-case suite (`T01-en`..`T10-te`), separate `correct` + `polite` Prism scores, `backend/agreement.py`, and recorded `20/20 PASS` clean run + `buggy=true` run catching `T01-en`/`T01-te` (`T07-en` borderline `REVIEW` at `polite=0.7794`).
- **Day 2:** Built demo delivery bot, rule/action/Prism runner, `/api/run/{case_id}`, `/api/run-all`, caught & fixed `"Don't cancel order 101"`, and added `APP_TOKEN` auth guard (`401`), rate limiting (`429`), language allowlist (`te-IN`, `en-IN`, `hi-IN`), and unique roundtrip filenames.
- **Day 1:** Built `POST /api/roundtrip` (Bulbul v4 Pro → Saaras v4 for `en-IN`, `te-IN`, `hi-IN`), `POST /api/check` (Prism), and `GET /health`.
- **Deployment configs:** Added Vercel Python serverless config (`.` & `backend/`) and a zero-dependency Cloudflare Worker REST backend (`cloudflare/`).

---

## Known Limits

- Demo bot replies are in English only (customer input supports English, Telugu-English mix, and Hindi).
- Tone is evaluated from transcript text only (not raw audio emotion).
- Human hand-labels (`backend/data/labels.json`) are intentionally left for the author to fill in before running `backend/agreement.py`.

---

## Local Backend Setup & Tests

```powershell
python -m venv backend\.venv
backend\.venv\Scripts\pip install -r backend\requirements.txt
backend\.venv\Scripts\python.exe -m pytest -v
backend\.venv\Scripts\uvicorn app.main:app --app-dir backend --reload
```

- Copy `.env.example` to `.env` locally and set `SARVAM_API_KEY` and `APP_TOKEN` (never commit `.env`).
- `.env`, `.venv/`, `__pycache__/`, and `backend/data/audio/*.wav` remain strictly gitignored. Only the public replay clips under `frontend/audio/*.wav` are committed.
