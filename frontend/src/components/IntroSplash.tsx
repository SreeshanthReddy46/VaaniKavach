"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BotEyes } from "@/components/BotEyes";

interface IntroSplashProps {
  onComplete: () => void;
}

const WORDMARK = "VaaniKavach".split("");
const SMOOTH_EASE = [0.16, 1, 0.3, 1] as const;

export function IntroSplash({ onComplete }: IntroSplashProps) {
  const [phase, setPhase] = useState<"enter" | "blink" | "reveal" | "done">("enter");
  const [blinkNow, setBlinkNow] = useState(false);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setPhase("blink"), 1020),
      window.setTimeout(() => setBlinkNow(true), 1160),
      window.setTimeout(() => setBlinkNow(false), 1310),
      window.setTimeout(() => setBlinkNow(true), 1560),
      window.setTimeout(() => setBlinkNow(false), 1710),
      window.setTimeout(() => setPhase("reveal"), 1880),
      window.setTimeout(() => setPhase("done"), 3280),
      window.setTimeout(() => onComplete(), 3850),
    ];
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [onComplete]);

  const isRevealed = phase === "reveal";

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          key="intro-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -24 }}
          transition={{ duration: 0.55, ease: SMOOTH_EASE }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#FAF7F2] px-6 select-none"
        >
          {/* Single continuous GPU-composited row — zero unmount/pop */}
          <motion.div
            initial={{ x: "-58vw", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{
              x: { duration: 1.0, ease: SMOOTH_EASE },
              opacity: { duration: 0.35, ease: "easeOut" },
            }}
            className="flex items-center justify-center will-change-transform"
          >
            <motion.div
              initial={{ scale: 1.12, rotate: -4 }}
              animate={{
                scale: isRevealed ? 0.66 : 1,
                rotate: 0,
              }}
              transition={{ duration: 0.72, ease: SMOOTH_EASE }}
              className="shrink-0 will-change-transform"
            >
              <BotEyes
                size="lg"
                blinkNow={blinkNow}
                className="shadow-[0_20px_52px_rgba(15,14,13,0.18)]"
              />
            </motion.div>

            {/* Wordmark opens smoothly beside the exact same bot box */}
            <motion.div
              initial={false}
              animate={{
                width: isRevealed ? "auto" : 0,
                opacity: isRevealed ? 1 : 0,
                marginLeft: isRevealed ? 8 : 0,
              }}
              transition={{ duration: 0.72, ease: SMOOTH_EASE }}
              className="overflow-hidden whitespace-nowrap"
            >
              <div className="flex pr-1 font-[family-name:var(--font-display)] text-[clamp(1.65rem,7vw,3.75rem)] font-bold tracking-[-0.04em] text-[#0F0E0D]">
                {WORDMARK.map((char, index) => (
                  <motion.span
                    key={`${char}-${index}`}
                    initial={false}
                    animate={{
                      opacity: isRevealed ? 1 : 0,
                      y: isRevealed ? 0 : 14,
                    }}
                    transition={{
                      delay: isRevealed ? 0.08 + index * 0.032 : 0,
                      duration: 0.44,
                      ease: SMOOTH_EASE,
                    }}
                    className="inline-block will-change-transform"
                  >
                    {char}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </motion.div>

          <motion.p
            initial={false}
            animate={{ opacity: isRevealed ? 1 : 0, y: isRevealed ? 0 : 8 }}
            transition={{ duration: 0.45, delay: isRevealed ? 0.3 : 0, ease: SMOOTH_EASE }}
            className="mt-5 text-xs tracking-[0.26em] text-[#6E665C] uppercase"
          >
            Mock exam for voice bots
          </motion.p>

          <button
            type="button"
            onClick={() => {
              setPhase("done");
              onComplete();
            }}
            className="fixed right-6 bottom-6 cursor-pointer text-xs tracking-[0.18em] text-[#6E665C] uppercase underline-offset-4 transition hover:text-[#0F0E0D] hover:underline"
          >
            Skip
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
