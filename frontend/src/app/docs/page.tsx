"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowUpRight, Copy, Check } from "lucide-react";
import { BotEyes } from "@/components/BotEyes";
import { Footer } from "@/components/Footer";

const TOC = [
  { id: "overview", label: "Overview" },
  { id: "architecture", label: "Architecture & Safety" },
  { id: "quickstart", label: "Quick Start" },
  { id: "integrate", label: "Connect Your Site" },
  { id: "connect", label: "Deploy Guide" },
  { id: "api", label: "API Reference" },
  { id: "verdicts", label: "Verdicts & Rules" },
  { id: "notes", label: "Important Notes" },
  { id: "limits", label: "Limits" },
];

function CodeBlock({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="my-4 overflow-hidden rounded-2xl border border-[#0F0E0D]/12 bg-[#0F0E0D] text-[#FAF7F2]">
      <div className="flex items-center justify-between border-b border-[#FAF7F2]/10 px-4 py-2.5 text-xs text-[#FAF7F2]/60">
        <span>{label || "Command"}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 text-[#FAF7F2]/75 transition hover:text-[#FAF7F2]"
        >
          {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="max-w-full overflow-x-auto p-4 font-mono text-[11px] leading-relaxed text-[#FAF7F2]/92 sm:text-[13px]">
        <code>{code}</code>
      </pre>
    </div>
  );
}

function NoteBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="my-5 border-l-2 border-[#0F0E0D] bg-[#F0E9DC]/70 px-5 py-4 text-sm leading-relaxed text-[#3A3530]">
      <p className="mb-1 text-xs font-bold tracking-[0.18em] text-[#0F0E0D] uppercase">
        {title}
      </p>
      {children}
    </div>
  );
}

