"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  Crown,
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
import {
  speakOffline,
  startVoiceCapture,
  stopAllSpeech,
  type VoiceCaptureHandle,
} from "@/lib/audio";
import { LANGUAGE_THEMES, LanguageFlag } from "@/lib/brand";
import type {
  CefrLevel,
  LanguageCode,
  Lesson,
  PronunciationReport,
  RoleplayScenario,
  Unit,
} from "@/lib/types";
import { PitchCanvas } from "../PitchCanvas";
import { VoiceOrb } from "../VoiceOrb";
import { PronunciationFeedback } from "./PronunciationFeedback";

export interface ChatTurn {
  speaker: "user" | "tutor";
  target_text: string;
  phonetic_ruby?: string;
  english_translation?: string;
  pronunciation?: PronunciationReport;
  expert_notes?: { grammar: string; register: string; pronunciation: string };
  experts_activated?: string[];
  voice_interrupt?: boolean;
}

export interface VoiceInteractionPanelProps {
  profileId: string;
  languageCode: LanguageCode;
  dialectVariant: string;
  cefrLevel: CefrLevel;
  units?: Unit[];
  lesson?: Lesson;
  showEnglishDefault?: boolean;
  showPhoneticsDefault?: boolean;
  completing?: boolean;
  onScoreRecorded?: (score: number) => void;
  onFinishLesson?: (turnsCount: number) => void;
}

const DEFAULT_FALLBACK_SCENARIO: RoleplayScenario = {
  persona: "Friendly Local Café Host & Cultural Conversation Partner",
  opening_target: "¡Hola! Bienvenido. ¿Qué te gustaría pedir o conversar hoy?",
  opening_phonetic: "OH-lah byen-beh-NEE-doh",
  opening_english: "Hello! Welcome. What would you like to order or talk about today?",
  objectives: [
    "Greet the tutor naturally in the target language",
    "Ask a follow-up question using appropriate register",
    "Complete at least 3 spoken turns with clear prosody",
  ],
};

