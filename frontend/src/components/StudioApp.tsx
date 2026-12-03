"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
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

const ACCENT_MAP: Record<
  LanguageCode,
  { hex: string; softBg: string; gradient: string; badge: string; name: string; flagLabel: string }
> = {
  es: {
    hex: "#f59e0b",
    softBg: "rgba(245, 158, 11, 0.14)",
    gradient: "linear-gradient(135deg, #f59e0b 0%, #ea580c 100%)",
    badge: "bg-amber-500/15 text-amber-500 dark:text-amber-300",
    name: "Español",
    flagLabel: "ES",
  },
  ja: {
    hex: "#6366f1",
    softBg: "rgba(99, 102, 241, 0.15)",
    gradient: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)",
    badge: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300",
    name: "日本語",
    flagLabel: "JA",
  },
  zh: {
    hex: "#10b981",
    softBg: "rgba(16, 185, 129, 0.14)",
    gradient: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
    badge: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300",
    name: "中文",
    flagLabel: "ZH",
  },
  sw: {
    hex: "#f43f5e",
    softBg: "rgba(244, 63, 94, 0.14)",
    gradient: "linear-gradient(135deg, #f43f5e 0%, #e11d48 100%)",
    badge: "bg-rose-500/15 text-rose-600 dark:text-rose-300",
    name: "Kiswahili",
    flagLabel: "SW",
  },
  fr: {
    hex: "#0ea5e9",
    softBg: "rgba(14, 165, 233, 0.15)",
    gradient: "linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)",
    badge: "bg-sky-500/15 text-sky-600 dark:text-sky-300",
    name: "Français",
    flagLabel: "FR",
  },
};

