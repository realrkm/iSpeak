"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Gauge, HelpCircle, RotateCcw, Trophy, Volume2, XCircle } from "lucide-react";
import type { LessonItem, QuizQuestion } from "@/lib/types";

interface LessonQuizProps {
  items: LessonItem[];
  customQuizzes?: QuizQuestion[];
  accentHex?: string;
  onPlayAudio: (text: string, speed: number) => void;
  onQuizComplete: (scorePct: number) => void;
  onMistake?: (mistake: {
    prompt: string;
    target: string;
    english: string;
    notes: string;
  }) => void;
}

function buildAugmentedQuizzes(items: LessonItem[], customQuizzes?: QuizQuestion[]): QuizQuestion[] {
  const base: QuizQuestion[] = [...(customQuizzes || [])];
  const genericDistractors = [
    "Where is the train station located?",
    "Please send the updated contract tomorrow.",
    "One cup of cold water without ice, please.",
    "We should review the quarterly metrics carefully.",
  ];
  const targetPool = items.map((i) => i.target);

  items.forEach((item, idx) => {
    const otherEnglish = items.filter((_, i) => i !== idx).map((it) => it.english);
    const pool = [...otherEnglish, ...genericDistractors].filter((t) => t !== item.english);
    const options = [item.english, ...pool.slice(0, 3)];
    const shift = idx % options.length;
    const rotated = [...options.slice(shift), ...options.slice(0, shift)];
    base.push({
      question: `Listen and choose the matching English meaning for: "${item.target}"`,
      audio_text: item.target,
      options: rotated,
      correct_index: rotated.indexOf(item.english),
      explanation: `Phonetics: ${item.phonetic}`,
    });

    if (targetPool.length >= 2 && idx < 2) {
      const otherTargets = targetPool.filter((t) => t !== item.target);
      const revOpts = [item.target, ...otherTargets.slice(0, 3)];
      const rShift = (idx + 1) % revOpts.length;
      const revRot = [...revOpts.slice(rShift), ...revOpts.slice(0, rShift)];
      base.push({
        question: `Active Recall: Select the target phrase for "${item.english}"`,
        audio_text: item.target,
        options: revRot,
        correct_index: revRot.indexOf(item.target),
        explanation: `Pronunciation: ${item.phonetic}`,
      });
    }
  });
  return base.slice(0, 6);
}

