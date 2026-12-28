"use client";

import { useEffect, useRef, useState } from "react";

export function GyroscopeCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    if (!finePointer) return;
    setEnabled(true);

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let angle = -45;
    let scale = 1;
    let targetScale = 1;
    let visible = false;
    let rafId = 0;

    const shortestAngleDelta = (from: number, to: number) => {
      let diff = ((to - from + 540) % 360) - 180;
      if (diff < -180) diff += 360;
      return diff;
    };

    const tick = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.24;
      currentY += dy * 0.24;
      scale += (targetScale - scale) * 0.2;

      const speed = Math.hypot(dx, dy);
      if (speed > 0.45) {
        const targetAngle = (Math.atan2(dy, dx) * 180) / Math.PI;
        angle += shortestAngleDelta(angle, targetAngle) * 0.22;
      }

      const el = cursorRef.current;
      if (el) {
        el.style.opacity = visible ? "1" : "0";
        el.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%) rotate(${angle}deg) scale(${scale})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    const handleMove = (event: PointerEvent) => {
      if (!visible) {
        currentX = event.clientX;
        currentY = event.clientY;
        visible = true;
      }
      targetX = event.clientX;
      targetY = event.clientY;

      const hovered = event.target as HTMLElement | null;
      const interactive = Boolean(hovered?.closest("a, button, [role='slider'], input"));
      targetScale = interactive ? 1.25 : 1;
    };

    const handleLeave = () => {
      visible = false;
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      style={{ opacity: 0 }}
      className="pointer-events-none fixed top-0 left-0 z-[100] mix-blend-difference transition-opacity duration-200 will-change-transform"
    >
      {/* Minimalist gyroscope arrow pointing right (0deg); auto-inverts cream <-> black */}
      <svg width="26" height="26" viewBox="0 0 26 26" fill="none">
        <path
          d="M3 13L22 5L14.8 13L22 21L3 13Z"
          fill="#FAF7F2"
          transform="rotate(180 13 13)"
        />
      </svg>
    </div>
  );
}
