"use client";

import React from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Crown,
  Headphones,
  MessageCircle,
  Mic,
} from "lucide-react";
import type { Lesson, StageType } from "@/lib/types";

export interface LessonStageCardProps {
  lesson: Lesson;
  stepNumber: number;
  isRecommended: boolean;
  onStart: () => void;
}

const STAGE_VISUALS: Record<
  StageType,
  {
    shortTitle: string;
    icon: React.ReactNode;
    iconWrapClass: string;
  }
> = {
  vocab_builder: {
    shortTitle: "Vocabulary Builder",
    icon: <BookOpen className="h-6 w-6" />,
    iconWrapClass:
      "bg-gradient-to-br from-pink-500/15 via-amber-400/15 to-emerald-500/15 text-pink-600 dark:text-pink-300",
  },
  phonetics_lab: {
    shortTitle: "Phonetics Lab",
    icon: <Headphones className="h-6 w-6" />,
    iconWrapClass:
      "bg-gradient-to-br from-indigo-500/15 to-sky-500/15 text-indigo-600 dark:text-indigo-300",
  },
  guided_speaking: {
    shortTitle: "Guided Speaking",
    icon: <MessageCircle className="h-6 w-6" />,
    iconWrapClass:
      "bg-gradient-to-br from-sky-500/18 to-amber-500/18 text-sky-600 dark:text-sky-300",
  },
  voice_roleplay: {
    shortTitle: "Voice Roleplay",
    icon: <Mic className="h-6 w-6" />,
    iconWrapClass:
      "bg-gradient-to-br from-indigo-600/18 to-violet-600/18 text-[#4338CA] dark:text-indigo-300",
  },
};

export function LessonStageCard({
  lesson,
  stepNumber,
  isRecommended,
  onStart,
}: LessonStageCardProps) {
  const completed = Boolean(lesson.completed);
  const vis = STAGE_VISUALS[lesson.stage_type] || STAGE_VISUALS.vocab_builder;
  const crowns = lesson.mastery_crowns || 0;

  return (
    <button
      type="button"
      onClick={onStart}
      className={`group relative flex h-full w-full flex-col items-center justify-between rounded-2xl border p-4 text-center transition-all duration-200 hover:-translate-y-1 ${
        isRecommended
          ? "border-[#4338CA] bg-[var(--surface-1)] shadow-lg shadow-indigo-600/12 ring-2 ring-[#4338CA]/15"
          : completed
            ? "border-emerald-500/30 bg-[var(--surface-1)] hover:border-emerald-500/60 hover:shadow-md"
            : "border-[var(--border-subtle)] bg-[var(--surface-1)] hover:border-indigo-400/50 hover:shadow-md"
      }`}
    >
      {/* Top-Left Step or Check Badge */}
      <div className="flex w-full items-center justify-between">
        {completed ? (
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-white shadow-xs">
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          </span>
        ) : (
          <span
            className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold ${
              isRecommended
                ? "bg-[#4338CA] text-white shadow-xs"
                : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
            }`}
          >
            {stepNumber}
          </span>
        )}

        {/* Crowns or XP pill */}
        {crowns > 0 ? (
          <span className="flex items-center gap-0.5">
            {[1, 2, 3].map((c) => (
              <Crown
                key={c}
                className={`h-3 w-3 ${
                  crowns >= c
                    ? "fill-amber-400 text-amber-400"
                    : "text-slate-300 dark:text-slate-700"
                }`}
              />
            ))}
          </span>
        ) : (
          <span className="text-studio-muted text-[10px] font-bold">
            +{lesson.xp_reward} XP
          </span>
        )}
      </div>

      {/* Stage Illustration Icon */}
      <div
        className={`my-3 flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-200 group-hover:scale-105 ${vis.iconWrapClass}`}
      >
        {vis.icon}
      </div>

      {/* Stage Title & Lesson Subtitle */}
      <div className="mb-3 space-y-1">
        <div className="text-studio-primary text-sm font-extrabold leading-snug">
          {vis.shortTitle}
        </div>
        <div className="text-studio-muted line-clamp-2 text-[11px] leading-tight font-medium">
          {lesson.title}
        </div>
      </div>

      {/* Bottom Status / CTA Pill */}
      {completed ? (
        <span className="inline-flex w-full items-center justify-center gap-1 rounded-full bg-emerald-500/12 px-3 py-1.5 text-xs font-bold text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300">
          Completed <Check className="h-3.5 w-3.5" />
        </span>
      ) : isRecommended ? (
        <span className="m3-btn-primary inline-flex w-full items-center justify-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold text-white">
          Continue <ArrowRight className="h-3.5 w-3.5" />
        </span>
      ) : (
        <span className="inline-flex w-full items-center justify-center rounded-full bg-indigo-500/[0.08] px-3 py-1.5 text-xs font-bold text-[#4338CA] dark:bg-indigo-500/15 dark:text-indigo-300">
          Next Up
        </span>
      )}
    </button>
  );
}