export function LessonQuiz({
  items,
  customQuizzes,
  onPlayAudio,
  onQuizComplete,
  onMistake,
}: LessonQuizProps) {
  const questions = useMemo(
    () => buildAugmentedQuizzes(items, customQuizzes),
    [customQuizzes, items]
  );

  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  if (questions.length === 0) return null;
  const q = questions[qIdx];
  const answered = selected !== null;
  const isCorrect = selected === q.correct_index;
  const stepPct = Math.round(((qIdx + (answered ? 1 : 0)) / questions.length) * 100);

  const choose = (optIdx: number) => {
    if (answered) return;
    setSelected(optIdx);
    if (optIdx === q.correct_index) {
      setCorrectCount((c) => c + 1);
    } else {
      onMistake?.({
        prompt: q.question,
        target: q.audio_text || q.options[q.correct_index],
        english: q.options[q.correct_index],
        notes: q.explanation || "Incorrect quiz response",
      });
    }
  };

  const advance = () => {
    if (qIdx + 1 < questions.length) {
      setQIdx((i) => i + 1);
      setSelected(null);
    } else {
      const scorePct = Math.round((correctCount / questions.length) * 100);
      setFinished(true);
      onQuizComplete(scorePct);
    }
  };

  if (finished) {
    const scorePct = Math.round((correctCount / questions.length) * 100);
    return (
      <div className="m3-card mx-auto max-w-2xl space-y-4 rounded-3xl p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          <Trophy className="h-8 w-8" />
        </div>
        <h3 className="text-studio-primary text-2xl font-extrabold">Quiz Completed!</h3>
        <p className="text-studio-secondary text-sm">
          You answered{" "}
          <strong className="text-emerald-600 dark:text-emerald-400">
            {correctCount} of {questions.length}
          </strong>{" "}
          questions accurately ({scorePct}%).
        </p>
        <div className="pt-2">
          <button
            type="button"
            onClick={() => {
              setQIdx(0);
              setSelected(null);
              setCorrectCount(0);
              setFinished(false);
            }}
            className="m3-btn-tonal inline-flex items-center gap-1.5 rounded-full px-5 py-2.5 text-xs font-extrabold"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Retake Quiz
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="m3-card mx-auto max-w-2xl space-y-5 rounded-3xl p-6 sm:p-7">
      {/* Progress Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-extrabold tracking-wider uppercase">
          <span className="inline-flex items-center gap-1.5 text-[#4338CA] dark:text-indigo-300">
            <HelpCircle className="h-4 w-4" /> Question {qIdx + 1} of {questions.length}
          </span>
          <span className="text-emerald-600 dark:text-emerald-400">
            Score: {correctCount}/{qIdx + (answered ? 1 : 0)}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-indigo-500/12">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#4338CA] to-[#7C3AED] transition-all duration-300"
            style={{ width: `${stepPct}%` }}
          />
        </div>
      </div>

      {/* Question Prompt */}
      <div className="space-y-3">
        <h3 className="text-studio-primary text-lg font-extrabold leading-snug sm:text-xl">
          {q.question}
        </h3>
        {q.audio_text && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onPlayAudio(q.audio_text!, 1.0)}
              className="m3-subcard text-studio-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold hover:border-indigo-400"
            >
              <Volume2 className="h-4 w-4 text-[#4338CA] dark:text-indigo-300" /> Play Audio (1.0x)
            </button>
            <button
              type="button"
              onClick={() => onPlayAudio(q.audio_text!, 0.7)}
              className="m3-subcard inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold text-amber-600 hover:border-amber-400 dark:text-amber-300"
            >
              <Gauge className="h-4 w-4" /> 0.7x Slow
            </button>
          </div>
        )}
      </div>

      {/* Options */}
      <div className="grid gap-3">
        {q.options.map((opt, oi) => {
          const letter = String.fromCharCode(65 + oi);
          let cls = "m3-subcard text-studio-primary hover:border-[#4338CA]";
          if (answered) {
            if (oi === q.correct_index) {
              cls =
                "border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200 font-bold";
            } else if (oi === selected) {
              cls = "border-rose-500 bg-rose-500/12 text-rose-800 dark:text-rose-200";
            } else {
              cls = "m3-subcard text-studio-muted opacity-55";
            }
          }
          return (
            <button
              key={oi}
              type="button"
              disabled={answered}
              onClick={() => choose(oi)}
              className={`flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${cls}`}
            >
              <span className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-500/10 text-xs font-extrabold text-[#4338CA] dark:text-indigo-300">
                  {letter}
                </span>
                <span>{opt}</span>
              </span>
              {answered && oi === q.correct_index && (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
              )}
              {answered && oi === selected && oi !== q.correct_index && (
                <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
              )}
            </button>
          );
        })}
      </div>

      {/* Answer Feedback */}
      {answered && (
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-xs ${
            isCorrect
              ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
              : "border-amber-500/35 bg-amber-500/10 text-amber-800 dark:text-amber-200"
          }`}
        >
          <div className="space-y-0.5">
            <div className="text-sm font-extrabold">
              {isCorrect ? "Spot on!" : "Not quite — review the pronunciation note:"}
            </div>
            {q.explanation && <p className="opacity-90">{q.explanation}</p>}
          </div>

          <button
            type="button"
            onClick={advance}
            className="m3-btn-primary rounded-full px-5 py-2 text-xs font-extrabold text-white"
          >
            {qIdx + 1 < questions.length ? "Next Question →" : "See Results"}
          </button>
        </div>
      )}
    </div>
  );
}
