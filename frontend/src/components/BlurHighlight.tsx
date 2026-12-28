"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

export interface BlurSegment {
  text: string;
  highlight?: boolean;
}

interface BlurHighlightProps {
  label?: string;
  segments: BlurSegment[];
  className?: string;
}

export function BlurHighlight({ label, segments, className = "" }: BlurHighlightProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  // Trigger once when entering view; reset ONLY after the user scrolls
  // completely back above the section (element exits below viewport).
  useEffect(() => {
    const check = () => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;

      if (rect.top < vh * 0.82 && rect.bottom > vh * 0.08) {
        setVisible(true);
      } else if (rect.top >= vh + 24) {
        setVisible(false);
      }
    };

    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check, { passive: true });
    return () => {
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  let highlightOrder = 0;

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={
        visible
          ? { opacity: 1, filter: "blur(0px)", y: 0 }
          : { opacity: 0, filter: "blur(8px)", y: 20 }
      }
      transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {label && (
        <p className="mb-4 text-xs tracking-[0.26em] text-[#6E665C] uppercase">
          {label}
        </p>
      )}
      <p className="font-[family-name:var(--font-display)] text-[clamp(1.2rem,3.6vw,2.25rem)] leading-[1.55] font-medium tracking-[-0.02em] text-[#0F0E0D]/85 break-words sm:leading-[1.42]">
        {segments.map((segment, index) => {
          if (!segment.highlight) {
            return <span key={index}>{segment.text}</span>;
          }
          const order = highlightOrder++;
          const delay = visible ? 0.22 + order * 0.14 : 0;

          return (
            <span key={index} className="relative mx-1 inline-block px-1.5 align-baseline">
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={{ scaleX: visible ? 1 : 0 }}
                transition={{
                  duration: visible ? 0.58 : 0.2,
                  delay,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: "left center" }}
                className="absolute inset-x-0 top-[8%] bottom-[6%] z-0 rounded-md bg-[#0F0E0D]"
              />
              <motion.span
                initial={false}
                animate={{ color: visible ? "#FAF7F2" : "#0F0E0D" }}
                transition={{
                  duration: visible ? 0.35 : 0.15,
                  delay: visible ? delay + 0.12 : 0,
                  ease: "easeOut",
                }}
                className="relative z-10 font-semibold"
              >
                {segment.text}
              </motion.span>
            </span>
          );
        })}
      </p>
    </motion.div>
  );
}
