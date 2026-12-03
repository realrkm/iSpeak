"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  Crown,
  GraduationCap,
  Play,
  Target,
} from "lucide-react";
import { LANGUAGE_THEMES, LanguageFlag } from "@/lib/brand";
import type { CefrLevel, LanguageCode, LanguageMeta, Lesson, Unit } from "@/lib/types";
import { LessonStageCard } from "./LessonStageCard";

export interface WeeklyDayPoint {
  dayLabel: string;
  minutes: number;
  xp: number;
  isToday: boolean;
}

export interface LearningPathCardProps {
  languageCode: LanguageCode;
  selectedLevel: CefrLevel;
  currentLangMeta?: LanguageMeta;
  units: Unit[];
  weeklyActivity: WeeklyDayPoint[];
  onSelectLevel: (level: CefrLevel) => void;
  onStartLesson: (unit: Unit, lesson: Lesson) => void;
  onOpenLedger: () => void;
  onOpenPlacement: () => void;
}

export function LearningPathCard({
  languageCode,
  selectedLevel,
  currentLangMeta,
  units,
  weeklyActivity,
  onSelectLevel,
  onStartLesson,
  onOpenLedger,
  onOpenPlacement,
}: LearningPathCardProps) {
  const [showAllUnits, setShowAllUnits] = useState(false);

  // Pick the active unit (first unit with an incomplete lesson, or unit 0)
  const featuredUnit =
    units.find((u) => u.lessons.some((l) => !l.completed)) || units[0] || null;

  // Next recommended lesson across units
  const recommendedLesson =
    featuredUnit?.lessons.find((l) => !l.completed) ||
    featuredUnit?.lessons[0] ||
    null;

  const langTheme = LANGUAGE_THEMES[languageCode];
  const maxWeekMinutes = Math.max(...weeklyActivity.map((d) => d.minutes), 15);

  const focusStageCopy =
    recommendedLesson?.stage_type === "vocab_builder"
      ? "Build core vocabulary & grammar"
      : recommendedLesson?.stage_type === "phonetics_lab"
        ? "Sharpen native pitch & pronunciation"
        : recommendedLesson?.stage_type === "voice_roleplay"
          ? "Complete a live AI voice roleplay"
          : "Practice real conversations";

  return (
    <div className="space-y-6">
      {/* Main 2-Column Dashboard Grid (Your Learning Path + Today's Focus & Weekly Activity) */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* Left Column: Featured 4-Stage Learning Path */}
        <section className="m3-card flex flex-col justify-between rounded-3xl p-6 xl:col-span-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600/12 text-[#4338CA] dark:bg-indigo-500/20 dark:text-indigo-300">
                <GraduationCap className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-studio-primary text-lg font-extrabold tracking-tight">
                  Your Learning Path
                </h3>
                {featuredUnit && (
                  <p className="text-studio-muted text-xs font-medium">
                    Unit {featuredUnit.order} · {featuredUnit.title} ({featuredUnit.cefr_level})
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowAllUnits((v) => !v);
                const el = document.getElementById("full-curriculum-explorer");
                if (el && !showAllUnits) {
                  setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
                }
              }}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#4338CA] hover:underline dark:text-indigo-300"
            >
              <span>{showAllUnits ? "Collapse Units" : `View All (${units.length} Units)`}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {featuredUnit ? (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredUnit.lessons.map((lesson, idx) => (
                <div key={lesson.id} className="relative flex items-stretch">
                  <LessonStageCard
                    lesson={lesson}
                    stepNumber={idx + 1}
                    isRecommended={recommendedLesson?.id === lesson.id}
                    onStart={() => onStartLesson(featuredUnit, lesson)}
                  />
                  {idx < featuredUnit.lessons.length - 1 && (
                    <ArrowRight
                      aria-hidden="true"
                      className="text-studio-muted pointer-events-none absolute top-1/2 -right-3 z-10 hidden h-4 w-4 -translate-y-1/2 opacity-55 lg:block"
                    />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="m3-subcard rounded-2xl p-8 text-center">
              <p className="text-studio-muted text-sm font-medium">
                Loading your curated offline curriculum...
              </p>
            </div>
          )}

          {/* Compact Unit Quick-Selector Pills inside Featured Card */}
          {units.length > 1 && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-studio-muted mr-1 text-xs font-bold">
                  {selectedLevel} Units:
                </span>
                {units.map((u) => {
                  const isDone =
                    (u.completed_lessons || 0) >= (u.total_lessons || u.lessons.length);
                  const isFeatured = featuredUnit?.id === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setShowAllUnits(true);
                        setTimeout(() => {
                          document
                            .getElementById(`unit-${u.id}`)
                            ?.scrollIntoView({ behavior: "smooth", block: "center" });
                        }, 80);
                      }}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold transition ${
                        isFeatured
                          ? "bg-indigo-600/12 text-[#4338CA] dark:bg-indigo-500/25 dark:text-indigo-200"
                          : isDone
                            ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-300"
                            : "m3-subcard text-studio-secondary hover:text-studio-primary"
                      }`}
                    >
                      {isDone && <CheckCircle2 className="h-3 w-3" />}
                      <span>U{u.order}</span>
                    </button>
                  );
                })}
              </div>

              <span className="text-studio-muted text-xs font-semibold">
                4 stages per unit · 100% offline
              </span>
            </div>
          )}
        </section>

        {/* Right Column: Today's Focus + Your Weekly Activity */}
        <div className="flex flex-col gap-6 xl:col-span-4">
          {/* Today's Focus Card */}
          <section className="m3-card rounded-3xl p-5">
            <div className="mb-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-4.5 w-4.5 text-[#4338CA] dark:text-indigo-400" />
                <h3 className="text-studio-primary text-base font-extrabold">Today&apos;s Focus</h3>
              </div>
              {featuredUnit && recommendedLesson && (
                <button
                  type="button"
                  onClick={() => onStartLesson(featuredUnit, recommendedLesson)}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#4338CA] hover:underline dark:text-indigo-300"
                >
                  View Details <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>

            <div className="flex items-start gap-3">
              <LanguageFlag code={languageCode} size={32} className="mt-0.5" />
              <div className="min-w-0">
                <div className="text-studio-primary text-sm font-extrabold leading-snug">
                  {focusStageCopy}
                </div>
                <p className="text-studio-muted mt-0.5 text-xs leading-relaxed">
                  {recommendedLesson
                    ? `Complete "${recommendedLesson.title}" in ${langTheme.englishName} (+${recommendedLesson.xp_reward} XP).`
                    : `Explore a new ${langTheme.englishName} stage today.`}
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={!featuredUnit || !recommendedLesson}
              onClick={() => {
                if (featuredUnit && recommendedLesson) {
                  onStartLesson(featuredUnit, recommendedLesson);
                }
              }}
              className="m3-btn-primary mt-4 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5 fill-white" />
              <span>Start Now</span>
            </button>
          </section>

          {/* Your Weekly Activity Card */}
          <section className="m3-card flex-1 rounded-3xl p-5">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4.5 w-4.5 text-[#4338CA] dark:text-indigo-400" />
                <h3 className="text-studio-primary text-base font-extrabold">
                  Your Weekly Activity
                </h3>
              </div>
              <button
                type="button"
                onClick={onOpenLedger}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#4338CA] hover:underline dark:text-indigo-300"
              >
                View Details <ArrowRight className="h-3 w-3" />
              </button>
            </div>

            <div className="grid grid-cols-7 items-end gap-2 pt-4">
              {weeklyActivity.map((day) => {
                const barPct =
                  day.minutes > 0
                    ? Math.max(22, Math.round((day.minutes / maxWeekMinutes) * 100))
                    : 14;
                return (
                  <div key={day.dayLabel} className="flex flex-col items-center gap-2">
                    <div className="relative flex h-24 w-full items-end justify-center">
                      {day.isToday && (
                        <span className="absolute -top-5 rounded-full border border-indigo-500/30 bg-[var(--surface-1)] px-1.5 py-0.5 text-[10px] font-extrabold whitespace-nowrap text-[#4338CA] shadow-2xs dark:text-indigo-300">
                          {day.minutes > 0 ? `${day.minutes} min` : `${day.xp} XP`}
                        </span>
                      )}
                      <div className="flex h-20 w-3.5 items-end overflow-hidden rounded-full bg-indigo-500/12 dark:bg-indigo-400/12">
                        <div
                          className={`w-full rounded-full transition-all duration-500 ${
                            day.isToday
                              ? "bg-gradient-to-t from-[#4338CA] to-[#7C3AED]"
                              : day.minutes > 0
                                ? "bg-indigo-500/60 dark:bg-indigo-400/60"
                                : "bg-indigo-500/20 dark:bg-indigo-400/20"
                          }`}
                          style={{ height: `${barPct}%` }}
                        />
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-bold ${
                        day.isToday
                          ? "text-[#4338CA] dark:text-indigo-300"
                          : "text-studio-muted"
                      }`}
                    >
                      {day.dayLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* CEFR Proficiency Track Switcher (A1 Beginner -> C2 Mastery) */}
      <section
        id="full-curriculum-explorer"
        className="m3-card rounded-3xl p-6"
      >
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-studio-primary text-lg font-extrabold">
              CEFR Proficiency Tracks (A1 Beginner → C2 Professional)
            </h3>
            <p className="text-studio-muted text-xs sm:text-sm">
              Switch levels anytime or run a placement check—completed stages retain their crowns and FSRS cards.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenPlacement}
            className="m3-btn-tonal inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold"
          >
            <Award className="h-4 w-4" /> Placement Check
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {(currentLangMeta?.levels || []).map((lvl) => {
            const active = lvl.cefr_level === selectedLevel;
            return (
              <button
                key={lvl.cefr_level}
                type="button"
                onClick={() => onSelectLevel(lvl.cefr_level)}
                className={`flex flex-col justify-between rounded-2xl border p-3.5 text-left transition-all ${
                  active
                    ? "m3-btn-primary border-transparent text-white"
                    : "m3-subcard text-studio-primary hover:border-indigo-400/50"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-base font-extrabold">{lvl.cefr_level}</span>
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-indigo-500/10 text-[#4338CA] dark:text-indigo-300"
                      }`}
                    >
                      {lvl.exam_badge}
                    </span>
                  </div>
                  <div
                    className={`mt-1 truncate text-xs font-semibold ${
                      active ? "text-white/95" : "text-studio-secondary"
                    }`}
                  >
                    {lvl.title}
                  </div>
                </div>

                <div className="mt-3">
                  <div
                    className={`h-1.5 w-full overflow-hidden rounded-full ${
                      active ? "bg-white/25" : "bg-indigo-500/15"
                    }`}
                  >
                    <div
                      className={`h-full rounded-full ${
                        active ? "bg-white" : "bg-[#4338CA] dark:bg-indigo-400"
                      }`}
                      style={{ width: `${lvl.percent_complete}%` }}
                    />
                  </div>
                  <div
                    className={`mt-1.5 text-[11px] font-semibold ${
                      active ? "text-white/90" : "text-studio-muted"
                    }`}
                  >
                    {lvl.completed_lessons}/{lvl.total_lessons} lessons
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Complete Multi-Unit Curriculum Journey */}
      <div className="space-y-5">
        {(showAllUnits ? units : units.slice(0, 2)).map((unit) => {
          const doneCount = unit.completed_lessons || 0;
          const totalCount = unit.total_lessons || unit.lessons.length;
          return (
            <section
              key={unit.id}
              id={`unit-${unit.id}`}
              className="m3-card rounded-3xl p-6"
            >
              <div className="mb-5 flex flex-wrap items-start justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="rounded-full bg-indigo-600/12 px-3 py-1 text-[#4338CA] dark:bg-indigo-500/25 dark:text-indigo-200">
                      Unit {unit.order} · {unit.cefr_level} · {unit.exam_badge}
                    </span>
                    <span className="text-studio-muted">{unit.domain}</span>
                  </div>
                  <h4 className="text-studio-primary text-lg font-extrabold sm:text-xl">
                    {unit.title}
                  </h4>
                  <p className="text-studio-secondary max-w-2xl text-sm">
                    {unit.description}
                  </p>
                </div>

                <div className="m3-subcard flex items-center gap-3 rounded-2xl px-4 py-2.5">
                  <Crown className="h-5 w-5 text-amber-500" />
                  <div>
                    <div className="text-studio-muted text-[11px] font-semibold">Progress</div>
                    <div className="text-studio-primary text-sm font-extrabold">
                      {doneCount} / {totalCount} Completed
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {unit.lessons.map((lesson, idx) => (
                  <LessonStageCard
                    key={lesson.id}
                    lesson={lesson}
                    stepNumber={idx + 1}
                    isRecommended={recommendedLesson?.id === lesson.id}
                    onStart={() => onStartLesson(unit, lesson)}
                  />
                ))}
              </div>
            </section>
          );
        })}

        {units.length > 2 && !showAllUnits && (
          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowAllUnits(true)}
              className="m3-card-interactive text-studio-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold"
            >
              <span>Show All {units.length} Units in {selectedLevel}</span>
              <ArrowRight className="h-4 w-4 text-[#4338CA] dark:text-indigo-300" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
