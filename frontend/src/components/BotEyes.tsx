"use client";

import { useEffect, useRef, useState } from "react";

interface BotEyesProps {
  size?: "sm" | "md" | "lg";
  inverted?: boolean;
  blinkNow?: boolean;
  followCursor?: boolean;
  className?: string;
}

export function BotEyes({
  size = "sm",
  inverted = false,
  blinkNow = false,
  followCursor = true,
  className = "",
}: BotEyesProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });
  const [autoBlink, setAutoBlink] = useState(false);

  const dims =
    size === "lg"
      ? { box: "h-16 w-22 rounded-2xl gap-2.5", sclera: "h-7 w-5", pupil: "h-3.5 w-3", glint: "h-1.5 w-1.5 top-1 left-1", maxX: 4, maxY: 5 }
      : size === "md"
        ? { box: "h-11 w-14 rounded-xl gap-1.5", sclera: "h-5 w-3.5", pupil: "h-2.5 w-2", glint: "h-1 w-1 top-0.5 left-0.5", maxX: 2.8, maxY: 3.5 }
        : { box: "h-8 w-11 rounded-lg gap-1.5", sclera: "h-4 w-3", pupil: "h-2 w-1.5", glint: "h-0.5 w-0.5 top-[2px] left-[2px]", maxX: 2.2, maxY: 2.8 };

  useEffect(() => {
    if (!followCursor) return;

    let rafId = 0;
    const updateLook = () => {
      const el = containerRef.current;
      const pointer = pointerRef.current;
      if (!el || !pointer) return;

      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = pointer.x - centerX;
      const dy = pointer.y - centerY;
      const dist = Math.hypot(dx, dy) || 1;
      const strength = Math.min(1, dist / 180);

      setPupilOffset({
        x: (dx / dist) * dims.maxX * strength,
        y: (dy / dist) * dims.maxY * strength,
      });
    };

    const handleMove = (event: PointerEvent) => {
      pointerRef.current = { x: event.clientX, y: event.clientY };
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateLook);
    };

    const handleScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateLook);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [followCursor, dims.maxX, dims.maxY]);

  useEffect(() => {
    let timeoutId: number;
    const scheduleBlink = () => {
      const wait = 3200 + Math.random() * 2600;
      timeoutId = window.setTimeout(() => {
        setAutoBlink(true);
        window.setTimeout(() => setAutoBlink(false), 160);
        scheduleBlink();
      }, wait);
    };
    scheduleBlink();
    return () => window.clearTimeout(timeoutId);
  }, []);

  const isBlinking = blinkNow || autoBlink;
  const boxColor = inverted ? "bg-[#FAF7F2]" : "bg-[#0F0E0D]";
  const scleraColor = inverted ? "bg-[#0F0E0D]/12 ring-1 ring-[#0F0E0D]/18" : "bg-[#FAF7F2]";
  const pupilColor = inverted ? "bg-[#0F0E0D]" : "bg-[#0F0E0D]";
  const glintColor = "bg-[#FAF7F2]";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`relative flex shrink-0 items-center justify-center ${dims.box} ${boxColor} ${className}`}
    >
      {[0, 1].map((eye) => (
        <span
          key={eye}
          style={{
            transform: isBlinking ? "scaleY(0.1)" : "scaleY(1)",
            transition: "transform 120ms ease-in-out",
          }}
          className={`relative flex items-center justify-center overflow-hidden rounded-full shadow-inner ${dims.sclera} ${scleraColor}`}
        >
          <span
            style={{
              transform: `translate3d(${pupilOffset.x}px, ${pupilOffset.y}px, 0)`,
              transition: "transform 85ms ease-out",
            }}
            className={`relative block rounded-full ${dims.pupil} ${pupilColor}`}
          >
            <span className={`absolute rounded-full opacity-90 ${dims.glint} ${glintColor}`} />
          </span>
        </span>
      ))}
    </div>
  );
}