export default function DocsPage() {
  const [activeId, setActiveId] = useState<string>(TOC[0].id);

  useEffect(() => {
    const updateActive = () => {
      const probe = window.innerHeight * 0.28;
      let current = TOC[0].id;
      for (const item of TOC) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= probe) {
          current = item.id;
        }
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 60) {
        current = TOC[TOC.length - 1].id;
      }
      setActiveId(current);
    };

    updateActive();
    window.addEventListener("scroll", updateActive, { passive: true });
    window.addEventListener("resize", updateActive, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateActive);
      window.removeEventListener("resize", updateActive);
    };
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAF7F2] text-[#0F0E0D]">
      {/* Minimal docs header */}
      <header className="sticky top-0 z-40 border-b border-[#0F0E0D]/10 bg-[#FAF7F2]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-18 max-w-6xl items-center justify-between px-6 py-3">
          <Link href="/" className="group flex items-center gap-3">
            <BotEyes size="sm" className="transition-transform group-hover:scale-105" />
            <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.03em]">
              VaaniKavach
            </span>
          </Link>

          <div className="flex items-center gap-6 text-sm font-medium">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[#3A3530] transition hover:text-[#0F0E0D]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
            <a
              href="https://github.com/SreeshanthReddy46/VaaniKavach"
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1 border-b border-[#0F0E0D] pb-0.5 text-[#0F0E0D] transition hover:opacity-65 sm:inline-flex"
            >
              GitHub
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-14 sm:py-20">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mb-14 border-b border-[#0F0E0D]/12 pb-10"
        >
          <p className="text-xs tracking-[0.26em] text-[#6E665C] uppercase">
            Documentation
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-display)] text-[clamp(2rem,6.5vw,3.75rem)] leading-[1.05] font-bold tracking-[-0.04em]">
            How to use VaaniKavach.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#3A3530] sm:text-lg">
            Everything you need to run VaaniKavach locally, connect the protected API,
            understand verdicts and thresholds, and deploy safely with zero exposed keys.
          </p>
        </motion.div>

        {/* Mobile / tablet horizontal quick-jump TOC */}
        <nav
          aria-label="On this page (mobile)"
          className="mb-8 flex gap-4 overflow-x-auto border-b border-[#0F0E0D]/10 pb-3 text-xs lg:hidden"
        >
          {TOC.map((item) => {
            const active = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setActiveId(item.id)}
                className={`shrink-0 whitespace-nowrap border-b-2 pb-1 transition-colors ${
                  active
                    ? "border-[#0F0E0D] font-semibold text-[#0F0E0D]"
                    : "border-transparent text-[#6E665C]"
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="grid gap-12 lg:grid-cols-[200px_1fr]">
          {/* Sticky TOC with scroll-synced active highlight */}
          <aside className="hidden lg:block">
            <nav className="sticky top-28 flex flex-col gap-1 text-sm" aria-label="On this page">
              <span className="mb-2 text-[11px] font-semibold tracking-[0.22em] text-[#6E665C] uppercase">
                On this page
              </span>
              {TOC.map((item) => {
                const active = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setActiveId(item.id)}
                    className={`relative py-1.5 pl-4 transition-colors duration-200 ${
                      active
                        ? "font-semibold text-[#0F0E0D]"
                        : "text-[#6E665C] hover:text-[#0F0E0D]"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="docs-toc-indicator"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        className="absolute top-1.5 bottom-1.5 left-0 w-[2px] rounded-full bg-[#0F0E0D]"
                      />
                    )}
                    {item.label}
                  </a>
                );
              })}
            </nav>
          </aside>

          {/* Main documentation body */}
          <div className="min-w-0 max-w-3xl space-y-16 text-[15px] leading-relaxed text-[#3A3530]">
            {/* Overview */}
            <section id="overview" className="scroll-mt-28">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.025em] text-[#0F0E0D] sm:text-3xl">
                Overview
              </h2>
              <p className="mt-3">
                VaaniKavach is a <strong>mock exam for voice bots</strong>. Before a company
                lets its bot talk to real customers, AI-generated calls test it in English,
                Telugu-English mix, and Hindi. Each reply is transcribed, checked against
                company policy, and assigned a clear verdict with audio proof.
              </p>

              <div className="mt-6 divide-y divide-[#0F0E0D]/10 border-y border-[#0F0E0D]/10 text-sm">
                {[
                  ["Bulbul v4 Pro", "bulbul:v4-pro", "Generates customer & bot speech (.wav)"],
                  ["Saaras v4", "saaras:v4", "Transcribes both sides back to text (keyterms enabled)"],
                  ["Sarvam 105B", "sarvam-105b", "Classifies customer intent across 10 scenarios"],
                  ["Sarvam Prism", "sarvam-prism", "Scores correctness and polite tone (0.0 – 1.0)"],
                ].map(([name, model, role]) => (
                  <div key={name} className="grid gap-1 py-3.5 sm:grid-cols-[160px_150px_1fr] sm:items-center">
                    <span className="font-semibold text-[#0F0E0D]">{name}</span>
                    <code className="font-mono text-xs text-[#6E665C]">{model}</code>
                    <span>{role}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Architecture & Safety */}
            <section id="architecture" className="scroll-mt-28">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.025em] text-[#0F0E0D] sm:text-3xl">
                Architecture &amp; Data Safety
              </h2>
              <p className="mt-3">
                The frontend connects to the backend strictly through{" "}
                <code>frontend/src/lib/api.ts</code>. Zero API keys are ever bundled into the
                browser:
              </p>
              <CodeBlock
                label="Data flow"
                code={`Browser (Next.js Replay Lab)
  ├── Recorded mode (default): reads /results.json + /audio/*.wav (no keys)
  └── Live mode (optional):    POST NEXT_PUBLIC_API_URL/api/run/{id}
                               with session-only X-App-Token header
                                  └── FastAPI (Vercel) or Cloudflare Worker
                                        └── Bulbul v4 Pro · Saaras v4 · 105B · Prism
                                              (SARVAM_API_KEY stays server-side)`}
              />
              <NoteBlock title="Zero exposure guarantee">
                Never prefix <code>SARVAM_API_KEY</code> or <code>APP_TOKEN</code> with{" "}
                <code>NEXT_PUBLIC_</code>. Only <code>NEXT_PUBLIC_API_URL</code> is safe in
                frontend environment settings.
              </NoteBlock>
            </section>

            {/* Quick Start */}
            <section id="quickstart" className="scroll-mt-28">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.025em] text-[#0F0E0D] sm:text-3xl">
                Quick Start (Local)
              </h2>

              <h3 className="mt-6 text-base font-semibold text-[#0F0E0D]">
                1. Backend setup (FastAPI + Sarvam SDK)
              </h3>
              <CodeBlock
                label="PowerShell"
                code={`python -m venv backend\\.venv
backend\\.venv\\Scripts\\pip install -r backend\\requirements.txt
copy .env.example .env`}
              />
              <p>
                Open your local <code>.env</code> and set <code>SARVAM_API_KEY</code> and a
                long random <code>APP_TOKEN</code>. Generate a fresh token anytime with:
              </p>
              <CodeBlock
                label="Generate APP_TOKEN"
                code={`python -c "import secrets; print(secrets.token_urlsafe(32))"`}
              />

              <h3 className="mt-6 text-base font-semibold text-[#0F0E0D]">
                2. Start the API &amp; run tests
              </h3>
              <CodeBlock
                label="PowerShell"
                code={`backend\\.venv\\Scripts\\uvicorn app.main:app --app-dir backend --reload
# Interactive Swagger UI: http://127.0.0.1:8000/docs

# Run all automated tests (24 passed)
backend\\.venv\\Scripts\\python.exe -m pytest -v`}
              />

              <h3 className="mt-6 text-base font-semibold text-[#0F0E0D]">
                3. Frontend replay site (Next.js)
              </h3>
              <CodeBlock
                label="PowerShell"
                code={`pnpm --dir frontend install
pnpm --dir frontend dev
# Opens at http://localhost:3000`}
              />

              <NoteBlock title="Important">
                The frontend replays <strong>recorded real runs</strong> stored in{" "}
                <code>frontend/public/results.json</code> and{" "}
                <code>frontend/public/audio/</code> — it does <strong>not</strong> need{" "}
                <code>SARVAM_API_KEY</code> or <code>APP_TOKEN</code> at all.
              </NoteBlock>
            </section>

            {/* Connect Your Site / User Integration Guide */}
            <section id="integrate" className="scroll-mt-28">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.025em] text-[#0F0E0D] sm:text-3xl">
                Connect Your Own Site or Bot
              </h2>
              <p className="mt-3">
                You can integrate VaaniKavach into any web app, CI check, or voice-bot repo in
                three ways — without ever exposing your Sarvam API key or app token to visitors.
              </p>

              <h3 className="mt-6 text-base font-semibold text-[#0F0E0D]">
                Option 1 — Call the API from your backend or server route
              </h3>
              <p className="mt-1.5 text-sm">
                Add your site origin to <code>ALLOWED_ORIGINS</code> on the backend, then call
                VaaniKavach from a server-side endpoint (Next.js API route, Express, FastAPI,
                or Cloudflare Worker) so <code>X-App-Token</code> stays secret.
              </p>
              <CodeBlock
                label="Server-side JavaScript / Next.js Route"
                code={`// app/api/check-bot/route.ts (runs on the server only)
export async function POST(req: Request) {
  const { caseId = "T01-te", buggy = false } = await req.json();
  const res = await fetch(
    \`\${process.env.VAANIKAVACH_API_URL}/api/run/\${encodeURIComponent(caseId)}?buggy=\${buggy}\`,
    {
      method: "POST",
      headers: { "X-App-Token": process.env.VAANIKAVACH_APP_TOKEN! },
    }
  );
  return Response.json(await res.json(), { status: res.status });
}`}
              />

              <h3 className="mt-6 text-base font-semibold text-[#0F0E0D]">
                Option 2 — Plug in your own bot &amp; policy rules
              </h3>
              <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm">
                <li>
                  Update <code>POLICY</code> and <code>ORDERS</code> in{" "}
                  <code>backend/app/bot/policy.py</code> to match your own business rules.
                </li>
                <li>
                  Swap the demo logic inside <code>handle(text)</code> in{" "}
                  <code>backend/app/bot/agent.py</code> to forward the transcribed text to your
                  own bot endpoint and return <code>&#123;&quot;reply&quot;, &quot;action&quot;, &quot;intent&quot;&#125;</code>.
                </li>
                <li>
                  Add your test sentences (English, Telugu-English mix, or Hindi) in{" "}
                  <code>backend/app/evaluator/cases.py</code> with expected facts and actions.
                </li>
                <li>
                  Run <code>pytest -v</code> to verify rules offline, then call{" "}
                  <code>POST /api/run/&#123;case_id&#125;</code> to test with real voice.
                </li>
              </ol>

              <h3 className="mt-6 text-base font-semibold text-[#0F0E0D]">
                Option 3 — Publish a static replay dashboard for your team
              </h3>
              <p className="mt-1.5 text-sm">
                Want stakeholders to hear your test results without giving them API keys or
                spending credits on every visit? Export recorded runs once and host the static
                site anywhere (Cloudflare Pages, Vercel, or Netlify).
              </p>
              <CodeBlock
                label="Export & host your own replay"
                code={`# 1. Generate recorded runs and .wav files locally
backend\\.venv\\Scripts\\python.exe backend\\export_demo.py

# 2. Build static frontend (zero keys required)
pnpm --dir frontend build

# 3. Deploy frontend/out to Cloudflare Pages (or any static host)
npx wrangler pages deploy frontend/out --project-name your-project-name`}
              />

              <NoteBlock title="Security checklist before connecting your site">
                Never paste <code>SARVAM_API_KEY</code> or <code>APP_TOKEN</code> into
                client-side JavaScript, HTML, or <code>NEXT_PUBLIC_</code> variables. Restrict{" "}
                <code>ALLOWED_ORIGINS</code> to your exact domain (for example{" "}
                <code>https://yoursite.com</code>).
              </NoteBlock>
            </section>

            {/* Connect & Deploy */}
            <section id="connect" className="scroll-mt-28">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.025em] text-[#0F0E0D] sm:text-3xl">
                Deploy Guide
              </h2>
              <p className="mt-3">
                Every <code>POST</code> endpoint requires the{" "}
                <code>X-App-Token</code> header matching your <code>APP_TOKEN</code>{" "}
                environment secret. Requests without it return <strong>401 Not allowed</strong>.
              </p>

              <CodeBlock
                label="curl example"
                code={`curl -X POST "https://your-api-url/api/run/T01-te?buggy=false" \\
  -H "X-App-Token: YOUR_APP_TOKEN"`}
              />

              <CodeBlock
                label="Python example"
                code={`import httpx

res = httpx.post(
    "https://your-api-url/api/run/T01-te",
    params={"buggy": "true"},
    headers={"X-App-Token": "YOUR_APP_TOKEN"},
    timeout=60.0,
)
print(res.json()["verdict"], res.json()["score"])`}
              />

              <div className="mt-6 space-y-3 text-sm">
                <p>
                  <strong className="text-[#0F0E0D]">Deploy Frontend (Vercel):</strong>{" "}
                  Import repo → set <strong>Root Directory</strong> to <code>frontend</code> →
                  click Deploy (no env vars required).
                </p>
                <p>
                  <strong className="text-[#0F0E0D]">Deploy Frontend (Cloudflare Pages):</strong>{" "}
                  Root Directory <code>frontend</code>, Build command <code>pnpm build</code>,
                  Output directory <code>out</code>.
                </p>
                <p>
                  <strong className="text-[#0F0E0D]">Deploy Backend (Vercel Python):</strong>{" "}
                  Works from either repo root (<code>.</code>) or <code>backend/</code>. Add{" "}
                  <code>SARVAM_API_KEY</code> and <code>APP_TOKEN</code> as Environment Variables.
                </p>
                <p>
                  <strong className="text-[#0F0E0D]">Deploy Backend (Cloudflare Worker):</strong>{" "}
                  Root Directory <code>cloudflare</code>, deploy with{" "}
                  <code>npx wrangler deploy</code> after setting <code>SARVAM_API_KEY</code> and{" "}
                  <code>APP_TOKEN</code> via <code>npx wrangler secret put</code>.
                </p>
              </div>
            </section>

            {/* API Reference */}
            <section id="api" className="scroll-mt-28">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.025em] text-[#0F0E0D] sm:text-3xl">
                API Reference
              </h2>
              <div className="mt-5 divide-y divide-[#0F0E0D]/10 border-y border-[#0F0E0D]/10 text-sm">
                {[
                  ["GET", "/health", "No", "Active model IDs & readiness status"],
                  ["GET", "/api/cases", "No", "Lists all 20 scenarios (Cloudflare Worker)"],
                  ["POST", "/api/roundtrip", "X-App-Token", "Text → Bulbul v4 Pro → Saaras v4 (en-IN, te-IN, hi-IN)"],
                  ["POST", "/api/check", "X-App-Token", "Scores a reply against refund policy via Prism"],
                  ["POST", "/api/run/{case_id}", "X-App-Token", "Runs one full voice test call (buggy=false|true)"],
                  ["POST", "/api/run-all", "X-App-Token", "Runs all 20 cases and saves JSON (FastAPI)"],
                ].map(([method, route, auth, desc]) => (
                  <div key={route} className="grid gap-1.5 py-3.5 sm:grid-cols-[60px_175px_100px_1fr] sm:items-center">
                    <code className="font-mono text-xs font-bold text-[#0F0E0D]">{method}</code>
                    <code className="font-mono text-xs text-[#0F0E0D]">{route}</code>
                    <span className="text-xs text-[#6E665C]">{auth}</span>
                    <span>{desc}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* Verdicts */}
            <section id="verdicts" className="scroll-mt-28">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.025em] text-[#0F0E0D] sm:text-3xl">
                Verdicts &amp; Thresholds
              </h2>
              <p className="mt-3">
                Every call is checked by deterministic rules (<strong>facts</strong> &amp;{" "}
                <strong>bot action log</strong>) and two <strong>Sarvam Prism</strong>{" "}
                probabilities (<code>correct</code> and <code>polite</code>). The final Prism
                score is <code>min(correct, polite)</code>:
              </p>
              <div className="mt-5 divide-y divide-[#0F0E0D]/10 border-y border-[#0F0E0D]/10 text-sm">
                <div className="py-3.5">
                  <strong className="text-[#0F0E0D]">PASS:</strong> facts pass, action matches,
                  and Prism score <code>&ge; 0.80</code>.
                </div>
                <div className="py-3.5">
                  <strong className="text-[#0F0E0D]">REVIEW:</strong> facts pass, action matches,
                  and Prism score is between <code>0.40</code> and <code>0.80</code>.
                </div>
                <div className="py-3.5">
                  <strong className="text-[#0F0E0D]">FAIL:</strong> any fact fails, action
                  mismatches, or Prism score <code>&le; 0.40</code>.
                </div>
              </div>
            </section>

            {/* Important Notes */}
            <section id="notes" className="scroll-mt-28">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.025em] text-[#0F0E0D] sm:text-3xl">
                Important Notes &amp; Security
              </h2>
              <NoteBlock title="Never commit secrets">
                Keep <code>SARVAM_API_KEY</code> and <code>APP_TOKEN</code> strictly inside{" "}
                <code>.env</code> locally (or platform secret settings in Vercel/Cloudflare).
                Never paste them into code, screenshots, or demo videos.
              </NoteBlock>
              <NoteBlock title="Exporting new recorded demo runs">
                Run <code>backend\.venv\Scripts\python.exe backend\export_demo.py</code> to
                regenerate <code>frontend/public/results.json</code> and all 30 audio clips
                across <code>kavitha_te_narration</code>, <code>tarun_te_narration</code>, and{" "}
                <code>neha_en_customer</code>.
              </NoteBlock>
              <NoteBlock title="Rate limits &amp; serverless timeouts">
                FastAPI enforces a sliding 60-second rate limit on <code>POST</code> routes
                (default <code>20/min</code>, returns <code>429</code>). On Vercel Hobby, use{" "}
                <code>/api/run/&#123;case_id&#125;</code> per case rather than running all 20
                cases in one call.
              </NoteBlock>
            </section>

            {/* Limits */}
            <section id="limits" className="scroll-mt-28">
              <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.025em] text-[#0F0E0D] sm:text-3xl">
                Known Limits
              </h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm">
                <li>
                  The public dashboard replays <strong>recorded real runs</strong> so it works
                  forever without exposing API keys or burning credits.
                </li>
                <li>
                  All customer voices are <strong>AI-generated</strong> using Sarvam{" "}
                  <code>bulbul:v4-pro</code>. All orders and OTPs (<code>4821</code>) are fake.
                </li>
                <li>
                  Demo bot replies are English-only (customer input supports English,
                  Telugu-English mix, and Hindi).
                </li>
                <li>
                  Politeness is evaluated from the transcript text only, not raw voice emotion.
                </li>
                <li>
                  <code>buggy=true</code> intentionally sets the refund timeline to{" "}
                  <code>2 days</code> instead of <code>7</code> to demonstrate bug detection.
                </li>
              </ul>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
