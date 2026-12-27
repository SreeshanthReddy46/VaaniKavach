# VaaniKavach API — Cloudflare Worker

Zero-dependency Cloudflare Worker backend calling **Bulbul v4 Pro**, **Saaras v4**, **Sarvam 105B**, and **Sarvam Prism** directly over REST (no Python/WASM limits, no local filesystem needed).

## Deploy in 3 Commands

```powershell
cd cloudflare
npx wrangler secret put SARVAM_API_KEY
npx wrangler secret put APP_TOKEN
npx wrangler deploy
```

Or in the **Cloudflare Dashboard → Workers & Pages → Create → Import from GitHub**:
- **Root directory:** `cloudflare`
- **Build command:** *(leave empty)*
- **Deploy command:** `npx wrangler deploy`
- **Variables and Secrets:** add `SARVAM_API_KEY` and `APP_TOKEN` as **Secrets**.

## Endpoints
- `GET /` — Service info
- `GET /health` — Readiness & active model IDs
- `GET /api/cases` — All 20 test cases (`T01-en` .. `T10-te`)
- `POST /api/roundtrip?text=...&lang=en-IN|te-IN|hi-IN` *(requires `X-App-Token`)*
- `POST /api/check?reply=...` *(requires `X-App-Token`)*
- `POST /api/run/{case_id}?buggy=false|true` *(requires `X-App-Token`)*
