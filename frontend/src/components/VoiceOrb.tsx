"use client";

import React from "react";
import { Mic, Sparkles, Square, Volume2 } from "lucide-react";

export interface VoiceOrbProps {
  state: "idle" | "listening" | "thinking" | "speaking";
  volume: number; // 0..1
  accentHex?: string;
  onToggle: () => void;
  vadEnabled: boolean;
  compact?: boolean;
}

export function VoiceOrb({
  state,
  volume,
  accentHex = "#4338CA",
  onToggle,
  vadEnabled,
  compact = false,
}: VoiceOrbProps) {
  const scale =
    state === "listening"
      ? 1 + Math.min(0.24, volume * 0.34)
      : state === "speaking"
        ? 1.06
        : 1;

  const gradient =
    state === "listening"
      ? "linear-gradient(135deg, #E11D48 0%, #F59E0B 100%)"
      : state === "speaking"
        ? "linear-gradient(135deg, #16A34A 0%, #4338CA 100%)"
        : state === "thinking"
          ? "linear-gradient(135deg, #7C3AED 0%, #4338CA 100%)"
          : `linear-gradient(135deg, ${accentHex} 0%, #7C3AED 100%)`;

  const statusPill =
    state === "listening"
      ? {
          text: vadEnabled
            ? "Listening · Hands-Free VAD (pause to send)"
            : "Listening · Tap to finish & score",
          cls: "bg-rose-500/12 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300",
        }
      : state === "thinking"
        ? {
            text: "Processing · Gemma MoE Experts Routing...",
            cls: "bg-violet-500/12 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300",
          }
        : state === "speaking"
          ? {
              text: "AI Tutor Speaking · Tap orb to barge-in",
              cls: "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
            }
          : {
              text: vadEnabled ? "Ready · Tap orb for Hands-Free" : "Ready · Tap orb (Push-to-Talk)",
              cls: "bg-indigo-500/10 text-[#4338CA] dark:bg-indigo-500/20 dark:text-indigo-300",
            };

  const outerSize = compact ? "h-20 w-20" : "h-24 w-24";
  const innerSize = compact ? "h-16 w-16" : "h-20 w-20";

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={onToggle}
        aria-label={state === "listening" ? "Stop recording" : "Start speaking"}
        className={`group relative flex ${outerSize} items-center justify-center rounded-full transition-transform duration-150 focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/35`}
        style={{ transform: `scale(${scale})` }}
      >
        {/* Ambient Glow Ring */}
        <span
          className={`absolute inset-0 rounded-full blur-xl transition-opacity duration-300 ${
            state === "listening" || state === "speaking"
              ? "animate-pulse opacity-65"
              : "opacity-30 group-hover:opacity-55"
          }`}
          style={{ background: gradient }}
        />

        {/* Outer Ripple Ring */}
        <span
          className={`absolute inset-1 rounded-full border-2 transition-all duration-300 ${
            state === "listening"
              ? "border-rose-400/60"
              : state === "speaking"
                ? "border-emerald-400/60"
                : "border-indigo-400/30 group-hover:border-indigo-400/60"
          }`}
        />

        {/* Core Orb */}
        <span
          className={`relative flex ${innerSize} items-center justify-center rounded-full border border-white/25 text-white shadow-xl transition-all`}
          style={{ background: gradient }}
        >
          {state === "listening" ? (
            <Square className="h-6 w-6 fill-white" />
          ) : state === "speaking" ? (
            <Volume2 className="h-7 w-7 animate-bounce" />
          ) : state === "thinking" ? (
            <Sparkles className="h-7 w-7 animate-spin" />
          ) : (
            <Mic className="h-7 w-7" />
          )}
        </span>
      </button>

      <span
        className={`inline-flex items-center rounded-full px-3 py-1 text-center text-xs font-bold ${statusPill.cls}`}
      >
        {statusPill.text}
      </span>
    </div>
  );
}