const STAGE_LABELS: Record<string, { label: string; icon: React.ReactNode }> = {
  vocab_builder: { label: "Stage 1 · 3D Cards, Games & Quiz", icon: <BookOpen className="h-5 w-5" /> },
  phonetics_lab: { label: "Stage 2 · Phonetics & Tone Lab", icon: <Volume2 className="h-5 w-5" /> },
  guided_speaking: { label: "Stage 3 · Guided Speaking", icon: <Mic className="h-5 w-5" /> },
  voice_roleplay: { label: "Stage 4 · Boss Voice Roleplay", icon: <Crown className="h-5 w-5" /> },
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

  const [dueCards, setDueCards] = useState<FSRSCard[]>([]);
  const [flippedCardId, setFlippedCardId] = useState<string | null>(null);
  const [ledger, setLedger] = useState<Awaited<ReturnType<typeof api.getLedger>> | null>(null);
  const [models, setModels] = useState<ModelsPayload | null>(null);

  const [showNewProfile, setShowNewProfile] = useState(false);
  const [newProfileName, setNewProfileName] = useState("");
  const [placementModal, setPlacementModal] = useState<{
    questions: { id: string; level: CefrLevel; prompt: string; target_sample: string; options: string[] }[];
    answers: number[];
    result?: { recommended_level: CefrLevel; correct_count: number; total_questions: number; exam_badge: string };
  } | null>(null);

  const [backendError, setBackendError] = useState<string | null>(null);

  // Sync dark/light class onto <html> for full semantic token theming
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [darkMode]);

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
          : activeLang === "fr"
            ? "fr-FR"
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
          : "Cannot reach local iSpeak AI Engine on https://127.0.0.1:8000"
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
    const colors = ["#6366f1", "#10b981", "#f59e0b", "#f43f5e", "#06b6d4"];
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
    if (unit && boss) setActiveLesson({ unit, lesson: boss });
  };

  const launchNextIncomplete = () => {
    for (const u of units) {
      const next = u.lessons.find((l) => !l.completed);
      if (next) {
        setActiveLesson({ unit: u, lesson: next });
        return;
      }
    }
    if (units[0]?.lessons[0]) {
      setActiveLesson({ unit: units[0], lesson: units[0].lessons[0] });
    }
  };

  const currentLangMeta = overview?.[activeLang];
  const dailyGoalPct = activeProfile
    ? Math.min(100, Math.round(((activeProfile.today_xp || 0) / Math.max(activeProfile.daily_xp_goal || 100, 1)) * 100))
    : 0;

  const navItems: { id: NavTab; label: string; icon: React.ReactNode }[] = [
    { id: "path", label: "Learning Path", icon: <Layers className="h-[18px] w-[18px]" /> },
    { id: "tutor", label: "Live Voice Tutor", icon: <Mic className="h-[18px] w-[18px]" /> },
    { id: "review", label: "FSRS Review", icon: <RotateCcw className="h-[18px] w-[18px]" /> },
    { id: "ledger", label: "Mastery Ledger", icon: <History className="h-[18px] w-[18px]" /> },
    { id: "models", label: "Offline AI", icon: <Cpu className="h-[18px] w-[18px]" /> },
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden transition-colors duration-300">
      {/* Ambient Cultural Gradient Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-[440px] opacity-30 dark:opacity-25 transition-all duration-700"
        style={{
          background: `radial-gradient(ellipse 70% 55% at 50% -10%, ${accent.hex}, transparent 75%)`,
        }}
      />

      {/* Top Studio Header */}
      <header className="studio-glass sticky top-0 z-30 border-b">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          {/* Brand */}
          <div className="flex items-center gap-3.5">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-lg"
              style={{ background: accent.gradient }}
            >
              <Mic className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-studio-primary text-xl font-extrabold tracking-tight">iSpeak</h1>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                  100% Offline AI
                </span>
              </div>
              <p className="text-studio-muted hidden text-xs font-medium sm:block">
                Google Gemma MoE Voice Studio · A1 to C2 Mastery
              </p>
            </div>
          </div>

          {/* Language Switcher Pills */}
          <div className="studio-subcard flex flex-wrap items-center gap-1 rounded-2xl p-1.5">
            {(["es", "ja", "zh", "sw", "fr"] as LanguageCode[]).map((code) => {
              const isSelected = activeLang === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setActiveLang(code);
                    setActiveLesson(null);
                  }}
                  className={`min-h-[38px] rounded-xl px-3.5 py-1.5 text-sm font-semibold transition-all ${
                    isSelected
                      ? "text-white shadow-md"
                      : "text-studio-secondary hover:opacity-80"
                  }`}
                  style={isSelected ? { background: ACCENT_MAP[code].gradient } : undefined}
                >
                  {ACCENT_MAP[code].name}
                </button>
              );
            })}
          </div>

          {/* Profile, Streak & Theme Controls */}
          <div className="flex items-center gap-2.5">
            {activeProfile && (
              <>
                <div className="studio-subcard hidden items-center gap-3 rounded-2xl px-4 py-2 text-sm md:flex">
                  <span className="flex items-center gap-1.5 font-bold text-orange-500 dark:text-orange-400">
                    <Flame className="h-4 w-4" /> {activeProfile.current_streak}d
                  </span>
                  <span className="text-studio-muted opacity-40">|</span>
                  <span className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-300">
                    <Sparkles className="h-4 w-4" /> {langState?.total_xp || 0} XP
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <select
                    aria-label="Active Learner Profile"
                    value={activeProfile.id}
                    onChange={(e) => setActiveProfileId(e.target.value)}
                    className="studio-subcard text-studio-primary min-h-[40px] rounded-xl px-3 py-1.5 text-sm font-medium focus:outline-none"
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
                    className="studio-subcard text-studio-secondary flex h-10 w-10 items-center justify-center rounded-xl transition hover:opacity-80"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </>
            )}

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle dark and light theme"
              className="studio-subcard text-studio-primary flex h-10 w-10 items-center justify-center rounded-xl transition hover:opacity-80"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            </button>
          </div>
        </div>

        {/* Mobile Quick Navigation Strip */}
        {!activeLesson && (
          <div className="flex items-center gap-1.5 overflow-x-auto border-t border-slate-200/50 px-4 py-2 dark:border-slate-800/70 lg:hidden">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => (item.id === "tutor" ? launchDirectTutor() : setActiveTab(item.id))}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  activeTab === item.id
                    ? "text-white shadow"
                    : "studio-subcard text-studio-secondary"
                }`}
                style={activeTab === item.id ? { background: accent.gradient } : undefined}
              >
                {item.icon} {item.label}
              </button>
            ))}
          </div>
        )}
      </header>

      {backendError && (
        <div className="mx-auto mt-4 flex max-w-5xl items-center justify-between rounded-2xl border border-rose-500/40 bg-rose-500/10 px-5 py-3.5 text-sm font-medium text-rose-600 dark:text-rose-200">
          <span>Offline Local Engine Disconnected: {backendError}</span>
          <button
            type="button"
            onClick={() => void loadBootstrap()}
            className="rounded-xl bg-rose-500 px-3.5 py-1.5 text-xs font-semibold text-white"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Studio Grid */}
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-7 sm:px-6 lg:grid-cols-12">
        {/* Desktop Left Navigation Rail */}
        {!activeLesson && (
          <aside className="hidden space-y-5 lg:col-span-3 lg:block">
            <nav className="studio-card space-y-1.5 rounded-3xl p-3">
              {navItems.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => (item.id === "tutor" ? launchDirectTutor() : setActiveTab(item.id))}
                    className={`flex min-h-[48px] w-full items-center gap-3.5 rounded-2xl px-4 py-3 text-[15px] font-semibold transition-all ${
                      active
                        ? "text-white shadow-md"
                        : "text-studio-secondary hover:bg-slate-500/10"
                    }`}
                    style={active ? { background: accent.gradient } : undefined}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            {/* Dialect / Script Variant Card */}
            {currentLangMeta && (
              <div className="studio-card space-y-3.5 rounded-3xl p-5">
                <div className="text-studio-muted flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                  <Globe2 className="h-4 w-4" /> Dialect &amp; Script Variant
                </div>
                <div className="space-y-2">
                  {currentLangMeta.variants.map((v) => {
                    const selected = dialectVariant === v.code;
                    return (
                      <button
                        key={v.code}
                        type="button"
                        onClick={() => void handleSelectVariant(v.code)}
                        className={`w-full rounded-2xl border px-3.5 py-2.5 text-left text-sm font-medium transition ${
                          selected
                            ? "text-studio-primary font-semibold shadow-sm"
                            : "text-studio-secondary border-transparent hover:bg-slate-500/10"
                        }`}
                        style={
                          selected
                            ? { backgroundColor: accent.softBg, borderColor: `${accent.hex}66` }
                            : undefined
                        }
                      >
                        {v.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={openPlacement}
                  className="studio-subcard text-studio-primary w-full rounded-2xl py-2.5 text-sm font-semibold transition hover:opacity-85"
                >
                  Take CEFR Placement Check
                </button>
              </div>
            )}

            {/* Offline Engine Health Card */}
            {models && (
              <div className="studio-card space-y-2.5 rounded-3xl p-5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-studio-primary font-bold">Local AI Engine</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" /> Online
                  </span>
                </div>
                <div className="text-studio-secondary text-xs leading-relaxed">
                  {models.llama_server_online
                    ? "Google Gemma Q4 Live (localhost:8081)"
                    : "Progressive Offline MoE Active"}
                </div>
                <div className="text-studio-muted text-xs font-medium">
                  Offline weights ready: {models.ready_count} / {models.total_count}
                </div>
              </div>
            )}
          </aside>
        )}

        {/* Primary Workspace */}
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
              {/* Hero Daily Mastery Dashboard */}
              <section
                className="relative overflow-hidden rounded-3xl p-6 text-white shadow-2xl sm:p-7"
                style={{ background: accent.gradient }}
              >
                <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
                      <span>{currentLangMeta?.native_name || accent.name}</span>
                      <span>·</span>
                      <span>CEFR {selectedLevel}</span>
                      <span>·</span>
                      <span>{currentLangMeta?.exam_map?.[selectedLevel] || selectedLevel}</span>
                    </div>
                    <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                      Ready to speak {currentLangMeta?.name || "today"}?
                    </h2>
                    <p className="max-w-xl text-sm text-white/90 sm:text-[15px]">
                      Practice with Three.js 3D flashcards, interactive games, live F0 pitch coaching, and realistic offline voice roleplays.
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={launchNextIncomplete}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow-lg transition hover:scale-[1.02]"
                    >
                      Continue Lesson <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={launchDirectTutor}
                      className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-white/35 bg-black/20 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-black/30"
                    >
                      <Mic className="h-4 w-4" /> Live Voice Tutor
                    </button>
                  </div>
                </div>

                {/* Daily XP Goal Progress Bar */}
                {activeProfile && (
                  <div className="relative z-10 mt-6 rounded-2xl bg-black/20 p-3.5 backdrop-blur-sm">
                    <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-white/95">
                      <span>Daily Speaking &amp; Mastery Goal</span>
                      <span>
                        {activeProfile.today_xp || 0} / {activeProfile.daily_xp_goal} XP ({dailyGoalPct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/25">
                      <div
                        className="h-full rounded-full bg-white transition-all duration-500"
                        style={{ width: `${dailyGoalPct}%` }}
                      />
                    </div>
                  </div>
                )}
              </section>

              {/* 6-Tier CEFR Level Switcher */}
              <section className="studio-card rounded-3xl p-5 sm:p-6">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-studio-primary text-lg font-extrabold">
                      Proficiency Track (A1 Beginner → C2 Mastery)
                    </h3>
                    <p className="text-studio-muted text-sm">
                      Select any tier freely—completed lessons are automatically logged with checkmarks &amp; crowns.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {(currentLangMeta?.levels || []).map((lvl) => {
                    const active = lvl.cefr_level === selectedLevel;
                    return (
                      <button
                        key={lvl.cefr_level}
                        type="button"
                        onClick={() => void handleSelectLevel(lvl.cefr_level)}
                        className={`rounded-2xl border p-3.5 text-left transition-all ${
                          active
                            ? "border-transparent text-white shadow-lg scale-[1.02]"
                            : "studio-subcard text-studio-primary hover:scale-[1.01]"
                        }`}
                        style={active ? { background: accent.gradient } : undefined}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-extrabold">{lvl.cefr_level}</span>
                          <span className={`text-[11px] font-bold ${active ? "text-white/90" : "text-studio-muted"}`}>
                            {lvl.exam_badge}
                          </span>
                        </div>
                        <div className={`mt-1 truncate text-xs font-semibold ${active ? "text-white/95" : "text-studio-secondary"}`}>
                          {lvl.title}
                        </div>
                        <div className={`mt-2.5 h-1.5 w-full overflow-hidden rounded-full ${active ? "bg-black/25" : "bg-slate-500/20"}`}>
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${lvl.percent_complete}%`,
                              backgroundColor: active ? "#ffffff" : accent.hex,
                            }}
                          />
                        </div>
                        <div className={`mt-1.5 text-[11px] font-medium ${active ? "text-white/90" : "text-studio-muted"}`}>
                          {lvl.completed_lessons}/{lvl.total_lessons} done
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

              {/* Winding Curriculum Units */}
              {units.map((unit) => (
                <section key={unit.id} className="studio-card rounded-3xl p-6 sm:p-7">
                  <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-slate-200/70 pb-5 dark:border-slate-800">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                        <span className={`rounded-full px-3 py-1 ${accent.badge}`}>
                          Unit {unit.order} · {unit.cefr_level} · {unit.exam_badge}
                        </span>
                        <span className="text-studio-muted">{unit.domain}</span>
                      </div>
                      <h3 className="text-studio-primary text-xl font-extrabold sm:text-2xl">
                        {unit.title}
                      </h3>
                      <p className="text-studio-secondary max-w-2xl text-sm sm:text-[15px]">
                        {unit.description}
                      </p>
                    </div>
                    <div className="studio-subcard rounded-2xl px-4 py-2.5 text-right">
                      <div className="text-studio-muted text-xs font-medium">Completed</div>
                      <div className="text-studio-primary text-lg font-extrabold">
                        {unit.completed_lessons || 0} / {unit.total_lessons || unit.lessons.length}
                      </div>
                    </div>
                  </div>

                  {/* Winding Path Nodes */}
                  <div className="relative mx-auto flex max-w-2xl flex-col gap-4">
                    {unit.lessons.map((lesson, idx) => {
                      const offsetClass =
                        idx % 4 === 1
                          ? "sm:ml-10"
                          : idx % 4 === 2
                            ? "sm:ml-20"
                            : idx % 4 === 3
                              ? "sm:ml-8"
                              : "";
                      const st = STAGE_LABELS[lesson.stage_type];
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => setActiveLesson({ unit, lesson })}
                          className={`group flex min-h-[84px] items-center justify-between gap-4 rounded-2xl border p-4.5 text-left transition-all hover:-translate-y-0.5 hover:shadow-lg ${offsetClass} ${
                            lesson.completed
                              ? "border-emerald-500/45 bg-emerald-500/[0.07]"
                              : "studio-subcard hover:border-slate-400/50"
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div
                              className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl text-white shadow-md transition-transform group-hover:scale-105"
                              style={{
                                background: lesson.completed
                                  ? "linear-gradient(135deg, #10b981, #059669)"
                                  : accent.gradient,
                              }}
                            >
                              {lesson.completed ? (
                                <CheckCircle2 className="h-6 w-6" />
                              ) : (
                                st?.icon || <Play className="h-5 w-5" />
                              )}
                            </div>
                            <div className="space-y-0.5">
                              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wide">
                                <span className="text-studio-muted">{st?.label}</span>
                                {lesson.completed && (
                                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-300">
                                    Completed ✓
                                  </span>
                                )}
                              </div>
                              <div className="text-studio-primary text-base font-bold sm:text-[17px]">
                                {lesson.title}
                              </div>
                              <div className="text-studio-secondary text-sm">{lesson.subtitle}</div>
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-col items-end gap-1.5">
                            <div className="flex items-center gap-1">
                              {[1, 2, 3].map((c) => (
                                <Crown
                                  key={c}
                                  className={`h-4 w-4 ${
                                    (lesson.mastery_crowns || 0) >= c
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-slate-400/35 dark:text-slate-700"
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-studio-muted text-xs font-bold">
                              {lesson.best_score ? `Best ${lesson.best_score}%` : `+${lesson.xp_reward} XP`}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          ) : activeTab === "review" ? (
            /* FSRS 3D SPACED REPETITION HUB */
            <section className="studio-card rounded-3xl p-6 sm:p-7">
              <h2 className="text-studio-primary text-2xl font-extrabold">FSRS Spaced Repetition Hub</h2>
              <p className="text-studio-secondary mt-1 text-sm sm:text-[15px]">
                Vocabulary, grammar frames, and weak pronunciation tones scheduled automatically for long-term retention.
              </p>

              {dueCards.length === 0 ? (
                <div className="studio-subcard text-studio-muted mt-6 rounded-2xl border-dashed p-10 text-center text-base">
                  No cards due right now! Complete any lesson on the Learning Path to populate your FSRS review deck.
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
                          className={`preserve-3d relative min-h-[300px] w-full cursor-pointer transition-transform duration-500 ease-out ${
                            flipped ? "rotate-y-180" : ""
                          }`}
                        >
                          <div
                            className="backface-hidden studio-card absolute inset-0 flex flex-col justify-between rounded-3xl p-7 text-center"
                            style={{ borderColor: `${accent.hex}66` }}
                          >
                            <div className="text-xs font-bold uppercase tracking-wider" style={{ color: accent.hex }}>
                              {card.cefr_level} · {card.card_type.replace("_", " ")} ({dueCards.length} due)
                            </div>
                            <div className="text-studio-primary my-auto text-2xl font-extrabold sm:text-3xl">
                              {card.front_prompt}
                            </div>
                            <div className="text-studio-muted text-sm font-medium">
                              Tap 3D Card to Flip &amp; Reveal ↻
                            </div>
                          </div>

                          <div className="backface-hidden rotate-y-180 studio-card absolute inset-0 flex flex-col justify-between rounded-3xl border-emerald-500/45 p-7 text-center">
                            <div className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                              Target Script &amp; Pronunciation
                            </div>
                            <div className="my-auto space-y-2.5">
                              <div className="text-2xl font-extrabold text-emerald-500 dark:text-emerald-300 sm:text-3xl">
                                {card.target_script}
                              </div>
                              <div className="text-base font-semibold text-indigo-500 dark:text-indigo-300">
                                {card.phonetic_ruby}
                              </div>
                              {card.notes && <div className="text-studio-secondary text-sm">{card.notes}</div>}
                              <div className="flex justify-center gap-2 pt-2">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void speakOffline(card.target_script, dialectVariant, 1.0);
                                  }}
                                  className="studio-subcard text-studio-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold"
                                >
                                  <Volume2 className="h-4 w-4" /> 1.0x
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    void speakOffline(card.target_script, dialectVariant, 0.7);
                                  }}
                                  className="studio-subcard inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold text-amber-500"
                                >
                                  0.7x Slow
                                </button>
                              </div>
                            </div>
                            <div className="grid grid-cols-4 gap-2.5 pt-2">
                              {[
                                { r: 1, label: "Again", cls: "bg-rose-500/15 text-rose-500 dark:text-rose-300" },
                                { r: 2, label: "Hard", cls: "bg-amber-500/15 text-amber-600 dark:text-amber-300" },
                                { r: 3, label: "Good", cls: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300" },
                                { r: 4, label: "Easy", cls: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-300" },
                              ].map((btn) => (
                                <button
                                  key={btn.r}
                                  type="button"
                                  onClick={async (e) => {
                                    e.stopPropagation();
                                    await api.reviewFsrsCard(card.id, btn.r);
                                    setFlippedCardId(null);
                                    if (activeProfile) {
                                      setDueCards(await api.getFsrsDue(activeProfile.id, activeLang));
                                    }
                                  }}
                                  className={`min-h-[42px] rounded-xl py-2.5 text-sm font-bold ${btn.cls}`}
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
            </section>
          ) : activeTab === "ledger" ? (
            /* COMPLETED LESSONS & FLUENCY LEDGER */
            <div className="space-y-5">
              <div className="studio-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
                <div>
                  <h2 className="text-studio-primary text-2xl font-extrabold">Mastery &amp; Fluency Ledger</h2>
                  <p className="text-studio-secondary mt-1 text-sm">
                    Every earmarked lesson completion, mastery crown, and saved voice clip persisted locally in SQLite.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={api.backupUrl()}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-500"
                  >
                    <Download className="h-4 w-4" /> Export Offline ZIP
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
                      className="studio-subcard text-studio-secondary inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold"
                    >
                      <Trash2 className="h-4 w-4" /> Clean Clips ({ledger.clips_storage.total_mb} MB)
                    </button>
                  )}
                </div>
              </div>

              <div className="studio-card rounded-3xl p-6">
                <h3 className="text-studio-muted mb-4 text-xs font-bold uppercase tracking-wider">
                  Completed Lessons Log
                </h3>
                {!ledger || ledger.completions.length === 0 ? (
                  <p className="text-studio-secondary text-sm">No completed lessons logged yet for this language.</p>
                ) : (
                  <div className="space-y-2.5">
                    {ledger.completions.map((c) => (
                      <div
                        key={c.id}
                        className="studio-subcard flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                          <div>
                            <div className="text-studio-primary font-bold">
                              {c.lesson_id} · {c.cefr_level} ({c.stage_type.replace("_", " ")})
                            </div>
                            <div className="text-studio-muted text-xs">
                              {new Date(c.completed_at).toLocaleString()}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 font-bold">
                          <span className="text-emerald-500">Score {c.overall_score}%</span>
                          <span className="text-amber-500">+{c.xp_earned} XP</span>
                          <span className="text-amber-400">{"★".repeat(c.mastery_crowns)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {ledger && ledger.conversations.length > 0 && (
                <div className="studio-card space-y-3 rounded-3xl p-6">
                  <h3 className="text-studio-muted text-xs font-bold uppercase tracking-wider">
                    Saved Voice Roleplays &amp; Audio Replay
                  </h3>
                  {ledger.conversations.map((sess) => (
                    <div key={sess.id} className="studio-subcard space-y-2.5 rounded-2xl p-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-studio-primary font-bold">
                          {sess.cefr_level} · {sess.scenario_title}
                        </span>
                        <span className="font-bold text-emerald-500">
                          Avg Pronunciation: {sess.avg_pronunciation_score}%
                        </span>
                      </div>
                      <div className="space-y-2">
                        {sess.turns.map((t) => (
                          <div key={t.id} className="text-studio-secondary flex flex-wrap items-center justify-between gap-2 text-sm">
                            <span>
                              <strong className="text-studio-muted uppercase">{t.speaker}:</strong> {t.target_text}
                            </span>
                            {t.audio_clip_path && (
                              <audio controls src={api.clipUrl(t.audio_clip_path)} className="h-8 w-48" />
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
            <section className="studio-card rounded-3xl p-6 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-studio-primary text-2xl font-extrabold">Offline AI Model Manager</h2>
                  <p className="text-studio-secondary mt-1 text-sm">
                    Local weights directory: <code className="font-semibold text-indigo-500 dark:text-indigo-300">{models?.models_dir}</code>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void api.getModels().then(setModels)}
                  className="studio-subcard text-studio-primary inline-flex min-h-[42px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold"
                >
                  <RefreshCw className="h-4 w-4" /> Refresh Status
                </button>
              </div>

              <div className="mt-6 grid gap-3.5">
                {(models?.models || []).map((m) => (
                  <div
                    key={m.id}
                    className="studio-subcard flex flex-col gap-3 rounded-2xl p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <HardDrive className="h-5 w-5 text-indigo-500" />
                        <span className="text-studio-primary text-base font-bold">{m.name}</span>
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase ${
                            m.status === "ready"
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                              : m.status === "downloading"
                                ? "bg-amber-500/15 text-amber-600 dark:text-amber-300"
                                : "bg-slate-500/15 text-studio-muted"
                          }`}
                        >
                          {m.status}
                        </span>
                      </div>
                      <div className="text-studio-secondary text-sm">{m.role}</div>
                      <div className="text-studio-muted text-xs font-medium">
                        Disk: ~{m.size_mb} MB · Active RAM: ~{m.ram_mb} MB · {m.required_for}
                      </div>
                      {m.status === "downloading" && (
                        <div className="mt-2 h-2 w-64 overflow-hidden rounded-full bg-slate-500/20">
                          <div className="h-full bg-indigo-500 transition-all" style={{ width: `${m.progress_pct}%` }} />
                        </div>
                      )}
                      {m.error && <div className="text-xs font-medium text-rose-500">{m.error}</div>}
                    </div>

                    <button
                      type="button"
                      disabled={m.status === "ready" || m.status === "downloading"}
                      onClick={async () => {
                        await api.downloadModel(m.id);
                        setModels(await api.getModels());
                      }}
                      className={`min-h-[42px] shrink-0 rounded-xl px-5 py-2 text-sm font-bold transition ${
                        m.status === "ready"
                          ? "cursor-default bg-emerald-500/15 text-emerald-600 dark:text-emerald-300"
                          : "bg-indigo-600 text-white shadow hover:bg-indigo-500 disabled:opacity-50"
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
            </section>
          )}
        </main>
      </div>

      {/* New Profile Modal */}
      {showNewProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div className="studio-card w-full max-w-md space-y-4 rounded-3xl p-6">
            <div className="text-studio-primary flex items-center gap-2.5 text-xl font-bold">
              <UserCircle2 className="h-6 w-6 text-indigo-500" /> Create Learner Profile
            </div>
            <input
              value={newProfileName}
              onChange={(e) => setNewProfileName(e.target.value)}
              placeholder="e.g., Maria, Kenji, Amina..."
              className="studio-subcard text-studio-primary w-full rounded-xl px-4 py-3 text-base focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNewProfile(false)}
                className="text-studio-muted rounded-xl px-4 py-2 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleCreateProfile()}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white"
              >
                Create Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Placement Check Modal */}
      {placementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="studio-card max-h-[85vh] w-full max-w-xl space-y-4 overflow-y-auto rounded-3xl p-6">
            <div className="flex items-center justify-between">
              <h3 className="text-studio-primary flex items-center gap-2 text-xl font-extrabold">
                <Award className="h-6 w-6 text-amber-500" /> Quick CEFR Placement Check
              </h3>
              <button
                type="button"
                onClick={() => setPlacementModal(null)}
                className="text-studio-muted text-sm font-semibold hover:opacity-80"
              >
                Close
              </button>
            </div>

            {placementModal.result ? (
              <div className="space-y-4 py-5 text-center">
                <div className="text-studio-secondary text-base">
                  Score: {placementModal.result.correct_count} / {placementModal.result.total_questions}
                </div>
                <div className="text-3xl font-extrabold text-emerald-500">
                  Placed at {placementModal.result.recommended_level} ({placementModal.result.exam_badge})
                </div>
                <button
                  type="button"
                  onClick={() => setPlacementModal(null)}
                  className="rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white"
                >
                  Start {placementModal.result.recommended_level} Track
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {placementModal.questions.map((q, qi) => (
                  <div key={q.id} className="studio-subcard space-y-2.5 rounded-2xl p-4">
                    <div className="text-xs font-bold uppercase text-indigo-500">{q.level} Check</div>
                    <div className="text-studio-primary text-base font-bold">{q.prompt}</div>
                    <div className="grid gap-2 pt-1">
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
                          className={`rounded-xl border px-4 py-2.5 text-left text-sm font-medium transition ${
                            placementModal.answers[qi] === oi
                              ? "border-indigo-500 bg-indigo-500/15 text-studio-primary font-semibold"
                              : "studio-card text-studio-secondary"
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
                  className="w-full rounded-2xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg"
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
