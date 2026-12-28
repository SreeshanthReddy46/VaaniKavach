"use client";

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

export function ArcScenarioList({
  scenarios,
  runs,
  selectedVoice,
  selectedIndex,
  onSelect,
}: ArcScenarioListProps) {
  const count = scenarios.length;

  const step = (delta: number) => {
    const next = (selectedIndex + delta + count) % count;
    onSelect(next);
  };

  return (
    <div className="relative flex flex-col justify-center">
      {/* Subtle decorative arc guide behind the turning list */}
      <svg
        aria-hidden="true"
        viewBox="0 0 120 360"
        className="pointer-events-none absolute top-1/2 -left-2 hidden h-[340px] w-24 -translate-y-1/2 text-[#0F0E0D]/12 lg:block"
        fill="none"
      >
        <path
          d="M 22 10 C 102 110, 102 250, 22 350"
          stroke="currentColor"
          strokeWidth="1.25"
        />
      </svg>

      {/* Arc Controls */}
      <div className="mb-3 flex items-center justify-between lg:mb-5">
        <span className="text-[11px] tracking-[0.22em] text-[#6E665C] uppercase">
          Turn Arc · {String(selectedIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Previous scenario"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#0F0E0D]/15 text-[#0F0E0D] transition hover:border-[#0F0E0D] hover:bg-[#0F0E0D] hover:text-[#FAF7F2]"
          >
            <ChevronUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Next scenario"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#0F0E0D]/15 text-[#0F0E0D] transition hover:border-[#0F0E0D] hover:bg-[#0F0E0D] hover:text-[#FAF7F2]"
          >
            <ChevronDown className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Desktop turning Arc List */}
      <div
        className="relative hidden h-[320px] items-center lg:flex"
        onWheel={(event) => {
          if (Math.abs(event.deltaY) < 12) return;
          event.preventDefault();
          step(event.deltaY > 0 ? 1 : -1);
        }}
      >
        {scenarios.map((sc) => {
          const run = runs.find(
            (r) => r.voice === selectedVoice && r.scenario_index === sc.index
          );
          const rawDelta = sc.index - selectedIndex;
          // Wrap shortest distance so the list turns seamlessly around the arc.
          let offset = rawDelta;
          if (offset > count / 2) offset -= count;
          if (offset < -count / 2) offset += count;

          const angle = offset * 0.42; // radians along the arc
          const arcX = Math.cos(angle) * 44 - 16; // curves outward at the center
          const arcY = offset * 62;
          const rotateDeg = offset * 6.5;
          const distance = Math.abs(offset);
          const isActive = offset === 0;
          const opacity = isActive ? 1 : Math.max(0.24, 0.78 - distance * 0.24);
          const scale = isActive ? 1 : Math.max(0.82, 0.94 - distance * 0.05);

          return (
            <motion.button
              key={sc.id + sc.index}
              type="button"
              onClick={() => onSelect(sc.index)}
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
                stiffness: 220,
                damping: 26,
                mass: 0.9,
              }}
              className="group absolute left-0 flex w-full cursor-pointer items-center justify-between pr-4 text-left focus:outline-none"
            >
              <div className="flex items-center gap-3">
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? "h-2.5 w-2.5 bg-[#0F0E0D]"
                      : "h-1.5 w-1.5 bg-[#0F0E0D]/30 group-hover:bg-[#0F0E0D]/60"
                  }`}
                />
                <div>
                  <div
                    className={`font-[family-name:var(--font-display)] leading-tight tracking-[-0.03em] transition-colors ${
                      isActive
                        ? "text-2xl font-bold text-[#0F0E0D]"
                        : "text-xl font-medium text-[#3A3530] group-hover:text-[#0F0E0D]"
                    }`}
                  >
                    {sc.title}
                  </div>
                  <div className="mt-0.5 text-[11px] tracking-[0.14em] text-[#6E665C] uppercase">
                    {sc.id} · {run?.verdict ?? "—"}
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Mobile / Tablet fallback list */}
      <div className="flex gap-2 overflow-x-auto pb-2 lg:hidden">
        {scenarios.map((sc) => {
          const run = runs.find(
            (r) => r.voice === selectedVoice && r.scenario_index === sc.index
          );
          const isActive = sc.index === selectedIndex;
          return (
            <button
              key={sc.id + sc.index}
              type="button"
              onClick={() => onSelect(sc.index)}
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
