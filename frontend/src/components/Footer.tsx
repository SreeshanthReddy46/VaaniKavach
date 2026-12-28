"use client";

import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

export function Footer() {
  return (
    <footer className="mx-auto max-w-6xl px-4 pt-6 pb-8 sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-[2.25rem] bg-[#0F0E0D] px-8 py-12 text-[#FAF7F2] sm:px-14 sm:py-16"
      >
        <div className="flex flex-wrap items-start justify-between gap-10 border-b border-[#FAF7F2]/12 pb-10">
          <div>
            <div className="flex items-center gap-3">
              <span
                className="flex h-8 w-10 items-center justify-center gap-1.5 rounded-lg bg-[#FAF7F2]"
                aria-hidden="true"
              >
                <span className="block h-2 w-1.5 rounded-full bg-[#0F0E0D]" />
                <span className="block h-2 w-1.5 rounded-full bg-[#0F0E0D]" />
              </span>
              <span className="font-[family-name:var(--font-display)] text-2xl font-bold tracking-[-0.03em]">
                VaaniKavach
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#FAF7F2]/62">
              A mock exam for voice bots built for the Sarvam AI Year-End Hackathon 2026.
            </p>
          </div>

          <div className="flex flex-col gap-3 text-sm">
            <a
              href="https://github.com/SreeshanthReddy46/VaaniKavach"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[#FAF7F2]/85 transition hover:text-[#FAF7F2]"
            >
              GitHub Repository
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <a href="#replay" className="text-[#FAF7F2]/65 transition hover:text-[#FAF7F2]">
              Replay Lab
            </a>
            <a href="#about" className="text-[#FAF7F2]/65 transition hover:text-[#FAF7F2]">
              About
            </a>
            <a href="#limits" className="text-[#FAF7F2]/65 transition hover:text-[#FAF7F2]">
              Honest Limits
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 text-xs text-[#FAF7F2]/48">
          <span>Built with Bulbul v4 Pro · Saaras v4 · Sarvam 105B · Sarvam Prism</span>
          <span>All customer voices are AI-generated · Zero API keys exposed</span>
        </div>
      </motion.div>
    </footer>
  );
}
