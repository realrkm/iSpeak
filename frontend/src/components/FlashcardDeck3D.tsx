"use client";

import React, { useState } from "react";
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gauge,
  RotateCw,
  Sparkles,
  Volume2,
} from "lucide-react";
import type { GlossToken, LessonItem } from "@/lib/types";

interface FlashcardDeck3DProps {
  items: LessonItem[];
  accentHex: string;
  showPhonetics: boolean;
  onPlayAudio: (text: string, speed: number) => void;
  onSelectToken?: (token: GlossToken) => void;
  onStartQuiz?: () => void;
}

export function FlashcardDeck3D({
  items,
  accentHex,
  showPhonetics,
  onPlayAudio,
  onSelectToken,
  onStartQuiz,
}: FlashcardDeck3DProps) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reverseMode, setReverseMode] = useState(false);
  const [known, setKnown] = useState<Record<number, boolean>>({});

  if (!items || items.length === 0) return null;
  const item = items[idx];
  const knownCount = Object.values(known).filter(Boolean).length;
  const progressPct = Math.round((knownCount / items.length) * 100);

  const goTo = (nextIdx: number) => {
    setFlipped(false);
    setIdx((nextIdx + items.length) % items.length);
  };

  const markCard = (isKnown: boolean) => {
    setKnown((prev) => ({ ...prev, [idx]: isKnown }));
    setFlipped(false);
    if (idx + 1 < items.length) {
      setTimeout(() => setIdx(idx + 1), 160);
    }
  };

  return (
    <div className="space-y-4">
      {/* Deck Header & Progress */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-white">
            3D Flashcard {idx + 1} / {items.length}
          </span>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPct}%`, backgroundColor: accentHex }}
            />
          </div>
          <span className="text-emerald-400 font-semibold">{knownCount} mastered</span>
        </div>

        <button
          type="button"
          onClick={() => {
            setReverseMode((r) => !r);
            setFlipped(false);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-3 py-1.5 font-medium text-slate-200 hover:bg-slate-700"
        >
          <ArrowLeftRight className="h-3.5 w-3.5" />
          {reverseMode ? "English → Target" : "Target → English"}
        </button>
      </div>

      {/* True 3D Flip Card Stage */}
      <div className="perspective-1200 mx-auto w-full max-w-2xl">
        <div
          role="button"
          tabIndex={0}
          onClick={() => setFlipped((f) => !f)}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              setFlipped((f) => !f);
            }
          }}
          className={`preserve-3d relative min-h-[290px] w-full cursor-pointer transition-transform duration-500 ease-out ${
            flipped ? "rotate-y-180" : ""
          }`}
        >
          {/* FRONT FACE */}
          <div
            className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border bg-gradient-to-br from-slate-900 via-slate-900 to-slate-950 p-7 shadow-2xl"
            style={{ borderColor: `${accentHex}55` }}
          >
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5" style={{ color: accentHex }} />
                {reverseMode ? "English Prompt" : "Target Language"}
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <RotateCw className="h-3.5 w-3.5" /> Tap or Space to Flip
              </span>
            </div>

            <div className="my-auto py-4 text-center space-y-3">
              {reverseMode ? (
                <div className="text-2xl font-bold leading-snug text-white">{item.english}</div>
              ) : (
                <>
                  <div className="text-2xl sm:text-3xl font-extrabold leading-relaxed tracking-wide text-white">
                    {item.target}
                  </div>
                  {showPhonetics && (
                    <div className="text-sm font-medium text-indigo-300">{item.phonetic}</div>
                  )}
                </>
              )}
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPlayAudio(item.target, 1.0);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800/90 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
              >
                <Volume2 className="h-4 w-4" /> Listen 1.0x
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPlayAudio(item.target, 0.7);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800/90 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-700"
              >
                <Gauge className="h-4 w-4" /> Slow 0.7x
              </button>
            </div>
          </div>

          {/* BACK FACE */}
          <div
            className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border border-emerald-500/40 bg-gradient-to-br from-slate-900 via-[#0b1622] to-slate-950 p-7 shadow-2xl"
          >
            <div className="flex items-center justify-between text-xs text-emerald-300">
              <span className="font-semibold uppercase tracking-wider">
                {reverseMode ? "Target Script & Pronunciation" : "Meaning & Breakdown"}
              </span>
              <span className="text-slate-400">Tap to flip back ↻</span>
            </div>

            <div className="my-auto py-3 text-center space-y-2.5">
              <div className="text-xl sm:text-2xl font-bold text-emerald-300">
                {reverseMode ? item.target : item.english}
              </div>
              <div className="text-sm font-medium text-indigo-300">{item.phonetic}</div>
              {item.tokens && item.tokens.length > 0 && (
                <div className="flex flex-wrap justify-center gap-1.5 pt-2">
                  {item.tokens.map((tok, ti) => (
                    <button
                      key={ti}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectToken?.(tok);
                        onPlayAudio(tok.text, 0.85);
                      }}
                      className="rounded-xl border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs text-slate-200 hover:border-emerald-400"
                    >
                      <span className="font-semibold text-white">{tok.text}</span>
                      <span className="ml-1 text-slate-400">· {tok.meaning}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  markCard(false);
                }}
                className="rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25"
              >
                Still Practicing
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  markCard(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <CheckCircle2 className="h-4 w-4" /> Got It!
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Card Navigation & Quiz CTA */}
      <div className="mx-auto flex max-w-2xl items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => goTo(idx - 1)}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
        >
          <ChevronLeft className="h-4 w-4" /> Prev Card
        </button>

        {onStartQuiz && (
          <button
            type="button"
            onClick={onStartQuiz}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-white shadow transition hover:opacity-95"
            style={{ backgroundColor: accentHex }}
          >
            Take Lesson Quiz →
          </button>
        )}

        <button
          type="button"
          onClick={() => goTo(idx + 1)}
          className="inline-flex items-center gap-1 rounded-xl border border-slate-800 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
        >
          Next Card <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
