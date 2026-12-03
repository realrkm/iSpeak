"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Ear,
  Eye,
  Gauge,
  MessageSquare,
  Mic,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
} from "lucide-react";
import { api } from "@/lib/api";
import { speakOffline, startVoiceCapture, stopAllSpeech, VoiceCaptureHandle } from "@/lib/audio";
import type {
  CefrLevel,
  GlossToken,
  LanguageCode,
  Lesson,
  PronunciationReport,
  Unit,
} from "@/lib/types";
import { FlashcardDeck3D } from "./FlashcardDeck3D";
import { LessonGames } from "./LessonGames";
import { LessonQuiz } from "./LessonQuiz";
import { PitchCanvas } from "./PitchCanvas";
import { VoiceOrb } from "./VoiceOrb";

interface LessonPlayerProps {
  profileId: string;
  unit: Unit;
  lesson: Lesson;
  languageCode: LanguageCode;
  dialectVariant: string;
  cefrLevel: CefrLevel;
  accentHex: string;
  onExit: () => void;
  onCompleted: () => void;
}

interface ChatTurn {
  speaker: "user" | "tutor";
  target_text: string;
  phonetic_ruby?: string;
  english_translation?: string;
  pronunciation?: PronunciationReport;
  expert_notes?: { grammar: string; register: string; pronunciation: string };
  experts_activated?: string[];
  voice_interrupt?: boolean;
}

