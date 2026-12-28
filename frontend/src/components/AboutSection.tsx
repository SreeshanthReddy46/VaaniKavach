"use client";

import { BlurHighlight } from "@/components/BlurHighlight";
import { TileReveal } from "@/components/TileReveal";

export function AboutSection() {
  return (
    <section id="about" className="mx-auto max-w-6xl scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24">
      <TileReveal />

      <div className="mx-auto max-w-4xl space-y-28 py-20 sm:space-y-36 sm:py-28">
        <div className="min-h-[38vh] flex items-center">
          <BlurHighlight
            label="How It Works"
            segments={[
              { text: "Every test call starts with " },
              { text: "Bulbul v4 Pro", highlight: true },
              { text: " speaking a real English or Telugu-English line. " },
              { text: "Saaras v4", highlight: true },
              { text: " turns both voices back into text, " },
              { text: "Sarvam 105B", highlight: true },
              { text: " finds the intent while deterministic code guards policy, and " },
              { text: "Sarvam Prism", highlight: true },
              { text: " scores correctness and polite tone with calibrated probabilities." },
            ]}
          />
        </div>

        <div id="limits" className="flex min-h-[38vh] scroll-mt-28 items-center">
          <BlurHighlight
            label="Honest Limits"
            segments={[
              { text: "This public showcase is a " },
              { text: "replay of real recorded runs", highlight: true },
              { text: " so it keeps working with zero API keys online. Customer voices are " },
              { text: "AI-generated", highlight: true },
              { text: " with synthetic orders and OTPs. Demo bot replies are English-only, and politeness is judged from the " },
              { text: "transcript text only", highlight: true },
              { text: "." },
            ]}
          />
        </div>
      </div>
    </section>
  );
}
