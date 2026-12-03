"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Gauge, HelpCircle, Trophy, Volume2, XCircle } from "lucide-react";
import type { LessonItem, QuizQuestion } from "@/lib/types";

interface LessonQuizProps {
  items: LessonItem[];
  customQuizzes?: QuizQuestion[];
  accentHex: string;
  onPlayAudio: (text: string, speed: number) => void;
  onQuizComplete: (scorePct: number) => void;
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
    // 1. Listening & Meaning question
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

    // 2. Reverse Recall (English -> Target Script) if we have >= 2 distinct items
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
  accentHex,
  onPlayAudio,
  onQuizComplete,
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

  const choose = (optIdx: number) => {
    if (answered) return;
    setSelected(optIdx);
    if (optIdx === q.correct_index) {
      setCorrectCount((c) => c + 1);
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
      <div className="mx-auto max-w-2xl rounded-3xl border border-emerald-500/30 bg-slate-900/80 p-7 text-center space-y-4">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
          <Trophy className="h-8 w-8" />
        </div>
        <h3 className="text-xl font-bold text-white">Quiz Complete!</h3>
        <p className="text-sm text-slate-300">
          You answered <strong className="text-emerald-300">{correctCount} / {questions.length}</strong> correctly ({scorePct}%).
        </p>
        <button
          type="button"
          onClick={() => {
            setQIdx(0);
            setSelected(null);
            setCorrectCount(0);
            setFinished(false);
          }}
          className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
        >
          Retake Quiz
        </button>
      </div>
    );
  }

  return (
    <div className="studio-card mx-auto max-w-2xl space-y-5 rounded-3xl p-6 sm:p-7">
      <div className="text-studio-muted flex items-center justify-between text-xs font-bold uppercase tracking-wider">
        <span className="inline-flex items-center gap-1.5 text-indigo-500 dark:text-indigo-300">
          <HelpCircle className="h-4 w-4" /> Question {qIdx + 1} of {questions.length}
        </span>
        <span className="text-emerald-500">Score: {correctCount}/{qIdx + (answered ? 1 : 0)}</span>
      </div>

      <div className="space-y-3">
        <h3 className="text-studio-primary text-xl font-extrabold leading-snug">{q.question}</h3>
        {q.audio_text && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPlayAudio(q.audio_text!, 1.0)}
              className="studio-subcard text-studio-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold hover:opacity-85"
            >
              <Volume2 className="h-4 w-4" /> Play Audio (1.0x)
            </button>
            <button
              type="button"
              onClick={() => onPlayAudio(q.audio_text!, 0.7)}
              className="studio-subcard inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-amber-500 hover:opacity-85"
            >
              <Gauge className="h-4 w-4" /> 0.7x Slow
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-3">
        {q.options.map((opt, oi) => {
          let cls = "studio-subcard text-studio-primary hover:border-indigo-400";
          if (answered) {
            if (oi === q.correct_index) {
              cls = "border-emerald-500/60 bg-emerald-500/15 text-emerald-700 dark:text-emerald-200 font-bold";
            } else if (oi === selected) {
              cls = "border-rose-500/60 bg-rose-500/15 text-rose-700 dark:text-rose-200";
            } else {
              cls = "studio-subcard text-studio-muted opacity-60";
            }
          }
          return (
            <button
              key={oi}
              type="button"
              disabled={answered}
              onClick={() => choose(oi)}
              className={`flex min-h-[52px] items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-[15px] font-medium transition ${cls}`}
            >
              <span>{opt}</span>
              {answered && oi === q.correct_index && <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />}
              {answered && oi === selected && oi !== q.correct_index && (
                <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
              )}
            </button>
          );
        })}
      </div>

      {answered && (
        <div
          className={`rounded-2xl border p-4 text-xs ${
            isCorrect
              ? "border-emerald-500/30 bg-emerald-950/30 text-emerald-200"
              : "border-amber-500/30 bg-amber-950/30 text-amber-200"
          }`}
        >
          <div className="font-bold">{isCorrect ? "Spot on!" : "Good try — review the tip below:"}</div>
          {q.explanation && <p className="mt-1 opacity-90">{q.explanation}</p>}
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={advance}
              className="rounded-xl px-5 py-2 text-xs font-semibold text-white"
              style={{ backgroundColor: accentHex }}
            >
              {qIdx + 1 < questions.length ? "Next Question →" : "Finish Quiz"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
