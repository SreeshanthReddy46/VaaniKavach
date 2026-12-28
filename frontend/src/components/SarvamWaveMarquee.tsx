"use client";

import { AudioLines, BrainCircuit, Mic, ShieldCheck } from "lucide-react";

const PRODUCTS = [
  { name: "Bulbul v4 Pro", Icon: AudioLines },
  { name: "Saaras v4", Icon: Mic },
  { name: "Sarvam 105B", Icon: BrainCircuit },
  { name: "Sarvam Prism", Icon: ShieldCheck },
];

// Repeated list produces a seamless infinite wavy icon flow.
const TRACK = [...PRODUCTS, ...PRODUCTS, ...PRODUCTS, ...PRODUCTS, ...PRODUCTS];

export function SarvamWaveMarquee() {
  return (
    <section
      id="overview"
      aria-label="Sarvam AI products powering VaaniKavach"
      className="relative overflow-hidden py-14 sm:py-20"
    >
      <div className="mx-auto mb-8 max-w-6xl px-6 text-center">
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
                className="wave-item group flex shrink-0 cursor-pointer items-center text-[#0F0E0D]/75 transition-colors duration-300 hover:text-[#0F0E0D]"
                title={product.name}
                aria-label={product.name}
              >
                <Icon
                  className="h-8 w-8 shrink-0 transition-transform duration-300 group-hover:scale-110 sm:h-9 sm:w-9"
                  strokeWidth={1.55}
                />
                <span className="max-w-0 overflow-hidden font-[family-name:var(--font-display)] text-xl font-semibold tracking-[-0.02em] whitespace-nowrap opacity-0 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:ml-3.5 group-hover:max-w-[220px] group-hover:opacity-100 sm:text-2xl">
                  {product.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
