"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Cpu,
  Crown,
  Download,
  Flame,
  Globe2,
  HardDrive,
  History,
  Layers,
  Mic,
  Moon,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Sun,
  Trash2,
  UserCircle2,
  Volume2,
} from "lucide-react";
import { api } from "@/lib/api";
import { speakOffline } from "@/lib/audio";
import type {
  CefrLevel,
  FSRSCard,
  LanguageCode,
  LanguageMeta,
  Lesson,
  ModelsPayload,
  Profile,
  Unit,
} from "@/lib/types";
import { LessonPlayer } from "./LessonPlayer";

type NavTab = "path" | "tutor" | "review" | "ledger" | "models";

const ACCENT_MAP: Record<LanguageCode, { hex: string; ring: string; badge: string; name: string }> = {
  es: { hex: "#f59e0b", ring: "ring-amber-500/40", badge: "bg-amber-500/15 text-amber-300", name: "Español" },
  ja: { hex: "#818cf8", ring: "ring-indigo-500/40", badge: "bg-indigo-500/15 text-indigo-300", name: "日本語" },
  zh: { hex: "#10b981", ring: "ring-emerald-500/40", badge: "bg-emerald-500/15 text-emerald-300", name: "中文" },
  sw: { hex: "#f43f5e", ring: "ring-rose-500/40", badge: "bg-rose-500/15 text-rose-300", name: "Kiswahili" },
};

const STAGE_LABELS: Record<string, { label: string; icon: React.ReactNode }> = {
  vocab_builder: { label: "Stage 1 · Vocab & Grammar", icon: <BookOpen className="h-4 w-4" /> },
  phonetics_lab: { label: "Stage 2 · Phonetics & Tone Lab", icon: <Volume2 className="h-4 w-4" /> },
  guided_speaking: { label: "Stage 3 · Guided Speaking", icon: <Mic className="h-4 w-4" /> },
  voice_roleplay: { label: "Stage 4 · Boss Voice Roleplay", icon: <Crown className="h-4 w-4" /> },
};

