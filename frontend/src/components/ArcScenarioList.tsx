"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { DemoRun, ScenarioOption } from "@/types/demo";

interface ArcScenarioListProps {
  scenarios: ScenarioOption[];
  runs: DemoRun[];
  selectedVoice: string;
  selectedIndex: number;
  onSelect: (index: number) => void;
}

const WHEEL_THRESHOLD = 90; // higher = slower, more deliberate scroll
const WHEEL_COOLDOWN_MS = 380;

export function ArcScenarioList({
  scenarios,
  runs,
  selectedVoice,
  selectedIndex,
  onSelect,
}: ArcScenarioListProps) {
  const count = scenarios.length;
  const maxIndex = Math.max(0, count - 1);
  const wheelAccumRef = useRef(0);
  const lastStepRef = useRef(0);

  const stepClamped = (delta: number) => {
    const next = Math.max(0, Math.min(maxIndex, selectedIndex + delta));
    if (next !== selectedIndex) {
      onSelect(next);
    }
  };

  const handleWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    const goingDown = event.deltaY > 0;
    const goingUp = event.deltaY < 0;

    // Allow the page itself to continue scrolling once we reach either end.
    if ((goingDown && selectedIndex >= maxIndex) || (goingUp && selectedIndex <= 0)) {
      wheelAccumRef.current = 0;
      return;
    }

    event.preventDefault();
    const now = performance.now();
    if (now - lastStepRef.current < WHEEL_COOLDOWN_MS) {
      return;
    }

    wheelAccumRef.current += event.deltaY;
    if (Math.abs(wheelAccumRef.current) >= WHEEL_THRESHOLD) {
      const direction = wheelAccumRef.current > 0 ? 1 : -1;
      wheelAccumRef.current = 0;
      lastStepRef.current = now;
      stepClamped(direction);
    }
  };

  const progressPct = maxIndex > 0 ? (selectedIndex / maxIndex) * 100 : 100;

  return (
    <div className="relative flex flex-col justify-center">
      {/* Subtle decorative arc guide behind the turning list */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 380"
        className="pointer-events-none absolute top-1/2 -left-1 hidden h-[360px] w-24 -translate-y-1/2 text-[#0F0E0D]/12 lg:block"
        fill="none"
      >
        <path
          d="M 18 14 C 92 120, 92 260, 18 366"
          stroke="currentColor"
          strokeWidth="1.25"
        />
      </svg>

      {/* Header & controls */}
      <div className="mb-4 flex items-center justify-between lg:mb-6">
        <div>
          <span className="text-[11px] tracking-[0.22em] text-[#6E665C] uppercase">
            Scroll Arc · {String(selectedIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
          </span>
          <div className="mt-1.5 h-px w-28 overflow-hidden bg-[#0F0E0D]/12">
            <motion.div
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="h-full bg-[#0F0E0D]"
            />
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={selectedIndex <= 0}
            onClick={() => stepClamped(-1)}
            aria-label="Previous scenario"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#0F0E0D]/15 text-[#0F0E0D] transition hover:border-[#0F0E0D] hover:bg-[#0F0E0D] hover:text-[#FAF7F2] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[#0F0E0D]/15 disabled:hover:bg-transparent disabled:hover:text-[#0F0E0D]"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            disabled={selectedIndex >= maxIndex}
            onClick={() => stepClamped(1)}
            aria-label="Next scenario"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#0F0E0D]/15 text-[#0F0E0D] transition hover:border-[#0F0E0D] hover:bg-[#0F0E0D] hover:text-[#FAF7F2] disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-[#0F0E0D]/15 disabled:hover:bg-transparent disabled:hover:text-[#0F0E0D]"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Desktop slow-scroll turning Arc List (stops cleanly at first & last) */}
      <div
        onWheel={handleWheel}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            stepClamped(1);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            stepClamped(-1);
          }
        }}
        className="relative hidden h-[360px] items-center overflow-hidden pl-4 focus:outline-none lg:flex"
      >
        {scenarios.map((sc, pos) => {
          const run = runs.find(
            (r) => r.voice === selectedVoice && r.scenario_index === sc.index
          );
          const offset = pos - selectedIndex;
          const distance = Math.abs(offset);
          const isActive = offset === 0;

          // Smooth curved path: center item juts gently forward right on the focal line.
          const clampedAngle = Math.max(-1.35, Math.min(1.35, offset * 0.42));
          const arcX = Math.cos(clampedAngle) * 34 - 10;
          const arcY = offset * 68;
          const rotateDeg = Math.max(-16, Math.min(16, offset * 5.2));
          const opacity =
            distance > 2.5 ? 0 : isActive ? 1 : Math.max(0.22, 0.78 - distance * 0.25);
          const scale = isActive ? 1.02 : Math.max(0.84, 0.94 - distance * 0.05);

          return (
            <motion.button
              key={sc.id + sc.index}
              type="button"
              onClick={() => onSelect(pos)}
              initial={false}
              animate={{
                x: arcX,
                y: arcY,
                rotate: rotateDeg,
                opacity,
                scale,
              }}
              transition={{
                type: "spring",
                stiffness: 115,
                damping: 24,
                mass: 1.25,
              }}
              style={{ transformOrigin: "left center" }}
              className="group absolute left-3 flex w-[calc(100%-24px)] cursor-pointer items-center text-left focus:outline-none"
            >
              <div className="flex items-center gap-3.5">
                <span
                  className={`block shrink-0 rounded-full transition-all duration-500 ${
                    isActive
                      ? "h-2.5 w-2.5 bg-[#0F0E0D]"
                      : "h-1.5 w-1.5 bg-[#0F0E0D]/28 group-hover:bg-[#0F0E0D]/60"
                  }`}
                />
                <div className="min-w-0">
                  <div
                    className={`font-[family-name:var(--font-display)] leading-snug tracking-[-0.03em] whitespace-nowrap transition-colors duration-300 ${
                      isActive
                        ? "text-[26px] font-bold text-[#0F0E0D]"
                        : "text-[20px] font-medium text-[#3A3530] group-hover:text-[#0F0E0D]"
                    }`}
                  >
                    {sc.title}
                  </div>
                  <div
                    className={`mt-0.5 text-[11px] tracking-[0.14em] uppercase transition-colors duration-300 ${
                      isActive ? "text-[#3A3530]" : "text-[#6E665C]"
                    }`}
                  >
                    {sc.id} · {run?.verdict ?? "—"}
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Mobile / Tablet horizontal scroll strip */}
      <div className="flex max-w-full snap-x snap-mandatory gap-3 overflow-x-auto pb-2 lg:hidden">
        {scenarios.map((sc, pos) => {
          const run = runs.find(
            (r) => r.voice === selectedVoice && r.scenario_index === sc.index
          );
          const isActive = pos === selectedIndex;
          return (
            <button
              key={sc.id + sc.index}
              type="button"
              onClick={() => onSelect(pos)}
              className={`shrink-0 cursor-pointer border-b-2 px-3 py-2 text-left transition-colors ${
                isActive
                  ? "border-[#0F0E0D] text-[#0F0E0D]"
                  : "border-transparent text-[#6E665C]"
              }`}
            >
              <div className="font-[family-name:var(--font-display)] text-sm font-semibold whitespace-nowrap">
                {sc.title}
              </div>
              <div className="text-[10px] tracking-[0.12em] uppercase">
                {run?.verdict ?? "—"}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
