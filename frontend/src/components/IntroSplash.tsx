"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface IntroSplashProps {
  onComplete: () => void;
}

const WORDMARK = "VaaniKavach".split("");

export function IntroSplash({ onComplete }: IntroSplashProps) {
  // Phase timeline:
  // "arrive" -> box glides to center
  // "blink"  -> box eyes blink twice in center
  // "morph"  -> box slides backward/left and collaborates with VaaniKavach wordmark
  // "done"   -> splash lifts away
  const [phase, setPhase] = useState<"arrive" | "blink" | "morph" | "done">("arrive");

  useEffect(() => {
    const t1 = window.setTimeout(() => setPhase("blink"), 750);
    const t2 = window.setTimeout(() => setPhase("morph"), 1950);
    const t3 = window.setTimeout(() => setPhase("done"), 3350);
    const t4 = window.setTimeout(() => onComplete(), 3900);
    return () => {
      window.clearTimeout(t1);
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
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FAF7F2] px-6 select-none"
        >
          <div className="flex items-center justify-center">
            <motion.div
              layout
              initial={{ scale: 0.45, opacity: 0, y: 24 }}
              animate={
                phase === "arrive"
                  ? { scale: 1, opacity: 1, y: 0, x: 0 }
                  : phase === "blink"
                    ? { scale: 1.06, opacity: 1, y: 0, x: 0 }
                    : { scale: 0.78, opacity: 1, y: 0, x: -6 }
              }
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex h-16 w-20 shrink-0 items-center justify-center gap-3 rounded-2xl bg-[#0F0E0D] shadow-[0_18px_50px_rgba(15,14,13,0.18)]"
              aria-hidden="true"
            >
              {/* Left eye */}
              <motion.span
                className="block h-4 w-2.5 rounded-full bg-[#FAF7F2]"
                animate={
                  phase === "blink"
                    ? { scaleY: [1, 0.1, 1, 1, 0.1, 1] }
                    : { scaleY: 1 }
                }
                transition={
                  phase === "blink"
                    ? { duration: 1.05, times: [0, 0.14, 0.28, 0.62, 0.76, 0.92], ease: "easeInOut" }
                    : { duration: 0.2 }
                }
              />
              {/* Right eye */}
              <motion.span
                className="block h-4 w-2.5 rounded-full bg-[#FAF7F2]"
                animate={
                  phase === "blink"
                    ? { scaleY: [1, 0.1, 1, 1, 0.1, 1] }
                    : { scaleY: 1 }
                }
                transition={
                  phase === "blink"
                    ? { duration: 1.05, times: [0, 0.14, 0.28, 0.62, 0.76, 0.92], ease: "easeInOut" }
                    : { duration: 0.2 }
                }
              />
            </motion.div>

            {/* Wordmark reveals cleanly as the box steps back */}
            <AnimatePresence>
              {phase === "morph" && (
                <motion.div
                  key="wordmark"
                  initial={{ width: 0, opacity: 0, marginLeft: 0 }}
                  animate={{ width: "auto", opacity: 1, marginLeft: 14 }}
                  transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden whitespace-nowrap"
                >
                  <div className="flex font-[family-name:var(--font-display)] text-4xl font-bold tracking-[-0.04em] text-[#0F0E0D] sm:text-6xl">
                    {WORDMARK.map((char, index) => (
                      <motion.span
                        key={`${char}-${index}`}
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          delay: 0.08 + index * 0.04,
                          duration: 0.42,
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
            transition={{ duration: 0.45, delay: 0.3 }}
            className="mt-6 text-xs uppercase tracking-[0.26em] text-[#6E665C]"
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
