<p align="center">
  <img src="./docs/banner.svg" alt="VaaniKavach — A mock exam for voice bots" width="100%" />
</p>

<p align="center">
  <a href="https://vaanikavach.pages.dev"><strong>Live Replay Site</strong></a>
  &nbsp;·&nbsp;
  <a href="https://vaanikavach.pages.dev/docs/"><strong>Documentation &amp; Integration Guide</strong></a>
  &nbsp;·&nbsp;
  <a href="#verified-results"><strong>Verified Results</strong></a>
  &nbsp;·&nbsp;
  <a href="#local-setup--deploy"><strong>Setup &amp; Deploy</strong></a>
</p>

---

## Why VaaniKavach?

A customer tells a delivery bot in mixed Telugu and English:

> *"Order cancel cheyyandi, refund eppudu vastundi?"*

The bot cancels the order but promises a **"refund in 2 days"** when the company policy says **7 days**. Nobody notices until real customers complain.

**VaaniKavach catches mistakes like this before launch.** AI-generated customer calls test the voice bot end to end, transcribe both sides, verify facts and action logs with deterministic code, score correctness and polite tone with **Sarvam Prism**, and return **PASS / REVIEW / FAIL** with playable audio proof.

> **Disclosure:** The public showcase is a **replay of real recorded runs** so it stays live with zero API keys online and keeps working after free credits end. All customer voices are **AI-generated** using Sarvam `bulbul:v4-pro`, and all orders and OTPs (`4821`) are synthetic. The **Planted bug** case intentionally sets the refund timeline to `2 days` instead of `7` to prove bug catching.

---

## 4 / 4 Sarvam AI Products Used

| Product | Model ID | Role in VaaniKavach |
| :--- | :--- | :--- |
| **Bulbul v4 Pro** | `bulbul:v4-pro` | Speaks customer test lines (3 selectable voices) and bot replies into `.wav` audio |
| **Saaras v4** | `saaras:v4` | Transcribes customer and bot audio back to text (`keyterms` enabled) |
| **Sarvam 105B** | `sarvam-105b` | Classifies customer intent across 10 scenarios and extracts `order_id` (`reasoning_effort="low"`) |
| **Sarvam Prism** | `sarvam-prism` | Decisions API scoring `correct` and `polite` (`0.0 – 1.0`) in a single call |

---

## How It Works (Architecture)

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

- **Replay Frontend (`frontend/`):** Next.js 15 (static export), TypeScript, Tailwind CSS v4, Framer Motion, and Lucide React. Features a blinking-eye intro splash, morphing active-section navbar, full-bleed shrinking hero with converging circular emblem rings, icon-only wavy Sarvam marquee, sticky scroll-locked Replay Lab with turning Arc List and scrubbable Web Audio Waveform Player, natural-scroll Tile Reveal, synchronized Blur Highlight paragraphs, animated mascot footer with monumental wordmark, and a full **`/docs`** integration guide.
- **Python Backend (`backend/`):** FastAPI + `sarvamai==0.1.54a1` with `X-App-Token` auth (`401`), sliding-window rate limiting (`429`), language allowlist (`te-IN`, `en-IN`, `hi-IN`), unique roundtrip filenames, and restricted default CORS. Vercel-ready from either `.` or `backend/`.
- **Edge Backend (`cloudflare/`):** Zero-dependency Cloudflare Worker calling all 4 Sarvam REST APIs directly with constant-time `X-App-Token` auth, strict `case_id` validation, and restricted CORS.

---

## 5-Day Build Journey

| Day | Milestone | Key Outcomes |
| :--- | :--- | :--- |
| **Day 1** | Speech round trip & Prism check | Built `POST /api/roundtrip` (Bulbul v4 Pro → Saaras v4 for `en-IN`, `te-IN`, `hi-IN`), `POST /api/check` (Prism), and `GET /health`. |
| **Day 2** | Demo bot & end-to-end runner | Built deterministic delivery bot (`105B` intent only), rule/action/Prism runner, caught & fixed `"Don't cancel order 101"`, and added `APP_TOKEN` auth guard (`401`), rate limiting (`429`), and language allowlist. |
| **Day 3** | 10 scenarios, 20 cases & checks | Expanded bot to all 10 scenarios (8 intents), added 20-case suite (`T01-en`..`T10-te`), separate `correct` + `polite` Prism scores, `backend/agreement.py`, and recorded clean (`20/20 PASS`) & buggy (`T01` `FAIL`) runs. |
| **Day 4** | Multi-voice export & Next.js UI | Exported 15 real runs (`5 scenarios × 3 Bulbul v4 Pro voices`) and 30 `.wav` clips to `frontend/public/`, rebuilt the full minimalist cream & black Next.js frontend with `/docs`, and deployed to Cloudflare Pages. |
| **Day 5** | Final audit, security & docs | Restricted CORS defaults, patched transitive `postcss` override (`0` vulnerabilities in `pnpm audit --prod`), added Worker `case_id` validation, added friendly audio error state, expanded `/docs` with a 3-option site integration guide, and polished this README. |

---

## Backend Checks

<p align="center">
  <img src="./docs/backend-checks.svg" alt="VaaniKavach Backend Security and Evaluation Checks" width="100%" />
</p>

