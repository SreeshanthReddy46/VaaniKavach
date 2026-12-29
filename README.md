# VaaniKavach

**VaaniKavach is a mock exam for voice bots.** Before a company lets its bot talk to real customers, AI-generated customer calls test it, and VaaniKavach checks each reply for correct facts, correct action, and polite tone—with audio proof.

- **Live Replay Site:** [https://vaanikavach.pages.dev](https://vaanikavach.pages.dev)
- **Live Docs:** [https://vaanikavach.pages.dev/docs/](https://vaanikavach.pages.dev/docs/)
- **Repository:** [https://github.com/SreeshanthReddy46/VaaniKavach](https://github.com/SreeshanthReddy46/VaaniKavach)

> **Transparency:** The public site replays **real recorded runs** so it keeps working with zero API keys online and after free credits end. All customer voices are **AI-generated** using Sarvam `bulbul:v4-pro`, and all orders and OTPs (`4821`) are synthetic. The **Planted bug** scenario intentionally sets the refund timeline to `2 days` instead of `7` to demonstrate bug detection.

---

## The Problem

A customer tells a delivery bot in Telugu-English mix:
> *"Order cancel cheyyandi, refund eppudu vastundi?"*

The bot cancels the order but promises a **"refund in 2 days"** when policy says **7 days**. Nobody notices until real customers complain. VaaniKavach catches mistakes like this **before** launch.

---

## Architecture

```mermaid
flowchart LR
  A["Test Case (EN / TE-EN)"] --> B["Bulbul v4 Pro (TTS)"]
  B --> C["Saaras v4 (STT)"]
  C --> D["Sarvam 105B + Policy Code"]
  D --> E["Bulbul v4 Pro (Bot Reply)"]
  E --> F["Saaras v4 (STT)"]
  F --> G["Code Rules + Sarvam Prism"]
  G --> H["PASS / REVIEW / FAIL"]
```

- **Frontend (`frontend/`):** Next.js 15 (static export), TypeScript, Tailwind CSS v4, Framer Motion, Lucide React. Reads `frontend/public/results.json` and 30 `.wav` clips in `frontend/public/audio/`. Optional live runner calls `NEXT_PUBLIC_API_URL` with a session-only `X-App-Token` (never stored).
- **Backend — FastAPI (`backend/`):** Python 3.12, `sarvamai==0.1.54a1`, protected by `X-App-Token` (`401`), sliding rate limit (`429`), language allowlist (`te-IN`, `en-IN`, `hi-IN`), and restricted default CORS (`https://vaanikavach.pages.dev`, `http://localhost:3000`). Ready for Vercel (`api/index.py` & `backend/api/index.py`).
- **Backend — Cloudflare Worker (`cloudflare/`):** Zero-dependency JS Worker calling all 4 Sarvam REST APIs directly with `X-App-Token` auth, strict `case_id` validation, and restricted default CORS.

---

## Sarvam AI Products Used (4 / 4)

| Product | Model ID | Role |
| :--- | :--- | :--- |
| **Bulbul v4 Pro** | `bulbul:v4-pro` | Generates customer speech (3 selectable voices) and bot replies (`.wav`) |
| **Saaras v4** | `saaras:v4` | Transcribes customer & bot audio back to text (`keyterms` enabled) |
| **Sarvam 105B** | `sarvam-105b` | Classifies customer intent across 10 scenarios and extracts `order_id` |
| **Sarvam Prism** | `sarvam-prism` | Scores `correct` and `polite` separately (`0.0 – 1.0`) in one Decisions API call |

---

## Verified Test & Run Counts

| Artifact / Suite | Actual Result |
| :--- | :--- |
| **Automated tests (`pytest -v`)** | **`24 passed`** (`tests/` + `backend/tests/`, zero warnings) |
| **`backend/data/sample_run.json` (clean 20-case run)** | **`20 PASS`**, `0 FAIL`, `0 REVIEW`, `0 ERROR` (`T07` `action=none`; `T09` never repeats `4821`) |
| **`backend/data/buggy_run.json` (`buggy=true` 20-case run)** | **`17 PASS`**, **`2 FAIL`** (`T01-en` `0.0267`, `T01-te` `0.0242`), **`1 REVIEW`** (`T07-en` `polite=0.7794`) |
| **`frontend/public/results.json` (replay showcase)** | **`15 runs`** (`5 scenarios × 3 voices`: **`12 PASS`**, **`3 FAIL`** on planted bug) + **`30/30` `.wav` files** |

---

## Environment Variables (Names Only)

| Variable | Where | Purpose |
| :--- | :--- | :--- |
| `SARVAM_API_KEY` | Backend (`.env` / secret) | Authenticates Sarvam AI API calls |
| `APP_TOKEN` | Backend (`.env` / secret) | Protects every `POST` route via `X-App-Token` |
| `ALLOWED_ORIGINS` | Backend (optional) | Comma-separated CORS allowlist (defaults to `https://vaanikavach.pages.dev,http://localhost:3000`) |
| `RATE_LIMIT_PER_MINUTE` | FastAPI (optional) | Sliding-window limit on `POST` routes (default `20`) |
| `TTS_MODEL` / `STT_MODEL` / `LLM_MODEL` / `PRISM_MODEL` | Backend (optional) | Model ID overrides |
| `TTS_SPEAKER_EN` / `TTS_SPEAKER_TE` / `TTS_SPEAKER_HI` | Backend (optional) | Default Bulbul v4 Pro speaker IDs |
| `NEXT_PUBLIC_API_URL` | Frontend (optional) | Base URL for the optional live runner |

> Never prefix `SARVAM_API_KEY` or `APP_TOKEN` with `NEXT_PUBLIC_`. Never commit `.env`.

---

## Local Setup & Commands

```powershell
# 1. Backend setup & tests
python -m venv backend\.venv
backend\.venv\Scripts\pip install -r backend\requirements.txt
copy .env.example .env   # fill SARVAM_API_KEY and a random APP_TOKEN locally
backend\.venv\Scripts\python.exe -m pytest -v

# 2. Run FastAPI locally
backend\.venv\Scripts\uvicorn app.main:app --app-dir backend --reload

# 3. Frontend setup & dev
pnpm --dir frontend install
pnpm --dir frontend dev

# 4. Build & deploy Frontend (Cloudflare Pages)
pnpm --dir frontend build
npx wrangler pages deploy frontend/out --project-name vaanikavach

# 5. Deploy Backend (Cloudflare Worker)
cd cloudflare
npx wrangler secret put SARVAM_API_KEY
npx wrangler secret put APP_TOKEN
npx wrangler deploy
```

---

## Known Limits

- Public dashboard replays **recorded real runs** (zero API keys online).
- Customer voices are **AI-generated**; orders and OTPs (`4821`) are synthetic.
- Demo bot replies are **English-only** (customer input supports English, Telugu-English mix, and Hindi).
- Tone is evaluated from transcript text only, not raw voice emotion.
- Human hand-labels (`backend/data/labels.json`) are intentionally left blank for the author to fill in before running `backend/agreement.py`.
