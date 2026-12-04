"use client";

import React, { useMemo, useState } from "react";
import {
  Brain,
  CheckCircle2,
  Flame,
  Gamepad2,
  PenLine,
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
  onMistake?: (mistake: {
    prompt: string;
    target: string;
    phonetic: string;
    english: string;
    notes: string;
  }) => void;
}

type GameMode = "match" | "builder" | "cloze" | "memory" | "sprint";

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

export function LessonGames({
  items,
  accentHex = "#4338CA",
  onPlayAudio,
  onGameScore,
  onMistake,
}: LessonGamesProps) {
  const [gameMode, setGameMode] = useState<GameMode>("match");

  // Shared pair pool built from gloss tokens + items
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

  // ============ 1. PAIRS MATCH ARENA ============
  const [matchSeed, setMatchSeed] = useState(1);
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

  const recordGameMistake = (prompt: string, target: string, english: string, phonetic = "") => {
    onMistake?.({
      prompt,
      target,
      phonetic,
      english,
      notes: "Incorrect response in a lesson game",
    });
  };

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
        const eff = Math.max(75, Math.min(100, Math.round((matchPairs.length / Math.max(moves + 1, 1)) * 100)));
        onGameScore(eff);
      }
    } else {
      const targetTile = selectedTile.side === "target" ? selectedTile : tile;
      const expectedPair = matchPairs.find((pair) => pair.pairId === targetTile.pairId);
      if (expectedPair) {
        recordGameMistake("Match the target phrase to its meaning", expectedPair.target, expectedPair.meaning, expectedPair.phonetic);
      }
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

  // ============ 2. SENTENCE TILE PUZZLE ============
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
    if (built === activePuzzle.ordered.join("|")) {
      setPuzzleStatus("correct");
      onPlayAudio(activePuzzle.target, 1.0);
      onGameScore(96);
    } else {
      setPuzzleStatus("wrong");
      recordGameMistake(
        "Arrange the tiles in native word order",
        activePuzzle.target,
        activePuzzle.english,
        activePuzzle.phonetic
      );
    }
  };

  // ============ 3. FILL-IN-THE-BLANK CLOZE PUZZLE (NEW) ============
  const clozePuzzles = useMemo(() => {
    const allTargets = matchPairs.map((p) => p.target);
    return items.map((it, idx) => {
      const tok = it.tokens && it.tokens.length > 0 ? it.tokens[idx % it.tokens.length] : null;
      const answer = tok ? tok.text : it.target.split(" ")[0] || it.target;
      const masked = it.target.includes(answer)
        ? it.target.replace(answer, "________")
        : `________ (${it.target})`;
      const distractors = allTargets.filter((t) => t !== answer).slice(0, 3);
      while (distractors.length < 3) {
        distractors.push(`Option ${distractors.length + 1}`);
      }
      const options = deterministicShuffle([answer, ...distractors], idx + 19);
      return {
        masked,
        fullTarget: it.target,
        english: it.english,
        hint: tok ? `${tok.meaning} (${tok.pos})` : it.phonetic,
        answer,
        options,
      };
    });
  }, [items, matchPairs]);

  const [clozeIdx, setClozeIdx] = useState(0);
  const [clozePick, setClozePick] = useState<string | null>(null);
  const activeCloze = clozePuzzles[clozeIdx] || clozePuzzles[0];

  // ============ 4. MEMORY FLIP GRID CONCENTRATION PUZZLE (NEW) ============
  const [memSeed, setMemSeed] = useState(5);
  const memDeck = useMemo<MatchTile[]>(() => {
    const subset = matchPairs.slice(0, 4);
    const raw: MatchTile[] = [];
    subset.forEach((p) => {
      raw.push({ id: `mt-${p.pairId}`, pairId: p.pairId, side: "target", label: p.target, sublabel: p.phonetic });
      raw.push({ id: `mm-${p.pairId}`, pairId: p.pairId, side: "meaning", label: p.meaning });
    });
    return deterministicShuffle(raw, memSeed);
  }, [matchPairs, memSeed]);

  const [memOpenIds, setMemOpenIds] = useState<string[]>([]);
  const [memSolvedPairs, setMemSolvedPairs] = useState<number[]>([]);
  const [memTurns, setMemTurns] = useState(0);

  const handleMemFlip = (card: MatchTile) => {
    if (memSolvedPairs.includes(card.pairId) || memOpenIds.includes(card.id) || memOpenIds.length >= 2) return;
    if (card.side === "target") onPlayAudio(card.label, 0.95);
    const nextOpen = [...memOpenIds, card.id];
    setMemOpenIds(nextOpen);
    if (nextOpen.length === 2) {
      setMemTurns((t) => t + 1);
      const first = memDeck.find((c) => c.id === nextOpen[0])!;
      if (first.pairId === card.pairId && first.side !== card.side) {
        const nextSolved = [...memSolvedPairs, card.pairId];
        setMemSolvedPairs(nextSolved);
        setTimeout(() => setMemOpenIds([]), 380);
        if (nextSolved.length === memDeck.length / 2) {
          onGameScore(95);
        }
      } else {
        const targetTile = first.side === "target" ? first : card;
        const expectedPair = matchPairs.find((pair) => pair.pairId === targetTile.pairId);
        if (expectedPair) {
          recordGameMistake("Match the memory cards", expectedPair.target, expectedPair.meaning, expectedPair.phonetic);
        }
        setTimeout(() => setMemOpenIds([]), 850);
      }
    }
  };

  // ============ 5. AUDIO SPEED SPRINT ============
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
      const expectedPair = matchPairs.find((pair) => pair.pairId === sprintTarget.pairId);
      if (expectedPair) {
        recordGameMistake("Choose the phrase you heard", expectedPair.target, expectedPair.meaning, expectedPair.phonetic);
      }
      setSprintStreak(0);
      setSprintFeedback("miss");
      setTimeout(() => setSprintFeedback("idle"), 550);
    }
  };

  return (
    <div className="space-y-4">
      {/* 5-Game Arcade Selector */}
      <div className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: "match", label: "Pairs Match", icon: <Gamepad2 className="h-4 w-4" /> },
              { id: "builder", label: "Tile Puzzle", icon: <Puzzle className="h-4 w-4" /> },
              { id: "cloze", label: "Cloze Fill-In", icon: <PenLine className="h-4 w-4" /> },
              { id: "memory", label: "Memory Flip", icon: <Brain className="h-4 w-4" /> },
              { id: "sprint", label: "Audio Sprint", icon: <Zap className="h-4 w-4" /> },
            ] as { id: GameMode; label: string; icon: React.ReactNode }[]
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setGameMode(m.id)}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                gameMode === m.id ? "m3-btn-primary text-white" : "m3-subcard text-studio-secondary hover:text-studio-primary"
              }`}
            >
              {m.icon} {m.label}
            </button>
          ))}
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500">
          <Sparkles className="h-4 w-4" /> 5 Interactive Games
        </span>
      </div>

      {/* GAME 1: PAIRS MATCH ARENA */}
      {gameMode === "match" && (
        <div className="studio-card space-y-5 rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-studio-primary text-lg font-extrabold">Pairs Match Arena</h3>
              <p className="text-studio-secondary text-sm">
                Match each target phrase/token to its English meaning and chain combos!
              </p>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1 rounded-full bg-orange-500/15 px-3 py-1 font-bold text-orange-500">
                <Flame className="h-4 w-4" /> Combo x{combo}
              </span>
              <span className="text-studio-muted font-medium">Moves: {moves}</span>
              <button
                type="button"
                onClick={resetMatch}
                className="studio-subcard text-studio-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-semibold"
              >
                <RotateCcw className="h-4 w-4" /> Shuffle
              </button>
            </div>
          </div>

          {matchedPairIds.length === matchPairs.length && matchPairs.length > 0 ? (
            <div className="space-y-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-7 text-center">
              <Trophy className="mx-auto h-11 w-11 text-amber-500" />
              <div className="text-studio-primary text-xl font-extrabold">Board Cleared!</div>
              <p className="text-studio-secondary text-sm">
                Matched all {matchPairs.length} pairs in {moves} moves!
              </p>
              <button
                type="button"
                onClick={resetMatch}
                className="rounded-xl px-5 py-2.5 text-sm font-bold text-white"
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
                    className={`min-h-[88px] rounded-2xl border p-4 text-center transition ${
                      isMatched
                        ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-500 opacity-45"
                        : isWrong
                          ? "border-rose-500 bg-rose-500/15 text-rose-500 animate-pulse"
                          : isSelected
                            ? "border-indigo-500 bg-indigo-500/15 text-studio-primary ring-2 ring-indigo-500/40"
                            : "studio-subcard text-studio-primary hover:border-indigo-400"
                    }`}
                  >
                    <div className="text-[15px] font-bold leading-snug">{tile.label}</div>
                    {tile.side === "target" && tile.sublabel && !isMatched && (
                      <div className="mt-1 text-xs font-medium text-indigo-500 dark:text-indigo-300">
                        {tile.sublabel}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* GAME 2: SENTENCE TILE PUZZLE */}
      {gameMode === "builder" && activePuzzle && (
        <div className="studio-card space-y-5 rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-studio-primary text-lg font-extrabold">Sentence &amp; Word-Order Puzzle</h3>
              <p className="text-studio-secondary text-sm">
                Tap tiles in exact native word order ({puzzleIdx + 1}/{builderPuzzles.length}).
              </p>
            </div>
            <button
              type="button"
              onClick={() => onPlayAudio(activePuzzle.target, 0.85)}
              className="studio-subcard text-studio-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold"
            >
              <Volume2 className="h-4 w-4" /> Audio Hint
            </button>
          </div>

          <div className="studio-subcard rounded-2xl p-4">
            <div className="text-studio-muted text-xs font-bold uppercase">Build This Meaning:</div>
            <div className="text-studio-primary mt-1 text-lg font-bold">{activePuzzle.english}</div>
          </div>

          <div className="studio-subcard flex min-h-[76px] flex-wrap items-center gap-2 rounded-2xl border-dashed p-3.5">
            {placedIds.length === 0 ? (
              <span className="text-studio-muted text-sm">Tap tiles below to assemble the phrase...</span>
            ) : (
              placedIds.map((id) => {
                const tile = activePuzzle.scrambled.find((s) => s.id === id);
                if (!tile) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => togglePuzzleTile(id)}
                    className="rounded-xl px-4 py-2 text-[15px] font-bold text-white shadow"
                    style={{ backgroundColor: accentHex }}
                  >
                    {tile.text}
                  </button>
                );
              })
            )}
          </div>

          <div className="flex flex-wrap gap-2.5">
            {activePuzzle.scrambled.map((tile) => {
              const used = placedIds.includes(tile.id);
              return (
                <button
                  key={tile.id}
                  type="button"
                  disabled={used}
                  onClick={() => togglePuzzleTile(tile.id)}
                  className={`min-h-[44px] rounded-xl border px-4 py-2 text-[15px] font-bold transition ${
                    used
                      ? "studio-subcard text-studio-muted opacity-35"
                      : "studio-subcard text-studio-primary hover:border-indigo-400"
                  }`}
                >
                  {tile.text}
                </button>
              );
            })}
          </div>

          {puzzleStatus === "correct" && (
            <div className="flex items-center gap-2 rounded-2xl border border-emerald-500/40 bg-emerald-500/15 p-4 text-sm font-semibold text-emerald-700 dark:text-emerald-200">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
              <span>
                Perfect order! <strong>{activePuzzle.target}</strong> ({activePuzzle.phonetic})
              </span>
            </div>
          )}
          {puzzleStatus === "wrong" && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/15 p-3.5 text-sm font-medium text-rose-600 dark:text-rose-200">
              Not quite in order—tap a placed tile to remove it or play the Audio Hint!
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => {
                setPlacedIds([]);
                setPuzzleStatus("playing");
              }}
              className="studio-subcard text-studio-secondary rounded-xl px-4 py-2 text-sm font-semibold"
            >
              Clear
            </button>
            {puzzleStatus !== "correct" ? (
              <button
                type="button"
                disabled={placedIds.length === 0}
                onClick={checkPuzzle}
                className="rounded-xl px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40"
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
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white"
              >
                Next Puzzle →
              </button>
            )}
          </div>
        </div>
      )}

      {/* GAME 3: FILL-IN-THE-BLANK CLOZE PUZZLE (NEW) */}
      {gameMode === "cloze" && activeCloze && (
        <div className="studio-card space-y-5 rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-studio-primary text-lg font-extrabold">Fill-in-the-Blank Cloze Puzzle</h3>
              <p className="text-studio-secondary text-sm">
                Complete the missing keyword in context ({clozeIdx + 1}/{clozePuzzles.length}).
              </p>
            </div>
            <button
              type="button"
              onClick={() => onPlayAudio(activeCloze.fullTarget, 0.9)}
              className="studio-subcard text-studio-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold"
            >
              <Volume2 className="h-4 w-4" /> Hear Full Sentence
            </button>
          </div>

          <div className="studio-subcard space-y-2 rounded-2xl p-5">
            <div className="text-studio-primary text-xl font-extrabold leading-relaxed sm:text-2xl">
              {clozePick === activeCloze.answer ? activeCloze.fullTarget : activeCloze.masked}
            </div>
            <div className="text-studio-secondary text-sm">{activeCloze.english}</div>
            <div className="text-xs font-semibold text-indigo-500 dark:text-indigo-300">
              Clue: {activeCloze.hint}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {activeCloze.options.map((opt, oi) => {
              const chosen = clozePick === opt;
              const isRight = opt === activeCloze.answer;
              return (
                <button
                  key={oi}
                  type="button"
                  onClick={() => {
                    setClozePick(opt);
                    if (isRight) {
                      onPlayAudio(activeCloze.fullTarget, 1.0);
                      onGameScore(95);
                    } else {
                      recordGameMistake(
                        `Complete the cloze: ${activeCloze.masked}`,
                        activeCloze.fullTarget,
                        activeCloze.english
                      );
                    }
                  }}
                  className={`min-h-[54px] rounded-2xl border px-4 py-3 text-[15px] font-bold transition ${
                    chosen && isRight
                      ? "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-200"
                      : chosen && !isRight
                        ? "border-rose-500 bg-rose-500/15 text-rose-600 dark:text-rose-200"
                        : "studio-subcard text-studio-primary hover:border-indigo-400"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {clozePick === activeCloze.answer && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setClozeIdx((i) => (i + 1) % clozePuzzles.length);
                  setClozePick(null);
                }}
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white"
              >
                Next Cloze Sentence →
              </button>
            </div>
          )}
        </div>
      )}

      {/* GAME 4: MEMORY FLIP GRID (NEW) */}
      {gameMode === "memory" && (
        <div className="studio-card space-y-5 rounded-3xl p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-studio-primary text-lg font-extrabold">Memory Flip Concentration Grid</h3>
              <p className="text-studio-secondary text-sm">
                Flip two hidden cards at a time to uncover matching Target Script &amp; English pairs!
              </p>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-studio-muted font-semibold">Turns: {memTurns}</span>
              <button
                type="button"
                onClick={() => {
                  setMemSeed((s) => s + 1);
                  setMemOpenIds([]);
                  setMemSolvedPairs([]);
                  setMemTurns(0);
                }}
                className="studio-subcard text-studio-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-semibold"
              >
                <RotateCcw className="h-4 w-4" /> New Grid
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {memDeck.map((card) => {
              const solved = memSolvedPairs.includes(card.pairId);
              const revealed = solved || memOpenIds.includes(card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleMemFlip(card)}
                  className={`flex min-h-[112px] flex-col items-center justify-center rounded-2xl border p-3.5 text-center transition-all duration-300 ${
                    solved
                      ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-600 dark:text-emerald-200"
                      : revealed
                        ? "border-indigo-500 bg-indigo-500/15 text-studio-primary shadow-md"
                        : "studio-subcard text-studio-muted hover:scale-[1.02]"
                  }`}
                >
                  {revealed ? (
                    <>
                      <span className="text-sm font-extrabold leading-snug">{card.label}</span>
                      {card.sublabel && (
                        <span className="mt-1 text-[11px] font-medium opacity-80">{card.sublabel}</span>
                      )}
                    </>
                  ) : (
                    <span className="text-2xl font-extrabold opacity-40" style={{ color: accentHex }}>
                      ?
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* GAME 5: AUDIO SPEED SPRINT */}
      {gameMode === "sprint" && sprintTarget && (
        <div className="studio-card space-y-5 rounded-3xl p-6 text-center">
          <div className="flex items-center justify-between text-sm">
            <span className="font-extrabold uppercase tracking-wider text-indigo-500 dark:text-indigo-300">
              Audio Speed Sprint
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-3.5 py-1 font-bold text-amber-500">
              <Zap className="h-4 w-4" /> Streak: {sprintStreak}
            </span>
          </div>

          <div className="space-y-3 py-2">
            <p className="text-studio-secondary text-sm sm:text-base">
              Listen to the native audio and tap the matching card quickly to build your streak!
            </p>
            <div className="flex justify-center gap-2.5">
              <button
                type="button"
                onClick={() => onPlayAudio(sprintTarget.target, 1.0)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white shadow-lg"
                style={{ backgroundColor: accentHex }}
              >
                <Volume2 className="h-5 w-5" /> Play Mystery Audio (1.0x)
              </button>
              <button
                type="button"
                onClick={() => onPlayAudio(sprintTarget.target, 0.7)}
                className="studio-subcard min-h-[46px] rounded-2xl px-4 py-3 text-sm font-bold text-amber-500"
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
                className={`min-h-[82px] rounded-2xl border p-4 text-center transition ${
                  sprintFeedback === "hit" && choice.pairId === sprintTarget.pairId
                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-600 dark:text-emerald-200"
                    : sprintFeedback === "miss"
                      ? "border-rose-500/40 studio-subcard text-studio-secondary"
                      : "studio-subcard text-studio-primary hover:border-indigo-400"
                }`}
              >
                <div className="text-base font-extrabold">{choice.target}</div>
                <div className="text-studio-muted mt-1 text-xs font-medium">{choice.meaning}</div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