Every `POST` route enforces constant-time `X-App-Token` auth (`401`), sliding-window rate limiting (`429`), strict CORS defaults, text/language validation (`422`), and safe error mapping with zero stack traces or secret leaks.

---

## Verified Results

| Suite / Artifact | Actual Verified Output |
| :--- | :--- |
| **`pytest -v`** | **`25 passed`** (zero warnings) |
| **`pnpm --dir frontend audit --prod`** | **`No known vulnerabilities found`** |
| **`backend/data/sample_run.json`** *(20 clean cases)* | **`20 PASS`**, `0 FAIL`, `0 REVIEW`, `0 ERROR` (`T07` `action=none`; `T09` never repeats `4821`) |
| **`backend/data/buggy_run.json`** *(20 cases, `buggy=true`)* | **`17 PASS`**, **`2 FAIL`** (`T01-en` `0.0267`, `T01-te` `0.0242`), **`1 REVIEW`** (`T07-en` `polite=0.7794`) |
| **`frontend/public/results.json`** *(replay showcase)* | **`17 runs`** (`EN`, `TE-EN`, `HI` across 4 voices: **`14 PASS`**, **`3 FAIL`** on planted bug `0.0308`, `0.0308`, `0.0242`) + **`34/34` `.wav` clips** |
| **Hindi live tests (`hi-IN` · `aparna_hi_customer`)** | `T01-hi` **`PASS`** (`correct=0.974`, `polite=0.8304`) · `T07-hi` **`PASS`** (`action=none`, `correct=0.9776`, `polite=0.8681`) |
| **Secret audit** | `git log --all --oneline -- .env` is empty; `0` key hits across source & built `frontend/out` |

### Verdict Thresholds
- **`PASS`:** facts pass, action matches, and `min(correct, polite) >= 0.80`
- **`REVIEW`:** facts pass, action matches, and `0.40 < min(correct, polite) < 0.80`
- **`FAIL`:** any fact fails, action mismatches, or `min(correct, polite) <= 0.40`

---

## Environment Variables (Names Only)

| Variable | Where | Purpose |
| :--- | :--- | :--- |
| `SARVAM_API_KEY` | Backend (`.env` / secret) | Authenticates Sarvam AI API calls |
| `APP_TOKEN` | Backend (`.env` / secret) | Required `X-App-Token` secret for every `POST` route |
| `ALLOWED_ORIGINS` | Backend (optional) | Comma-separated CORS allowlist (defaults to `https://vaanikavach.pages.dev,http://localhost:3000`) |
| `RATE_LIMIT_PER_MINUTE` | FastAPI (optional) | Sliding-window rate limit on `POST` routes (default `20`) |
| `TTS_MODEL` / `STT_MODEL` / `LLM_MODEL` / `PRISM_MODEL` | Backend (optional) | Model ID overrides |
| `TTS_SPEAKER_EN` / `TTS_SPEAKER_TE` / `TTS_SPEAKER_HI` | Backend (optional) | Default Bulbul v4 Pro speaker IDs |
| `NEXT_PUBLIC_API_URL` | Frontend (optional) | Base URL for the optional live backend runner |

> Never prefix `SARVAM_API_KEY` or `APP_TOKEN` with `NEXT_PUBLIC_`. Never commit `.env`.

---

## Local Setup & Deploy

```powershell
# 1. Backend setup & tests
python -m venv backend\.venv
backend\.venv\Scripts\pip install -r backend\requirements.txt
copy .env.example .env   # add SARVAM_API_KEY and a random APP_TOKEN locally
backend\.venv\Scripts\python.exe -m pytest -v

# 2. Start FastAPI backend locally (Swagger at http://127.0.0.1:8000/docs)
backend\.venv\Scripts\uvicorn app.main:app --app-dir backend --reload

# 3. Start Next.js frontend locally (http://localhost:3000)
pnpm --dir frontend install
pnpm --dir frontend dev

# 4. Build & deploy Frontend to Cloudflare Pages (use a new --project-name for a new URL)
pnpm --dir frontend build
npx wrangler pages deploy frontend/out --project-name vaanikavach

# 5. Deploy Backend to Cloudflare Worker
cd cloudflare
npx wrangler secret put SARVAM_API_KEY
npx wrangler secret put APP_TOKEN
npx wrangler deploy
cd ..

# 6. Or run the entire app anywhere with Docker (Windows, macOS, Linux)
copy .env.example .env   # optional: only needed for live POST calls
docker compose up --build
# Frontend: http://localhost:3000  |  Backend: http://localhost:8000/docs
```

---

## Known Limits & Honesty Notes

- The public dashboard replays **recorded real runs** (zero API keys online).
- All customer voices are **AI-generated**; orders and OTPs (`4821`) are synthetic.
- Demo bot replies are **English-only** (customer input supports English, Telugu-English mix, and Hindi).
- Politeness is judged from **transcript text only**, not raw voice emotion.
- `backend/data/labels.json` is intentionally left for the author to fill in by hand before running `backend/agreement.py`.
- On `T07-en` in the buggy run, `correct` stayed `0.9753` while `polite` dipped from `0.8675` to `0.7794` (`REVIEW`) — illustrating why borderline Prism thresholds warrant human review.

---

<p align="center">
  Built for the <strong>Sarvam AI Year-End Hackathon 2026</strong> · Zero API keys exposed
</p>
