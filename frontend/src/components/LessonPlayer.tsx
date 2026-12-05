"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Crown,
  Ear,
  Eye,
  Gamepad2,
  Gauge,
  HelpCircle,
  ListChecks,
  Send,
  Sparkles,
  Volume2,
} from "lucide-react";
import { api } from "@/lib/api";
import {
  speakOffline,
  startVoiceCapture,
  stopAllSpeech,
  type VoiceCaptureHandle,
} from "@/lib/audio";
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
import { PronunciationFeedback } from "./ui/PronunciationFeedback";
import { VoiceInteractionPanel } from "./ui/VoiceInteractionPanel";

interface LessonPlayerProps {
  profileId: string;
  unit: Unit;
  lesson: Lesson;
  languageCode: LanguageCode;
  dialectVariant: string;
  cefrLevel: CefrLevel;
  accentHex?: string;
  onExit: () => void;
  onCompleted: () => void;
}

export function LessonPlayer({
  profileId,
  unit,
  lesson,
  languageCode,
  dialectVariant,
  cefrLevel,
  accentHex = "#0B7285",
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

  // Voice & Coaching state for Stages 2 & 3
  const [orbState, setOrbState] = useState<"idle" | "listening" | "thinking" | "speaking">("idle");
  const [volume, setVolume] = useState(0);
  const [vadEnabled, setVadEnabled] = useState(true);
  const [interimText, setInterimText] = useState("");
  const [manualText, setManualText] = useState("");
  const captureRef = useRef<VoiceCaptureHandle | null>(null);
  const startedAtRef = useRef<number>(0);

  // Drill progression
  const [stepIdx, setStepIdx] = useState(0);
  const [scores, setScores] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState<
    { prompt: string; target: string; phonetic?: string; english: string; notes: string }[]
  >([]);
  const [lastReport, setLastReport] = useState<PronunciationReport | null>(null);
  const [completing, setCompleting] = useState(false);
  const [completionBanner, setCompletionBanner] = useState<{
    crowns: number;
    xp: number;
    score: number;
  } | null>(null);

  useEffect(() => {
    startedAtRef.current = Date.now();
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
  const totalDrillCount =
    lesson.stage_type === "guided_speaking" ? currentPrompts.length : currentItems.length;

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
      if (report.overall_score < 70) {
        setMistakes((previous) => [
          ...previous,
          {
            prompt: "Pronunciation practice",
            target: expectedText,
            phonetic:
              lesson.stage_type === "guided_speaking"
                ? currentPrompts[stepIdx]?.expected_phonetic || ""
                : currentItems[stepIdx]?.phonetic || "",
            english:
              lesson.stage_type === "guided_speaking"
                ? currentPrompts[stepIdx]?.expected_english || ""
                : currentItems[stepIdx]?.english || "",
            notes: `${report.overall_score}%: ${report.coaching_tip}`,
          },
        ]);
      }
      setManualText("");
      setInterimText("");

      if (report.coaching_tip) {
        playPhrase(report.coaching_tip, 1.0, "en");
      } else {
        setOrbState("idle");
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
      await handleEvaluateDrill(textToUse, result.wavBase64);
      return;
    }

    setOrbState("listening");
    setInterimText("");
    const handle = await startVoiceCapture({
      languageCode: dialectVariant || languageCode,
      vadEnabled,
      onVolume: setVolume,
      onInterimTranscript: (t) => setInterimText(t),
      onTranscriptionError: (error) =>
        setInterimText(`Offline transcription unavailable: ${error.message}. Type your response instead.`),
      onVadAutoStop: async (result) => {
        captureRef.current = null;
        if (result.transcript) {
          await handleEvaluateDrill(result.transcript, result.wavBase64);
        } else {
          setOrbState("idle");
        }
      },
    });
    captureRef.current = handle;
  };

  const finishLesson = async (turnsCount = 0) => {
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
          turns: turnsCount,
        },
        weak_cards: mistakes.map((mistake) => ({
          target: mistake.target,
          phonetic: mistake.phonetic || "",
          english: mistake.english,
          notes: mistake.notes,
        })),
        mistakes,
      });
      const comp = res.completion as {
        mastery_crowns: number;
        xp_earned: number;
        overall_score: number;
      };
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
      <div className="m3-card mx-auto my-6 max-w-xl rounded-3xl p-8 text-center shadow-2xl">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500/20 to-brand-500/20 text-emerald-600 dark:text-emerald-400">
          <Crown className="h-10 w-10 fill-amber-400 text-amber-500" />
        </div>
        <span className="rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
          Stage Completed ✓
        </span>
        <h2 className="text-studio-primary mt-3 text-2xl font-bold">
          Great work on {lesson.title}!
        </h2>
        <p className="text-studio-secondary mt-2 text-sm">
          Logged in your Mastery Ledger and scheduled in your FSRS Spaced Repetition deck.
        </p>

        <div className="mt-6 grid grid-cols-3 gap-3">
          <div className="m3-subcard rounded-2xl p-4">
            <div className="text-studio-muted text-xs font-semibold">Overall Score</div>
            <div className="text-studio-primary mt-1 text-2xl font-bold">
              {completionBanner.score}%
            </div>
          </div>
          <div className="m3-subcard rounded-2xl p-4">
            <div className="text-studio-muted text-xs font-semibold">XP Earned</div>
            <div className="mt-1 text-2xl font-bold text-amber-500">
              +{completionBanner.xp}
            </div>
          </div>
          <div className="m3-subcard rounded-2xl p-4">
            <div className="text-studio-muted text-xs font-semibold">Crowns</div>
            <div className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {completionBanner.crowns} / 3
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onExit}
          className="m3-btn-primary mt-7 w-full rounded-full py-3.5 text-sm font-semibold text-white"
        >
          Return to Learning Path
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Lesson Top Bar */}
      <div className="m3-card flex flex-wrap items-center justify-between gap-4 rounded-3xl px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            onClick={onExit}
            className="m3-subcard text-studio-primary inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold hover:border-brand-400"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Path
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold tracking-wide uppercase">
              <span className="rounded-full bg-brand-600/12 px-2.5 py-0.5 text-(--primary-text) dark:bg-brand-500/20 dark:text-brand-300">
                Unit {unit.order} · {unit.cefr_level}
              </span>
              <span className="text-studio-muted">{unit.exam_badge}</span>
              <span className="text-studio-muted">•</span>
              <span className="text-studio-muted capitalize">
                {lesson.stage_type.replace("_", " ")}
              </span>
            </div>
            <h2 className="text-studio-primary mt-0.5 text-lg font-bold sm:text-xl">
              {lesson.title}
            </h2>
          </div>
        </div>

        {/* Adaptive Bilingual Scaffolding Controls */}
        {lesson.stage_type !== "voice_roleplay" && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPhonetics((v) => !v)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                showPhonetics
                  ? "bg-brand-600/12 text-(--primary-text) ring-1 ring-brand-500/35 dark:bg-brand-500/20 dark:text-brand-300"
                  : "m3-subcard text-studio-muted"
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" /> Phonetics
            </button>
            <button
              type="button"
              onClick={() => setShowEnglish((v) => !v)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                showEnglish
                  ? "bg-emerald-500/12 text-emerald-700 ring-1 ring-emerald-500/35 dark:bg-emerald-500/20 dark:text-emerald-300"
                  : "m3-subcard text-studio-muted"
              }`}
            >
              <Eye className="h-3.5 w-3.5" /> English
            </button>
            <button
              type="button"
              onClick={() => setAudioFirst((v) => !v)}
              className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                audioFirst
                  ? "bg-amber-500/15 text-amber-700 ring-1 ring-amber-500/35 dark:bg-amber-500/20 dark:text-amber-300"
                  : "m3-subcard text-studio-muted"
              }`}
            >
              <Ear className="h-3.5 w-3.5" /> Audio-First
            </button>
          </div>
        )}
      </div>

      {/* STAGE 1: VOCABULARY BUILDER */}
      {lesson.stage_type === "vocab_builder" && (
        <div className="space-y-5">
          {lesson.grammar_note && (
            <div className="m3-card rounded-3xl border-l-4 border-l-(--primary) p-5">
              <div className="mb-1 text-xs font-semibold tracking-wider text-(--primary-text) uppercase dark:text-brand-300">
                Grammar, Sound &amp; Register Spotlight
              </div>
              <p className="text-studio-primary text-sm leading-relaxed sm:text-[15px]">
                {lesson.grammar_note}
              </p>
            </div>
          )}

          {/* Segmented Activity Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="m3-card inline-flex flex-wrap gap-1 rounded-2xl p-1.5">
              {(
                [
                  { id: "flashcards", label: "3D Flashcards", icon: <BookOpen className="h-4 w-4" /> },
                  {
                    id: "games",
                    label: gameScore !== null ? `Games (${gameScore}%)` : "Language Games",
                    icon: <Gamepad2 className="h-4 w-4" />,
                  },
                  {
                    id: "quiz",
                    label: quizScore !== null ? `Quiz (${quizScore}%)` : "Interactive Quiz",
                    icon: <HelpCircle className="h-4 w-4" />,
                  },
                  { id: "sheet", label: "Study Sheet", icon: <ListChecks className="h-4 w-4" /> },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setVocabMode(tab.id)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                    vocabMode === tab.id
                      ? "m3-btn-primary text-white"
                      : "text-studio-secondary hover:text-studio-primary"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {(quizScore !== null || gameScore !== null) && (
              <span className="rounded-full bg-emerald-500/12 px-3.5 py-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                {quizScore !== null ? `Quiz ${quizScore}%` : ""}
                {quizScore !== null && gameScore !== null ? " · " : ""}
                {gameScore !== null ? `Games ${gameScore}%` : ""}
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
              onMistake={(mistake) => setMistakes((previous) => [...previous, mistake])}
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
              onMistake={(mistake) => setMistakes((previous) => [...previous, mistake])}
            />
          )}

          {vocabMode === "sheet" && (
            <div className="grid gap-4">
              {currentItems.map((item, idx) => {
                const key = `v-${idx}`;
                const hiddenByAudio = audioFirst && !revealedIds[key];
                return (
                  <div key={key} className="m3-card rounded-3xl p-6">
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="min-w-0 flex-1 space-y-1.5">
                        {hiddenByAudio ? (
                          <button
                            type="button"
                            onClick={() => setRevealedIds((p) => ({ ...p, [key]: true }))}
                            className="m3-subcard text-studio-secondary hover:text-studio-primary rounded-2xl border-dashed px-4 py-3 text-sm font-semibold"
                          >
                            Listen first, then click to reveal Target Script &amp; English
                          </button>
                        ) : (
                          <>
                            <div className="text-studio-primary text-xl font-bold leading-relaxed sm:text-2xl">
                              {item.target}
                            </div>
                            {showPhonetics && (
                              <div className="text-sm font-semibold text-(--primary-text) dark:text-brand-300">
                                {item.phonetic}
                              </div>
                            )}
                            {showEnglish ? (
                              <div className="text-studio-secondary text-sm font-medium">
                                {item.english}
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setShowEnglish(true)}
                                className="text-studio-muted text-xs font-semibold underline"
                              >
                                Reveal English translation
                              </button>
                            )}
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => playPhrase(item.target, 1.0)}
                          className="m3-subcard text-studio-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-brand-400"
                        >
                          <Volume2 className="h-4 w-4 text-(--primary-text) dark:text-brand-300" /> 1.0x
                        </button>
                        <button
                          type="button"
                          onClick={() => playPhrase(item.target, 0.7)}
                          className="m3-subcard inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-amber-600 dark:text-amber-300"
                        >
                          <Gauge className="h-4 w-4" /> 0.7x Slow
                        </button>
                      </div>
                    </div>

                    {item.tokens && item.tokens.length > 0 && !hiddenByAudio && (
                      <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
                        {item.tokens.map((tok, ti) => (
                          <button
                            key={ti}
                            type="button"
                            onClick={() => setActiveToken(tok)}
                            className="m3-subcard text-studio-primary rounded-xl px-3 py-1.5 text-xs font-semibold transition hover:border-(--primary)"
                          >
                            <span className="font-bold">{tok.text}</span>
                            <span className="text-studio-muted ml-1.5">({tok.pos})</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeToken && (
            <div className="m3-card flex flex-wrap items-center justify-between gap-3 rounded-2xl border-emerald-500/35 bg-emerald-500/[0.06] p-4 text-sm">
              <div>
                <span className="text-studio-primary font-bold">{activeToken.text}</span>
                <span className="mx-2 font-bold text-(--primary-text) dark:text-brand-300">
                  {activeToken.phonetic}
                </span>
                <span className="text-studio-secondary">— {activeToken.meaning}</span>
              </div>
              <button
                type="button"
                onClick={() => playPhrase(activeToken.text, 0.8)}
                className="m3-btn-tonal rounded-xl px-3.5 py-1.5 text-xs font-semibold"
              >
                Hear Word
              </button>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              disabled={completing}
              onClick={() => void finishLesson()}
              className="m3-btn-primary inline-flex min-h-[48px] items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              {completing ? "Saving Progress..." : `Complete Stage (+${lesson.xp_reward} XP)`}
            </button>
          </div>
        </div>
      )}

      {/* STAGE 2 & STAGE 3: PHONETICS LAB & GUIDED SPEAKING */}
      {(lesson.stage_type === "phonetics_lab" || lesson.stage_type === "guided_speaking") && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="m3-card space-y-4 rounded-3xl p-6">
              {/* Exercise Progress Bar */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                  <span className="text-(--primary-text) uppercase dark:text-brand-300">
                    Exercise {stepIdx + 1} of {Math.max(totalDrillCount, 1)}
                  </span>
                  {lesson.focus_feature && (
                    <span className="rounded-full bg-brand-600/10 px-3 py-1 text-(--primary-text) dark:bg-brand-500/20 dark:text-brand-300">
                      {lesson.focus_feature}
                    </span>
                  )}
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-brand-500/12">
                  <div
                    className="h-full rounded-full bg-(--primary) transition-all duration-300"
                    style={{
                      width: `${Math.round(((stepIdx + 1) / Math.max(totalDrillCount, 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              {lesson.stage_type === "guided_speaking" && currentPrompts[stepIdx] ? (
                <div className="space-y-4 pt-1">
                  <div className="m3-subcard rounded-2xl p-4">
                    <div className="mb-1 text-xs font-semibold text-amber-600 uppercase dark:text-amber-400">
                      Tutor Prompt
                    </div>
                    <div className="text-studio-primary text-xl font-bold">
                      {currentPrompts[stepIdx].prompt_target}
                    </div>
                    {showPhonetics && (
                      <div className="mt-1 text-xs font-semibold text-(--primary-text) dark:text-brand-300">
                        {currentPrompts[stepIdx].prompt_phonetic}
                      </div>
                    )}
                    {showEnglish && (
                      <div className="text-studio-secondary mt-1 text-sm">
                        {currentPrompts[stepIdx].prompt_english}
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => playPhrase(currentPrompts[stepIdx].prompt_target, 0.95)}
                      className="m3-card text-studio-primary mt-3 inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-brand-400"
                    >
                      <Volume2 className="h-4 w-4 text-(--primary-text) dark:text-brand-300" />
                      Play Tutor Prompt
                    </button>
                  </div>

                  <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-4">
                    <div className="mb-1 text-xs font-semibold text-emerald-700 uppercase dark:text-emerald-300">
                      Target Spoken Response
                    </div>
                    <div className="text-studio-primary text-lg font-bold sm:text-xl">
                      {currentPrompts[stepIdx].expected_target}
                    </div>
                    {showPhonetics && (
                      <div className="mt-1 text-xs font-semibold text-(--primary-text) dark:text-brand-300">
                        {currentPrompts[stepIdx].expected_phonetic}
                      </div>
                    )}
                    {showEnglish && (
                      <div className="text-studio-secondary mt-1 text-xs">
                        {currentPrompts[stepIdx].expected_english}
                      </div>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => playPhrase(currentPrompts[stepIdx].expected_target, 1.0)}
                        className="m3-card text-studio-primary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
                      >
                        <Volume2 className="h-3.5 w-3.5 text-(--primary-text) dark:text-brand-300" />
                        1.0x Reference
                      </button>
                      <button
                        type="button"
                        onClick={() => playPhrase(currentPrompts[stepIdx].expected_target, 0.7)}
                        className="m3-card inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold text-amber-600 dark:text-amber-300"
                      >
                        <Gauge className="h-3.5 w-3.5" />
                        0.7x Slow
                      </button>
                    </div>
                  </div>
                </div>
              ) : currentItems[stepIdx] ? (
                <div className="space-y-3 pt-1">
                  <div className="text-studio-primary text-2xl font-bold sm:text-3xl">
                    {currentItems[stepIdx].target}
                  </div>
                  {showPhonetics && (
                    <div className="text-sm font-semibold text-(--primary-text) dark:text-brand-300">
                      {currentItems[stepIdx].phonetic}
                    </div>
                  )}
                  {showEnglish && (
                    <div className="text-studio-secondary text-sm font-medium">
                      {currentItems[stepIdx].english}
                    </div>
                  )}
                  {currentItems[stepIdx].tip && (
                    <div className="m3-subcard rounded-2xl p-3.5 text-xs leading-relaxed">
                      <strong className="text-amber-600 dark:text-amber-400">
                        Articulation &amp; Prosody Tip:
                      </strong>{" "}
                      <span className="text-studio-secondary">{currentItems[stepIdx].tip}</span>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => playPhrase(currentItems[stepIdx].target, 1.0)}
                      className="m3-subcard text-studio-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold hover:border-brand-400"
                    >
                      <Volume2 className="h-4 w-4 text-(--primary-text) dark:text-brand-300" /> Native 1.0x
                    </button>
                    <button
                      type="button"
                      onClick={() => playPhrase(currentItems[stepIdx].target, 0.7)}
                      className="m3-subcard inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-amber-600 dark:text-amber-300"
                    >
                      <Gauge className="h-4 w-4" /> Slow 0.7x
                    </button>
                  </div>
                </div>
              ) : null}
            </div>

            <PitchCanvas
              referenceContour={
                lastReport?.reference_contour ||
                currentItems[stepIdx]?.expected_contour || [0.45, 0.72, 0.58, 0.65, 0.35]
              }
              userContour={lastReport?.user_contour || []}
              accentHex={accentHex}
            />

            {lastReport && <PronunciationFeedback report={lastReport} />}
          </div>

          {/* Right Voice Studio Panel */}
          <div className="m3-card flex flex-col justify-between rounded-3xl p-6 lg:col-span-5">
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-studio-muted text-xs font-semibold tracking-wider uppercase">
                  Voice Studio Capture
                </span>
                <button
                  type="button"
                  onClick={() => setVadEnabled((v) => !v)}
                  className="m3-btn-tonal rounded-full px-3 py-1 text-xs font-semibold"
                >
                  {vadEnabled ? "Hands-Free VAD" : "Push-to-Talk"}
                </button>
              </div>

              <div className="py-5">
                <VoiceOrb
                  state={orbState}
                  volume={volume}
                  accentHex={accentHex}
                  onToggle={toggleMic}
                  vadEnabled={vadEnabled}
                />
              </div>

              {interimText && (
                <div className="m3-subcard rounded-2xl p-3 text-center text-sm font-semibold text-(--primary-text) dark:text-brand-300">
                  “{interimText}”
                </div>
              )}

              <div className="space-y-2 pt-2">
                <label className="text-studio-muted text-xs font-semibold">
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
                    className="m3-subcard text-studio-primary flex-1 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:border-(--primary) focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={!manualText.trim() || orbState === "thinking"}
                    onClick={() => void handleEvaluateDrill(manualText, null)}
                    aria-label="Submit transcript"
                    className="m3-btn-primary rounded-xl px-4 text-white disabled:opacity-45"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-5">
              {stepIdx > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setStepIdx((i) => Math.max(0, i - 1));
                    setLastReport(null);
                  }}
                  className="m3-subcard text-studio-primary rounded-full px-4 py-3 text-xs font-semibold"
                >
                  ← Prev
                </button>
              )}

              {stepIdx + 1 < totalDrillCount ? (
                <button
                  type="button"
                  onClick={() => {
                    setStepIdx((i) => i + 1);
                    setLastReport(null);
                  }}
                  className="m3-btn-primary flex-1 rounded-full py-3 text-sm font-semibold text-white"
                >
                  Next Exercise →
                </button>
              ) : (
                <button
                  type="button"
                  disabled={completing}
                  onClick={() => void finishLesson()}
                  className="m3-btn-primary flex flex-1 items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {completing ? "Saving..." : "Complete & Log Lesson"}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STAGE 4: VOICE ROLEPLAY */}
      {lesson.stage_type === "voice_roleplay" && lesson.scenario && (
        <VoiceInteractionPanel
          profileId={profileId}
          languageCode={languageCode}
          dialectVariant={dialectVariant}
          cefrLevel={cefrLevel}
          lesson={lesson}
          showEnglishDefault={showEnglish}
          showPhoneticsDefault={showPhonetics}
          completing={completing}
          onScoreRecorded={(s) => setScores((prev) => [...prev, s])}
          onFinishLesson={(turnsCount) => void finishLesson(turnsCount)}
        />
      )}
    </div>
  );
}
