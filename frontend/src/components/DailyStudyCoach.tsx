"use client";

import React, { useEffect, useState } from "react";
import { BookOpen, Check, Headphones, Mic, RefreshCw, Sparkles } from "lucide-react";
import { api } from "@/lib/api";
import { speakOffline } from "@/lib/audio";
import type {
  AdaptiveDrill,
  CefrLevel,
  LanguageCode,
  Lesson,
  MistakeRecord,
  Unit,
} from "@/lib/types";

interface DailyStudyCoachProps {
  profileId: string;
  languageCode: LanguageCode;
  dialectVariant: string;
  cefrLevel: CefrLevel;
  units: Unit[];
  dueCardsCount: number;
  onReview: () => void;
  onStartLesson: (unit: Unit, lesson: Lesson) => void;
  onVoiceTutor: () => void;
}

export function DailyStudyCoach({
  profileId,
  languageCode,
  dialectVariant,
  cefrLevel,
  units,
  dueCardsCount,
  onReview,
  onStartLesson,
  onVoiceTutor,
}: DailyStudyCoachProps) {
  const [mistakes, setMistakes] = useState<MistakeRecord[]>([]);
  const [drill, setDrill] = useState<AdaptiveDrill | null>(null);
  const [loadingDrill, setLoadingDrill] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nextLesson = units
    .map((unit) => ({ unit, lesson: unit.lessons.find((item) => !item.completed) }))
    .find((entry) => entry.lesson);

  useEffect(() => {
    let active = true;
    api.getMistakes(profileId, languageCode)
      .then((items) => {
        if (active) {
          setMistakes(items);
          setError(null);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(reason instanceof Error ? reason.message : "Could not load the mistake inbox.");
        }
      });
    return () => {
      active = false;
    };
  }, [profileId, languageCode]);

  const generateDrill = async () => {
    setLoadingDrill(true);
    setError(null);
    try {
      setDrill(
        await api.generateAdaptiveDrill(profileId, languageCode, dialectVariant, cefrLevel)
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not generate local practice.");
    } finally {
      setLoadingDrill(false);
    }
  };

  const resolveMistake = async (mistakeId: string) => {
    try {
      await api.resolveMistake(profileId, mistakeId);
      setMistakes((items) => items.filter((item) => item.id !== mistakeId));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not resolve this mistake.");
    }
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">
          Guided study
        </p>
        <h1 className="text-studio-primary mt-1 text-3xl font-extrabold">Today&apos;s 15-Minute Plan</h1>
        <p className="text-studio-muted mt-2 text-sm">
          A short sequence that balances recall, new material, pronunciation, and conversation.
        </p>
      </header>

      <section className="m3-card space-y-3 rounded-3xl p-5">
        <PlanStep
          number="1"
          title="FSRS review"
          detail={`${dueCardsCount} cards due · about 4 minutes`}
          icon={<RefreshCw className="h-5 w-5" />}
          actionLabel="Review cards"
          onAction={onReview}
          disabled={dueCardsCount === 0}
        />
        <PlanStep
          number="2"
          title="One new lesson"
          detail={nextLesson ? `${nextLesson.unit.title} · about 5 minutes` : "Current level complete"}
          icon={<BookOpen className="h-5 w-5" />}
          actionLabel={nextLesson ? "Start lesson" : "No lesson due"}
          onAction={() => {
            if (nextLesson) onStartLesson(nextLesson.unit, nextLesson.lesson!);
          }}
          disabled={!nextLesson}
        />
        <PlanStep
          number="3"
          title="Weak-point practice"
          detail={`${mistakes.length} open mistakes · about 3 minutes`}
          icon={<Sparkles className="h-5 w-5" />}
          actionLabel="Generate local drill"
          onAction={() => void generateDrill()}
          disabled={loadingDrill}
        />
        <PlanStep
          number="4"
          title="Voice tutor"
          detail="Finish with a short speaking exchange · about 3 minutes"
          icon={<Mic className="h-5 w-5" />}
          actionLabel="Start speaking"
          onAction={onVoiceTutor}
        />
      </section>

      {error && (
        <p role="alert" className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-200">
          {error}
        </p>
      )}

      {drill && (
        <section className="m3-card space-y-4 rounded-3xl p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-studio-primary text-xl font-extrabold">{drill.title}</h2>
              <p className="text-studio-muted mt-1 text-sm">{drill.instructions}</p>
            </div>
            <span className="shrink-0 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-700 dark:text-indigo-200">
              {drill.engine}
            </span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {drill.items.map((item, index) => (
              <article key={`${item.target}-${index}`} className="m3-subcard rounded-2xl p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-studio-primary text-lg font-extrabold">{item.target}</p>
                    <p className="text-indigo-600 text-xs font-semibold dark:text-indigo-300">{item.phonetic}</p>
                    <p className="text-studio-secondary mt-2 text-sm">{item.english}</p>
                  </div>
                  <button
                    type="button"
                    aria-label={`Play ${item.target}`}
                    onClick={() => speakOffline(item.target, dialectVariant)}
                    className="m3-btn-tonal rounded-full p-2"
                  >
                    <Headphones className="h-4 w-4" />
                  </button>
                </div>
                {item.tip && <p className="text-studio-muted mt-3 text-xs">{item.tip}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="m3-card space-y-4 rounded-3xl p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-studio-primary text-xl font-extrabold">Fix My Mistakes</h2>
            <p className="text-studio-muted mt-1 text-sm">Missed quiz items and pronunciation weak points.</p>
          </div>
          <span className="rounded-full bg-rose-500/10 px-3 py-1 text-sm font-extrabold text-rose-700 dark:text-rose-200">
            {mistakes.length}
          </span>
        </div>
        {mistakes.length === 0 ? (
          <p className="text-studio-muted rounded-2xl border border-dashed border-[var(--border-subtle)] p-5 text-sm">
            Your inbox is clear. Missed questions and low-scoring pronunciation attempts will appear here.
          </p>
        ) : (
          <div className="space-y-3">
            {mistakes.map((mistake) => (
              <article key={mistake.id} className="m3-subcard flex flex-wrap items-start justify-between gap-4 rounded-2xl p-4">
                <div className="min-w-0">
                  <p className="text-studio-primary font-bold">{mistake.prompt}</p>
                  <p className="mt-1 text-lg font-extrabold">{mistake.target}</p>
                  <p className="text-indigo-600 text-xs dark:text-indigo-300">{mistake.phonetic}</p>
                  <p className="text-studio-secondary mt-1 text-sm">{mistake.english}</p>
                  {mistake.notes && <p className="text-studio-muted mt-2 text-xs">{mistake.notes}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => void resolveMistake(mistake.id)}
                  className="m3-btn-tonal inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold"
                >
                  <Check className="h-4 w-4" /> Mark fixed
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function PlanStep({
  number,
  title,
  detail,
  icon,
  actionLabel,
  onAction,
  disabled = false,
}: {
  number: string;
  title: string;
  detail: string;
  icon: React.ReactNode;
  actionLabel: string;
  onAction: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="m3-subcard flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-500/10 text-sm font-extrabold text-indigo-700 dark:text-indigo-200">
          {number}
        </span>
        <span className="text-indigo-600 dark:text-indigo-300">{icon}</span>
        <span>
          <span className="text-studio-primary block font-bold">{title}</span>
          <span className="text-studio-muted text-xs">{detail}</span>
        </span>
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={onAction}
        className="m3-btn-tonal rounded-full px-4 py-2 text-xs font-extrabold disabled:cursor-not-allowed disabled:opacity-50"
      >
        {actionLabel}
      </button>
    </div>
  );
}
