"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { BotEyes } from "@/components/BotEyes";

const FOOTER_LINKS = [
  { label: "How it works", href: "/#about" },
  { label: "Replay Lab", href: "/#replay" },
  { label: "Docs", href: "/docs" },
  { label: "Limits", href: "/#limits" },
  { label: "GitHub", href: "https://github.com/SreeshanthReddy46/VaaniKavach", external: true },
  { label: "Sarvam AI", href: "https://www.sarvam.ai", external: true },
];

interface MascotProps {
  className: string;
  bodyFill: string;
  eyeFill: string;
  pupilFill: string;
  variant: "bunny" | "cloud" | "cat" | "horn" | "spike";
  delay: number;
  pupil: { x: number; y: number };
}

function Mascot({ className, bodyFill, eyeFill, pupilFill, variant, delay, pupil }: MascotProps) {
  return (
    <motion.div
      animate={{ y: [0, -7, 0] }}
      transition={{ duration: 3.6 + delay, repeat: Infinity, ease: "easeInOut", delay }}
      whileHover={{ y: -14, scale: 1.06, rotate: variant === "bunny" ? -4 : 4 }}
      className={`cursor-pointer select-none ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 110 130" className="h-full w-full overflow-visible">
        {/* Soft ground shadow */}
        <ellipse cx="55" cy="122" rx="26" ry="5" fill="#0F0E0D" fillOpacity="0.08" />

        {/* Legs */}
        <rect x="40" y="92" width="8" height="22" rx="4" fill={bodyFill} />
        <rect x="62" y="92" width="8" height="22" rx="4" fill={bodyFill} />
        <rect x="35" y="108" width="16" height="8" rx="4" fill={bodyFill} />
        <rect x="59" y="108" width="16" height="8" rx="4" fill={bodyFill} />

        {/* Distinct silhouette per bot */}
        {variant === "bunny" && (
          <>
            <ellipse cx="42" cy="28" rx="9" ry="22" transform="rotate(-12 42 28)" fill={bodyFill} />
            <ellipse cx="68" cy="30" rx="9" ry="20" transform="rotate(14 68 30)" fill={bodyFill} />
            <rect x="20" y="42" width="70" height="58" rx="30" fill={bodyFill} />
          </>
        )}

        {variant === "cloud" && (
          <>
            <circle cx="34" cy="40" r="14" fill={bodyFill} />
            <circle cx="55" cy="32" r="16" fill={bodyFill} />
            <circle cx="76" cy="40" r="14" fill={bodyFill} />
            <rect x="20" y="42" width="70" height="58" rx="28" fill={bodyFill} />
          </>
        )}

        {variant === "cat" && (
          <>
            <polygon points="24,52 18,16 48,38" fill={bodyFill} />
            <polygon points="86,52 92,16 62,38" fill={bodyFill} />
            <rect x="22" y="38" width="66" height="62" rx="28" fill={bodyFill} />
          </>
        )}

        {variant === "horn" && (
          <>
            <path d="M28 52 C22 24, 34 18, 42 40 Z" fill={bodyFill} />
            <path d="M82 52 C88 24, 76 18, 68 40 Z" fill={bodyFill} />
            <circle cx="55" cy="68" r="34" fill={bodyFill} />
          </>
        )}

        {variant === "spike" && (
          <>
            <polygon points="26,50 38,20 50,42" fill={bodyFill} />
            <polygon points="44,44 62,14 66,44" fill={bodyFill} />
            <polygon points="62,48 86,26 78,56" fill={bodyFill} />
            <rect x="20" y="44" width="70" height="56" rx="27" fill={bodyFill} />
          </>
        )}

        {/* Cursor-tracking eyes */}
        <g>
          <ellipse cx="43" cy="68" rx="7.5" ry="10.5" fill={eyeFill} />
          <ellipse
            cx={43 + pupil.x}
            cy={68 + pupil.y}
            rx="4.2"
            ry="6"
            fill={pupilFill}
          />
          <circle cx={41.5 + pupil.x} cy={65 + pupil.y} r="1.4" fill={eyeFill} opacity="0.9" />

          <ellipse cx="67" cy="68" rx="7.5" ry="10.5" fill={eyeFill} />
          <ellipse
            cx={67 + pupil.x}
            cy={68 + pupil.y}
            rx="4.2"
            ry="6"
            fill={pupilFill}
          />
          <circle cx={65.5 + pupil.x} cy={65 + pupil.y} r="1.4" fill={eyeFill} opacity="0.9" />
        </g>
      </svg>
    </motion.div>
  );
}

export function Footer() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [pupil, setPupil] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const strength = Math.min(1, dist / 260);
      setPupil({
        x: (dx / dist) * 2.4 * strength,
        y: (dy / dist) * 3.1 * strength,
      });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <footer className="relative mt-10 border-t border-[#0F0E0D]/10 bg-[#FAF7F2] text-[#0F0E0D]">
      <div className="mx-auto flex min-h-[540px] max-w-6xl flex-col justify-between px-6 pt-16 pb-12 sm:min-h-[600px] sm:pt-20">
        {/* Main row: vertical links on left, playful monochrome bot crew on right */}
        <div className="grid gap-12 lg:grid-cols-[0.34fr_0.66fr] lg:items-start">
          <div>
            <a href="#top" className="mb-10 inline-flex items-center gap-3 group">
              <BotEyes size="sm" className="transition-transform duration-300 group-hover:scale-105" />
            </a>

            <nav className="flex flex-col items-start gap-2.5" aria-label="Footer">
              {FOOTER_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noreferrer" : undefined}
                  className="font-[family-name:var(--font-display)] text-lg font-bold tracking-[-0.02em] text-[#0F0E0D] transition-opacity duration-200 hover:opacity-55 sm:text-xl"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </div>

          {/* Monochrome bot crew stage (cream, warm sand, taupe, charcoal, obsidian) */}
          <div
            ref={stageRef}
            className="relative mx-auto h-[230px] w-full max-w-[340px] overflow-hidden sm:h-[320px] sm:max-w-[540px] lg:mx-0 lg:ml-auto lg:h-[340px] lg:max-w-[600px] lg:overflow-visible"
          >
            <Mascot
              className="absolute top-[16%] left-[2%] h-20 w-18 sm:top-[12%] sm:left-[4%] sm:h-36 sm:w-28"
              bodyFill="#E3DAC9"
              eyeFill="#FAF7F2"
              pupilFill="#0F0E0D"
              variant="bunny"
              delay={0.1}
              pupil={pupil}
            />
            <Mascot
              className="absolute top-[30%] left-[23%] h-20 w-18 sm:top-[28%] sm:left-[26%] sm:h-36 sm:w-28"
              bodyFill="#0F0E0D"
              eyeFill="#FAF7F2"
              pupilFill="#0F0E0D"
              variant="cloud"
              delay={0.5}
              pupil={pupil}
            />
            <Mascot
              className="absolute top-[6%] right-[24%] h-18 w-16 sm:top-[4%] sm:right-[24%] sm:h-32 sm:w-26"
              bodyFill="#CFC4B0"
              eyeFill="#FAF7F2"
              pupilFill="#0F0E0D"
              variant="cat"
              delay={0.9}
              pupil={pupil}
            />
            <Mascot
              className="absolute top-[20%] right-[3%] h-20 w-18 sm:top-[18%] sm:right-[6%] sm:h-34 sm:w-28"
              bodyFill="#46403A"
              eyeFill="#FAF7F2"
              pupilFill="#0F0E0D"
              variant="horn"
              delay={0.35}
              pupil={pupil}
            />
            <Mascot
              className="absolute right-[12%] bottom-[2%] h-24 w-20 sm:right-[14%] sm:bottom-[0%] sm:h-40 sm:w-32"
              bodyFill="#1D1B18"
              eyeFill="#FAF7F2"
              pupilFill="#0F0E0D"
              variant="spike"
              delay={0.7}
              pupil={pupil}
            />
          </div>
        </div>

        {/* Bottom quiet copyright & project note */}
        <div className="mt-8 max-w-md space-y-2.5 text-xs leading-relaxed text-[#6E665C]">
          <p>© 2026 VaaniKavach</p>
          <p>
            <strong className="font-semibold text-[#0F0E0D]">VaaniKavach</strong> is a mock exam
            for voice bots built for the Sarvam AI Year-End Hackathon 2026. All customer voices
            are AI-generated with Bulbul v4 Pro — zero API keys exposed.
          </p>
        </div>
      </div>

      {/* Monumental edge-to-edge project wordmark with subtle animated monochrome fill */}
      <div className="-mt-4 w-full overflow-hidden px-3 pb-10 select-none sm:-mt-8 sm:px-6 sm:pb-12" aria-hidden="true">
        <motion.div
          initial={{ y: 26, opacity: 0.25 }}
          whileInView={{ y: 0, opacity: 1 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="w-full"
        >
          <svg
            viewBox="0 0 1200 175"
            className="block h-auto w-full"
            role="img"
            aria-label="VaaniKavach"
          >
            <defs>
              <linearGradient
                id="vaani-text-play"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
                gradientUnits="userSpaceOnUse"
              >
                <stop offset="0%" stopColor="#0F0E0D">
                  <animate
                    attributeName="stop-color"
                    values="#0F0E0D;#5A5248;#0F0E0D;#2F2B27;#0F0E0D"
                    dur="7s"
                    repeatCount="indefinite"
                  />
                </stop>
                <stop offset="35%" stopColor="#3A3530">
                  <animate
                    attributeName="stop-color"
                    values="#3A3530;#0F0E0D;#B8AD9B;#0F0E0D;#3A3530"
                    dur="7s"
                    repeatCount="indefinite"
                  />
                </stop>
                <stop offset="70%" stopColor="#0F0E0D">
                  <animate
                    attributeName="stop-color"
                    values="#0F0E0D;#9C907E;#0F0E0D;#4A433B;#0F0E0D"
                    dur="7s"
                    repeatCount="indefinite"
                  />
                </stop>
                <stop offset="100%" stopColor="#2A2622">
                  <animate
                    attributeName="stop-color"
                    values="#2A2622;#0F0E0D;#6E665C;#0F0E0D;#2A2622"
                    dur="7s"
                    repeatCount="indefinite"
                  />
                </stop>
              </linearGradient>
            </defs>
            <text
              x="600"
              y="148"
              textAnchor="middle"
              textLength="1184"
              lengthAdjust="spacingAndGlyphs"
              fill="url(#vaani-text-play)"
              style={{
                fontFamily: "var(--font-display), sans-serif",
                fontWeight: 800,
                fontSize: "162px",
                letterSpacing: "-0.04em",
              }}
            >
              VAANIKAVACH
            </text>
          </svg>
        </motion.div>
      </div>
    </footer>
  );
}
