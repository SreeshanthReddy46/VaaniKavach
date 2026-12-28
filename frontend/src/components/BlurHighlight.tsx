"use client";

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
  return (
    <motion.div
      initial={{ opacity: 0, filter: "blur(10px)", y: 20 }}
      whileInView={{ opacity: 1, filter: "blur(0px)", y: 0 }}
      viewport={{ once: false, amount: 0.28 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {label && (
        <p className="mb-4 text-xs tracking-[0.26em] text-[#6E665C] uppercase">
          {label}
        </p>
      )}
      <p className="font-[family-name:var(--font-display)] text-2xl leading-[1.48] font-medium tracking-[-0.02em] text-[#0F0E0D]/85 sm:text-4xl sm:leading-[1.42]">
        {segments.map((segment, index) => {
          if (!segment.highlight) {
            return <span key={index}>{segment.text}</span>;
          }
          return (
            <span key={index} className="relative mx-1 inline-block px-1.5 align-baseline">
              <motion.span
                aria-hidden="true"
                initial={{ scaleX: 0 }}
                whileInView={{ scaleX: 1 }}
                viewport={{ once: false, amount: 0.35 }}
                transition={{
                  duration: 0.72,
                  delay: 0.28 + index * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{ transformOrigin: "left center" }}
                className="absolute inset-x-0 top-[8%] bottom-[6%] -z-0 rounded-md bg-[#0F0E0D]"
              />
              <motion.span
                initial={{ color: "#0F0E0D" }}
                whileInView={{ color: "#FAF7F2" }}
                viewport={{ once: false, amount: 0.35 }}
                transition={{
                  duration: 0.45,
                  delay: 0.38 + index * 0.08,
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