export function VoiceInteractionPanel({
  profileId,
  languageCode,
  dialectVariant,
  cefrLevel,
  units = [],
  lesson,
  showEnglishDefault = true,
  showPhoneticsDefault = true,
  completing = false,
  onScoreRecorded,
  onFinishLesson,
}: VoiceInteractionPanelProps) {
  const [autoPlayTutorReplies] = useState(() => {
    if (typeof window === "undefined") return true;
    try {
      const saved = window.localStorage.getItem("ispeak_preferences");
      return saved ? JSON.parse(saved).voiceAutoPlay !== false : true;
    } catch {
      return true;
    }
  });

  // Collect available roleplay scenarios from units when running in standalone Tutor tab
  const availableRoleplays = useMemo(() => {
    const list: { id: string; title: string; unitTitle: string; scenario: RoleplayScenario; lessonId: string }[] = [];
    units.forEach((u) => {
      u.lessons.forEach((l) => {
        if (l.scenario) {
          list.push({
            id: l.id,
            title: l.title,
            unitTitle: `U${u.order} · ${u.title}`,
            scenario: l.scenario,
            lessonId: l.id,
          });
        }
      });
    });
    return list;
  }, [units]);

  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(
    lesson?.id || availableRoleplays[0]?.id || "default"
  );

  const activeScenarioObj = useMemo(() => {
    if (lesson?.scenario) {
      return { scenario: lesson.scenario, lessonId: lesson.id, title: lesson.title };
    }
    const found =
      availableRoleplays.find((r) => r.id === selectedScenarioId) || availableRoleplays[0];
    if (found) {
      return { scenario: found.scenario, lessonId: found.lessonId, title: found.title };
    }
    return { scenario: DEFAULT_FALLBACK_SCENARIO, lessonId: null, title: "Live Conversation Studio" };
  }, [lesson, availableRoleplays, selectedScenarioId]);

  const [showPhonetics, setShowPhonetics] = useState(showPhoneticsDefault);
  const [showEnglish, setShowEnglish] = useState(showEnglishDefault);
  const [coachMode, setCoachMode] = useState<"flow" | "strict">("flow");
  const [vadEnabled, setVadEnabled] = useState(true);

  const [orbState, setOrbState] = useState<"idle" | "listening" | "thinking" | "speaking">("idle");
  const [volume, setVolume] = useState(0);
  const [interimText, setInterimText] = useState("");
  const [manualText, setManualText] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [completedObjectives, setCompletedObjectives] = useState<number[]>([]);
  const [lastReport, setLastReport] = useState<PronunciationReport | null>(null);

  const [chatTurns, setChatTurns] = useState<ChatTurn[]>([
    {
      speaker: "tutor",
      target_text: activeScenarioObj.scenario.opening_target,
      phonetic_ruby: activeScenarioObj.scenario.opening_phonetic,
      english_translation: activeScenarioObj.scenario.opening_english,
    },
  ]);

  const captureRef = useRef<VoiceCaptureHandle | null>(null);
  const transcriptBoxRef = useRef<HTMLDivElement | null>(null);

  const resetForScenario = (nextScenario: RoleplayScenario) => {
    stopAllSpeech();
    void captureRef.current?.stop();
    setSessionId(null);
    setCompletedObjectives([]);
    setLastReport(null);
    setOrbState("idle");
    setChatTurns([
      {
        speaker: "tutor",
        target_text: nextScenario.opening_target,
        phonetic_ruby: nextScenario.opening_phonetic,
        english_translation: nextScenario.opening_english,
      },
    ]);
  };

  useEffect(() => {
    const box = transcriptBoxRef.current;
    if (box) {
      box.scrollTop = box.scrollHeight;
    }
  }, [chatTurns]);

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

  const handleSendTurn = async (spoken: string, wavBase64: string | null) => {
    const cleanSpoken = spoken.trim();
    if (!cleanSpoken) return;
    setOrbState("thinking");

    const nextHistory = [
      ...chatTurns.map((t) => ({ speaker: t.speaker, text: t.target_text })),
      { speaker: "user", text: cleanSpoken },
    ];

    try {
      const res = await api.tutorTurn({
        profile_id: profileId,
        session_id: sessionId,
        lesson_id: activeScenarioObj.lessonId,
        language_code: languageCode,
        dialect_variant: dialectVariant,
        cefr_level: cefrLevel,
        scenario: activeScenarioObj.scenario as unknown as Record<string, unknown>,
        history: nextHistory,
        user_text: cleanSpoken,
        audio_wav_base64: wavBase64,
        coach_mode: coachMode,
        save_clip: true,
      });

      setSessionId(res.session_id);
      setLastReport(res.pronunciation);
      onScoreRecorded?.(res.pronunciation.overall_score);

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

      if (!autoPlayTutorReplies) {
        setOrbState("idle");
      } else if (res.tutor.voice_interrupt && res.tutor.expert_notes.pronunciation) {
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
      await handleSendTurn(textToUse, result.wavBase64);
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
          await handleSendTurn(result.transcript, result.wavBase64);
        } else {
          setOrbState("idle");
        }
      },
    });
    captureRef.current = handle;
  };

  const latestExpertNotes = [...chatTurns].reverse().find((t) => t.expert_notes)?.expert_notes;
  const langTheme = LANGUAGE_THEMES[languageCode];

  return (
    <div className="space-y-5">
      {/* Standalone Studio Header & Scenario Picker (when not inside a single LessonPlayer stage) */}
      {!lesson && (
        <div className="m3-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-5 sm:p-6">
          <div className="flex items-center gap-3.5">
            <LanguageFlag code={languageCode} size={42} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-studio-primary text-xl font-bold sm:text-2xl">
                  Live AI Voice Tutor
                </h2>
                <span className="rounded-full bg-brand-600/12 px-2.5 py-0.5 text-xs font-semibold text-(--primary-text) dark:bg-brand-500/20 dark:text-brand-300">
                  {langTheme.englishName} · {cefrLevel}
                </span>
              </div>
              <p className="text-studio-muted text-xs sm:text-sm">
                Real-time conversational roleplay powered locally by Google Gemma MoE &amp; 16kHz F0 prosody analysis.
              </p>
            </div>
          </div>

          {availableRoleplays.length > 0 && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="tutor-scenario-select"
                className="text-studio-muted text-xs font-semibold"
              >
                Scenario:
              </label>
              <select
                id="tutor-scenario-select"
                value={selectedScenarioId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedScenarioId(nextId);
                  const found = availableRoleplays.find((r) => r.id === nextId);
                  if (found) {
                    resetForScenario(found.scenario);
                  }
                }}
                className="m3-subcard text-studio-primary rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
              >
                {availableRoleplays.map((rp) => (
                  <option key={rp.id} value={rp.id}>
                    {rp.unitTitle} — {rp.title}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* Main Conversational Studio Split Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Conversation Transcript + Voice Interaction Controls */}
        <div className="m3-card flex flex-col justify-between rounded-3xl p-5 sm:p-6 lg:col-span-7">
          {/* Persona & Scaffolding Bar */}
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
            <div className="min-w-0">
              <div className="text-xs font-semibold tracking-wider text-(--primary-text) uppercase dark:text-brand-300">
                Active Roleplay Persona
              </div>
              <div className="text-studio-primary truncate text-sm font-semibold">
                {activeScenarioObj.scenario.persona}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowPhonetics((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  showPhonetics
                    ? "bg-brand-600/12 text-(--primary-text) dark:bg-brand-500/25 dark:text-brand-200"
                    : "m3-subcard text-studio-muted"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" /> Phonetics
              </button>
              <button
                type="button"
                onClick={() => setShowEnglish((v) => !v)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  showEnglish
                    ? "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                    : "m3-subcard text-studio-muted"
                }`}
              >
                <Eye className="h-3.5 w-3.5" /> English
              </button>
              <button
                type="button"
                onClick={() => setCoachMode((m) => (m === "flow" ? "strict" : "flow"))}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  coachMode === "strict"
                    ? "bg-rose-500/15 text-rose-700 dark:text-rose-300"
                    : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                }`}
              >
                {coachMode === "strict" ? "Strict Coach" : "Flow Coach"}
              </button>
            </div>
          </div>

          {/* Conversation Stream */}
          <div
            ref={transcriptBoxRef}
            className="max-h-[420px] min-h-[280px] flex-1 space-y-3.5 overflow-y-auto pr-1"
          >
            {chatTurns.map((turn, idx) => {
              const isUser = turn.speaker === "user";
              return (
                <div
                  key={idx}
                  className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl p-4 ${
                      isUser
                        ? "m3-btn-primary text-white shadow-md"
                        : "m3-subcard text-studio-primary"
                    }`}
                  >
                    <div className="mb-1 flex items-center gap-2 text-[11px] font-semibold opacity-80">
                      <span>{isUser ? "You" : "AI Tutor"}</span>
                      {turn.voice_interrupt && (
                        <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] text-amber-600 dark:text-amber-300">
                          Coach Note
                        </span>
                      )}
                    </div>

                    <div className="text-base font-bold leading-relaxed">{turn.target_text}</div>

                    {showPhonetics && turn.phonetic_ruby && (
                      <div
                        className={`mt-1 text-xs font-semibold ${
                          isUser ? "text-brand-100" : "text-(--primary-text) dark:text-brand-300"
                        }`}
                      >
                        {turn.phonetic_ruby}
                      </div>
                    )}

                    {showEnglish && turn.english_translation && (
                      <div
                        className={`mt-1 text-xs ${
                          isUser ? "text-white/90" : "text-studio-secondary"
                        }`}
                      >
                        {turn.english_translation}
                      </div>
                    )}

                    {!isUser && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => playPhrase(turn.target_text, 1.0)}
                          className="m3-card text-studio-primary inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold hover:border-brand-400"
                        >
                          <Volume2 className="h-3.5 w-3.5 text-(--primary-text) dark:text-brand-300" />
                          1.0x
                        </button>
                        <button
                          type="button"
                          onClick={() => playPhrase(turn.target_text, 0.7)}
                          className="m3-card inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-amber-600 hover:border-amber-400 dark:text-amber-300"
                        >
                          <Gauge className="h-3.5 w-3.5" />
                          0.7x Slow
                        </button>
                      </div>
                    )}

                    {turn.pronunciation && (
                      <div className="mt-2.5 inline-flex items-center gap-2 rounded-full bg-white/18 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        <span>Score {turn.pronunciation.overall_score}%</span>
                        <span>•</span>
                        <span>Prosody {turn.pronunciation.prosody_score}%</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Voice Orb + Input Bar */}
          <div className="mt-5 border-t border-[var(--border-subtle)] pt-5">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <VoiceOrb
                state={orbState}
                volume={volume}
                onToggle={toggleMic}
                vadEnabled={vadEnabled}
                compact
              />

              <div className="w-full flex-1 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-studio-secondary font-semibold">
                    {interimText ? (
                      <span className="text-(--primary-text) dark:text-brand-300">
                        Hearing: “{interimText}”
                      </span>
                    ) : (
                      "Tap the microphone orb or type your reply"
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => setVadEnabled((v) => !v)}
                    className="inline-flex items-center gap-1 font-bold text-(--primary-text) hover:underline dark:text-brand-300"
                  >
                    <Mic className="h-3 w-3" />
                    {vadEnabled ? "Switch to Push-to-Talk" : "Switch to Hands-Free VAD"}
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    value={manualText}
                    onChange={(e) => setManualText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") void handleSendTurn(manualText, null);
                    }}
                    placeholder={`Reply in ${langTheme.englishName}...`}
                    className="m3-subcard text-studio-primary flex-1 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:border-(--primary) focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={!manualText.trim() || orbState === "thinking"}
                    onClick={() => void handleSendTurn(manualText, null)}
                    aria-label="Send message"
                    className="m3-btn-primary flex items-center justify-center rounded-xl px-4 text-white disabled:opacity-45"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Objectives, Gemma MoE Notes & Prosody Feedback */}
        <div className="space-y-5 lg:col-span-5">
          {/* Mission Objectives */}
          <div className="m3-card rounded-3xl p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-emerald-600 uppercase dark:text-emerald-400">
                <ShieldCheck className="h-4 w-4" /> Conversation Objectives
              </div>
              <span className="text-studio-muted text-xs font-semibold">
                {completedObjectives.length}/{activeScenarioObj.scenario.objectives.length}
              </span>
            </div>

            <ul className="space-y-2">
              {activeScenarioObj.scenario.objectives.map((obj, idx) => {
                const done = completedObjectives.includes(idx);
                return (
                  <li
                    key={idx}
                    className={`flex items-start gap-2.5 rounded-xl border p-3 text-xs font-semibold transition ${
                      done
                        ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200"
                        : "m3-subcard text-studio-secondary border-transparent"
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        done ? "text-emerald-500" : "text-slate-400"
                      }`}
                    />
                    <span>{obj}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Google Gemma MoE Specialist Feedback */}
          <div className="m3-card space-y-3 rounded-3xl p-5">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-(--primary-text) uppercase dark:text-brand-300">
              <MessageSquare className="h-4 w-4" /> AI Tutor Specialist Feedback
            </div>

            {latestExpertNotes ? (
              <div className="space-y-2.5 text-xs">
                <div className="m3-subcard rounded-xl p-3">
                  <div className="font-bold text-amber-600 dark:text-amber-400">
                    Grammar &amp; Syntax
                  </div>
                  <p className="text-studio-secondary mt-1 leading-relaxed">
                    {latestExpertNotes.grammar}
                  </p>
                </div>
                <div className="m3-subcard rounded-xl p-3">
                  <div className="font-bold text-(--primary-text) dark:text-brand-300">
                    Register &amp; Cultural Nuance
                  </div>
                  <p className="text-studio-secondary mt-1 leading-relaxed">
                    {latestExpertNotes.register}
                  </p>
                </div>
                <div className="m3-subcard rounded-xl p-3">
                  <div className="font-bold text-emerald-600 dark:text-emerald-400">
                    Pronunciation Coaching
                  </div>
                  <p className="text-studio-secondary mt-1 leading-relaxed">
                    {latestExpertNotes.pronunciation}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-studio-muted rounded-xl bg-[var(--surface-2)] p-3.5 text-xs leading-relaxed">
                Speak or send your first turn to receive live grammar diagnostics, register tips, and F0 pronunciation analysis from the offline Gemma MoE specialists.
              </p>
            )}
          </div>

          {/* Pronunciation & Pitch Contour Assessment */}
          {lastReport && (
            <>
              <PronunciationFeedback report={lastReport} />
              <PitchCanvas
                referenceContour={lastReport.reference_contour}
                userContour={lastReport.user_contour}
                label="Last Turn F0 Pitch Comparison"
              />
            </>
          )}

          {/* Complete Stage Button when running inside LessonPlayer */}
          {onFinishLesson && (
            <button
              type="button"
              disabled={completing}
              onClick={() => onFinishLesson(chatTurns.length)}
              className="m3-btn-primary flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              <Crown className="h-4 w-4" />
              {completing ? "Saving Progress..." : "Complete Voice Roleplay & Claim XP"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
