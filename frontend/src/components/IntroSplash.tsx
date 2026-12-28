"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { BotEyes } from "@/components/BotEyes";

interface IntroSplashProps {
  onComplete: () => void;
}

const WORDMARK = "VaaniKavach".split("");

export function IntroSplash({ onComplete }: IntroSplashProps) {
  // Phase timeline:
  // "enter" -> bot glides in from the left side to the exact center
  // "blink" -> bot pauses in center and blinks twice realistically
  // "morph" -> bot transforms into the VaaniKavach wordmark
  // "done"  -> splash lifts cleanly away
  const [phase, setPhase] = useState<"enter" | "blink" | "morph" | "done">("enter");
  const [blinkPulse, setBlinkPulse] = useState(false);

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase("blink"), 950);
    const b1On = window.setTimeout(() => setBlinkPulse(true), 1150);
    const b1Off = window.setTimeout(() => setBlinkPulse(false), 1320);
    const b2On = window.setTimeout(() => setBlinkPulse(true), 1620);
    const b2Off = window.setTimeout(() => setBlinkPulse(false), 1790);
    const t2 = window.setTimeout(() => setPhase("morph"), 2050);
    const t3 = window.setTimeout(() => setPhase("done"), 3450);
    const t4 = window.setTimeout(() => onComplete(), 4000);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(b1On);
      window.clearTimeout(b1Off);
      window.clearTimeout(b2On);
      window.clearTimeout(b2Off);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(t4);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase !== "done" && (
        <motion.div
          key="intro-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -28 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-[#FAF7F2] px-6 select-none"
        >
          <div className="relative flex min-h-20 items-center justify-center">
            {/* Bot enters from the far left, blinks in the center, then morphs into the word */}
            <AnimatePresence mode="wait">
              {phase !== "morph" ? (
                <motion.div
                  key="bot-entering"
                  initial={{ x: "-52vw", opacity: 0, rotate: -6 }}
                  animate={{ x: 0, opacity: 1, rotate: 0 }}
                  exit={{ scale: 0.55, opacity: 0, filter: "blur(6px)" }}
                  transition={{
                    x: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
                    opacity: { duration: 0.45 },
                    rotate: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
                    scale: { duration: 0.32, ease: "easeIn" },
                  }}
                >
                  <BotEyes
                    size="lg"
                    blinkNow={blinkPulse}
                    className="shadow-[0_22px_55px_rgba(15,14,13,0.22)]"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="wordmark-morphed"
                  initial={{ scale: 0.88, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-center gap-3.5"
                >
                  <motion.div
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <BotEyes size="sm" />
                  </motion.div>
                  <div className="flex font-[family-name:var(--font-display)] text-4xl font-bold tracking-[-0.04em] text-[#0F0E0D] sm:text-6xl">
                    {WORDMARK.map((char, index) => (
                      <motion.span
                        key={`${char}-${index}`}
                        initial={{ opacity: 0, y: 18, filter: "blur(4px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{
                          delay: index * 0.038,
                          duration: 0.38,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      >
                        {char}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: phase === "morph" ? 1 : 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="mt-6 text-xs tracking-[0.26em] text-[#6E665C] uppercase"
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