export function LessonPlayer({
  profileId,
  unit,
  lesson,
  languageCode,
  dialectVariant,
  cefrLevel,
  accentHex,
  onExit,
  onCompleted,
}: LessonPlayerProps) {
  const isAdvanced = cefrLevel === "B2" || cefrLevel === "C1" || cefrLevel === "C2";
  const [showEnglish, setShowEnglish] = useState(!isAdvanced);
  const [showPhonetics, setShowPhonetics] = useState(!isAdvanced);
  const [audioFirst, setAudioFirst] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [activeToken, setActiveToken] = useState<GlossToken | null>(null);
  const [vocabMode, setVocabMode] = useState<"flashcards" | "games" | "quiz" | "sheet">("flashcards");
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [gameScore, setGameScore] = useState<number | null>(null);

  // Voice & Coaching state
  const [orbState, setOrbState] = useState<"idle" | "listening" | "thinking" | "speaking">("idle");
  const [volume, setVolume] = useState(0);
  const [vadEnabled, setVadEnabled] = useState(true);
  const [coachMode, setCoachMode] = useState<"flow" | "strict">("flow");
  const [interimText, setInterimText] = useState("");
  const [manualText, setManualText] = useState("");
  const captureRef = useRef<VoiceCaptureHandle | null>(null);
  const startedAtRef = useRef<number>(Date.now());

  // Drill progression
  const [stepIdx, setStepIdx] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [lastReport, setLastReport] = useState<PronunciationReport | null>(null);
  const [completing, setCompleting] = useState(false);
  const [completionBanner, setCompletionBanner] = useState<{
    crowns: number;
    xp: number;
    score: number;
  } | null>(null);

  // Roleplay state
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [completedObjectives, setCompletedObjectives] = useState<number[]>([]);
  const [chatTurns, setChatTurns] = useState<ChatTurn[]>(() =>
    lesson.scenario
      ? [
          {
            speaker: "tutor",
            target_text: lesson.scenario.opening_target,
            phonetic_ruby: lesson.scenario.opening_phonetic,
            english_translation: lesson.scenario.opening_english,
          },
        ]
      : []
  );

  useEffect(() => {
    return () => {
      stopAllSpeech();
      void captureRef.current?.stop();
    };
  }, []);

  const playPhrase = (text: string, speed = 1.0, langOverride?: string) => {
    void speakOffline(
      text,
      langOverride || dialectVariant || languageCode,
      speed,
      () => setOrbState("speaking"),
      () => setOrbState("idle")
    );
  };

  const currentItems = lesson.items || [];
  const currentPrompts = lesson.prompts || [];

  const handleEvaluateDrill = async (spoken: string, wavBase64: string | null) => {
    const cleanSpoken = spoken.trim();
    if (!cleanSpoken) return;
    setOrbState("thinking");
    try {
      const expectedText =
        lesson.stage_type === "guided_speaking"
          ? currentPrompts[stepIdx]?.expected_target || ""
          : currentItems[stepIdx]?.target || "";
      const expectedContour =
        lesson.stage_type === "phonetics_lab" ? currentItems[stepIdx]?.expected_contour : undefined;

      const report = await api.evaluateSpeech({
        language_code: languageCode,
        expected_text: expectedText,
        spoken_text: cleanSpoken,
        audio_wav_base64: wavBase64,
        expected_contour: expectedContour,
        save_clip: true,
      });
      setLastReport(report);
      setScores((prev) => [...prev, report.overall_score]);
      setManualText("");
      setInterimText("");

      // Spoken corrective coaching feedback
      if (report.coaching_tip) {
        playPhrase(report.coaching_tip, 1.0, "en");
      } else {
        setOrbState("idle");
      }
    } catch {
      setOrbState("idle");
    }
  };

  const handleRoleplaySend = async (spoken: string, wavBase64: string | null) => {
    const cleanSpoken = spoken.trim();
    if (!cleanSpoken || !lesson.scenario) return;
    setOrbState("thinking");
    const nextHistory = [
      ...chatTurns.map((t) => ({ speaker: t.speaker, text: t.target_text })),
      { speaker: "user", text: cleanSpoken },
    ];
    try {
      const res = await api.tutorTurn({
        profile_id: profileId,
        session_id: sessionId,
        lesson_id: lesson.id,
        language_code: languageCode,
        dialect_variant: dialectVariant,
        cefr_level: cefrLevel,
        scenario: lesson.scenario as unknown as Record<string, unknown>,
        history: nextHistory,
        user_text: cleanSpoken,
        audio_wav_base64: wavBase64,
        coach_mode: coachMode,
        save_clip: true,
      });
      setSessionId(res.session_id);
      setScores((prev) => [...prev, res.pronunciation.overall_score]);
      setLastReport(res.pronunciation);

      if (
        res.tutor.completed_objective_index !== null &&
        res.tutor.completed_objective_index !== undefined
      ) {
        const idx = res.tutor.completed_objective_index;
        setCompletedObjectives((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
      }

      setChatTurns((prev) => [
        ...prev,
        {
          speaker: "user",
          target_text: cleanSpoken,
          pronunciation: res.pronunciation,
        },
        {
          speaker: "tutor",
          target_text: res.tutor.target_text,
          phonetic_ruby: res.tutor.phonetic_ruby,
          english_translation: res.tutor.english_translation,
          expert_notes: res.tutor.expert_notes,
          experts_activated: res.tutor.experts_activated,
          voice_interrupt: res.tutor.voice_interrupt,
        },
      ]);
      setManualText("");
      setInterimText("");

      // Play spoken coaching first if Strict Coach or meaning-blocking, else play tutor reply
      if (res.tutor.voice_interrupt && res.tutor.expert_notes.pronunciation) {
        void speakOffline(
          res.tutor.expert_notes.pronunciation,
          "en",
          1.0,
          () => setOrbState("speaking"),
          () => playPhrase(res.tutor.target_text, 1.0)
        );
      } else {
        playPhrase(res.tutor.target_text, 1.0);
      }
    } catch {
      setOrbState("idle");
    }
  };

  const toggleMic = async () => {
    if (orbState === "listening" && captureRef.current) {
      const result = await captureRef.current.stop();
      captureRef.current = null;
      const textToUse = result.transcript || manualText;
      if (lesson.stage_type === "voice_roleplay") {
        await handleRoleplaySend(textToUse, result.wavBase64);
      } else {
        await handleEvaluateDrill(textToUse, result.wavBase64);
      }
      return;
    }

    setOrbState("listening");
    setInterimText("");
    const handle = await startVoiceCapture({
      languageCode: dialectVariant || languageCode,
      vadEnabled,
      onVolume: setVolume,
      onInterimTranscript: (t) => setInterimText(t),
      onVadAutoStop: async (result) => {
        captureRef.current = null;
        if (result.transcript) {
          if (lesson.stage_type === "voice_roleplay") {
            await handleRoleplaySend(result.transcript, result.wavBase64);
          } else {
            await handleEvaluateDrill(result.transcript, result.wavBase64);
          }
        } else {
          setOrbState("idle");
        }
      },
    });
    captureRef.current = handle;
  };

  const finishLesson = async () => {
    setCompleting(true);
    const avgScore =
      scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 92;
    const duration = Math.max(15, Math.round((Date.now() - startedAtRef.current) / 1000));
    try {
      const res = await api.completeLesson({
        profile_id: profileId,
        lesson_id: lesson.id,
        overall_score: avgScore,
        pronunciation_score: avgScore,
        duration_seconds: duration,
        summary: {
          stage_type: lesson.stage_type,
          turns: chatTurns.length,
        },
      });
      const comp = res.completion as { mastery_crowns: number; xp_earned: number; overall_score: number };
      setCompletionBanner({
        crowns: comp.mastery_crowns,
        xp: comp.xp_earned,
        score: comp.overall_score,
      });
      onCompleted();
    } finally {
      setCompleting(false);
    }
  };

  if (completionBanner) {
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-emerald-500/30 bg-slate-900/90 p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
          <Crown className="h-10 w-10" />
        </div>
        <h2 className="text-2xl font-bold text-white">Lesson Completed & Earmarked!</h2>
        <p className="mt-2 text-sm text-slate-300">
          {lesson.title} has been logged in your Mastery Ledger and its vocabulary added to your FSRS review queue.
        </p>
        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-slate-800/80 p-4">
            <div className="text-xs text-slate-400">Score</div>
            <div className="mt-1 text-2xl font-bold text-white">{completionBanner.score}%</div>
          </div>
          <div className="rounded-2xl bg-slate-800/80 p-4">
            <div className="text-xs text-slate-400">XP Earned</div>
            <div className="mt-1 text-2xl font-bold text-amber-400">+{completionBanner.xp}</div>
          </div>
          <div className="rounded-2xl bg-slate-800/80 p-4">
            <div className="text-xs text-slate-400">Mastery Crowns</div>
            <div className="mt-1 text-2xl font-bold text-emerald-400">{completionBanner.crowns} / 3</div>
          </div>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="mt-7 w-full rounded-2xl py-3.5 text-sm font-semibold text-white shadow-lg transition hover:opacity-95"
          style={{ backgroundColor: accentHex }}
        >
          Return to Learning Path
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-5">
      {/* Lesson Top Bar */}
      <div className="studio-card flex flex-wrap items-center justify-between gap-3 rounded-3xl px-5 py-4">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onExit}
            className="studio-subcard text-studio-primary flex min-h-[40px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold hover:opacity-85"
          >
            <ArrowLeft className="h-4 w-4" /> Path
          </button>
          <div>
            <div className="text-studio-muted flex items-center gap-2 text-xs font-bold uppercase tracking-wide">
              <span className="text-studio-primary">{unit.cefr_level}</span>
              <span>•</span>
              <span>{unit.exam_badge}</span>
              <span>•</span>
              <span className="capitalize">{lesson.stage_type.replace("_", " ")}</span>
            </div>
            <h2 className="text-studio-primary text-lg font-extrabold sm:text-xl">{lesson.title}</h2>
          </div>
        </div>

        {/* Adaptive Bilingual Scaffolding Quick Toggles */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPhonetics((v) => !v)}
            className={`flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-semibold transition ${
              showPhonetics
                ? "bg-indigo-500/15 text-indigo-600 ring-1 ring-indigo-500/40 dark:text-indigo-300"
                : "studio-subcard text-studio-muted"
            }`}
          >
            <Sparkles className="h-4 w-4" /> Phonetics
          </button>
          <button
            type="button"
            onClick={() => setShowEnglish((v) => !v)}
            className={`flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-semibold transition ${
              showEnglish
                ? "bg-emerald-500/15 text-emerald-600 ring-1 ring-emerald-500/40 dark:text-emerald-300"
                : "studio-subcard text-studio-muted"
            }`}
          >
            <Eye className="h-4 w-4" /> English
          </button>
          <button
            type="button"
            onClick={() => setAudioFirst((v) => !v)}
            className={`flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-sm font-semibold transition ${
              audioFirst
                ? "bg-amber-500/15 text-amber-600 ring-1 ring-amber-500/40 dark:text-amber-300"
                : "studio-subcard text-studio-muted"
            }`}
          >
            <Ear className="h-4 w-4" /> Audio-First
          </button>
        </div>
      </div>

      {/* STAGE 1: VOCAB & GRAMMAR BUILDER (3D FLASHCARDS + QUIZ + STUDY SHEET) */}
      {lesson.stage_type === "vocab_builder" && (
        <div className="space-y-4">
          {lesson.grammar_note && (
            <div className="rounded-3xl border border-indigo-500/30 bg-indigo-500/10 p-5 text-[15px] leading-relaxed text-studio-primary">
              <div className="mb-1.5 text-xs font-bold tracking-wider text-indigo-600 uppercase dark:text-indigo-300">
                Grammar, Sound &amp; Register Spotlight
              </div>
              {lesson.grammar_note}
            </div>
          )}

          {/* Mode Switcher: Three.js 3D Cards | Games & Puzzles | Interactive Quiz | Study Sheet */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="studio-card inline-flex flex-wrap rounded-2xl p-1.5">
              {(
                [
                  { id: "flashcards", label: "1. Three.js 3D Cards" },
                  { id: "games", label: gameScore !== null ? `2. Games (${gameScore}%)` : "2. Games & Puzzles" },
                  { id: "quiz", label: quizScore !== null ? `3. Quiz (${quizScore}%)` : "3. Interactive Quiz" },
                  { id: "sheet", label: "4. Study Sheet" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setVocabMode(tab.id)}
                  className={`min-h-[40px] rounded-xl px-4 py-2 text-sm font-bold transition ${
                    vocabMode === tab.id ? "text-white shadow-md" : "text-studio-secondary hover:opacity-80"
                  }`}
                  style={vocabMode === tab.id ? { backgroundColor: accentHex } : undefined}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            {(quizScore !== null || gameScore !== null) && (
              <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">
                {quizScore !== null ? `Quiz ${quizScore}%` : ""}
                {quizScore !== null && gameScore !== null ? " · " : ""}
                {gameScore !== null ? `Game ${gameScore}%` : ""}
              </span>
            )}
          </div>

          {vocabMode === "flashcards" && (
            <FlashcardDeck3D
              items={currentItems}
              accentHex={accentHex}
              showPhonetics={showPhonetics}
              onPlayAudio={(text, speed) => playPhrase(text, speed)}
              onSelectToken={(tok) => setActiveToken(tok)}
              onStartGames={() => setVocabMode("games")}
              onStartQuiz={() => setVocabMode("quiz")}
            />
          )}

          {vocabMode === "games" && (
            <LessonGames
              items={currentItems}
              accentHex={accentHex}
              onPlayAudio={(text, speed) => playPhrase(text, speed)}
              onGameScore={(pct) => {
                setGameScore((prev) => (prev === null ? pct : Math.max(prev, pct)));
                setScores((prev) => [...prev, pct]);
              }}
            />
          )}

          {vocabMode === "quiz" && (
            <LessonQuiz
              items={currentItems}
              customQuizzes={lesson.quizzes}
              accentHex={accentHex}
              onPlayAudio={(text, speed) => playPhrase(text, speed)}
              onQuizComplete={(pct) => {
                setQuizScore(pct);
                setScores((prev) => [...prev, pct]);
              }}
            />
          )}

          {vocabMode === "sheet" &&
            currentItems.map((item, idx) => {
              const key = `v-${idx}`;
              const hiddenByAudio = audioFirst && !revealedIds[key];
              return (
                <div
                  key={key}
                  className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6 shadow-xl"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      {hiddenByAudio ? (
                        <button
                          type="button"
                          onClick={() => setRevealedIds((p) => ({ ...p, [key]: true }))}
                          className="rounded-xl border border-dashed border-slate-700 px-4 py-3 text-sm text-slate-400 hover:border-slate-500 hover:text-white"
                        >
                          Listen first, then click to reveal Target Script & English
                        </button>
                      ) : (
                        <>
                          <div className="text-2xl font-bold leading-relaxed tracking-wide text-white">
                            {item.target}
                          </div>
                          {showPhonetics && (
                            <div className="text-sm font-medium text-indigo-300">{item.phonetic}</div>
                          )}
                          {showEnglish ? (
                            <div className="text-sm text-slate-300">{item.english}</div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setShowEnglish(true)}
                              className="text-xs text-slate-500 underline hover:text-slate-300"
                            >
                              Tap to reveal English translation
                            </button>
                          )}
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => playPhrase(item.target, 1.0)}
                        className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                      >
                        <Volume2 className="h-4 w-4" /> 1.0x
                      </button>
                      <button
                        type="button"
                        onClick={() => playPhrase(item.target, 0.7)}
                        className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-slate-700"
                      >
                        <Gauge className="h-4 w-4" /> 0.7x Slow
                      </button>
                    </div>
                  </div>

                  {/* Clickable Word-Tap Gloss Popovers */}
                  {item.tokens && item.tokens.length > 0 && !hiddenByAudio && (
                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-800/80 pt-4">
                      {item.tokens.map((tok, ti) => (
                        <button
                          key={ti}
                          type="button"
                          onClick={() => setActiveToken(tok)}
                          className="rounded-xl border border-slate-700/80 bg-slate-800/60 px-3 py-1.5 text-xs text-slate-200 transition hover:border-indigo-400"
                        >
                          <span className="font-semibold text-white">{tok.text}</span>
                          <span className="ml-1.5 text-slate-400">({tok.pos})</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

          {activeToken && (
            <div className="flex items-center justify-between rounded-2xl border border-emerald-500/40 bg-emerald-950/40 p-4 text-sm">
              <div>
                <span className="font-bold text-white">{activeToken.text}</span>
                <span className="mx-2 text-emerald-300">{activeToken.phonetic}</span>
                <span className="text-slate-200">— {activeToken.meaning}</span>
              </div>
              <button
                type="button"
                onClick={() => playPhrase(activeToken.text, 0.8)}
                className="rounded-lg bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-200"
              >
                Hear Word
              </button>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={completing}
              onClick={finishLesson}
              className="flex items-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition hover:opacity-95"
              style={{ backgroundColor: accentHex }}
            >
              <CheckCircle2 className="h-4 w-4" />
              {completing ? "Logging Progress..." : "Mark Stage Complete & Earn XP"}
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2 & STAGE 3: PHONETICS LAB & GUIDED SPEAKING */}
      {(lesson.stage_type === "phonetics_lab" || lesson.stage_type === "guided_speaking") && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-6 shadow-xl">
              <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
                <span>
                  Item {stepIdx + 1} of{" "}
                  {lesson.stage_type === "guided_speaking" ? currentPrompts.length : currentItems.length}
                </span>
                {lesson.focus_feature && (
                  <span className="rounded-full bg-slate-800 px-3 py-1 text-indigo-300">
                    {lesson.focus_feature}
                  </span>
                )}
              </div>

              {lesson.stage_type === "guided_speaking" && currentPrompts[stepIdx] ? (
                <div className="space-y-4">
                  <div className="rounded-2xl bg-slate-800/70 p-4">
                    <div className="mb-1 text-xs font-semibold text-amber-300 uppercase">Tutor Prompt</div>
                    <div className="text-xl font-bold text-white">
                      {currentPrompts[stepIdx].prompt_target}
                    </div>
                    {showPhonetics && (
                      <div className="mt-1 text-xs text-indigo-300">
                        {currentPrompts[stepIdx].prompt_phonetic}
                      </div>
                    )}
                    {showEnglish && (
                      <div className="mt-1 text-sm text-slate-300">
                        {currentPrompts[stepIdx].prompt_english}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => playPhrase(currentPrompts[stepIdx].prompt_target, 0.95)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-slate-700 px-3 py-1.5 text-xs font-medium text-white"
                    >
                      <Volume2 className="h-3.5 w-3.5" /> Play Tutor Prompt
                    </button>
                  </div>

                  <div className="rounded-2xl border border-slate-700/80 p-4">
                    <div className="mb-1 text-xs font-semibold text-emerald-300 uppercase">
                      Target Spoken Response
                    </div>
                    <div className="text-lg font-bold text-white">
                      {currentPrompts[stepIdx].expected_target}
                    </div>
                    {showPhonetics && (
                      <div className="mt-1 text-xs text-indigo-300">
                        {currentPrompts[stepIdx].expected_phonetic}
                      </div>
                    )}
                    {showEnglish && (
                      <div className="mt-1 text-xs text-slate-400">
                        {currentPrompts[stepIdx].expected_english}
                      </div>
                    )}
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => playPhrase(currentPrompts[stepIdx].expected_target, 1.0)}
                        className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs text-white"
                      >
                        1.0x Reference
                      </button>
                      <button
                        type="button"
                        onClick={() => playPhrase(currentPrompts[stepIdx].expected_target, 0.7)}
                        className="rounded-xl bg-slate-800 px-3 py-1.5 text-xs text-amber-300"
                      >
                        0.7x Slow
                      </button>
                    </div>
                  </div>
                </div>
              ) : currentItems[stepIdx] ? (
                <div className="space-y-3">
                  <div className="text-2xl font-bold text-white">{currentItems[stepIdx].target}</div>
                  {showPhonetics && (
                    <div className="text-sm font-medium text-indigo-300">
                      {currentItems[stepIdx].phonetic}
                    </div>
                  )}
                  {showEnglish && (
                    <div className="text-sm text-slate-300">{currentItems[stepIdx].english}</div>
                  )}
                  {currentItems[stepIdx].tip && (
                    <div className="rounded-2xl bg-slate-800/70 p-3 text-xs text-slate-300">
                      <strong className="text-amber-300">Coaching Tip:</strong> {currentItems[stepIdx].tip}
                    </div>
                  )}
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => playPhrase(currentItems[stepIdx].target, 1.0)}
                      className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white"
                    >
                      <Volume2 className="h-4 w-4" /> Native 1.0x
                    </button>
                    <button
                      type="button"
                      onClick={() => playPhrase(currentItems[stepIdx].target, 0.7)}
                      className="flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-amber-300"
                    >
                      <Gauge className="h-4 w-4" /> Slow 0.7x
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Live Pitch Contour & Token Pronunciation Diff */}
            <PitchCanvas
              referenceContour={
                lastReport?.reference_contour ||
                currentItems[stepIdx]?.expected_contour || [0.45, 0.72, 0.58, 0.65, 0.35]
              }
              userContour={lastReport?.user_contour || []}
              accentHex={accentHex}
            />

            {lastReport && (
              <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    Acoustic & Pronunciation Score
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-sm font-bold ${
                      lastReport.overall_score >= 85
                        ? "bg-emerald-500/20 text-emerald-300"
                        : lastReport.overall_score >= 65
                          ? "bg-amber-500/20 text-amber-300"
                          : "bg-rose-500/20 text-rose-300"
                    }`}
                  >
                    {lastReport.overall_score}% (Prosody {lastReport.prosody_score}%)
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {lastReport.tokens.map((t, i) => (
                    <span
                      key={i}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                        t.status === "good"
                          ? "bg-emerald-500/15 text-emerald-300"
                          : t.status === "warn"
                            ? "bg-amber-500/20 text-amber-200"
                            : "bg-rose-500/20 text-rose-300"
                      }`}
                    >
                      {t.token}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-slate-300">{lastReport.coaching_tip}</p>
              </div>
            )}
          </div>

          {/* Right Voice Studio Panel */}
          <div className="flex flex-col justify-between rounded-3xl border border-slate-800 bg-slate-900/80 p-6 lg:col-span-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase text-slate-400">Voice Capture</span>
                <button
                  type="button"
                  onClick={() => setVadEnabled((v) => !v)}
                  className="rounded-xl bg-slate-800 px-3 py-1 text-xs font-medium text-slate-200"
                >
                  {vadEnabled ? "Hands-Free VAD" : "Push-to-Talk"}
                </button>
              </div>

              <div className="py-4">
                <VoiceOrb
                  state={orbState}
                  volume={volume}
                  accentHex={accentHex}
                  onToggle={toggleMic}
                  vadEnabled={vadEnabled}
                />
              </div>

              {interimText && (
                <div className="rounded-xl bg-slate-800/70 p-3 text-center text-sm text-white">
                  “{interimText}”
                </div>
              )}

              {/* Keyboard / Simulation fallback input */}
              <div className="space-y-2 pt-2">
                <label className="text-xs text-slate-400">
                  Or type / paste spoken transcript to score offline:
                </label>
                <div className="flex gap-2">
                  <input
                    value={manualText}
                    onChange={(e) => setManualText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void handleEvaluateDrill(manualText, null);
                    }}
                    placeholder="Speak above or type here..."
                    className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void handleEvaluateDrill(manualText, null)}
                    className="rounded-xl bg-slate-800 px-3 text-white hover:bg-slate-700"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-2 border-t border-slate-800 pt-4">
              {stepIdx + 1 <
              (lesson.stage_type === "guided_speaking" ? currentPrompts.length : currentItems.length) ? (
                <button
                  type="button"
                  onClick={() => {
                    setStepIdx((i) => i + 1);
                    setLastReport(null);
                  }}
                  className="w-full rounded-2xl bg-slate-800 py-3 text-sm font-semibold text-white hover:bg-slate-700"
                >
                  Next Exercise →
                </button>
              ) : (
                <button
                  type="button"
                  disabled={completing}
                  onClick={finishLesson}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold text-white shadow-lg"
                  style={{ backgroundColor: accentHex }}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {completing ? "Saving..." : "Complete & Log Lesson"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 4: BOSS MISSION LIVE VOICE ROLEPLAY */}
      {lesson.stage_type === "voice_roleplay" && lesson.scenario && (
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Conversation Stream */}
          <div className="flex flex-col rounded-3xl border border-slate-800 bg-slate-900/80 p-5 lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
              <div>
                <div className="text-xs font-semibold uppercase text-amber-300">Live Roleplay Persona</div>
                <div className="text-sm font-medium text-slate-200">{lesson.scenario.persona}</div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCoachMode((m) => (m === "flow" ? "strict" : "flow"))}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    coachMode === "strict"
                      ? "bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/40"
                      : "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/40"
                  }`}
                >
                  {coachMode === "strict" ? "Strict Coach (Every Turn)" : "Flow-Preserving Coach"}
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto pr-1" style={{ maxHeight: "410px" }}>
              {chatTurns.map((turn, i) => (
                <div
                  key={i}
                  className={`flex flex-col ${turn.speaker === "user" ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl p-4 ${
                      turn.speaker === "user"
                        ? "bg-indigo-600/30 border border-indigo-500/40 text-white"
                        : "bg-slate-800/90 border border-slate-700/70 text-slate-100"
                    }`}
                  >
                    <div className="text-base font-semibold leading-relaxed">{turn.target_text}</div>
                    {showPhonetics && turn.phonetic_ruby && (
                      <div className="mt-1 text-xs text-indigo-300">{turn.phonetic_ruby}</div>
                    )}
                    {showEnglish && turn.english_translation && (
                      <div className="mt-1 text-xs text-slate-300">{turn.english_translation}</div>
                    )}
                    {turn.speaker === "tutor" && (
                      <div className="mt-2.5 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => playPhrase(turn.target_text, 1.0)}
                          className="rounded-lg bg-slate-700/80 px-2.5 py-1 text-[11px] font-medium text-white"
                        >
                          ▶ 1.0x
                        </button>
                        <button
                          type="button"
                          onClick={() => playPhrase(turn.target_text, 0.7)}
                          className="rounded-lg bg-slate-700/80 px-2.5 py-1 text-[11px] font-medium text-amber-300"
                        >
                          ▶ 0.7x Slow
                        </button>
                      </div>
                    )}
                    {turn.pronunciation && (
                      <div className="mt-2 text-[11px] text-emerald-300">
                        Pronunciation: {turn.pronunciation.overall_score}% • Prosody:{" "}
                        {turn.pronunciation.prosody_score}%
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Controls */}
            <div className="mt-4 border-t border-slate-800 pt-4">
              <div className="flex flex-col items-center gap-3 sm:flex-row">
                <VoiceOrb
                  state={orbState}
                  volume={volume}
                  accentHex={accentHex}
                  onToggle={toggleMic}
                  vadEnabled={vadEnabled}
                />
                <div className="flex-1 w-full space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{interimText ? `Hearing: "${interimText}"` : "Speak or type your reply"}</span>
                    <button
                      type="button"
                      onClick={() => setVadEnabled((v) => !v)}
                      className="text-indigo-300 underline"
                    >
                      {vadEnabled ? "Switch to Push-to-Talk" : "Switch to Hands-Free VAD"}
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input
                      value={manualText}
                      onChange={(e) => setManualText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") void handleRoleplaySend(manualText, null);
                      }}
                      placeholder="Reply in target language..."
                      className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => void handleRoleplaySend(manualText, null)}
                      className="rounded-xl px-4 text-white"
                      style={{ backgroundColor: accentHex }}
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right MoE Side-Card & Objectives */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5">
              <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                <ShieldCheck className="h-4 w-4" /> Mission Objectives
              </div>
              <ul className="space-y-2.5">
                {lesson.scenario.objectives.map((obj, idx) => {
                  const done = completedObjectives.includes(idx);
                  return (
                    <li
                      key={idx}
                      className={`flex items-start gap-2.5 rounded-xl p-2.5 text-xs ${
                        done
                          ? "bg-emerald-500/15 text-emerald-200 border border-emerald-500/30"
                          : "bg-slate-800/60 text-slate-300"
                      }`}
                    >
                      <CheckCircle2
                        className={`mt-0.5 h-4 w-4 shrink-0 ${done ? "text-emerald-400" : "text-slate-600"}`}
                      />
                      <span>{obj}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* MoE Specialist Feedback Side-Card */}
            <div className="rounded-3xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                <MessageSquare className="h-4 w-4" /> Google Gemma MoE Side-Card
              </div>
              {chatTurns.slice().reverse().find((t) => t.expert_notes)?.expert_notes ? (
                (() => {
                  const notes = chatTurns.slice().reverse().find((t) => t.expert_notes)!.expert_notes!;
                  return (
                    <div className="space-y-2.5 text-xs">
                      <div className="rounded-xl bg-slate-800/70 p-3">
                        <div className="font-semibold text-amber-300">Grammar Diagnostician</div>
                        <p className="mt-1 text-slate-300">{notes.grammar}</p>
                      </div>
                      <div className="rounded-xl bg-slate-800/70 p-3">
                        <div className="font-semibold text-indigo-300">Register & Culture Coach</div>
                        <p className="mt-1 text-slate-300">{notes.register}</p>
                      </div>
                      <div className="rounded-xl bg-slate-800/70 p-3">
                        <div className="font-semibold text-emerald-300">Pronunciation Expert</div>
                        <p className="mt-1 text-slate-300">{notes.pronunciation}</p>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <p className="text-xs text-slate-400">
                  Speak your first turn to activate the Grammar Diagnostician, Register Coach, and F0 Prosody Expert.
                </p>
              )}
            </div>

            {lastReport && (
              <PitchCanvas
                referenceContour={lastReport.reference_contour}
                userContour={lastReport.user_contour}
                accentHex={accentHex}
                label="Last Turn F0 Pitch Comparison"
              />
            )}

            <button
              type="button"
              disabled={completing}
              onClick={finishLesson}
              className="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold text-white shadow-lg"
              style={{ backgroundColor: accentHex }}
            >
              <Crown className="h-4 w-4" />
              {completing ? "Logging Mission..." : "Finish Roleplay & Earmark Complete"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
