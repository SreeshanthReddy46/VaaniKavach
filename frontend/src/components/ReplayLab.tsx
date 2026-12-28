"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import type { DemoResultsPayload, DemoRun } from "@/types/demo";

function Waveform({ playing, dark = false }: { playing: boolean; dark?: boolean }) {
  return (
    <div className="flex h-7 flex-1 items-center gap-[3px] overflow-hidden" aria-hidden="true">
      {Array.from({ length: 24 }).map((_, index) => (
        <span
          key={index}
          style={playing ? { animationDelay: `${(index % 6) * 0.11}s` } : undefined}
          className={`w-full rounded-full transition-colors duration-200 ${
            playing
              ? `audio-bar-playing ${dark ? "bg-[#FAF7F2]" : "bg-[#0F0E0D]"}`
              : `h-1.5 ${dark ? "bg-[#FAF7F2]/25" : "bg-[#0F0E0D]/20"}`
          }`}
        />
      ))}
    </div>
  );
}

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
  const [data, setData] = useState<DemoResultsPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [voice, setVoice] = useState<string>("");
  const [scenarioIndex, setScenarioIndex] = useState<number>(0);
  const [playingKey, setPlayingKey] = useState<"customer" | "bot" | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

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

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setPlayingKey(null);
  };

  const togglePlay = (who: "customer" | "bot", src: string) => {
    const normalizedSrc = src.startsWith("/") ? src : `/${src}`;
    if (playingKey === who && audioRef.current && !audioRef.current.paused) {
      stopAudio();
      return;
    }
    stopAudio();
    const audio = new Audio(normalizedSrc);
    audioRef.current = audio;
    setPlayingKey(who);
    audio.onended = () => setPlayingKey(null);
    audio.play().catch(() => setPlayingKey(null));
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) audioRef.current.pause();
    };
  }, []);

  const activeRun: DemoRun | undefined = data?.runs.find(
    (item) => item.voice === voice && item.scenario_index === scenarioIndex
  );

  const voiceRuns = data?.runs.filter((item) => item.voice === voice) ?? [];
  const passCount = voiceRuns.filter((r) => r.verdict === "PASS").length;
  const reviewCount = voiceRuns.filter((r) => r.verdict === "REVIEW").length;
  const failCount = voiceRuns.filter((r) => r.verdict === "FAIL" || r.verdict === "ERROR").length;

  return (
    <section id="replay" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-20">
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="mb-10 flex flex-wrap items-end justify-between gap-6"
      >
        <div>
          <p className="text-xs tracking-[0.26em] text-[#6E665C] uppercase">
            Replay Lab · Recorded Real Runs
          </p>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-bold tracking-[-0.03em] text-[#0F0E0D] sm:text-5xl">
            Hear every call. Inspect every verdict.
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
      </motion.div>

      {error && (
        <div className="rounded-[2rem] border border-[#0F0E0D]/15 bg-[#F0E9DC] p-10 text-center text-sm text-[#3A3530]">
          {error}
        </div>
      )}

      {data && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-8"
        >
          {/* Voice switcher (minimal underline tabs, no badges/pills) */}
          <div className="flex flex-wrap items-center gap-6 border-b border-[#0F0E0D]/12 pb-3">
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
                    stopAudio();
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

          {/* Scenario selector + Inspector */}
          <div className="grid gap-6 lg:grid-cols-[0.34fr_0.66fr]">
            <div className="flex flex-col gap-2.5">
              {data.scenarios.map((sc) => {
                const run = data.runs.find(
                  (r) => r.voice === voice && r.scenario_index === sc.index
                );
                const selected = sc.index === scenarioIndex;
                return (
                  <button
                    key={sc.id + sc.index}
                    type="button"
                    onClick={() => {
                      stopAudio();
                      setScenarioIndex(sc.index);
                    }}
                    className={`flex cursor-pointer items-center justify-between rounded-[1.4rem] border px-5 py-4 text-left transition-all duration-200 ${
                      selected
                        ? "border-[#0F0E0D] bg-[#0F0E0D] text-[#FAF7F2]"
                        : "border-[#0F0E0D]/12 bg-[#FAF7F2] text-[#0F0E0D] hover:border-[#0F0E0D]/45"
                    }`}
                  >
                    <div>
                      <div className="font-[family-name:var(--font-display)] text-base font-semibold">
                        {sc.title}
                      </div>
                      <div
                        className={`mt-0.5 text-xs ${
                          selected ? "text-[#FAF7F2]/60" : "text-[#6E665C]"
                        }`}
                      >
                        {sc.id}
                      </div>
                    </div>
                    <span className="text-xs font-semibold tracking-[0.16em] uppercase">
                      {run?.verdict ?? "—"}
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              {activeRun && (
                <motion.div
                  key={`${activeRun.voice}-${activeRun.scenario_index}`}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-[2rem] border border-[#0F0E0D]/12 bg-[#F0E9DC]/70 p-6 sm:p-9"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#0F0E0D]/12 pb-6">
                    <div>
                      <div className="text-xs tracking-[0.2em] text-[#6E665C] uppercase">
                        {activeRun.id} · {activeRun.lang} · intent: {activeRun.intent}
                      </div>
                      <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.02em] text-[#0F0E0D] sm:text-3xl">
                        {activeRun.title}
                      </h3>
                      <p className="mt-2 text-sm text-[#3A3530]">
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

                  {/* Dual Audio Players */}
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-[1.5rem] bg-[#FAF7F2] p-5">
                      <div className="mb-3 flex items-center justify-between text-xs text-[#6E665C]">
                        <span className="font-semibold text-[#0F0E0D]">Customer</span>
                        <span>Bulbul v4 Pro</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => togglePlay("customer", activeRun.customer_audio)}
                          aria-label="Play customer audio"
                          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0F0E0D] text-[#FAF7F2] transition-transform hover:scale-105"
                        >
                          {playingKey === "customer" ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4 translate-x-[1px]" />
                          )}
                        </button>
                        <Waveform playing={playingKey === "customer"} />
                      </div>
                      <p className="mt-4 text-xs text-[#6E665C]">Sent</p>
                      <p className="text-sm text-[#0F0E0D]">{activeRun.customer}</p>
                      <p className="mt-3 text-xs text-[#6E665C]">Saaras v4 heard</p>
                      <p className="text-sm text-[#3A3530]">{activeRun.heard}</p>
                    </div>

                    <div className="rounded-[1.5rem] bg-[#0F0E0D] p-5 text-[#FAF7F2]">
                      <div className="mb-3 flex items-center justify-between text-xs text-[#FAF7F2]/60">
                        <span className="font-semibold text-[#FAF7F2]">Demo Bot</span>
                        <span>Bulbul v4 Pro</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => togglePlay("bot", activeRun.bot_audio)}
                          aria-label="Play bot audio"
                          className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FAF7F2] text-[#0F0E0D] transition-transform hover:scale-105"
                        >
                          {playingKey === "bot" ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4 translate-x-[1px]" />
                          )}
                        </button>
                        <Waveform playing={playingKey === "bot"} dark />
                      </div>
                      <p className="mt-4 text-xs text-[#FAF7F2]/55">Saaras v4 heard from bot</p>
                      <p className="text-sm text-[#FAF7F2]">{activeRun.reply}</p>
                      <p className="mt-3 text-xs text-[#FAF7F2]/55">Action logged</p>
                      <p className="font-mono text-xs text-[#FAF7F2]/90">
                        {activeRun.action} (expected: {activeRun.expected_action})
                      </p>
                    </div>
                  </div>

                  {/* Checks Breakdown */}
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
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
                    <div className="border-t border-[#0F0E0D]/10 pt-4 text-sm">
                      <div className="flex justify-between">
                        <span className="font-medium text-[#0F0E0D]">Facts Check</span>
                        <span className="font-semibold tracking-[0.14em] uppercase">
                          {activeRun.facts ? "PASS" : "FAIL"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#6E665C]">
                        Whole-word number and phrase matching against policy.
                      </p>
                    </div>
                    <div className="border-t border-[#0F0E0D]/10 pt-4 text-sm">
                      <div className="flex justify-between">
                        <span className="font-medium text-[#0F0E0D]">Action Log Check</span>
                        <span className="font-semibold tracking-[0.14em] uppercase">
                          {activeRun.action_ok ? "PASS" : "FAIL"}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#6E665C]">
                        Ensures the bot never fakes or misfires a cancellation.
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </section>
  );
}
