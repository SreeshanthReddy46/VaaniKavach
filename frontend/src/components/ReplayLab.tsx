"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ArcScenarioList } from "@/components/ArcScenarioList";
import { WaveformPlayer } from "@/components/WaveformPlayer";
import {
  checkBackendHealth,
  getDefaultApiBase,
  runLiveCase,
  type HealthResponse,
} from "@/lib/api";
import type { DemoResultsPayload, DemoRun } from "@/types/demo";

function Meter({ label, value, detail }: { label: string; value: number; detail: string }) {
  const pct = Math.max(0, Math.min(100, value * 100));
  return (
    <div className="border-t border-[#0F0E0D]/10 pt-4">
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <span className="text-sm font-medium text-[#0F0E0D]">{label}</span>
        <span className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.02em] text-[#0F0E0D]">
          {pct.toFixed(1)}%
        </span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#0F0E0D]/10">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="h-full rounded-full bg-[#0F0E0D]"
        />
      </div>
      <p className="mt-2 text-xs text-[#6E665C]">{detail}</p>
    </div>
  );
}

export function ReplayLab() {
  const trackRef = useRef<HTMLElement | null>(null);
  const isProgrammaticScrollRef = useRef(false);
  const scrollTimerRef = useRef<number | null>(null);
  const [data, setData] = useState<DemoResultsPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [voice, setVoice] = useState<string>("");
  const [scenarioIndex, setScenarioIndex] = useState<number>(0);
  const [playingKey, setPlayingKey] = useState<"customer" | "bot" | null>(null);

  // Optional live backend connection (tokens stay strictly in session memory).
  const [liveOpen, setLiveOpen] = useState(false);
  const [apiBase, setApiBase] = useState(() => getDefaultApiBase());
  const [appToken, setAppToken] = useState("");
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [liveLoading, setLiveLoading] = useState(false);
  const [liveError, setLiveError] = useState<string | null>(null);
  const [liveResult, setLiveResult] = useState<DemoRun | null>(null);

  const voiceRuns = data?.runs.filter((item) => item.voice === voice) ?? [];
  const visibleScenarios = data
    ? data.scenarios.filter((sc) => voiceRuns.some((r) => r.scenario_index === sc.index))
    : [];

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // Pin Replay Lab strictly through this voice's visible scenarios, then release cleanly.
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (isProgrammaticScrollRef.current || visibleScenarios.length <= 1) return;
    const clamped = Math.max(0, Math.min(1, latest));
    const pos = Math.min(
      visibleScenarios.length - 1,
      Math.floor(clamped * visibleScenarios.length)
    );
    const targetScenario = visibleScenarios[pos];
    if (targetScenario && targetScenario.index !== scenarioIndex) {
      setPlayingKey(null);
      setScenarioIndex(targetScenario.index);
    }
  });

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
    };
  }, []);

  useEffect(() => {
    fetch("/results.json")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<DemoResultsPayload>;
      })
      .then((payload) => {
        setData(payload);
        setVoice(payload.voices[0]?.id ?? "");
      })
      .catch(() => setError("Recorded runs could not be loaded from results.json."));
  }, []);

  const jumpToScenario = (index: number) => {
    setPlayingKey(null);
    setScenarioIndex(index);
    const track = trackRef.current;
    const pos = visibleScenarios.findIndex((s) => s.index === index);
    if (!track || pos < 0 || visibleScenarios.length <= 1) return;
    if (window.innerWidth >= 1024) {
      const scrollable = track.offsetHeight - window.innerHeight;
      if (scrollable > 0) {
        isProgrammaticScrollRef.current = true;
        if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
        const targetRatio = (pos + 0.5) / visibleScenarios.length;
        const top = track.getBoundingClientRect().top + window.scrollY + scrollable * targetRatio;
        window.scrollTo({ top, behavior: "smooth" });
        scrollTimerRef.current = window.setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 650);
      }
    }
  };

  const activeRun: DemoRun | undefined =
    voiceRuns.find((item) => item.scenario_index === scenarioIndex) ?? voiceRuns[0];
  const passCount = voiceRuns.filter((r) => r.verdict === "PASS").length;
  const reviewCount = voiceRuns.filter((r) => r.verdict === "REVIEW").length;
  const failCount = voiceRuns.filter((r) => r.verdict === "FAIL" || r.verdict === "ERROR").length;
  const desktopTrackClass =
    visibleScenarios.length <= 2 ? "lg:h-[150vh]" : "lg:h-[240vh]";

  return (
    <section
      id="replay"
      ref={trackRef}
      className={`relative mx-auto max-w-6xl px-4 py-12 sm:px-6 ${desktopTrackClass} lg:py-0`}
    >
      <div className="lg:sticky lg:top-0 lg:flex lg:min-h-[100dvh] lg:flex-col lg:justify-center lg:py-20">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-xs tracking-[0.26em] text-[#6E665C] uppercase">
              Replay Lab · Scroll to step through calls
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-[clamp(1.75rem,5.5vw,3rem)] leading-[1.08] font-bold tracking-[-0.03em] text-[#0F0E0D]">
              Hear every call. Scrub every wave.
            </h2>
          </div>

          <div className="flex gap-8 border-b border-[#0F0E0D]/12 pb-3">
            <div>
              <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#0F0E0D]">
                {passCount}
              </div>
              <div className="text-[11px] tracking-[0.16em] text-[#6E665C] uppercase">Pass</div>
            </div>
            <div>
              <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#0F0E0D]">
                {reviewCount}
              </div>
              <div className="text-[11px] tracking-[0.16em] text-[#6E665C] uppercase">Review</div>
            </div>
            <div>
              <div className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#0F0E0D]">
                {failCount}
              </div>
              <div className="text-[11px] tracking-[0.16em] text-[#6E665C] uppercase">Fail</div>
            </div>
          </div>
        </div>

        {error && (
          <div className="rounded-[2rem] border border-[#0F0E0D]/15 bg-[#F0E9DC] p-10 text-center text-sm text-[#3A3530]">
            {error}
          </div>
        )}

        {data && (
          <div className="space-y-6">
            {/* Voice switcher + optional Live Backend trigger */}
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-[#0F0E0D]/12 pb-3">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="text-xs tracking-[0.2em] text-[#6E665C] uppercase">
                  Voice
                </span>
                {data.voices.map((v) => {
                  const active = v.id === voice;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setPlayingKey(null);
                        setLiveResult(null);
                        setVoice(v.id);
                      }}
                      className={`cursor-pointer border-b-2 pb-1 text-sm font-medium transition-all duration-200 ${
                        active
                          ? "border-[#0F0E0D] text-[#0F0E0D]"
                          : "border-transparent text-[#6E665C] hover:text-[#0F0E0D]"
                      }`}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setLiveOpen((v) => !v)}
                className="cursor-pointer border-b border-[#0F0E0D]/40 pb-0.5 text-xs font-semibold tracking-[0.16em] text-[#0F0E0D] uppercase transition hover:border-[#0F0E0D]"
              >
                {liveOpen ? "Close Live API" : "Connect Live Backend"}
              </button>
            </div>

            {/* Optional Live Backend Runner (zero secrets persisted) */}
            <AnimatePresence>
              {liveOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="grid gap-3 border-b border-[#0F0E0D]/12 pb-5 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_auto_auto] lg:items-end">
                    <label className="block text-xs text-[#6E665C]">
                      Backend URL (Vercel / Cloudflare Worker)
                      <input
                        type="url"
                        value={apiBase}
                        onChange={(e) => setApiBase(e.target.value)}
                        placeholder="https://your-api.vercel.app"
                        className="mt-1 w-full rounded-xl border border-[#0F0E0D]/18 bg-[#FAF7F2] px-3 py-2 text-sm text-[#0F0E0D] focus:border-[#0F0E0D] focus:outline-none"
                      />
                    </label>
                    <label className="block text-xs text-[#6E665C]">
                      X-App-Token (session only)
                      <input
                        type="password"
                        value={appToken}
                        onChange={(e) => setAppToken(e.target.value)}
                        placeholder="Paste token privately"
                        autoComplete="off"
                        className="mt-1 w-full rounded-xl border border-[#0F0E0D]/18 bg-[#FAF7F2] px-3 py-2 text-sm text-[#0F0E0D] focus:border-[#0F0E0D] focus:outline-none"
                      />
                    </label>
                    <button
                      type="button"
                      disabled={liveLoading}
                      onClick={async () => {
                        setLiveError(null);
                        setLiveLoading(true);
                        try {
                          const info = await checkBackendHealth(apiBase);
                          setHealth(info);
                        } catch (err) {
                          setHealth(null);
                          setLiveError(err instanceof Error ? err.message : "Health check failed.");
                        } finally {
                          setLiveLoading(false);
                        }
                      }}
                      className="cursor-pointer rounded-full border border-[#0F0E0D]/25 px-4 py-2 text-xs font-semibold text-[#0F0E0D] transition hover:border-[#0F0E0D] disabled:opacity-50"
                    >
                      Check Health
                    </button>
                    <button
                      type="button"
                      disabled={liveLoading || !activeRun}
                      onClick={async () => {
                        if (!activeRun) return;
                        setLiveError(null);
                        setLiveLoading(true);
                        try {
                          const res = await runLiveCase(apiBase, appToken, activeRun.id, activeRun.buggy);
                          setLiveResult(res);
                        } catch (err) {
                          setLiveError(err instanceof Error ? err.message : "Live run failed.");
                        } finally {
                          setLiveLoading(false);
                        }
                      }}
                      className="cursor-pointer rounded-full bg-[#0F0E0D] px-5 py-2 text-xs font-semibold text-[#FAF7F2] transition hover:opacity-85 disabled:opacity-50"
                    >
                      {liveLoading ? "Running..." : `Run ${activeRun?.id ?? ""} Live`}
                    </button>

                    {(health || liveError || liveResult) && (
                      <div className="text-xs sm:col-span-4">
                        {health && !liveError && (
                          <span className="mr-4 text-[#0F0E0D]">
                            Connected ({health.runtime || "fastapi"}) · {health.tts_model} · {health.prism_model}
                          </span>
                        )}
                        {liveError && <span className="text-[#991b1b]">{liveError}</span>}
                        {liveResult && (
                          <span className="block pt-1 font-medium text-[#0F0E0D]">
                            Live result for {liveResult.id}: {liveResult.verdict} (score {liveResult.score}) — &ldquo;{liveResult.reply}&rdquo;
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Turning Arc Scenario List + Scrubbable Call Inspector */}
            <div className="grid gap-8 lg:grid-cols-[0.34fr_0.66fr] lg:items-center">
              <ArcScenarioList
                scenarios={visibleScenarios}
                runs={data.runs}
                selectedVoice={voice}
                selectedIndex={visibleScenarios.findIndex((s) => s.index === (activeRun?.scenario_index ?? scenarioIndex))}
                onSelect={(pos) => {
                  const target = visibleScenarios[pos];
                  if (target) jumpToScenario(target.index);
                }}
              />

              <AnimatePresence mode="wait">
                {activeRun && (
                  <motion.div
                    key={`${activeRun.voice}-${activeRun.scenario_index}`}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-[1.5rem] border border-[#0F0E0D]/12 bg-[#F0E9DC]/70 p-4 sm:rounded-[2rem] sm:p-8"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0F0E0D]/12 pb-5">
                      <div>
                        <div className="text-xs tracking-[0.2em] text-[#6E665C] uppercase">
                          {activeRun.id} · {activeRun.lang} · intent: {activeRun.intent}
                        </div>
                        <h3 className="mt-1.5 font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em] text-[#0F0E0D] sm:text-3xl">
                          {activeRun.title}
                        </h3>
                        <p className="mt-1.5 text-sm text-[#3A3530]">
                          {activeRun.reason || activeRun.expected}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-[#0F0E0D]">
                          {activeRun.verdict}
                        </div>
                        <div className="text-xs text-[#6E665C]">
                          {activeRun.buggy ? "Planted 2-day bug" : "Expected policy"}
                        </div>
                      </div>
                    </div>

                    {/* Dual Scrubbable Waveform Players */}
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <div className="rounded-[1.5rem] bg-[#FAF7F2] p-5">
                        <WaveformPlayer
                          src={activeRun.customer_audio}
                          label="Customer"
                          sublabel="Bulbul v4 Pro"
                          isPlaying={playingKey === "customer"}
                          onPlayToggle={() =>
                            setPlayingKey((prev) => (prev === "customer" ? null : "customer"))
                          }
                        />
                        <p className="mt-4 text-xs text-[#6E665C]">Sent</p>
                        <p className="text-sm text-[#0F0E0D]">{activeRun.customer}</p>
                        <p className="mt-2.5 text-xs text-[#6E665C]">Saaras v4 heard</p>
                        <p className="text-sm text-[#3A3530]">{activeRun.heard}</p>
                      </div>

                      <div className="rounded-[1.5rem] bg-[#0F0E0D] p-5 text-[#FAF7F2]">
                        <WaveformPlayer
                          src={activeRun.bot_audio}
                          label="Demo Bot"
                          sublabel="Bulbul v4 Pro"
                          dark
                          isPlaying={playingKey === "bot"}
                          onPlayToggle={() =>
                            setPlayingKey((prev) => (prev === "bot" ? null : "bot"))
                          }
                        />
                        <p className="mt-4 text-xs text-[#FAF7F2]/55">Saaras v4 heard from bot</p>
                        <p className="text-sm text-[#FAF7F2]">{activeRun.reply}</p>
                        <p className="mt-2.5 text-xs text-[#FAF7F2]/55">Action logged</p>
                        <p className="font-mono text-xs text-[#FAF7F2]/90">
                          {activeRun.action} (expected: {activeRun.expected_action})
                        </p>
                      </div>
                    </div>

                    {/* Checks Breakdown */}
                    <div className="mt-5 grid gap-4 sm:grid-cols-2">
                      <Meter
                        label="Prism Correctness"
                        value={activeRun.scores?.correct ?? activeRun.score}
                        detail="Policy accuracy checked by Sarvam Prism"
                      />
                      <Meter
                        label="Prism Polite Tone"
                        value={activeRun.scores?.polite ?? activeRun.score}
                        detail="Evaluated from transcript text only"
                      />
                      <div className="border-t border-[#0F0E0D]/10 pt-3.5 text-sm">
                        <div className="flex justify-between">
                          <span className="font-medium text-[#0F0E0D]">Facts Check</span>
                          <span className="font-semibold tracking-[0.14em] uppercase">
                            {activeRun.facts ? "PASS" : "FAIL"}
                          </span>
                        </div>
                      </div>
                      <div className="border-t border-[#0F0E0D]/10 pt-3.5 text-sm">
                        <div className="flex justify-between">
                          <span className="font-medium text-[#0F0E0D]">Action Log Check</span>
                          <span className="font-semibold tracking-[0.14em] uppercase">
                            {activeRun.action_ok ? "PASS" : "FAIL"}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
