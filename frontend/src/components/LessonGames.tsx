"use client";

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  Flame,
  Gamepad2,
  Puzzle,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  Zap,
} from "lucide-react";
import type { LessonItem } from "@/lib/types";

interface LessonGamesProps {
  items: LessonItem[];
  accentHex: string;
  onPlayAudio: (text: string, speed: number) => void;
  onGameScore: (scorePct: number) => void;
}

type GameMode = "match" | "builder" | "sprint";

interface MatchTile {
  id: string;
  pairId: number;
  side: "target" | "meaning";
  label: string;
  sublabel?: string;
}

function deterministicShuffle<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = seed + 17;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 9301 + 49297) % 233280;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function LessonGames({ items, accentHex, onPlayAudio, onGameScore }: LessonGamesProps) {
  const [gameMode, setGameMode] = useState<GameMode>("match");

  // ============ 1. PAIRS MATCH ARENA STATE ============
  const [matchSeed, setMatchSeed] = useState(1);
  const matchPairs = useMemo(() => {
    const pairs: { pairId: number; target: string; meaning: string; phonetic: string }[] = [];
    items.forEach((it) => {
      if (it.tokens && it.tokens.length > 0) {
        it.tokens.forEach((tok) => {
          if (pairs.length < 6) {
            pairs.push({
              pairId: pairs.length,
              target: tok.text,
              meaning: tok.meaning,
              phonetic: tok.phonetic,
            });
          }
        });
      }
    });
    if (pairs.length < 3) {
      items.forEach((it) => {
        if (pairs.length < 6) {
          pairs.push({
            pairId: pairs.length,
            target: it.target,
            meaning: it.english,
            phonetic: it.phonetic,
          });
        }
      });
    }
    return pairs;
  }, [items]);

  const matchTiles = useMemo<MatchTile[]>(() => {
    const raw: MatchTile[] = [];
    matchPairs.forEach((p) => {
      raw.push({ id: `t-${p.pairId}`, pairId: p.pairId, side: "target", label: p.target, sublabel: p.phonetic });
      raw.push({ id: `m-${p.pairId}`, pairId: p.pairId, side: "meaning", label: p.meaning });
    });
    return deterministicShuffle(raw, matchSeed);
  }, [matchPairs, matchSeed]);

  const [selectedTile, setSelectedTile] = useState<MatchTile | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<number[]>([]);
  const [wrongTileId, setWrongTileId] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);
  const [moves, setMoves] = useState(0);

  const handleTileClick = (tile: MatchTile) => {
    if (matchedPairIds.includes(tile.pairId)) return;
    if (tile.side === "target") onPlayAudio(tile.label, 0.95);

    if (!selectedTile) {
      setSelectedTile(tile);
      return;
    }
    if (selectedTile.id === tile.id) {
      setSelectedTile(null);
      return;
    }
    setMoves((m) => m + 1);
    if (selectedTile.pairId === tile.pairId && selectedTile.side !== tile.side) {
      const nextMatched = [...matchedPairIds, tile.pairId];
      setMatchedPairIds(nextMatched);
      setCombo((c) => c + 1);
      setSelectedTile(null);
      if (nextMatched.length === matchPairs.length) {
        const efficiency = Math.max(70, Math.min(100, Math.round((matchPairs.length / Math.max(moves + 1, 1)) * 100)));
        onGameScore(efficiency);
      }
    } else {
      setCombo(0);
      setWrongTileId(tile.id);
      setTimeout(() => {
        setWrongTileId(null);
        setSelectedTile(null);
      }, 450);
    }
  };

  const resetMatch = () => {
    setMatchSeed((s) => s + 1);
    setMatchedPairIds([]);
    setSelectedTile(null);
    setCombo(0);
    setMoves(0);
  };

  // ============ 2. WORD-ORDER SENTENCE PUZZLE STATE ============
  const builderPuzzles = useMemo(() => {
    return items.map((it, idx) => {
      const chunks =
        it.tokens && it.tokens.length >= 2
          ? it.tokens.map((t) => t.text)
          : it.target.includes(" ")
            ? it.target.split(" ").filter(Boolean)
            : Array.from(it.target).filter((c) => c.trim());
      return {
        target: it.target,
        english: it.english,
        phonetic: it.phonetic,
        ordered: chunks,
        scrambled: deterministicShuffle(
          chunks.map((text, ci) => ({ id: `${idx}-${ci}`, text })),
          idx + 7
        ),
      };
    });
  }, [items]);

  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [placedIds, setPlacedIds] = useState<string[]>([]);
  const [puzzleStatus, setPuzzleStatus] = useState<"playing" | "correct" | "wrong">("playing");
  const activePuzzle = builderPuzzles[puzzleIdx] || builderPuzzles[0];

  const togglePuzzleTile = (id: string) => {
    if (puzzleStatus === "correct") return;
    setPuzzleStatus("playing");
    setPlacedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const checkPuzzle = () => {
    if (!activePuzzle) return;
    const built = placedIds
      .map((id) => activePuzzle.scrambled.find((s) => s.id === id)?.text || "")
      .join("|");
    const expected = activePuzzle.ordered.join("|");
    if (built === expected) {
      setPuzzleStatus("correct");
      onPlayAudio(activePuzzle.target, 1.0);
      onGameScore(96);
    } else {
      setPuzzleStatus("wrong");
    }
  };

  // ============ 3. AUDIO SPEED SPRINT ARCADE STATE ============
  const [sprintIdx, setSprintIdx] = useState(0);
  const [sprintStreak, setSprintStreak] = useState(0);
  const [sprintFeedback, setSprintFeedback] = useState<"idle" | "hit" | "miss">("idle");
  const sprintTarget = matchPairs[sprintIdx % Math.max(matchPairs.length, 1)];
  const sprintChoices = useMemo(
    () => deterministicShuffle(matchPairs, sprintIdx + 31).slice(0, 4),
    [matchPairs, sprintIdx]
  );

  const handleSprintPick = (pairId: number) => {
    if (!sprintTarget) return;
    if (pairId === sprintTarget.pairId) {
      const nextStreak = sprintStreak + 1;
      setSprintStreak(nextStreak);
      setSprintFeedback("hit");
      if (nextStreak >= 3) onGameScore(95);
      setTimeout(() => {
        setSprintFeedback("idle");
        setSprintIdx((i) => i + 1);
      }, 500);
    } else {
      setSprintStreak(0);
      setSprintFeedback("miss");
      setTimeout(() => setSprintFeedback("idle"), 550);
    }
  };

  return (
    <div className="space-y-4">
      {/* Arcade Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/75 p-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "match", label: "Pairs Match Arena", icon: <Gamepad2 className="h-4 w-4" /> },
              { id: "builder", label: "Sentence Tile Puzzle", icon: <Puzzle className="h-4 w-4" /> },
              { id: "sprint", label: "Audio Speed Sprint", icon: <Zap className="h-4 w-4" /> },
            ] as { id: GameMode; label: string; icon: React.ReactNode }[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setGameMode(m.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                gameMode === m.id ? "text-white shadow" : "bg-slate-800/70 text-slate-400 hover:text-white"
              }`}
              style={gameMode === m.id ? { backgroundColor: accentHex } : undefined}
            >
              {m.icon} {m.label}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-300">
          <Sparkles className="h-3.5 w-3.5" /> Interactive Mastery Games
        </span>
      </div>

      {/* GAME 1: PAIRS MATCH ARENA */}
      {gameMode === "match" && (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">Pairs Match Arena</h3>
              <p className="text-xs text-slate-400">
                Match each foreign script tile to its English meaning. Build combos for bonus mastery!
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-3 py-1 font-bold text-orange-300">
                <Flame className="h-3.5 w-3.5" /> Combo x{combo}
              </span>
              <span className="text-slate-400">Moves: {moves}</span>
              <button
                type="button"
                onClick={resetMatch}
                className="inline-flex items-center gap-1 rounded-xl bg-slate-800 px-3 py-1.5 font-semibold text-slate-200 hover:bg-slate-700"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Shuffle
              </button>
            </div>
          </div>

          {matchedPairIds.length === matchPairs.length && matchPairs.length > 0 ? (
            <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/30 p-7 text-center space-y-3">
              <Trophy className="mx-auto h-10 w-10 text-amber-400" />
              <div className="text-xl font-bold text-white">Board Cleared!</div>
              <p className="text-xs text-slate-300">
                All {matchPairs.length} pairs matched in {moves} moves. Score logged to your lesson!
              </p>
              <button
                type="button"
                onClick={resetMatch}
                className="rounded-xl px-5 py-2 text-xs font-semibold text-white"
                style={{ backgroundColor: accentHex }}
              >
                Play Another Round
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {matchTiles.map((tile) => {
                const isMatched = matchedPairIds.includes(tile.pairId);
                const isSelected = selectedTile?.id === tile.id;
                const isWrong = wrongTileId === tile.id;
                return (
                  <button
                    key={tile.id}
                    type="button"
                    disabled={isMatched}
                    onClick={() => handleTileClick(tile)}
                    className={`min-h-[82px] rounded-2xl border p-3.5 text-center transition ${
                      isMatched
                        ? "border-emerald-500/30 bg-emerald-950/25 text-emerald-400/60 opacity-45"
                        : isWrong
                          ? "border-rose-500 bg-rose-950/50 text-rose-200 animate-pulse"
                          : isSelected
                            ? "border-indigo-400 bg-indigo-600/25 text-white ring-2 ring-indigo-400/50"
                            : "border-slate-800 bg-slate-950/75 text-slate-100 hover:border-slate-600"
                    }`}
                  >
                    <div className="text-sm font-bold leading-snug">{tile.label}</div>
                    {tile.side === "target" && tile.sublabel && !isMatched && (
                      <div className="mt-1 text-[11px] text-indigo-300">{tile.sublabel}</div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* GAME 2: SENTENCE TILE UNSCRAMBLE PUZZLE */}
      {gameMode === "builder" && activePuzzle && (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-bold text-white">Sentence &amp; Word-Order Puzzle</h3>
              <p className="text-xs text-slate-400">
                Tap the scrambled tiles in the exact native word order ({puzzleIdx + 1}/{builderPuzzles.length}).
              </p>
            </div>
            <button
              type="button"
              onClick={() => onPlayAudio(activePuzzle.target, 0.85)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700"
            >
              <Volume2 className="h-4 w-4" /> Audio Hint
            </button>
          </div>

          <div className="rounded-2xl bg-slate-950/70 p-4 border border-slate-800">
            <div className="text-[11px] font-semibold uppercase text-slate-400">Build This Meaning:</div>
            <div className="mt-1 text-base font-bold text-white">{activePuzzle.english}</div>
          </div>

          {/* Drop Zone */}
          <div className="min-h-[68px] flex flex-wrap items-center gap-2 rounded-2xl border border-dashed border-slate-700 bg-slate-950/40 p-3">
            {placedIds.length === 0 ? (
              <span className="text-xs text-slate-500">Tap tiles below to assemble the phrase...</span>
            ) : (
              placedIds.map((id) => {
                const tile = activePuzzle.scrambled.find((s) => s.id === id);
                if (!tile) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => togglePuzzleTile(id)}
                    className="rounded-xl px-3.5 py-2 text-sm font-bold text-white shadow"
                    style={{ backgroundColor: accentHex }}
                  >
                    {tile.text}
                  </button>
                );
              })
            )}
          </div>

          {/* Tile Bank */}
          <div className="flex flex-wrap gap-2">
            {activePuzzle.scrambled.map((tile) => {
              const used = placedIds.includes(tile.id);
              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={used}
                  onClick={() => togglePuzzleTile(tile.id)}
                  className={`rounded-xl border px-3.5 py-2 text-sm font-semibold transition ${
                    used
                      ? "border-slate-800 bg-slate-900/40 text-slate-600"
                      : "border-slate-700 bg-slate-800/80 text-white hover:border-indigo-400"
                  }`}
                >
                  {tile.text}
                </button>
              );
            })}
          </div>

          {puzzleStatus === "correct" && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-950/40 p-3.5 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              <span>
                Perfect word order! <strong>{activePuzzle.target}</strong> ({activePuzzle.phonetic})
              </span>
            </div>
          )}
          {puzzleStatus === "wrong" && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs text-rose-200">
              Not quite in order yet—tap a placed tile to remove it or listen to the Audio Hint!
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                setPlacedIds([]);
                setPuzzleStatus("playing");
              }}
              className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300"
            >
              Clear
            </button>
            <div className="flex gap-2">
              {puzzleStatus !== "correct" ? (
                <button
                  type="button"
                  disabled={placedIds.length === 0}
                  onClick={checkPuzzle}
                  className="rounded-xl px-5 py-2 text-xs font-semibold text-white disabled:opacity-40"
                  style={{ backgroundColor: accentHex }}
                >
                  Check Order
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setPuzzleIdx((i) => (i + 1) % builderPuzzles.length);
                    setPlacedIds([]);
                    setPuzzleStatus("playing");
                  }}
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white"
                >
                  Next Puzzle →
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* GAME 3: AUDIO SPEED SPRINT */}
      {gameMode === "sprint" && sprintTarget && (
        <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 space-y-5 text-center">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold uppercase tracking-wider text-indigo-300">
              Audio Speed Sprint
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3 py-1 font-bold text-amber-300">
              <Zap className="h-3.5 w-3.5" /> Streak: {sprintStreak}
            </span>
          </div>

          <div className="py-2 space-y-3">
            <p className="text-sm text-slate-300">
              Listen to the native audio and tap the matching card as fast as you can!
            </p>
            <div className="flex justify-center gap-2">
              <button
                type="button"
                onClick={() => onPlayAudio(sprintTarget.target, 1.0)}
                className="inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white shadow-lg"
                style={{ backgroundColor: accentHex }}
              >
                <Volume2 className="h-5 w-5" /> Play Mystery Phrase (1.0x)
              </button>
              <button
                type="button"
                onClick={() => onPlayAudio(sprintTarget.target, 0.7)}
                className="rounded-2xl bg-slate-800 px-4 py-3 text-xs font-semibold text-amber-300"
              >
                0.7x Slow
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {sprintChoices.map((choice) => (
              <button
                key={choice.pairId}
                type="button"
                onClick={() => handleSprintPick(choice.pairId)}
                className={`rounded-2xl border p-4 text-center transition ${
                  sprintFeedback === "hit" && choice.pairId === sprintTarget.pairId
                    ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                    : sprintFeedback === "miss"
                      ? "border-rose-500/40 bg-slate-950/70 text-slate-300"
                      : "border-slate-800 bg-slate-950/75 text-white hover:border-indigo-400"
                }`}
              >
                <div className="text-base font-bold">{choice.target}</div>
                <div className="mt-1 text-xs text-slate-400">{choice.meaning}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
