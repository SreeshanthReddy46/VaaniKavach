"use client";

import { AudioLines, BrainCircuit, Mic, ShieldCheck } from "lucide-react";

const PRODUCTS = [
  { name: "Bulbul v4 Pro", Icon: AudioLines },
  { name: "Saaras v4", Icon: Mic },
  { name: "Sarvam 105B", Icon: BrainCircuit },
  { name: "Sarvam Prism", Icon: ShieldCheck },
];

// Repeated list creates a seamless infinite wavy typography flow.
const TRACK = [...PRODUCTS, ...PRODUCTS, ...PRODUCTS, ...PRODUCTS];

export function SarvamWaveMarquee() {
  return (
    <section
      id="overview"
      aria-label="Sarvam AI products powering VaaniKavach"
      className="relative overflow-hidden py-16 sm:py-24"
    >
      <div className="mx-auto mb-10 max-w-6xl px-6 text-center">
        <p className="text-xs tracking-[0.26em] text-[#6E665C] uppercase">
          Built with Sarvam AI
        </p>
      </div>

      <div className="relative overflow-hidden py-8">
        {/* Soft cream edge fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 left-0 z-10 w-20 bg-gradient-to-r from-[#FAF7F2] to-transparent sm:w-40"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 bottom-0 z-10 w-20 bg-gradient-to-l from-[#FAF7F2] to-transparent sm:w-40"
        />

        <div className="animate-marquee items-center gap-16 sm:gap-24">
          {TRACK.map((product, index) => {
            const Icon = product.Icon;
            return (
              <div
                key={`${product.name}-${index}`}
                style={{ animationDelay: `${(index % 4) * -0.9}s` }}
                className="wave-item flex shrink-0 items-center gap-3.5 text-[#0F0E0D]/85 transition-opacity duration-300 hover:text-[#0F0E0D]"
              >
                <Icon className="h-6 w-6 shrink-0 opacity-70" strokeWidth={1.6} />
                <span className="font-[family-name:var(--font-display)] text-2xl font-semibold tracking-[-0.03em] whitespace-nowrap sm:text-4xl">
                  {product.name}
                </span>
                <span
                  aria-hidden="true"
                  className="ml-6 inline-block h-1.5 w-1.5 rounded-full bg-[#0F0E0D]/25 sm:ml-10"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
