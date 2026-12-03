"use client";

import React, { useMemo, useState } from "react";
import {
  Brain,
  CheckCircle2,
  Clock,
  Gauge,
  Layers,
  Play,
  RotateCw,
  Sparkles,
  Volume2,
} from "lucide-react";
import { speakOffline } from "@/lib/audio";
import { LANGUAGE_THEMES, LanguageFlag } from "@/lib/brand";
import type { FSRSCard, LanguageCode, LessonItem, Unit } from "@/lib/types";
import { FlashcardDeck3D } from "../FlashcardDeck3D";
import { StatisticsCard } from "./StatisticsCard";

export interface FlashcardComponentProps {
  languageCode: LanguageCode;
  dialectVariant: string;
  dueCards: FSRSCard[];
  units: Unit[];
  onRateCard: (cardId: string, rating: 1 | 2 | 3 | 4) => Promise<{ interval_days: number } | void>;
  onLaunchNextLesson: () => void;
}

export function FlashcardComponent({
  languageCode,
  dialectVariant,
  dueCards,
  units,
  onRateCard,
  onLaunchNextLesson,
}: FlashcardComponentProps) {
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const [reviewedCount, setReviewedCount] = useState(0);
  const [viewMode, setViewMode] = useState<"fsrs" | "deck3d">("fsrs");
  const [lastIntervalMsg, setLastIntervalMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const langTheme = LANGUAGE_THEMES[languageCode];

  const avgStability = useMemo(() => {
    if (dueCards.length === 0) return 0;
    const sum = dueCards.reduce((acc, c) => acc + (c.stability || 1.2), 0);
    return Math.round((sum / dueCards.length) * 10) / 10;
  }, [dueCards]);

  // Build 3D practice items either from due FSRS cards or active curriculum units
  const practiceItems = useMemo<LessonItem[]>(() => {
    if (dueCards.length > 0) {
      return dueCards.map((c) => ({
        target: c.target_script,
        phonetic: c.phonetic_ruby,
        english: c.english_translation,
        tip: c.notes,
      }));
    }
    const collected: LessonItem[] = [];
    units.forEach((u) => {
      u.lessons.forEach((l) => {
        (l.items || []).forEach((it) => {
          if (collected.length < 12) collected.push(it);
        });
      });
    });
    return collected;
  }, [dueCards, units]);

  const totalSessionTarget = dueCards.length + reviewedCount;
  const sessionProgressPct =
    totalSessionTarget > 0 ? Math.round((reviewedCount / totalSessionTarget) * 100) : 100;

  const activeCard = dueCards[0] || null;
  const isFlipped = activeCard ? flippedCardId === activeCard.id : false;

  const handleRate = async (rating: 1 | 2 | 3 | 4) => {
    if (!activeCard || submitting) return;
    setSubmitting(true);
    try {
      const res = await onRateCard(activeCard.id, rating);
      setFlippedCardId(null);
      setReviewedCount((c) => c + 1);
      if (res && typeof res.interval_days === "number") {
        setLastIntervalMsg(
          res.interval_days < 1
            ? "Scheduled for short-term reinforcement today"
            : `Scheduled next review in ${Math.round(res.interval_days)} day${Math.round(res.interval_days) === 1 ? "" : "s"}`
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="m3-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
        <div className="flex items-center gap-3.5">
          <LanguageFlag code={languageCode} size={42} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-studio-primary text-xl font-extrabold sm:text-2xl">
                FSRS Spaced Repetition
              </h2>
              <span className="rounded-full bg-indigo-600/12 px-2.5 py-0.5 text-xs font-extrabold text-[#4338CA] dark:bg-indigo-500/20 dark:text-indigo-300">
                {langTheme.englishName}
              </span>
            </div>
            <p className="text-studio-muted text-xs sm:text-sm">
              Adaptive Free Spaced Repetition Scheduler optimizing long-term vocabulary &amp; tone retention.
            </p>
          </div>
        </div>

        <div className="m3-subcard inline-flex rounded-2xl p-1">
          <button
            type="button"
            onClick={() => setViewMode("fsrs")}
            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              viewMode === "fsrs"
                ? "m3-btn-primary text-white"
                : "text-studio-secondary hover:text-studio-primary"
            }`}
          >
            FSRS Due Queue ({dueCards.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode("deck3d")}
            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition ${
              viewMode === "deck3d"
                ? "m3-btn-primary text-white"
                : "text-studio-secondary hover:text-studio-primary"
            }`}
          >
            WebGL 3D Deck ({practiceItems.length})
          </button>
        </div>
      </div>

      {/* Due-Card & Retention Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatisticsCard
          label="Cards Due Now"
          value={dueCards.length}
          sublabel={dueCards.length === 0 ? "All caught up" : "Ready"}
          icon={<Layers className="h-6 w-6" />}
          progressPct={dueCards.length === 0 ? 100 : sessionProgressPct}
        />
        <StatisticsCard
          label="Reviewed This Session"
          value={reviewedCount}
          sublabel={`${sessionProgressPct}% done`}
          icon={<CheckCircle2 className="h-6 w-6" />}
          iconBgClass="bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300"
          progressPct={sessionProgressPct}
          progressBarClass="bg-emerald-500"
        />
        <StatisticsCard
          label="Memory Stability"
          value={avgStability > 0 ? `${avgStability}d` : "90% Target"}
          sublabel="FSRS-4.5"
          icon={<Brain className="h-6 w-6" />}
          iconBgClass="bg-violet-500/12 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300"
          progressPct={90}
          progressBarClass="bg-gradient-to-r from-[#7C3AED] to-[#4338CA]"
        />
      </div>

      {lastIntervalMsg && (
        <div className="flex items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          <span className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            {lastIntervalMsg}
          </span>
          <button
            type="button"
            onClick={() => setLastIntervalMsg(null)}
            className="opacity-70 hover:opacity-100"
          >
            Dismiss
          </button>
        </div>
      )}

      {viewMode === "deck3d" ? (
        <div className="m3-card rounded-3xl p-6">
          <FlashcardDeck3D
            items={practiceItems}
            showPhonetics={true}
            onPlayAudio={(text, speed) => void speakOffline(text, dialectVariant || languageCode, speed)}
          />
        </div>
      ) : !activeCard ? (
        /* Polished Empty Queue State */
        <div className="m3-card mx-auto max-w-2xl space-y-4 rounded-3xl p-8 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
            <Sparkles className="h-8 w-8" />
          </div>
          <h3 className="text-studio-primary text-xl font-extrabold sm:text-2xl">
            Your FSRS Review Queue is Clear!
          </h3>
          <p className="text-studio-secondary mx-auto max-w-md text-sm leading-relaxed">
            Every completed lesson automatically seeds vocabulary, grammar frames, and flagged pronunciation items into your FSRS deck.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onLaunchNextLesson}
              className="m3-btn-primary inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold text-white"
            >
              <Play className="h-4 w-4 fill-white" /> Start Next Lesson
            </button>
            {practiceItems.length > 0 && (
              <button
                type="button"
                onClick={() => setViewMode("deck3d")}
                className="m3-btn-tonal inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-extrabold"
              >
                Practice 3D Warm-Up Deck
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Interactive 3D FSRS Flip Card */
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="perspective-1200">
            <div
              role="button"
              tabIndex={0}
              aria-label="Flip FSRS Flashcard"
              onClick={() => setFlippedCardId(isFlipped ? null : activeCard.id)}
              onKeyDown={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  setFlippedCardId(isFlipped ? null : activeCard.id);
                }
              }}
              className={`preserve-3d relative min-h-[340px] w-full cursor-pointer transition-transform duration-500 ease-out focus:outline-none ${
                isFlipped ? "rotate-y-180" : ""
              }`}
            >
              {/* FRONT FACE */}
              <div className="backface-hidden m3-card absolute inset-0 flex flex-col justify-between rounded-3xl border-indigo-500/30 p-7 text-center sm:p-8">
                <div className="flex items-center justify-between text-xs font-extrabold tracking-wider uppercase">
                  <span className="rounded-full bg-indigo-600/12 px-3 py-1 text-[#4338CA] dark:bg-indigo-500/20 dark:text-indigo-300">
                    {activeCard.cefr_level} · {activeCard.card_type.replace("_", " ")}
                  </span>
                  <span className="text-studio-muted">
                    Reps: {activeCard.reps} · {dueCards.length} remaining
                  </span>
                </div>

                <div className="my-auto space-y-2 py-6">
                  <div className="text-studio-muted text-xs font-bold uppercase">
                    Recall Target Expression For
                  </div>
                  <div className="text-studio-primary text-2xl font-extrabold leading-snug sm:text-3xl">
                    {activeCard.front_prompt}
                  </div>
                </div>

                <div className="text-studio-muted inline-flex items-center justify-center gap-1.5 text-xs font-bold">
                  <RotateCw className="h-3.5 w-3.5 text-[#4338CA] dark:text-indigo-300" />
                  Tap Card or Press Space to Flip &amp; Grade
                </div>
              </div>

              {/* BACK FACE */}
              <div className="backface-hidden rotate-y-180 m3-card absolute inset-0 flex flex-col justify-between rounded-3xl border-emerald-500/35 p-7 text-center sm:p-8">
                <div className="flex items-center justify-between text-xs font-extrabold tracking-wider uppercase">
                  <span className="rounded-full bg-emerald-500/12 px-3 py-1 text-emerald-700 dark:text-emerald-300">
                    Target Script &amp; Pronunciation
                  </span>
                  <span className="text-studio-muted">
                    Difficulty {Math.round((activeCard.difficulty || 5) * 10) / 10}
                  </span>
                </div>

                <div className="my-auto space-y-2.5 py-3">
                  <div className="text-studio-primary text-2xl font-extrabold sm:text-3xl">
                    {activeCard.target_script}
                  </div>
                  {activeCard.phonetic_ruby && (
                    <div className="text-base font-bold text-[#4338CA] dark:text-indigo-300">
                      {activeCard.phonetic_ruby}
                    </div>
                  )}
                  <div className="text-studio-secondary text-sm font-medium">
                    {activeCard.english_translation}
                  </div>
                  {activeCard.notes && (
                    <p className="text-studio-muted mx-auto max-w-lg text-xs">
                      {activeCard.notes}
                    </p>
                  )}

                  <div className="flex justify-center gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void speakOffline(
                          activeCard.target_script,
                          dialectVariant || languageCode,
                          1.0
                        );
                      }}
                      className="m3-subcard text-studio-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold hover:border-indigo-400"
                    >
                      <Volume2 className="h-4 w-4 text-[#4338CA] dark:text-indigo-300" /> 1.0x Audio
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void speakOffline(
                          activeCard.target_script,
                          dialectVariant || languageCode,
                          0.7
                        );
                      }}
                      className="m3-subcard inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-amber-600 dark:text-amber-300"
                    >
                      <Gauge className="h-4 w-4" /> 0.7x Slow
                    </button>
                  </div>
                </div>

                {/* 4 FSRS Retention Rating Buttons */}
                <div className="grid grid-cols-2 gap-2.5 pt-2 sm:grid-cols-4">
                  {(
                    [
                      {
                        r: 1 as const,
                        label: "Again",
                        sub: "< 1d",
                        cls: "border-rose-500/35 bg-rose-500/12 text-rose-700 hover:bg-rose-500/20 dark:text-rose-300",
                      },
                      {
                        r: 2 as const,
                        label: "Hard",
                        sub: "Short",
                        cls: "border-amber-500/35 bg-amber-500/12 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300",
                      },
                      {
                        r: 3 as const,
                        label: "Good",
                        sub: "Optimal",
                        cls: "border-emerald-500/35 bg-emerald-500/12 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300",
                      },
                      {
                        r: 4 as const,
                        label: "Easy",
                        sub: "Boost",
                        cls: "border-indigo-500/35 bg-indigo-500/12 text-[#4338CA] hover:bg-indigo-500/20 dark:text-indigo-300",
                      },
                    ]
                  ).map((btn) => (
                    <button
                      key={btn.r}
                      type="button"
                      disabled={submitting}
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleRate(btn.r);
                      }}
                      className={`flex flex-col items-center justify-center rounded-xl border py-2.5 transition disabled:opacity-50 ${btn.cls}`}
                    >
                      <span className="text-xs font-extrabold">{btn.label}</span>
                      <span className="text-[10px] font-semibold opacity-80">{btn.sub}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