export function StudioApp() {
  const [darkMode, setDarkMode] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>("path");
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>("");
  const [activeLang, setActiveLang] = useState<LanguageCode>("es");
  const [overview, setOverview] = useState<Record<LanguageCode, LanguageMeta> | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [activeLesson, setActiveLesson] = useState<{ unit: Unit; lesson: Lesson } | null>(null);

  // Secondary tab data
  const [dueCards, setDueCards] = useState<FSRSCard[]>([]);
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const [ledger, setLedger] = useState<Awaited<ReturnType<typeof api.getLedger>> | null>(null);
  const [models, setModels] = useState<ModelsPayload | null>(null);

  // Modals
  const [showNewProfile, setShowNewProfile] = useState(false);
  const [newProfileName, setNewProfileName] = useState("");
  const [placementModal, setPlacementModal] = useState<{
    questions: { id: string; level: CefrLevel; prompt: string; target_sample: string; options: string[] }[];
    answers: number[];
    result?: { recommended_level: CefrLevel; correct_count: number; total_questions: number; exam_badge: string };
  } | null>(null);

  const [backendError, setBackendError] = useState<string | null>(null);

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) || profiles[0] || null,
    [profiles, activeProfileId]
  );

  const langState = activeProfile?.languages?.[activeLang];
  const selectedLevel: CefrLevel = langState?.selected_cefr_level || "A1";
  const dialectVariant: string =
    langState?.dialect_variant ||
    (activeLang === "es"
      ? "es-419"
      : activeLang === "ja"
        ? "ja-JP"
        : activeLang === "sw"
          ? "sw-KE"
          : "zh-Hans");
  const accent = ACCENT_MAP[activeLang];

  const loadBootstrap = useCallback(async () => {
    try {
      setBackendError(null);
      const profs = await api.listProfiles();
      setProfiles(profs);
      if (profs.length > 0 && !activeProfileId) {
        setActiveProfileId(profs[0].id);
      }
      const m = await api.getModels();
      setModels(m);
    } catch (err) {
      setBackendError(
        err instanceof Error
          ? err.message
          : "Cannot reach local iSpeak AI Engine on http://127.0.0.1:8000"
      );
    }
  }, [activeProfileId]);

  useEffect(() => {
    void loadBootstrap();
  }, [loadBootstrap]);

  const loadCurriculumAndStats = useCallback(async () => {
    if (!activeProfile) return;
    try {
      const [ov, uRes] = await Promise.all([
        api.getOverview(activeProfile.id, activeLang),
        api.getUnits(activeProfile.id, activeLang, selectedLevel, dialectVariant),
      ]);
      setOverview(ov.languages);
      setUnits(uRes.units);
    } catch {
      // handled gracefully
    }
  }, [activeProfile, activeLang, selectedLevel, dialectVariant]);

  useEffect(() => {
    void loadCurriculumAndStats();
  }, [loadCurriculumAndStats]);

  useEffect(() => {
    if (!activeProfile) return;
    if (activeTab === "review") {
      void api.getFsrsDue(activeProfile.id, activeLang).then(setDueCards);
    } else if (activeTab === "ledger") {
      void api.getLedger(activeProfile.id, activeLang).then(setLedger);
    } else if (activeTab === "models") {
      void api.getModels().then(setModels);
    }
  }, [activeTab, activeProfile, activeLang]);

  // Poll model download progress while on models tab
  useEffect(() => {
    if (activeTab !== "models") return;
    const id = setInterval(() => {
      void api.getModels().then(setModels);
    }, 2000);
    return () => clearInterval(id);
  }, [activeTab]);

  const handleSelectLevel = async (level: CefrLevel) => {
    if (!activeProfile) return;
    const updated = await api.updateLanguageState(activeProfile.id, activeLang, {
      selected_cefr_level: level,
    });
    setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleSelectVariant = async (variant: string) => {
    if (!activeProfile) return;
    const updated = await api.updateLanguageState(activeProfile.id, activeLang, {
      dialect_variant: variant,
    });
    setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleCreateProfile = async () => {
    if (!newProfileName.trim()) return;
    const colors = ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#06b6d4"];
    const prof = await api.createProfile(
      newProfileName.trim(),
      colors[profiles.length % colors.length]
    );
    setProfiles((prev) => [...prev, prof]);
    setActiveProfileId(prof.id);
    setNewProfileName("");
    setShowNewProfile(false);
  };

  const openPlacement = async () => {
    const res = await api.getPlacement(activeLang);
    setPlacementModal({
      questions: res.questions,
      answers: res.questions.map(() => -1),
    });
  };

  const submitPlacement = async () => {
    if (!placementModal || !activeProfile) return;
    const res = await api.submitPlacement(activeProfile.id, activeLang, placementModal.answers);
    setProfiles((prev) => prev.map((p) => (p.id === res.profile.id ? res.profile : p)));
    setPlacementModal((prev) => (prev ? { ...prev, result: res.result } : null));
  };

  const launchDirectTutor = () => {
    const unit = units[0];
    const boss = unit?.lessons.find((l) => l.stage_type === "voice_roleplay") || unit?.lessons[0];
    if (unit && boss) {
      setActiveLesson({ unit, lesson: boss });
    }
  };

  const currentLangMeta = overview?.[activeLang];

  return (
    <div
      className={
        darkMode
          ? "min-h-screen bg-[#070b14] text-slate-100"
          : "min-h-screen bg-slate-50 text-slate-900"
      }
    >
      {/* Top Studio Bar */}
      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-xl ${
          darkMode ? "border-slate-800/80 bg-[#070b14]/85" : "border-slate-200 bg-white/85"
        }`}
      >
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-2xl text-white shadow-lg"
              style={{ background: `linear-gradient(135deg, ${accent.hex}, #1e293b)` }}
            >
              <Mic className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-extrabold tracking-tight">iSpeak</h1>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                  100% Offline AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Google Gemma MoE Voice Studio · A1 to C2 Professional
              </p>
            </div>
          </div>

          {/* Language Switcher */}
          <div className="flex items-center gap-1.5 rounded-2xl border border-slate-800/80 bg-slate-900/70 p-1">
            {(["es", "ja", "zh", "sw"] as LanguageCode[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => {
                  setActiveLang(code);
                  setActiveLesson(null);
                }}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition ${
                  activeLang === code
                    ? "text-white shadow"
                    : "text-slate-400 hover:text-slate-200"
                }`}
                style={activeLang === code ? { backgroundColor: ACCENT_MAP[code].hex } : undefined}
              >
                {ACCENT_MAP[code].name}
              </button>
            ))}
          </div>

          {/* Right Profile & Gamification Bar */}
          <div className="flex items-center gap-3">
            {activeProfile && (
              <>
                <div className="hidden items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900/60 px-3.5 py-1.5 text-xs sm:flex">
                  <span className="flex items-center gap-1 font-bold text-orange-400">
                    <Flame className="h-4 w-4" /> {activeProfile.current_streak}d
                  </span>
                  <span className="text-slate-700">|</span>
                  <span className="flex items-center gap-1 font-bold text-amber-300">
                    <Sparkles className="h-3.5 w-3.5" /> {langState?.total_xp || 0} XP
                  </span>
                </div>

                {/* Profile Selector */}
                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="Active Learner Profile"
                    value={activeProfile.id}
                    onChange={(e) => setActiveProfileId(e.target.value)}
                    className="rounded-xl border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200"
                  >
                    {profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.display_name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setShowNewProfile(true)}
                    title="Add Local Learner Profile"
                    className="rounded-xl border border-slate-700 bg-slate-900 p-1.5 text-slate-300 hover:text-white"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle theme"
              className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-slate-300 hover:text-white"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {backendError && (
        <div className="mx-auto mt-4 max-w-5xl rounded-2xl border border-rose-500/40 bg-rose-950/50 px-5 py-3 text-sm text-rose-200 flex items-center justify-between">
          <span>Offline Local Engine Disconnected: {backendError}</span>
          <button
            type="button"
            onClick={() => void loadBootstrap()}
            className="rounded-xl bg-rose-500/20 px-3 py-1 text-xs font-semibold text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Workspace */}
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-6 lg:grid-cols-12">
        {/* Left Navigation Rail */}
        {!activeLesson && (
          <aside className="space-y-4 lg:col-span-3">
            <nav className="space-y-1.5 rounded-3xl border border-slate-800/80 bg-slate-900/60 p-3">
              {(
                [
                  { id: "path", label: "Learning Path", icon: <Layers className="h-4 w-4" /> },
                  { id: "tutor", label: "Live Voice Tutor", icon: <Mic className="h-4 w-4" /> },
                  { id: "review", label: "FSRS Review Hub", icon: <RotateCcw className="h-4 w-4" /> },
                  { id: "ledger", label: "Mastery Ledger", icon: <History className="h-4 w-4" /> },
                  { id: "models", label: "Offline AI Models", icon: <Cpu className="h-4 w-4" /> },
                ] as { id: NavTab; label: string; icon: React.ReactNode }[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === "tutor") {
                      launchDirectTutor();
                    } else {
                      setActiveTab(item.id);
                    }
                  }}
                  className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                    activeTab === item.id
                      ? "bg-slate-800 text-white shadow"
                      : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                  }`}
                >
                  <span style={activeTab === item.id ? { color: accent.hex } : undefined}>
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Variant & Script Selector Card */}
            {currentLangMeta && (
              <div className="rounded-3xl border border-slate-800/80 bg-slate-900/60 p-4 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Globe2 className="h-4 w-4" /> Regional & Script Variant
                </div>
                <div className="space-y-1.5">
                  {currentLangMeta.variants.map((v) => (
                    <button
                      key={v.code}
                      type="button"
                      onClick={() => void handleSelectVariant(v.code)}
                      className={`w-full rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                        dialectVariant === v.code
                          ? "bg-slate-800 text-white ring-1 " + accent.ring
                          : "text-slate-400 hover:bg-slate-800/40"
                      }`}
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={openPlacement}
                  className="w-full rounded-xl border border-slate-700 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-800"
                >
                  Take CEFR Placement Check
                </button>
              </div>
            )}

            {/* Offline Engine Status Mini-Card */}
            {models && (
              <div className="rounded-3xl border border-slate-800/80 bg-slate-900/60 p-4 text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-300">Local AI Engine</span>
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                </div>
                <div className="text-slate-400">
                  {models.llama_server_online
                    ? "Google Gemma Q4 Live (localhost:8081)"
                    : "Progressive Offline MoE Ready"}
                </div>
                <div className="text-slate-500">
                  Models provisioned: {models.ready_count} / {models.total_count}
                </div>
              </div>
            )}
          </aside>
        )}

        {/* Main Content Canvas */}
        <main className={activeLesson ? "lg:col-span-12" : "lg:col-span-9"}>
          {activeLesson && activeProfile ? (
            <LessonPlayer
              profileId={activeProfile.id}
              unit={activeLesson.unit}
              lesson={activeLesson.lesson}
              languageCode={activeLang}
              dialectVariant={dialectVariant}
              cefrLevel={selectedLevel}
              accentHex={accent.hex}
              onExit={() => setActiveLesson(null)}
              onCompleted={() => {
                void loadBootstrap();
                void loadCurriculumAndStats();
              }}
            />
          ) : activeTab === "path" ? (
            <div className="space-y-6">
              {/* 6-Tier CEFR Level Switcher */}
              <div className="rounded-3xl border border-slate-800/80 bg-slate-900/70 p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      {currentLangMeta?.name || "Language"} Proficiency Track
                    </h2>
                    <p className="text-xs text-slate-400">
                      Jump freely into any tier from A1 Beginner to C2 Mastery — every completed lesson is logged.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
                  {(currentLangMeta?.levels || []).map((lvl) => {
                    const active = lvl.cefr_level === selectedLevel;
                    return (
                      <button
                        key={lvl.cefr_level}
                        type="button"
                        onClick={() => void handleSelectLevel(lvl.cefr_level)}
                        className={`rounded-2xl border p-3 text-left transition ${
                          active
                            ? "border-transparent text-white shadow-lg"
                            : "border-slate-800 bg-slate-950/60 text-slate-300 hover:border-slate-700"
                        }`}
                        style={
                          active
                            ? { background: `linear-gradient(135deg, ${accent.hex}, #1e293b)` }
                            : undefined
                        }
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-base font-extrabold">{lvl.cefr_level}</span>
                          <span className="text-[10px] font-semibold opacity-80">{lvl.exam_badge}</span>
                        </div>
                        <div className="mt-1 truncate text-[11px] font-medium opacity-90">
                          {lvl.title}
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/30">
                          <div
                            className="h-full rounded-full bg-white/90"
                            style={{ width: `${lvl.percent_complete}%` }}
                          />
                        </div>
                        <div className="mt-1 text-[10px] opacity-80">
                          {lvl.completed_lessons}/{lvl.total_lessons} done
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Duolingo-Inspired Winding Unit Path */}
              {units.map((unit) => (
                <div
                  key={unit.id}
                  className="rounded-3xl border border-slate-800/80 bg-slate-900/70 p-6 shadow-xl"
                >
                  <div className="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-slate-800/80 pb-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className={`rounded-full px-2.5 py-0.5 font-semibold ${accent.badge}`}>
                          {unit.cefr_level} · {unit.exam_badge}
                        </span>
                        <span className="text-slate-400">{unit.domain}</span>
                      </div>
                      <h3 className="mt-1.5 text-xl font-bold text-white">{unit.title}</h3>
                      <p className="mt-1 text-xs text-slate-400">{unit.description}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-800/80 px-4 py-2 text-right">
                      <div className="text-[11px] text-slate-400">Unit Progress</div>
                      <div className="text-base font-bold text-white">
                        {unit.completed_lessons || 0} / {unit.total_lessons || unit.lessons.length}
                      </div>
                    </div>
                  </div>

                  {/* Winding Path Nodes */}
                  <div className="mx-auto flex max-w-2xl flex-col gap-4">
                    {unit.lessons.map((lesson, idx) => {
                      const offsetClass =
                        idx % 4 === 1
                          ? "sm:ml-14"
                          : idx % 4 === 2
                            ? "sm:ml-24"
                            : idx % 4 === 3
                              ? "sm:ml-10"
                              : "";
                      const st = STAGE_LABELS[lesson.stage_type];
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => setActiveLesson({ unit, lesson })}
                          className={`group flex items-center justify-between gap-4 rounded-2xl border p-4 text-left transition hover:-translate-y-0.5 ${offsetClass} ${
                            lesson.completed
                              ? "border-emerald-500/40 bg-emerald-950/20"
                              : "border-slate-800 bg-slate-950/70 hover:border-slate-600"
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div
                              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-md"
                              style={{
                                backgroundColor: lesson.completed ? "#10b981" : accent.hex,
                              }}
                            >
                              {lesson.completed ? (
                                <CheckCircle2 className="h-6 w-6" />
                              ) : (
                                st?.icon || <Play className="h-5 w-5" />
                              )}
                            </div>
                            <div>
                              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                                <span>{st?.label}</span>
                                {lesson.completed && (
                                  <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-300">
                                    Completed ✓
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 text-base font-bold text-white group-hover:text-indigo-200">
                                {lesson.title}
                              </div>
                              <div className="text-xs text-slate-400">{lesson.subtitle}</div>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <div className="flex items-center gap-0.5">
                              {[1, 2, 3].map((c) => (
                                <Crown
                                  key={c}
                                  className={`h-4 w-4 ${
                                    (lesson.mastery_crowns || 0) >= c
                                      ? "text-amber-400 fill-amber-400"
                                      : "text-slate-700"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-xs font-semibold text-slate-400">
                              {lesson.best_score ? `Best ${lesson.best_score}%` : `+${lesson.xp_reward} XP`}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          ) : activeTab === "review" ? (
            /* FSRS SPACED REPETITION HUB */
            <div className="space-y-4">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6">
                <h2 className="text-xl font-bold text-white">FSRS Spaced Repetition Hub</h2>
                <p className="mt-1 text-xs text-slate-400">
                  Vocabulary, grammar frames, and weak pronunciation tones automatically scheduled for peak retention.
                </p>

                {dueCards.length === 0 ? (
                  <div className="mt-6 rounded-2xl border border-dashed border-slate-700 p-8 text-center text-sm text-slate-400">
                    No cards due right now! Complete any lesson on the Learning Path to populate your FSRS deck.
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    {dueCards.slice(0, 1).map((card) => {
                      const flipped = flippedCardId === card.id;
                      return (
                        <div key={card.id} className="perspective-1200 mx-auto max-w-2xl">
                          <div
                            role="button"
                            tabIndex={0}
                            onClick={() => setFlippedCardId(flipped ? null : card.id)}
                            onKeyDown={(e) => {
                              if (e.key === " " || e.key === "Enter") {
                                e.preventDefault();
                                setFlippedCardId(flipped ? null : card.id);
                              }
                            }}
                            className={`preserve-3d relative min-h-[280px] w-full cursor-pointer transition-transform duration-500 ease-out ${
                              flipped ? "rotate-y-180" : ""
                            }`}
                          >
                            {/* 3D Front */}
                            <div
                              className="backface-hidden absolute inset-0 flex flex-col justify-between rounded-3xl border bg-gradient-to-br from-slate-900 to-slate-950 p-6 text-center shadow-2xl"
                              style={{ borderColor: `${accent.hex}55` }}
                            >
                              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
                                {card.cefr_level} · {card.card_type.replace("_", " ")} ({dueCards.length} due)
                              </div>
                              <div className="my-auto text-2xl font-bold text-white">{card.front_prompt}</div>
                              <div className="text-xs text-slate-400">Tap 3D Card to Flip &amp; Reveal ↻</div>
                            </div>

                            {/* 3D Back */}
                            <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between rounded-3xl border border-emerald-500/40 bg-gradient-to-br from-slate-900 via-[#0b1622] to-slate-950 p-6 text-center shadow-2xl">
                              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                                Target Script &amp; Pronunciation
                              </div>
                              <div className="my-auto space-y-2">
                                <div className="text-2xl font-bold text-emerald-300">
                                  {card.target_script}
                                </div>
                                <div className="text-sm text-indigo-300">{card.phonetic_ruby}</div>
                                {card.notes && <div className="text-xs text-slate-400">{card.notes}</div>}
                                <div className="flex justify-center gap-2 pt-2">
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      void speakOffline(card.target_script, dialectVariant, 1.0);
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-white"
                                  >
                                    <Volume2 className="h-3.5 w-3.5" /> 1.0x
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      void speakOffline(card.target_script, dialectVariant, 0.7);
                                    }}
                                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-amber-300"
                                  >
                                    0.7x Slow
                                  </button>
                                </div>
                              </div>
                              <div className="grid grid-cols-4 gap-2 pt-2">
                                {[
                                  { r: 1, label: "Again", cls: "bg-rose-500/20 text-rose-300" },
                                  { r: 2, label: "Hard", cls: "bg-amber-500/20 text-amber-300" },
                                  { r: 3, label: "Good", cls: "bg-emerald-500/20 text-emerald-300" },
                                  { r: 4, label: "Easy", cls: "bg-indigo-500/20 text-indigo-300" },
                                ].map((btn) => (
                                  <button
                                    key={btn.r}
                                    type="button"
                                    onClick={async (e) => {
                                      e.stopPropagation();
                                      await api.reviewFsrsCard(card.id, btn.r);
                                      setFlippedCardId(null);
                                      if (activeProfile) {
                                        const next = await api.getFsrsDue(activeProfile.id, activeLang);
                                        setDueCards(next);
                                      }
                                    }}
                                    className={`rounded-xl py-2.5 text-xs font-bold ${btn.cls}`}
                                  >
                                    {btn.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : activeTab === "ledger" ? (
            /* COMPLETED LESSONS & VOICE REPLAY LEDGER */
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border border-slate-800 bg-slate-900/75 p-5">
                <div>
                  <h2 className="text-xl font-bold text-white">Completed Lessons & Fluency Ledger</h2>
                  <p className="text-xs text-slate-400">
                    Every completed lesson, crown tier, and saved voice clip stored locally in SQLite.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={api.backupUrl()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-500/20 px-3.5 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-500/30"
                  >
                    <Download className="h-4 w-4" /> Export Offline ZIP Backup
                  </a>
                  {ledger && (
                    <button
                      type="button"
                      onClick={async () => {
                        await api.clearClips();
                        if (activeProfile) {
                          setLedger(await api.getLedger(activeProfile.id, activeLang));
                        }
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-800"
                    >
                      <Trash2 className="h-3.5 w-3.5" /> Clean Clips ({ledger.clips_storage.total_mb} MB)
                    </button>
                  )}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-800 bg-slate-900/75 p-5">
                <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-400">
                  Earmarked Lesson Completions
                </h3>
                {!ledger || ledger.completions.length === 0 ? (
                  <p className="text-sm text-slate-400">No completed lessons logged yet for this language.</p>
                ) : (
                  <div className="space-y-2">
                    {ledger.completions.map((c) => (
                      <div
                        key={c.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 px-4 py-3 text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                          <div>
                            <div className="font-semibold text-white">
                              {c.lesson_id} ({c.cefr_level} · {c.stage_type.replace("_", " ")})
                            </div>
                            <div className="text-slate-400">
                              {new Date(c.completed_at).toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-semibold text-emerald-300">Score {c.overall_score}%</span>
                          <span className="font-semibold text-amber-300">+{c.xp_earned} XP</span>
                          <span className="text-amber-400">{"★".repeat(c.mastery_crowns)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {ledger && ledger.conversations.length > 0 && (
                <div className="rounded-3xl border border-slate-800 bg-slate-900/75 p-5 space-y-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">
                    Saved Voice Roleplay Sessions & Audio Clips
                  </h3>
                  {ledger.conversations.map((sess) => (
                    <div key={sess.id} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white">
                          {sess.cefr_level} · {sess.scenario_title}
                        </span>
                        <span className="text-emerald-300">
                          Avg Pronunciation: {sess.avg_pronunciation_score}%
                        </span>
                      </div>
                      <div className="space-y-1.5">
                        {sess.turns.map((t) => (
                          <div key={t.id} className="flex items-center justify-between gap-2 text-xs text-slate-300">
                            <span>
                              <strong className="uppercase text-slate-500">{t.speaker}:</strong>{" "}
                              {t.target_text}
                            </span>
                            {t.audio_clip_path && (
                              <audio controls src={api.clipUrl(t.audio_clip_path)} className="h-7 w-44" />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* BUILT-IN OFFLINE MODEL MANAGER */
            <div className="space-y-4">
              <div className="rounded-3xl border border-slate-800 bg-slate-900/75 p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold text-white">Offline AI Model Manager</h2>
                    <p className="mt-1 text-xs text-slate-400">
                      Local weights directory: <code className="text-indigo-300">{models?.models_dir}</code>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void api.getModels().then(setModels)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Refresh Status
                  </button>
                </div>

                <div className="mt-5 grid gap-3">
                  {(models?.models || []).map((m) => (
                    <div
                      key={m.id}
                      className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <HardDrive className="h-4 w-4 text-indigo-400" />
                          <span className="font-bold text-white text-sm">{m.name}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                              m.status === "ready"
                                ? "bg-emerald-500/20 text-emerald-300"
                                : m.status === "downloading"
                                  ? "bg-amber-500/20 text-amber-300"
                                  : "bg-slate-800 text-slate-400"
                            }`}
                          >
                            {m.status}
                          </span>
                        </div>
                        <div className="text-xs text-slate-300">{m.role}</div>
                        <div className="text-[11px] text-slate-500">
                          Disk: ~{m.size_mb} MB · Active RAM: ~{m.ram_mb} MB · {m.required_for}
                        </div>
                        {m.status === "downloading" && (
                          <div className="mt-2 h-2 w-64 overflow-hidden rounded-full bg-slate-800">
                            <div
                              className="h-full bg-indigo-500 transition-all"
                              style={{ width: `${m.progress_pct}%` }}
                            />
                          </div>
                        )}
                        {m.error && <div className="text-xs text-rose-400">{m.error}</div>}
                      </div>

                      <button
                        type="button"
                        disabled={m.status === "ready" || m.status === "downloading"}
                        onClick={async () => {
                          await api.downloadModel(m.id);
                          setModels(await api.getModels());
                        }}
                        className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                          m.status === "ready"
                            ? "bg-emerald-500/15 text-emerald-300 cursor-default"
                            : "bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-50"
                        }`}
                      >
                        {m.status === "ready"
                          ? "Offline Ready ✓"
                          : m.status === "downloading"
                            ? `${m.progress_pct}%...`
                            : "Download to D:"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* New Profile Modal */}
      {showNewProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-3xl border border-slate-700 bg-slate-900 p-6 space-y-4">
            <div className="flex items-center gap-2 text-lg font-bold text-white">
              <UserCircle2 className="h-5 w-5 text-indigo-400" /> Create Local Learner Profile
            </div>
            <input
              value={newProfileName}
              onChange={(e) => setNewProfileName(e.target.value)}
              placeholder="e.g., Maria, Kenji, Executive Prep..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewProfile(false)}
                className="rounded-xl px-4 py-2 text-xs text-slate-400"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleCreateProfile()}
                className="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white"
              >
                Create Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Placement Check Modal */}
      {placementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-3xl border border-slate-700 bg-slate-900 p-6 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-white">
                <Award className="h-5 w-5 text-amber-400" /> Quick CEFR Placement Check
              </h3>
              <button
                type="button"
                onClick={() => setPlacementModal(null)}
                className="text-xs text-slate-400 hover:text-white"
              >
                Close
              </button>
            </div>

            {placementModal.result ? (
              <div className="space-y-4 text-center py-4">
                <div className="text-sm text-slate-300">
                  Score: {placementModal.result.correct_count} / {placementModal.result.total_questions}
                </div>
                <div className="text-3xl font-extrabold text-emerald-400">
                  Placed at {placementModal.result.recommended_level} ({placementModal.result.exam_badge})
                </div>
                <button
                  type="button"
                  onClick={() => setPlacementModal(null)}
                  className="rounded-2xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white"
                >
                  Start {placementModal.result.recommended_level} Track
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {placementModal.questions.map((q, qi) => (
                  <div key={q.id} className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 space-y-2">
                    <div className="text-xs font-semibold text-indigo-300">{q.level} Check</div>
                    <div className="text-sm font-semibold text-white">{q.prompt}</div>
                    <div className="grid gap-1.5 pt-1">
                      {q.options.map((opt, oi) => (
                        <button
                          key={oi}
                          type="button"
                          onClick={() =>
                            setPlacementModal((prev) => {
                              if (!prev) return null;
                              const next = [...prev.answers];
                              next[qi] = oi;
                              return { ...prev, answers: next };
                            })
                          }
                          className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                            placementModal.answers[qi] === oi
                              ? "border-indigo-400 bg-indigo-500/20 text-white"
                              : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700"
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => void submitPlacement()}
                  className="w-full rounded-2xl bg-indigo-600 py-3 text-sm font-semibold text-white"
                >
                  Calculate Recommended CEFR Level
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
