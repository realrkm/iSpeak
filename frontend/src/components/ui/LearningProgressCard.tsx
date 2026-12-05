"use client";

import React from "react";
import { ArrowRight, Play, Trophy } from "lucide-react";
import { CulturalSkyline, LANGUAGE_THEMES, LanguageFlag } from "@/lib/brand";
import type { CefrLevel, LanguageCode, LevelSummary } from "@/lib/types";

export interface LearningProgressCardProps {
  languageCode: LanguageCode;
  cefrLevel: CefrLevel;
  examBadge?: string;
  dialectLabel?: string;
  levelSummary?: LevelSummary;
  streakDays: number;
  fallbackCompleted: number;
  fallbackTotal: number;
  onContinueLearning: () => void;
}

export function LearningProgressCard({
  languageCode,
  cefrLevel,
  examBadge,
  dialectLabel,
  levelSummary,
  streakDays,
  fallbackCompleted,
  fallbackTotal,
  onContinueLearning,
}: LearningProgressCardProps) {
  const theme = LANGUAGE_THEMES[languageCode];
  const completed = levelSummary?.completed_lessons ?? fallbackCompleted;
  const total = Math.max(levelSummary?.total_lessons ?? fallbackTotal, 1);
  const pct =
    levelSummary?.percent_complete ??
    Math.min(100, Math.round((completed / total) * 100));

  const headline =
    pct >= 80
      ? "Almost ready for the next CEFR tier!"
      : pct >= 25
        ? "You're building real fluency"
        : `Start your ${theme.englishName} ${cefrLevel} journey`;

  return (
    <section
      aria-label="Featured Learning Progress"
      className="relative overflow-hidden rounded-[20px] p-6 text-white shadow-[0_12px_30px_-14px_rgba(10,37,48,0.55)] sm:p-7"
      style={{ background: theme.bannerGradient }}
    >
      {/* Decorative Cultural Skyline */}
      <CulturalSkyline code={languageCode} />

      <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        {/* Left Flag + Progress Details */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
          <div className="flex h-17 w-17 shrink-0 items-center justify-center rounded-full bg-white/20 p-1.5 shadow-lg backdrop-blur-xs">
            <LanguageFlag code={languageCode} size={56} />
          </div>

          <div className="min-w-0 space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white/95">
              <span>{theme.englishName}</span>
              <span>•</span>
              <span>{cefrLevel}</span>
              {examBadge && (
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide backdrop-blur-xs">
                  {examBadge}
                </span>
              )}
              {dialectLabel && (
                <span className="hidden text-xs font-medium text-white/80 sm:inline">
                  · {dialectLabel}
                </span>
              )}
            </div>

            <h2 className="text-2xl tracking-tight sm:text-[28px] sm:leading-tight">
              {headline}
            </h2>

            {/* Progress Bar + Percentage */}
            <div className="flex max-w-md items-center gap-3 pt-0.5">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/18">
                <div
                  className="h-full rounded-full bg-[#5EEAD4] transition-all duration-500"
                  style={{ width: `${Math.max(pct, completed > 0 ? 6 : 0)}%` }}
                />
              </div>
              <span className="text-sm font-semibold text-white">{pct}%</span>
            </div>

            {/* Bottom Metadata */}
            <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs font-semibold text-white/95">
              <span className="inline-flex items-center gap-1.5">
                <Trophy className="h-4 w-4 text-amber-300" />
                Weekly Streak: {streakDays} {streakDays === 1 ? "day" : "days"}
              </span>
              <span className="text-white/60">•</span>
              <span className="text-white/90">
                {completed} / {total} lessons mastered
              </span>
            </div>
          </div>
        </div>

        {/* Right Primary White CTA Pill */}
        <div className="shrink-0">
          <button
            type="button"
            onClick={onContinueLearning}
            className="inline-flex min-h-[46px] items-center gap-2.5 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-(--ink) shadow-[0_1px_2px_rgba(0,0,0,0.2)] transition hover:bg-brand-50"
          >
            <Play className="h-4 w-4 fill-(--primary-text) text-(--primary-text)" />
            <span>Continue Learning</span>
            <ArrowRight className="h-4 w-4 text-(--primary-text)" />
          </button>
        </div>
      </div>
    </section>
  );
}
