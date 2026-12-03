"use client";

import React from "react";
import { Mic, Square, Volume2, Sparkles } from "lucide-react";

interface VoiceOrbProps {
  state: "idle" | "listening" | "thinking" | "speaking";
  volume: number; // 0..1
  accentHex: string;
  onToggle: () => void;
  vadEnabled: boolean;
}

export function VoiceOrb({ state, volume, accentHex, onToggle, vadEnabled }: VoiceOrbProps) {
  const scale = state === "listening" ? 1 + Math.min(0.28, volume * 0.35) : state === "speaking" ? 1.08 : 1;

  return (
    <div className="flex flex-col items-center gap-3">
      <button
        type="button"
        onClick={onToggle}
        aria-label={state === "listening" ? "Stop recording" : "Start speaking"}
        className="group relative flex h-24 w-24 items-center justify-center rounded-full transition-transform duration-150 focus:outline-none"
        style={{ transform: `scale(${scale})` }}
      >
        <span
          className={`absolute inset-0 rounded-full blur-xl transition-opacity duration-300 ${
            state === "listening" || state === "speaking" ? "opacity-70 animate-pulse" : "opacity-30 group-hover:opacity-55"
          }`}
          style={{ background: `radial-gradient(circle, ${accentHex}, transparent 70%)` }}
        />
        <span
          className="relative flex h-20 w-20 items-center justify-center rounded-full border border-white/20 text-white shadow-2xl transition-all"
          style={{
            background:
              state === "listening"
                ? "linear-gradient(135deg, #ef4444, #f97316)"
                : `linear-gradient(135deg, ${accentHex}, #0f172a)`,
          }}
        >
          {state === "listening" ? (
            <Square className="h-7 w-7 fill-white" />
          ) : state === "speaking" ? (
            <Volume2 className="h-8 w-8 animate-bounce" />
          ) : state === "thinking" ? (
            <Sparkles className="h-8 w-8 animate-spin" />
          ) : (
            <Mic className="h-8 w-8" />
          )}
        </span>
      </button>

      <div className="text-studio-secondary text-center text-sm font-semibold">
        {state === "listening"
          ? vadEnabled
            ? "Listening (Hands-Free VAD — pause to send)"
            : "Listening (Click to stop & score)"
          : state === "thinking"
            ? "Routing through Google Gemma MoE Experts..."
            : state === "speaking"
              ? "Tutor speaking (Click mic to barge-in)"
              : vadEnabled
                ? "Tap orb to speak hands-free"
                : "Tap orb (Push-to-Talk)"}
      </div>
    </div>
  );
}
