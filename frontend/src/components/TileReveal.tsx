"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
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
}

const TILES: TileConfig[] = [
  { id: "t1", posClass: "top-[10%] left-[4%] sm:left-[8%]", startX: -180, startY: -120, startRotate: -16, dark: true, label: "Bulbul v4 Pro", icon: "tts" },
  { id: "t2", posClass: "top-[8%] right-[4%] sm:right-[9%]", startX: 190, startY: -110, startRotate: 14, dark: false, label: "Saaras v4", icon: "stt" },
  { id: "t3", posClass: "bottom-[12%] left-[5%] sm:left-[10%]", startX: -170, startY: 130, startRotate: 12, dark: false, label: "Sarvam 105B", icon: "llm" },
  { id: "t4", posClass: "bottom-[10%] right-[5%] sm:right-[8%]", startX: 185, startY: 120, startRotate: -14, dark: true, label: "Sarvam Prism", icon: "prism" },
  { id: "t5", posClass: "top-[44%] left-[2%] hidden lg:flex", startX: -220, startY: 20, startRotate: -10, dark: true, label: "7 Days · Policy", icon: "pass" },
  { id: "t6", posClass: "top-[42%] right-[2%] hidden lg:flex", startX: 220, startY: -15, startRotate: 10, dark: false, label: "2 Days · Bug", icon: "fail" },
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

function FlyingTile({
  tile,
  progress,
}: {
  tile: TileConfig;
  progress: MotionValue<number>;
}) {
  const x = useTransform(progress, [0, 0.55, 0.9], [tile.startX, 0, 0]);
  const y = useTransform(progress, [0, 0.55, 0.9], [tile.startY, 0, 0]);
  const rotate = useTransform(progress, [0, 0.55, 0.9], [tile.startRotate, 0, 0]);
  const scale = useTransform(progress, [0, 0.55, 0.9], [0.72, 1, 1]);
  const opacity = useTransform(progress, [0, 0.35, 0.85, 1], [0, 1, 1, 0.92]);

  return (
    <motion.div
      style={{ x, y, rotate, scale, opacity }}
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
  );
}

export function TileReveal() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const headlineOpacity = useTransform(scrollYProgress, [0.18, 0.48], [0.08, 1]);
  const headlineScale = useTransform(scrollYProgress, [0.18, 0.52], [0.92, 1]);
  const headlineY = useTransform(scrollYProgress, [0.18, 0.52], [28, 0]);
  const subOpacity = useTransform(scrollYProgress, [0.38, 0.62], [0, 1]);

  return (
    <div ref={containerRef} className="relative mb-16 overflow-hidden sm:mb-24 lg:h-[145vh]">
      <div className="relative flex min-h-[420px] items-center justify-center rounded-[2.25rem] border border-[#0F0E0D]/10 bg-[#F0E9DC]/55 px-6 py-24 sm:min-h-[500px] lg:sticky lg:top-20 lg:min-h-[72vh]">
        {/* Flying architectural tiles */}
        {TILES.map((tile) => (
          <FlyingTile key={tile.id} tile={tile} progress={scrollYProgress} />
        ))}

        {/* Revealed centerpiece headline */}
        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <p className="mb-4 text-xs tracking-[0.26em] text-[#6E665C] uppercase">
            About the Project
          </p>
          <motion.h2
            style={{ opacity: headlineOpacity, scale: headlineScale, y: headlineY }}
            className="font-[family-name:var(--font-display)] text-3xl leading-[1.06] font-bold tracking-[-0.035em] text-[#0F0E0D] sm:text-5xl lg:text-[54px]"
          >
            Most teams build a bot.
            <br />
            We test whether it can be trusted.
          </motion.h2>
          <motion.p
            style={{ opacity: subOpacity }}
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
    </div>
  );
}
