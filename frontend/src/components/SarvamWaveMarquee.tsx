"use client";

import { AudioLines, BrainCircuit, Mic, ShieldCheck } from "lucide-react";

const PRODUCTS = [
  { name: "Bulbul v4 Pro", role: "Expressive Voice", Icon: AudioLines },
  { name: "Saaras v4", role: "Speech to Text", Icon: Mic },
  { name: "Sarvam 105B", role: "Intent Routing", Icon: BrainCircuit },
  { name: "Sarvam Prism", role: "Calibrated Judging", Icon: ShieldCheck },
];

// Repeated list produces a seamless infinite wavy loop across ultra-wide screens.
const TRACK = [...PRODUCTS, ...PRODUCTS, ...PRODUCTS, ...PRODUCTS];

export function SarvamWaveMarquee() {
  return (
    <section
      id="overview"
      aria-label="Sarvam AI products powering VaaniKavach"
      className="relative overflow-hidden py-14 sm:py-20"
    >
      <div className="mx-auto mb-8 max-w-6xl px-6 text-center">
        <p className="text-xs tracking-[0.26em] text-[#6E665C] uppercase">
          Powered by the Sarvam AI stack
        </p>
      </div>

      <div className="relative overflow-hidden py-6">
        {/* Soft cream edge fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-0 z-10 w-16 bg-gradient-to-r from-[#FAF7F2] to-transparent sm:w-32"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 bottom-0 z-10 w-16 bg-gradient-to-l from-[#FAF7F2] to-transparent sm:w-32"
        />

        <div className="animate-marquee items-center gap-12 sm:gap-16">
          {TRACK.map((product, index) => {
            const Icon = product.Icon;
            return (
              <div
                key={`${product.name}-${index}`}
                style={{ animationDelay: `${(index % 4) * -0.85}s` }}
                className="wave-item flex shrink-0 items-center gap-4 rounded-full border border-[#0F0E0D]/12 bg-[#FAF7F2] px-7 py-4 transition-colors duration-300 hover:border-[#0F0E0D] hover:bg-[#0F0E0D] hover:text-[#FAF7F2]"
              >
                <Icon className="h-5 w-5 shrink-0" strokeWidth={1.75} />
                <span className="font-[family-name:var(--font-display)] text-lg font-semibold tracking-[-0.02em] whitespace-nowrap sm:text-xl">
                  {product.name}
                </span>
                <span className="hidden text-xs opacity-55 sm:inline whitespace-nowrap">
                  {product.role}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
