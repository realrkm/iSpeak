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

function buildFallbackQuizzes(items: LessonItem[]): QuizQuestion[] {
  const genericDistractors = [
    "Where is the train station located?",
    "Please send the updated contract tomorrow.",
    "One cup of cold water without ice, please.",
    "We should review the quarterly metrics carefully.",
  ];
  return items.map((item, idx) => {
    const otherEnglish = items
      .filter((_, i) => i !== idx)
      .map((it) => it.english);
    const pool = [...otherEnglish, ...genericDistractors].filter((t) => t !== item.english);
    const distractors = pool.slice(0, 3);
    const options = [item.english, ...distractors];
    // Deterministic rotation so correct answer isn't always index 0
    const shift = idx % options.length;
    const rotated = [...options.slice(shift), ...options.slice(0, shift)];
    const correctIndex = rotated.indexOf(item.english);
    return {
      question: `Listen and choose the matching English meaning for: "${item.target}"`,
      audio_text: item.target,
      options: rotated,
      correct_index: correctIndex,
      explanation: `Phonetics: ${item.phonetic}`,
    };
  });
}

export function LessonQuiz({
  items,
  customQuizzes,
  accentHex,
  onPlayAudio,
  onQuizComplete,
}: LessonQuizProps) {
  const questions = useMemo(
    () => (customQuizzes && customQuizzes.length > 0 ? customQuizzes : buildFallbackQuizzes(items)),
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
    <div className="mx-auto max-w-2xl rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl space-y-5">
      <div className="flex items-center justify-between text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider text-indigo-300">
          <HelpCircle className="h-4 w-4" /> Question {qIdx + 1} of {questions.length}
        </span>
        <span className="font-semibold text-emerald-400">Score: {correctCount}/{qIdx + (answered ? 1 : 0)}</span>
      </div>

      <div className="space-y-3">
        <h3 className="text-lg font-bold leading-snug text-white">{q.question}</h3>
        {q.audio_text && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPlayAudio(q.audio_text!, 1.0)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700"
            >
              <Volume2 className="h-4 w-4" /> Play Audio (1.0x)
            </button>
            <button
              type="button"
              onClick={() => onPlayAudio(q.audio_text!, 0.7)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-700"
            >
              <Gauge className="h-4 w-4" /> 0.7x Slow
            </button>
          </div>
        )}
      </div>

      <div className="grid gap-2.5">
        {q.options.map((opt, oi) => {
          let cls = "border-slate-800 bg-slate-950/70 text-slate-200 hover:border-slate-600";
          if (answered) {
            if (oi === q.correct_index) {
              cls = "border-emerald-500/60 bg-emerald-950/50 text-emerald-200";
            } else if (oi === selected) {
              cls = "border-rose-500/60 bg-rose-950/50 text-rose-200";
            } else {
              cls = "border-slate-800/60 bg-slate-950/40 text-slate-500";
            }
          }
          return (
            <button
              key={oi}
              type="button"
              disabled={answered}
              onClick={() => choose(oi)}
              className={`flex items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-sm font-medium transition ${cls}`}
            >
              <span>{opt}</span>
              {answered && oi === q.correct_index && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
              {answered && oi === selected && oi !== q.correct_index && (
                <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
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
