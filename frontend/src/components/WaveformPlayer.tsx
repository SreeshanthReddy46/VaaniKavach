"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

interface WaveformPlayerProps {
  src: string;
  label: string;
  sublabel: string;
  dark?: boolean;
  isPlaying: boolean;
  onPlayToggle: () => void;
}

const BAR_COUNT = 44;

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function fallbackPeaks(seed: string): number[] {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return Array.from({ length: BAR_COUNT }, (_, i) => {
    const wave = Math.abs(Math.sin((i + hash * 0.05) * 0.42));
    return 0.22 + wave * 0.72;
  });
}

export function WaveformPlayer({
  src,
  label,
  sublabel,
  dark = false,
  isPlaying,
  onPlayToggle,
}: WaveformPlayerProps) {
  const normalizedSrc = src.startsWith("/") ? src : `/${src}`;
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [peaks, setPeaks] = useState<number[]>(() => fallbackPeaks(normalizedSrc));
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [hoverPct, setHoverPct] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  // Decode real .wav audio into waveform peaks.
  useEffect(() => {
    let cancelled = false;
    setPeaks(fallbackPeaks(normalizedSrc));
    setCurrentTime(0);
    setDuration(0);
    setAudioError(null);

    const decode = async () => {
      try {
        const res = await fetch(normalizedSrc);
        const buf = await res.arrayBuffer();
        const AudioCtx =
          window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const audioBuffer = await ctx.decodeAudioData(buf);
        if (cancelled) {
          ctx.close().catch(() => {});
          return;
        }
        const channel = audioBuffer.getChannelData(0);
        const step = Math.floor(channel.length / BAR_COUNT);
        const raw: number[] = [];
        for (let i = 0; i < BAR_COUNT; i++) {
          let sum = 0;
          const start = i * step;
          const end = Math.min(channel.length, start + step);
          for (let j = start; j < end; j++) {
            const v = Math.abs(channel[j]);
            if (v > sum) sum = v;
          }
          raw.push(sum);
        }
        const max = Math.max(...raw, 0.01);
        setPeaks(raw.map((v) => Math.max(0.16, v / max)));
        setDuration(audioBuffer.duration);
        ctx.close().catch(() => {});
      } catch {
        // Keep deterministic fallback peaks if decoding fails.
      }
    };

    decode();
    return () => {
      cancelled = true;
    };
  }, [normalizedSrc]);

  // Sync play/pause with parent single-active controller.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.play().catch(() => {
        if (isPlaying) onPlayToggle();
      });
    } else {
      audio.pause();
    }
  }, [isPlaying, normalizedSrc]);

  const scrubToClientX = (clientX: number) => {
    const track = trackRef.current;
    const audio = audioRef.current;
    if (!track || !audio) return;
    const rect = track.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const total = audio.duration || duration || 0;
    if (total > 0) {
      audio.currentTime = ratio * total;
      setCurrentTime(ratio * total);
    }
  };

  const progress = duration > 0 ? Math.max(0, Math.min(1, currentTime / duration)) : 0;

  return (
    <div>
      <audio
        ref={audioRef}
        src={normalizedSrc}
        preload="metadata"
        onLoadedMetadata={(e) => setDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onError={() => setAudioError("Audio clip unavailable right now.")}
        onEnded={() => {
          setCurrentTime(0);
          if (isPlaying) onPlayToggle();
        }}
      />

      <div
        className={`mb-3 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs ${
          dark ? "text-[#FAF7F2]/60" : "text-[#6E665C]"
        }`}
      >
        <span className={`font-semibold ${dark ? "text-[#FAF7F2]" : "text-[#0F0E0D]"}`}>
          {label}
        </span>
        <span>
          {formatTime(currentTime)} / {formatTime(duration)} · {sublabel}
        </span>
      </div>

      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={onPlayToggle}
          aria-label={isPlaying ? `Pause ${label} audio` : `Play ${label} audio`}
          className={`flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-transform hover:scale-105 ${
            dark ? "bg-[#FAF7F2] text-[#0F0E0D]" : "bg-[#0F0E0D] text-[#FAF7F2]"
          }`}
        >
          {isPlaying ? (
            <Pause className="h-4 w-4" />
          ) : (
            <Play className="h-4 w-4 translate-x-[1px]" />
          )}
        </button>

        {/* Interactive scrubbable waveform */}
        <div
          ref={trackRef}
          role="slider"
          aria-label={`${label} audio waveform scrubber`}
          aria-valuemin={0}
          aria-valuemax={Math.round(duration)}
          aria-valuenow={Math.round(currentTime)}
          tabIndex={0}
          onPointerDown={(e) => {
            setDragging(true);
            e.currentTarget.setPointerCapture(e.pointerId);
            scrubToClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setHoverPct(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)));
            if (dragging) scrubToClientX(e.clientX);
          }}
          onPointerUp={() => setDragging(false)}
          onPointerLeave={() => {
            setDragging(false);
            setHoverPct(null);
          }}
          onKeyDown={(e) => {
            const audio = audioRef.current;
            if (!audio || !duration) return;
            if (e.key === "ArrowRight") {
              audio.currentTime = Math.min(duration, audio.currentTime + 0.5);
            } else if (e.key === "ArrowLeft") {
              audio.currentTime = Math.max(0, audio.currentTime - 0.5);
            }
          }}
          className="relative flex h-11 flex-1 cursor-pointer touch-none items-center gap-[3px] select-none focus:outline-none"
        >
          {peaks.map((peak, index) => {
            const barPos = (index + 0.5) / BAR_COUNT;
            const isPlayed = barPos <= progress;
            const isHovered = hoverPct !== null && barPos <= hoverPct;
            const barClass = isPlayed
              ? dark
                ? "bg-[#FAF7F2]"
                : "bg-[#0F0E0D]"
              : isHovered
                ? dark
                  ? "bg-[#FAF7F2]/55"
                  : "bg-[#0F0E0D]/45"
                : dark
                  ? "bg-[#FAF7F2]/22"
                  : "bg-[#0F0E0D]/18";

            return (
              <span
                key={index}
                style={{ height: `${Math.round(peak * 38)}px` }}
                className={`block flex-1 rounded-full transition-colors duration-100 ${barClass}`}
              />
            );
          })}

          {hoverPct !== null && (
            <span
              aria-hidden="true"
              style={{ left: `${hoverPct * 100}%` }}
              className={`pointer-events-none absolute top-1 bottom-1 w-px ${
                dark ? "bg-[#FAF7F2]/55" : "bg-[#0F0E0D]/45"
              }`}
            />
          )}
        </div>
      </div>

      {audioError && (
        <p className={`mt-2 text-xs ${dark ? "text-[#FAF7F2]/70" : "text-[#991b1b]"}`}>
          {audioError}
        </p>
      )}
    </div>
  );
}
