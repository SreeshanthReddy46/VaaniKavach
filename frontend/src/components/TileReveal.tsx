"use client";

import { motion } from "framer-motion";
import { AudioLines, BrainCircuit, Check, Mic, ShieldCheck, X } from "lucide-react";

interface TileConfig {
  id: string;
  posClass: string;
  startX: number;
  startY: number;
  startRotate: number;
  dark: boolean;
  label: string;
  icon: "tts" | "stt" | "llm" | "prism" | "pass" | "fail";
  delay: number;
}

const TILES: TileConfig[] = [
  { id: "t1", posClass: "top-[6%] left-[4%] sm:top-[10%] sm:left-[7%] hidden sm:flex", startX: -100, startY: -60, startRotate: -12, dark: true, label: "Bulbul v4 Pro", icon: "tts", delay: 0.05 },
  { id: "t2", posClass: "top-[6%] right-[4%] sm:top-[10%] sm:right-[7%] hidden sm:flex", startX: 100, startY: -60, startRotate: 12, dark: false, label: "Saaras v4", icon: "stt", delay: 0.12 },
  { id: "t3", posClass: "bottom-[6%] left-[4%] sm:bottom-[10%] sm:left-[8%] hidden sm:flex", startX: -100, startY: 60, startRotate: 10, dark: false, label: "Sarvam 105B", icon: "llm", delay: 0.18 },
  { id: "t4", posClass: "bottom-[6%] right-[4%] sm:bottom-[10%] sm:right-[7%] hidden sm:flex", startX: 100, startY: 60, startRotate: -10, dark: true, label: "Sarvam Prism", icon: "prism", delay: 0.24 },
  { id: "t5", posClass: "top-[45%] left-[2%] hidden xl:flex", startX: -130, startY: 10, startRotate: -8, dark: true, label: "7 Days · Policy", icon: "pass", delay: 0.3 },
  { id: "t6", posClass: "top-[45%] right-[2%] hidden xl:flex", startX: 130, startY: -10, startRotate: 8, dark: false, label: "2 Days · Bug", icon: "fail", delay: 0.36 },
];

function TileIcon({ icon }: { icon: TileConfig["icon"] }) {
  const cls = "h-5 w-5 shrink-0";
  if (icon === "tts") return <AudioLines className={cls} strokeWidth={1.6} />;
  if (icon === "stt") return <Mic className={cls} strokeWidth={1.6} />;
  if (icon === "llm") return <BrainCircuit className={cls} strokeWidth={1.6} />;
  if (icon === "prism") return <ShieldCheck className={cls} strokeWidth={1.6} />;
  if (icon === "pass") return <Check className={cls} strokeWidth={1.9} />;
  return <X className={cls} strokeWidth={1.9} />;
}

export function TileReveal() {
  return (
    <div className="relative mb-14 flex min-h-[440px] items-center justify-center overflow-hidden rounded-[2.25rem] border border-[#0F0E0D]/10 bg-[#F0E9DC]/60 px-6 py-24 sm:mb-16 sm:min-h-[520px]">
      {/* Tiles fly smoothly into place as the section enters view — no stop-scroll */}
      {TILES.map((tile) => (
        <motion.div
          key={tile.id}
          initial={{ x: tile.startX, y: tile.startY, rotate: tile.startRotate, opacity: 0, scale: 0.8 }}
          whileInView={{ x: 0, y: 0, rotate: 0, opacity: 1, scale: 1 }}
          viewport={{ once: false, amount: 0.2 }}
          transition={{ duration: 0.75, delay: tile.delay, ease: [0.22, 1, 0.36, 1] }}
          className={`pointer-events-none absolute ${tile.posClass} flex items-center gap-2.5 rounded-2xl border px-4 py-3 shadow-[0_14px_38px_rgba(15,14,13,0.12)] sm:px-5 sm:py-3.5 ${
            tile.dark
              ? "border-[#0F0E0D] bg-[#0F0E0D] text-[#FAF7F2]"
              : "border-[#0F0E0D]/15 bg-[#FAF7F2] text-[#0F0E0D]"
          }`}
        >
          <TileIcon icon={tile.icon} />
          <span className="font-[family-name:var(--font-display)] text-xs font-semibold tracking-[-0.01em] whitespace-nowrap sm:text-sm">
            {tile.label}
          </span>
        </motion.div>
      ))}

      {/* Centerpiece headline & story reveal naturally on normal scroll */}
      <div className="relative z-10 mx-auto max-w-2xl text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="mb-4 text-xs tracking-[0.26em] text-[#6E665C] uppercase"
        >
          About the Project
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 22, scale: 0.96 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="font-[family-name:var(--font-display)] text-3xl leading-[1.06] font-bold tracking-[-0.035em] text-[#0F0E0D] sm:text-5xl lg:text-[54px]"
        >
          Most teams build a bot.
          <br />
          We test whether it can be trusted.
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.25 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-6 max-w-lg text-sm leading-relaxed text-[#3A3530] sm:text-base"
        >
          A customer asks in Telugu-English mix:{" "}
          <em className="text-[#0F0E0D]">
            &ldquo;Order cancel cheyyandi, refund eppudu vastundi?&rdquo;
          </em>{" "}
          If the bot promises <strong>2 days</strong> instead of <strong>7</strong>,
          VaaniKavach catches it before customers do.
        </motion.p>
      </div>
    </div>
  );
}
