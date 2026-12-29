"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, ArrowRight } from "lucide-react";

export function Hero() {
  const trackRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  // Starts full-bleed (100% viewport, sharp corners) and smoothly contracts
  // on scroll into the signature curved obsidian card on cream canvas.
  const scale = useTransform(scrollYProgress, [0, 0.85], [1, 0.91]);
  const borderRadius = useTransform(scrollYProgress, [0, 0.85], [0, 44]);
  const y = useTransform(scrollYProgress, [0, 0.85], [0, 12]);
  const innerOpacity = useTransform(scrollYProgress, [0, 0.9], [1, 0.96]);

  // Background geometric circles/arcs glide inward quickly (0 -> 0.48)
  // to assemble into a crisp woven Sarvam-inspired circular emblem.
  const ring1X = useTransform(scrollYProgress, [0, 0.48], [-150, 0]);
  const ring1Y = useTransform(scrollYProgress, [0, 0.48], [-120, 0]);
  const ring2X = useTransform(scrollYProgress, [0, 0.48], [160, 0]);
  const ring2Y = useTransform(scrollYProgress, [0, 0.48], [130, 0]);
  const ring3X = useTransform(scrollYProgress, [0, 0.48], [-130, 0]);
  const ring3Y = useTransform(scrollYProgress, [0, 0.48], [140, 0]);
  const ring4X = useTransform(scrollYProgress, [0, 0.48], [140, 0]);
  const ring4Y = useTransform(scrollYProgress, [0, 0.48], [-115, 0]);
  const emblemRotate = useTransform(scrollYProgress, [0, 0.5], [-40, 0]);
  const emblemScale = useTransform(scrollYProgress, [0, 0.48], [1.28, 1]);
  const emblemOpacity = useTransform(scrollYProgress, [0, 0.42], [0.16, 0.42]);
  const coreScale = useTransform(scrollYProgress, [0.22, 0.48], [0, 1]);

  return (
    <section
      id="top"
      ref={trackRef}
      className="relative h-[130vh] w-full bg-[#FAF7F2] sm:h-[145vh]"
    >
      <div className="sticky top-0 flex min-h-[100dvh] w-full items-center justify-center overflow-hidden">
        <motion.div
          style={{ scale, borderRadius, y, opacity: innerOpacity }}
          className="relative flex min-h-[100dvh] w-full items-center overflow-hidden bg-[#0F0E0D] text-[#FAF7F2] shadow-[0_30px_90px_rgba(15,14,13,0.18)] will-change-transform"
        >
          {/* Animated background rings assembling into a circular geometric mark */}
          <motion.div
            aria-hidden="true"
            style={{ rotate: emblemRotate, scale: emblemScale, opacity: emblemOpacity }}
            className="pointer-events-none absolute top-1/2 right-[-20%] h-56 w-56 -translate-y-1/2 sm:right-[2%] sm:h-[26rem] sm:w-[26rem] lg:h-[34rem] lg:w-[34rem]"
          >
            <motion.span
              style={{ x: ring1X, y: ring1Y }}
              className="absolute inset-0 m-auto h-[58%] w-[58%] -translate-y-[18%] rounded-full border border-[#FAF7F2]"
            />
            <motion.span
              style={{ x: ring2X, y: ring2Y }}
              className="absolute inset-0 m-auto h-[58%] w-[58%] translate-y-[18%] rounded-full border border-[#FAF7F2]"
            />
            <motion.span
              style={{ x: ring3X, y: ring3Y }}
              className="absolute inset-0 m-auto h-[58%] w-[58%] -translate-x-[18%] rounded-full border border-[#FAF7F2]"
            />
            <motion.span
              style={{ x: ring4X, y: ring4Y }}
              className="absolute inset-0 m-auto h-[58%] w-[58%] translate-x-[18%] rounded-full border border-[#FAF7F2]"
            />
            <motion.span
              style={{ scale: coreScale }}
              className="absolute inset-0 m-auto h-[22%] w-[22%] rounded-full border border-[#FAF7F2] bg-[#FAF7F2]/12"
            />
            <motion.span
              style={{ scale: coreScale }}
              className="absolute inset-0 m-auto h-[8%] w-[8%] rounded-full bg-[#FAF7F2]"
            />
          </motion.div>

          <div className="relative z-10 mx-auto grid w-full max-w-6xl gap-7 px-5 py-20 sm:gap-12 sm:px-10 sm:py-24 lg:grid-cols-[1.3fr_0.7fr] lg:items-end lg:px-14">
            <div>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.12, duration: 0.6 }}
                className="mb-4 text-[11px] tracking-[0.26em] text-[#FAF7F2]/55 uppercase sm:mb-6 sm:text-xs"
              >
                Voice Bot Quality Assurance
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                className="font-[family-name:var(--font-display)] text-[clamp(2.25rem,8vw,4.5rem)] leading-[1.03] font-bold tracking-[-0.04em]"
              >
                A mock exam
                <br />
                for voice bots.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.34, duration: 0.65 }}
                className="mt-5 max-w-xl text-[clamp(0.95rem,2.4vw,1.125rem)] leading-relaxed text-[#FAF7F2]/72 sm:mt-7"
              >
                Before a bot speaks to real customers, AI-generated calls test it in
                English and Telugu-English mix. Every spoken reply is transcribed,
                checked against policy, and graded with audio proof.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.46, duration: 0.6 }}
                className="mt-10 flex flex-wrap items-center gap-4"
              >
                <a
                  href="#replay"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-[#FAF7F2] px-7 py-3.5 text-sm font-semibold text-[#0F0E0D] transition-transform duration-200 hover:scale-[1.03]"
                >
                  Open Replay Lab
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </a>
                <a
                  href="#about"
                  className="inline-flex items-center gap-2 rounded-full border border-[#FAF7F2]/25 px-7 py-3.5 text-sm font-medium text-[#FAF7F2] transition-colors duration-200 hover:border-[#FAF7F2]/60"
                >
                  How it works
                  <ArrowDownRight className="h-4 w-4" />
                </a>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.7 }}
              className="grid grid-cols-2 gap-4 border-t border-[#FAF7F2]/12 pt-8 lg:grid-cols-1 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10"
            >
              <div>
                <div className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-[-0.04em] sm:text-5xl">
                  17
                </div>
                <p className="mt-1 text-sm text-[#FAF7F2]/60">
                  Real recorded runs across 4 Bulbul v4 Pro voices (EN, TE-EN, HI)
                </p>
              </div>
              <div className="lg:pt-6">
                <div className="font-[family-name:var(--font-display)] text-4xl font-bold tracking-[-0.04em] sm:text-5xl">
                  3 / 3
                </div>
                <p className="mt-1 text-sm text-[#FAF7F2]/60">
                  Planted refund bugs caught instantly
                </p>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
