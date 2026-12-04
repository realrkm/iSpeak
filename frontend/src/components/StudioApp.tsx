"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Award, Flame, Globe2, Mic, Star, UserPlus, Volume2, X } from "lucide-react";
import { api } from "@/lib/api";
import { speakOffline, startVoiceCapture, type VoiceCaptureHandle } from "@/lib/audio";
import {
  getGreetingByHour,
  LANGUAGE_THEMES,
  WorldMapWatermark,
} from "@/lib/brand";
import type {
  CefrLevel,
  FSRSCard,
  LanguageCode,
  LanguageMeta,
  Lesson,
  LexiconProgress,
  ModelsPayload,
  Profile,
  Unit,
} from "@/lib/types";
import { LessonPlayer } from "./LessonPlayer";
import { GradedStories } from "./GradedStories";
import { AssessmentCenter } from "./AssessmentCenter";
import { DailyStudyCoach } from "./DailyStudyCoach";
import { LanguageReference } from "./LanguageReference";
import {
  AppShell,
  DailyGoalCard,
  FlashcardComponent,
  LearningPathCard,
  LearningProgressCard,
  MasteryLedgerView,
  type NavTab,
  OfflineModelsView,
  LoginView,
  SettingsView,
  ProfileView,
  StatisticsCard,
  VoiceInteractionPanel,
} from "./ui";
import type { ThemeMode } from "./ui/SettingsView";
import type { WeeklyDayPoint } from "./ui/LearningPathCard";

const AVATAR_SWATCHES = ["#4338CA", "#7C3AED", "#16A34A", "#F59E0B", "#E11D48", "#0EA5E9"];

function cleanLearnerName(raw?: string): string {
  if (!raw) return "Learner";
  return raw.replace(/\s*\(Default\)\s*/i, "").trim() || raw;
}

function toLocalDateKey(d: Date): string {
  const yr = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${yr}-${mo}-${day}`;
}

export function StudioApp() {
  const [themeMode, setThemeMode] = useState<ThemeMode>("system");
  const [systemDarkMode, setSystemDarkMode] = useState(false);
  const [themeReady, setThemeReady] = useState(false);
  const [greeting, setGreeting] = useState("Good morning");
  const [clientNow, setClientNow] = useState<Date | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>("path");
  const [signedIn, setSignedIn] = useState(false);
  const rememberedSession = useRef(true);

  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>("");
  const [activeLang, setActiveLang] = useState<LanguageCode>("es");
  const [overview, setOverview] = useState<Record<LanguageCode, LanguageMeta> | null>(null);
  const [units, setUnits] = useState<Unit[]>([]);
  const [activeLesson, setActiveLesson] = useState<{ unit: Unit; lesson: Lesson } | null>(null);

  const [dueCards, setDueCards] = useState<FSRSCard[]>([]);
  const [lexiconProgress, setLexiconProgress] = useState<LexiconProgress | null>(null);
  const [ledger, setLedger] = useState<Awaited<ReturnType<typeof api.getLedger>> | null>(null);
  const [allLedger, setAllLedger] = useState<Awaited<ReturnType<typeof api.getLedger>> | null>(null);
  const [models, setModels] = useState<ModelsPayload | null>(null);
  const [loadingCurriculum, setLoadingCurriculum] = useState(true);

  const [showNewProfile, setShowNewProfile] = useState(false);
  const [newProfileName, setNewProfileName] = useState("");
  const [newProfileColor, setNewProfileColor] = useState(AVATAR_SWATCHES[0]);
  const [newProfileGoal, setNewProfileGoal] = useState(100);

  const [placementModal, setPlacementModal] = useState<{
    questions: {
      id: string;
      level: CefrLevel;
      prompt: string;
      target_sample: string;
      audio_text?: string | null;
      options: string[];
    }[];
    answers: number[];
    speaking_prompt: { prompt: string; translation: string; expected_target: string } | null;
    result?: {
      recommended_level: CefrLevel;
      correct_count: number;
      total_questions: number;
      exam_badge: string;
      spoken_score: number;
    };
  } | null>(null);

  const [placementSpeech, setPlacementSpeech] = useState<{
    transcript: string;
    score: number | null;
    recording: boolean;
  }>({ transcript: "", score: null, recording: false });
  const placementCapture = useRef<VoiceCaptureHandle | null>(null);

  const [backendError, setBackendError] = useState<string | null>(null);

  const darkMode = themeMode === "dark" || (themeMode === "system" && systemDarkMode);

  // Hydrate saved theme & local greeting asynchronously after mount
  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setClientNow(new Date());
      setGreeting(getGreetingByHour());
      try {
        const saved = window.localStorage.getItem("ispeak_theme");
        if (saved === "dark" || saved === "light" || saved === "system") setThemeMode(saved);
        const systemPrefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        setSystemDarkMode(systemPrefersDark);
        const localProfileId = window.localStorage.getItem("ispeak_profile_id");
        const sessionProfileId = window.sessionStorage.getItem("ispeak_profile_id");
        const savedProfileId = localProfileId || sessionProfileId;
        rememberedSession.current = Boolean(localProfileId);
        if (savedProfileId) setActiveProfileId(savedProfileId);
        setSignedIn(Boolean(savedProfileId) || window.localStorage.getItem("ispeak_session") === "active");
      } catch {
        setSignedIn(false);
      }
      setThemeReady(true);
    });
    return () => window.cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemTheme = (event: MediaQueryListEvent) => setSystemDarkMode(event.matches);
    media.addEventListener("change", updateSystemTheme);
    return () => media.removeEventListener("change", updateSystemTheme);
  }, []);

  // Sync dark/light class onto <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add("dark");
    else root.classList.remove("dark");
  }, [darkMode]);

  useEffect(() => {
    if (!themeReady) return;
    window.localStorage.setItem("ispeak_theme", themeMode);
  }, [themeMode, themeReady]);

  const saveLocalSession = useCallback((profileId: string, rememberMe: boolean) => {
    rememberedSession.current = rememberMe;
    window.localStorage.removeItem("ispeak_profile_id");
    window.sessionStorage.removeItem("ispeak_profile_id");
    window.localStorage.removeItem("ispeak_session");
    window.sessionStorage.removeItem("ispeak_session");
    const storage = rememberMe ? window.localStorage : window.sessionStorage;
    storage.setItem("ispeak_profile_id", profileId);
    storage.setItem("ispeak_session", "active");
  }, []);

  const signOut = useCallback(() => {
    window.localStorage.removeItem("ispeak_profile_id");
    window.sessionStorage.removeItem("ispeak_profile_id");
    window.localStorage.removeItem("ispeak_session");
    window.sessionStorage.removeItem("ispeak_session");
    setActiveLesson(null);
    setActiveTab("path");
    setSignedIn(false);
  }, []);

  const acceptAuthenticatedProfile = useCallback((profile: Profile, rememberMe: boolean) => {
    setProfiles((previous) => {
      const exists = previous.some((item) => item.id === profile.id);
      return exists
        ? previous.map((item) => (item.id === profile.id ? profile : item))
        : [...previous, profile];
    });
    setActiveProfileId(profile.id);
    saveLocalSession(profile.id, rememberMe);
    setSignedIn(true);
  }, [saveLocalSession]);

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

  const loadBootstrap = useCallback(async () => {
    try {
      const [profs, m] = await Promise.all([api.listProfiles(), api.getModels()]);
      setBackendError(null);
      setProfiles(profs);
      if (profs.length > 0 && !activeProfileId) {
        setActiveProfileId(profs[0].id);
      }
      setModels(m);
    } catch (err) {
      setBackendError(
        err instanceof Error
          ? err.message
          : "Cannot reach local iSpeak AI Engine on https://127.0.0.1:8000"
      );
    } finally {
      setLoadingCurriculum(false);
    }
  }, [activeProfileId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadBootstrap();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadBootstrap]);

  const loadCurriculumAndStats = useCallback(async () => {
    if (!activeProfile) return;
    try {
      const [ov, uRes, dueRes, langLedgerRes, globalLedgerRes, lexiconRes] = await Promise.all([
        api.getOverview(activeProfile.id, activeLang),
        api.getUnits(activeProfile.id, activeLang, selectedLevel, dialectVariant),
        api.getFsrsDue(activeProfile.id, activeLang),
        api.getLedger(activeProfile.id, activeLang),
        api.getLedger(activeProfile.id),
        api.getLexicon(activeProfile.id, activeLang),
      ]);
      setOverview(ov.languages);
      setUnits(uRes.units);
      setDueCards(dueRes);
      setLexiconProgress(lexiconRes);
      setLedger(langLedgerRes);
      setAllLedger(globalLedgerRes);
      setBackendError(null);
    } catch (err) {
      setBackendError(
        err instanceof Error ? err.message : "Unable to load local learning progress."
      );
    } finally {
      setLoadingCurriculum(false);
    }
  }, [activeProfile, activeLang, selectedLevel, dialectVariant]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCurriculumAndStats();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadCurriculumAndStats]);

  // Poll model download progress while viewing Offline AI tab
  useEffect(() => {
    if (activeTab !== "models") return;
    const id = setInterval(() => {
      void api.getModels().then(setModels).catch(() => {});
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
    const prof = await api.createProfile(
      newProfileName.trim(),
      newProfileColor,
      newProfileGoal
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
      speaking_prompt: res.speaking_prompt,
    });
    setPlacementSpeech({ transcript: "", score: null, recording: false });
  };

  const submitPlacement = async () => {
    if (!placementModal || !activeProfile) return;
    const res = await api.submitPlacement(
      activeProfile.id,
      activeLang,
      placementModal.answers,
      placementSpeech.score ?? 0
    );
    setProfiles((prev) => prev.map((p) => (p.id === res.profile.id ? res.profile : p)));
    setPlacementModal((prev) =>
      prev
        ? { ...prev, result: { ...res.result, spoken_score: placementSpeech.score ?? 0 } }
        : null
    );
  };

  const recordPlacementSpeech = async () => {
    if (!placementModal?.speaking_prompt) return;
    if (placementCapture.current) {
      const capture = placementCapture.current;
      placementCapture.current = null;
      setPlacementSpeech((current) => ({ ...current, recording: false }));
      const result = await capture.stop();
      if (!result.transcript.trim()) {
        setPlacementSpeech((current) => ({
          ...current,
          transcript: "",
          score: null,
        }));
        return;
      }
      try {
        const report = await api.evaluateSpeech({
          language_code: activeLang,
          expected_text: placementModal.speaking_prompt.expected_target,
          spoken_text: result.transcript,
          audio_wav_base64: result.wavBase64,
        });
        setPlacementSpeech({
          transcript: result.transcript,
          score: report.overall_score,
          recording: false,
        });
      } catch (reason) {
        setBackendError(reason instanceof Error ? reason.message : "Speech evaluation failed.");
      }
      return;
    }

    try {
      const capture = await startVoiceCapture({
        languageCode: dialectVariant || activeLang,
        vadEnabled: false,
        onTranscriptionError: (reason) =>
          setBackendError(`Offline transcription unavailable: ${reason.message}`),
      });
      placementCapture.current = capture;
      setPlacementSpeech((current) => ({ ...current, recording: true, score: null }));
    } catch (reason) {
      setBackendError(reason instanceof Error ? reason.message : "Microphone could not be started.");
    }
  };

  const closePlacement = () => {
    void placementCapture.current?.stop();
    placementCapture.current = null;
    setPlacementModal(null);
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
  const activeLevelSummary = currentLangMeta?.levels?.find((l) => l.cefr_level === selectedLevel);
  const dialectLabel = currentLangMeta?.variants?.find((v) => v.code === dialectVariant)?.label;

  // Compute Weekly Activity (Mon..Sun) & Today's Minutes from real SQLite completions
  const { weeklyActivity, todayMinutes } = useMemo(() => {
    const labels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    if (!clientNow) {
      return {
        weeklyActivity: labels.map((dayLabel) => ({
          dayLabel,
          minutes: 0,
          xp: 0,
          isToday: false,
        })),
        todayMinutes: 0,
      };
    }

    const completions = allLedger?.completions || [];
    const now = clientNow;
    const todayKey = toLocalDateKey(now);

    // Determine Monday of current week
    const dayOfWeek = now.getDay(); // 0=Sun..6=Sat
    const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const monday = new Date(now);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(now.getDate() + diffToMon);

    const points: WeeklyDayPoint[] = labels.map((label, idx) => {
      const d = new Date(monday);
      d.setDate(monday.getDate() + idx);
      const key = toLocalDateKey(d);

      let secSum = 0;
      let xpSum = 0;
      completions.forEach((c) => {
        const cDate = new Date(c.completed_at);
        const cKey = Number.isNaN(cDate.getTime())
          ? c.completed_at.slice(0, 10)
          : toLocalDateKey(cDate);
        if (cKey === key) {
          secSum += c.duration_seconds || 120;
          xpSum += c.xp_earned || 0;
        }
      });

      const mins = secSum > 0 ? Math.max(1, Math.round(secSum / 60)) : 0;
      return {
        dayLabel: label,
        minutes: mins,
        xp: xpSum,
        isToday: key === todayKey,
      };
    });

    const todayPt = points.find((p) => p.isToday);
    return {
      weeklyActivity: points,
      todayMinutes: todayPt?.minutes ?? 0,
    };
  }, [allLedger, clientNow]);

  const goalMinutes = Math.max(10, Math.round((activeProfile?.daily_xp_goal || 100) * 0.3));

  const activeLexiconProgress =
    lexiconProgress &&
    lexiconProgress.profile_id === activeProfile?.id &&
    lexiconProgress.language_code === activeLang
      ? lexiconProgress.levels.find((level) => level.cefr_level === selectedLevel)
      : undefined;
  const wordsMastered =
    lexiconProgress &&
    lexiconProgress.profile_id === activeProfile?.id &&
    lexiconProgress.language_code === activeLang
      ? lexiconProgress.levels.reduce((total, level) => total + level.mastered_entries, 0)
      : 0;

  const fallbackCompleted = units.reduce((acc, u) => acc + (u.completed_lessons || 0), 0);
  const fallbackTotal = Math.max(
    units.reduce((acc, u) => acc + (u.total_lessons || u.lessons.length), 0),
    4
  );

  const totalLangXp = langState?.total_xp || 0;

  if (!signedIn) {
    return (
      <LoginView
        profiles={profiles}
        onSelectProfile={(profileId, rememberMe) => {
          setActiveProfileId(profileId);
          saveLocalSession(profileId, rememberMe);
          setSignedIn(true);
        }}
        onAuthenticated={acceptAuthenticatedProfile}
      />
    );
  }

  return (
    <>
      <AppShell
        activeTab={activeTab}
        activeLang={activeLang}
        dialectVariant={dialectVariant}
        currentLangMeta={currentLangMeta}
        profiles={profiles}
        activeProfile={activeProfile}
        totalXp={totalLangXp}
        dueCardsCount={dueCards.length}
        models={models}
        backendError={backendError}
        darkMode={darkMode}
        isLessonActive={Boolean(activeLesson)}
        onToggleDarkMode={() => setThemeMode(darkMode ? "light" : "dark")}
        onSelectTab={(tab) => {
          setActiveLesson(null);
          setActiveTab(tab);
        }}
        onSelectLanguage={(code) => {
          setActiveLang(code);
          setActiveLesson(null);
        }}
        onSelectVariant={(variant) => void handleSelectVariant(variant)}
        onSelectProfile={(pid) => {
          setActiveProfileId(pid);
          saveLocalSession(pid, rememberedSession.current);
          setActiveLesson(null);
        }}
        onCreateNewProfile={() => setShowNewProfile(true)}
        onOpenPlacement={() => void openPlacement()}
        onOpenSettings={() => setActiveTab("settings")}
        onOpenProfile={() => setActiveTab("profile")}
        onSignOut={signOut}
        onRetryBackend={() => void loadBootstrap()}
        onResetToDashboard={() => {
          setActiveLesson(null);
          setActiveTab("path");
        }}
      >
        {activeLesson && activeProfile ? (
          <LessonPlayer
            profileId={activeProfile.id}
            unit={activeLesson.unit}
            lesson={activeLesson.lesson}
            languageCode={activeLang}
            dialectVariant={dialectVariant}
            cefrLevel={selectedLevel}
            accentHex="#4338CA"
            onExit={() => setActiveLesson(null)}
            onCompleted={() => {
              void loadBootstrap();
              void loadCurriculumAndStats();
            }}
          />
        ) : activeTab === "path" ? (
          <div className="space-y-6">
            {/* Greeting Header + World Map Watermark */}
            <div className="relative flex flex-wrap items-end justify-between gap-4 overflow-hidden pt-1">
              <div className="relative z-10">
                <h1 className="text-studio-primary text-2xl font-extrabold tracking-tight sm:text-[34px] sm:leading-tight">
                  {greeting}, {cleanLearnerName(activeProfile?.display_name)}
                </h1>
                <p className="text-studio-muted mt-1 text-sm font-medium sm:text-base">
                  Your language journey, at a glance
                </p>
              </div>

              {/* Quick Dialect & Level Context Pills */}
              <div className="relative z-10 flex flex-wrap items-center gap-2">
                {currentLangMeta && currentLangMeta.variants.length > 0 && (
                  <div className="m3-card inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold">
                    <Globe2 className="h-3.5 w-3.5 text-[#4338CA] dark:text-indigo-300" />
                    <select
                      aria-label="Dialect and Script Variant"
                      value={dialectVariant}
                      onChange={(e) => void handleSelectVariant(e.target.value)}
                      className="text-studio-primary bg-transparent font-bold focus:outline-none"
                    >
                      {currentLangMeta.variants.map((v) => (
                        <option
                          key={v.code}
                          value={v.code}
                          className="bg-[var(--surface-1)] text-[var(--text-primary)]"
                        >
                          {v.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="m3-card inline-flex items-center gap-1 rounded-full p-1">
                  {(["A1", "A2", "B1", "B2", "C1", "C2"] as CefrLevel[]).map((lvl) => {
                    const isSelected = selectedLevel === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => void handleSelectLevel(lvl)}
                        className={`rounded-full px-2.5 py-1 text-xs font-extrabold transition ${
                          isSelected
                            ? "m3-btn-primary text-white"
                            : "text-studio-secondary hover:text-studio-primary"
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Subtle World Map Silhouette Watermark */}
              <div className="pointer-events-none absolute -top-2 right-4 hidden w-80 md:block">
                <WorldMapWatermark />
              </div>
            </div>

            {loadingCurriculum && units.length === 0 ? (
              <div className="space-y-5">
                <div className="m3-skeleton h-44 w-full rounded-3xl" />
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                  <div className="m3-skeleton h-28 rounded-3xl" />
                  <div className="m3-skeleton h-28 rounded-3xl" />
                  <div className="m3-skeleton h-28 rounded-3xl" />
                </div>
              </div>
            ) : (
              <>
                {/* Featured Cultural Progress Banner */}
                <LearningProgressCard
                  languageCode={activeLang}
                  cefrLevel={selectedLevel}
                  examBadge={currentLangMeta?.exam_map?.[selectedLevel]}
                  dialectLabel={dialectLabel}
                  levelSummary={activeLevelSummary}
                  streakDays={activeProfile?.current_streak ?? 0}
                  fallbackCompleted={fallbackCompleted}
                  fallbackTotal={fallbackTotal}
                  onContinueLearning={launchNextIncomplete}
                />

                <button
                  type="button"
                  onClick={() => setActiveTab("coach")}
                  className="m3-card flex w-full flex-wrap items-center justify-between gap-3 rounded-3xl p-5 text-left transition hover:border-indigo-500/40"
                >
                  <span>
                    <span className="text-studio-primary block text-lg font-extrabold">Today&apos;s 15-Minute Plan</span>
                    <span className="text-studio-muted mt-1 block text-sm">Review, learn, strengthen, and speak — in a guided sequence.</span>
                  </span>
                  <span className="m3-btn-primary rounded-full px-5 py-2.5 text-xs font-extrabold text-white">Open study coach</span>
                </button>

                {/* 3 Key Metric Cards: Daily Goal, Current Streak, Words Mastered */}
                <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                  <DailyGoalCard
                    todayMinutes={todayMinutes}
                    goalMinutes={goalMinutes}
                    todayXp={activeProfile?.today_xp ?? 0}
                    dailyXpGoal={activeProfile?.daily_xp_goal ?? 100}
                  />

                  <StatisticsCard
                    label="Current Streak"
                    value={`${activeProfile?.current_streak ?? 0} ${
                      (activeProfile?.current_streak ?? 0) === 1 ? "day" : "days"
                    }`}
                    sublabel={
                      activeProfile?.longest_streak
                        ? `Best: ${activeProfile.longest_streak}d`
                        : undefined
                    }
                    icon={<Flame className="h-6 w-6 fill-orange-500 text-orange-500" />}
                    iconBgClass="bg-orange-500/12 text-orange-500"
                    progressPct={Math.min(
                      100,
                      Math.round(((activeProfile?.current_streak ?? 0) / 14) * 100)
                    )}
                    progressBarClass="bg-gradient-to-r from-orange-500 to-amber-400"
                  />

                  <StatisticsCard
                    label={`${selectedLevel} Lexicon`}
                    value={`${activeLexiconProgress?.mastered_entries ?? 0} / ${
                      activeLexiconProgress?.bank_entries ?? 0
                    }`}
                    sublabel={`${activeLexiconProgress?.reviewed_entries ?? 0} reviewed · ${totalLangXp} XP`}
                    icon={<Star className="h-6 w-6 fill-amber-400 text-amber-500" />}
                    iconBgClass="bg-amber-400/15 text-amber-500"
                    progressPct={
                      activeLexiconProgress?.bank_entries
                        ? Math.round(
                            (activeLexiconProgress.mastered_entries /
                              activeLexiconProgress.bank_entries) *
                              100
                          )
                        : 0
                    }
                    progressBarClass="bg-gradient-to-r from-sky-500 to-[#4338CA]"
                    watermark={<Star className="h-16 w-16 fill-indigo-500 text-indigo-500" />}
                  />
                </div>

                {/* Your Learning Path + Today's Focus + Weekly Activity + Full Curriculum */}
                <LearningPathCard
                  languageCode={activeLang}
                  selectedLevel={selectedLevel}
                  currentLangMeta={currentLangMeta}
                  units={units}
                  weeklyActivity={weeklyActivity}
                  onSelectLevel={(lvl) => void handleSelectLevel(lvl)}
                  onStartLesson={(unit, lesson) => setActiveLesson({ unit, lesson })}
                  onOpenLedger={() => setActiveTab("ledger")}
                  onOpenPlacement={() => void openPlacement()}
                />
              </>
            )}
          </div>
        ) : activeTab === "tutor" && activeProfile ? (
          <VoiceInteractionPanel
            key={`${activeLang}-${selectedLevel}-${dialectVariant}-${units[0]?.id || "u"}`}
            profileId={activeProfile.id}
            languageCode={activeLang}
            dialectVariant={dialectVariant}
            cefrLevel={selectedLevel}
            units={units}
          />
        ) : activeTab === "stories" ? (
          <GradedStories
            key={`${activeLang}-${selectedLevel}-${dialectVariant}`}
            units={units}
            languageCode={activeLang}
            dialectVariant={dialectVariant}
          />
        ) : activeTab === "exams" && activeProfile ? (
          <AssessmentCenter
            key={`${activeLang}-${selectedLevel}-${activeProfile.id}`}
            profileId={activeProfile.id}
            languageCode={activeLang}
            cefrLevel={selectedLevel}
            dialectVariant={dialectVariant}
            units={units}
          />
        ) : activeTab === "coach" && activeProfile ? (
          <DailyStudyCoach
            key={`${activeLang}-${selectedLevel}-${activeProfile.id}`}
            profileId={activeProfile.id}
            languageCode={activeLang}
            dialectVariant={dialectVariant}
            cefrLevel={selectedLevel}
            units={units}
            dueCardsCount={dueCards.length}
            onReview={() => setActiveTab("review")}
            onStartLesson={(unit, lesson) => setActiveLesson({ unit, lesson })}
            onVoiceTutor={() => setActiveTab("tutor")}
          />
        ) : activeTab === "handbook" ? (
          <LanguageReference key={activeLang} languageCode={activeLang} />
        ) : activeTab === "review" ? (
          <FlashcardComponent
            languageCode={activeLang}
            dialectVariant={dialectVariant}
            dueCards={dueCards}
            units={units}
            onRateCard={async (cardId, rating) => {
              const res = await api.reviewFsrsCard(cardId, rating);
              if (activeProfile) {
                setDueCards(await api.getFsrsDue(activeProfile.id, activeLang));
              }
              return res;
            }}
            onLaunchNextLesson={launchNextIncomplete}
          />
        ) : activeTab === "ledger" ? (
          <MasteryLedgerView
            languageCode={activeLang}
            currentLangMeta={currentLangMeta}
            profile={activeProfile}
            wordsMastered={wordsMastered}
            ledger={ledger}
            onClearClips={async () => {
              await api.clearClips();
              if (activeProfile) {
                setLedger(await api.getLedger(activeProfile.id, activeLang));
              }
            }}
          />
        ) : activeTab === "settings" ? (
          <SettingsView
            darkMode={darkMode}
            themeMode={themeMode}
            onThemeChange={setThemeMode}
            profile={activeProfile}
            languageCode={activeLang}
            currentLangMeta={currentLangMeta}
            onSelectLanguage={(code) => {
              setActiveLang(code);
              setActiveLesson(null);
            }}
            onUpdateProfile={(updated) =>
              setProfiles((previous) => previous.map((item) => (item.id === updated.id ? updated : item)))
            }
            onResetComplete={(updated) => {
              setProfiles((previous) => previous.map((item) => (item.id === updated.id ? updated : item)));
              void loadCurriculumAndStats();
            }}
          />
        ) : activeTab === "profile" ? (
          <ProfileView
            key={activeProfile?.id || "no-profile"}
            profile={activeProfile}
            languageCode={activeLang}
            wordsMastered={wordsMastered}
            onSignOut={signOut}
            onChangePassword={async (currentPassword, newPassword) => {
              await api.changeLocalPassword(activeProfile?.id || "", currentPassword, newPassword);
            }}
            onUpdateProfile={(updated) =>
              setProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
            }
            onDeleteProfile={async (profileId) => {
              await api.deleteProfile(profileId);
              const remaining = profiles.filter((p) => p.id !== profileId);
              setProfiles(remaining);
              if (remaining.length > 0) {
                setActiveProfileId(remaining[0].id);
                saveLocalSession(remaining[0].id, rememberedSession.current);
              } else {
                signOut();
              }
            }}
          />
        ) : (
          <OfflineModelsView
            models={models}
            onRefresh={() => void api.getModels().then(setModels)}
            onDownloadModel={async (modelId) => {
              await api.downloadModel(modelId);
              setModels(await api.getModels());
            }}
          />
        )}
      </AppShell>

      {/* New Learner Profile Modal */}
      {showNewProfile && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="m3-card w-full max-w-md space-y-5 rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="text-studio-primary flex items-center gap-2.5 text-lg font-extrabold">
                <UserPlus className="h-5 w-5 text-[#4338CA] dark:text-indigo-300" />
                Create Learner Profile
              </div>
              <button
                type="button"
                onClick={() => setShowNewProfile(false)}
                className="text-studio-muted hover:text-studio-primary rounded-full p-1"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-studio-muted mb-1 block text-xs font-bold">
                  Learner Name
                </label>
                <input
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") void handleCreateProfile();
                  }}
                  placeholder="e.g., Sofia, Kenji, Amina..."
                  className="m3-subcard text-studio-primary w-full rounded-xl px-4 py-3 text-sm font-semibold focus:border-[#4338CA] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-studio-muted mb-1.5 block text-xs font-bold">
                  Avatar Theme
                </label>
                <div className="flex items-center gap-2">
                  {AVATAR_SWATCHES.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setNewProfileColor(hex)}
                      aria-label={`Select color ${hex}`}
                      className={`h-8 w-8 rounded-full transition ${
                        newProfileColor === hex
                          ? "scale-110 ring-2 ring-offset-2 ring-[#4338CA]"
                          : "opacity-75 hover:opacity-100"
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div>
                <label className="text-studio-muted mb-1 block text-xs font-bold">
                  Daily XP Goal ({Math.round(newProfileGoal * 0.3)} min/day)
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { xp: 50, label: "Casual (15m)" },
                    { xp: 100, label: "Regular (30m)" },
                    { xp: 150, label: "Intensive (45m)" },
                  ].map((opt) => (
                    <button
                      key={opt.xp}
                      type="button"
                      onClick={() => setNewProfileGoal(opt.xp)}
                      className={`rounded-xl py-2 text-xs font-bold transition ${
                        newProfileGoal === opt.xp
                          ? "m3-btn-primary text-white"
                          : "m3-subcard text-studio-secondary"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowNewProfile(false)}
                className="m3-subcard text-studio-secondary rounded-full px-4 py-2.5 text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!newProfileName.trim()}
                onClick={() => void handleCreateProfile()}
                className="m3-btn-primary rounded-full px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-50"
              >
                Create Profile
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick CEFR Placement Check Modal */}
      {placementModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="m3-card max-h-[86vh] w-full max-w-xl space-y-5 overflow-y-auto rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <h3 className="text-studio-primary flex items-center gap-2 text-lg font-extrabold sm:text-xl">
                <Award className="h-6 w-6 text-amber-500" />
                {LANGUAGE_THEMES[activeLang].englishName} CEFR Placement Check
              </h3>
              <button
                type="button"
                onClick={closePlacement}
                className="m3-subcard text-studio-secondary flex h-8 w-8 items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {placementModal.result ? (
              <div className="space-y-4 py-6 text-center">
                <div className="text-studio-muted text-sm font-semibold">
                  Diagnostic Score: {placementModal.result.correct_count} /{" "}
                  {placementModal.result.total_questions}
                </div>
                <div className="text-studio-secondary text-sm font-semibold">
                  Spoken pronunciation: {placementModal.result.spoken_score}%
                </div>
                <div className="text-3xl font-extrabold text-[#4338CA] dark:text-indigo-300">
                  Recommended Level: {placementModal.result.recommended_level}
                </div>
                <div className="text-studio-secondary text-sm font-bold">
                  Exam Track: {placementModal.result.exam_badge}
                </div>
                <button
                  type="button"
                  onClick={closePlacement}
                  className="m3-btn-primary mt-2 rounded-full px-7 py-3 text-sm font-extrabold text-white"
                >
                  Start {placementModal.result.recommended_level} Learning Path
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {placementModal.questions.map((q, qi) => (
                  <div key={q.id} className="m3-subcard space-y-2.5 rounded-2xl p-4">
                    <div className="text-xs font-extrabold text-[#4338CA] uppercase dark:text-indigo-300">
                      {q.level} Diagnostic
                    </div>
                    <div className="text-studio-primary text-sm font-extrabold sm:text-base">
                      {q.prompt}
                    </div>
                    {q.audio_text && (
                      <button
                        type="button"
                        onClick={() => void speakOffline(q.audio_text || "", dialectVariant || activeLang)}
                        className="m3-btn-tonal rounded-full px-3 py-2 text-xs font-bold"
                      >
                        <Volume2 className="mr-1 inline h-4 w-4" /> Play listening prompt
                      </button>
                    )}
                    <div className="grid gap-2 pt-1">
                      {q.options.map((opt, oi) => {
                        const chosen = placementModal.answers[qi] === oi;
                        return (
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
                            className={`rounded-xl border px-4 py-2.5 text-left text-xs font-semibold transition sm:text-sm ${
                              chosen
                                ? "border-[#4338CA] bg-indigo-600/12 text-[#4338CA] font-extrabold dark:text-indigo-200"
                                : "m3-card text-studio-secondary hover:text-studio-primary"
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {placementModal.speaking_prompt && (
                  <div className="m3-subcard space-y-3 rounded-2xl p-4">
                    <div className="text-xs font-extrabold text-[#4338CA] uppercase dark:text-indigo-300">
                      Spoken pronunciation check
                    </div>
                    <p className="text-studio-primary text-sm font-extrabold">
                      {placementModal.speaking_prompt.prompt}
                    </p>
                    <p className="text-studio-muted text-xs">
                      {placementModal.speaking_prompt.translation}
                    </p>
                    <button
                      type="button"
                      onClick={() => void recordPlacementSpeech()}
                      className={`rounded-full px-4 py-2 text-xs font-extrabold ${
                        placementSpeech.recording ? "bg-rose-600 text-white" : "m3-btn-tonal"
                      }`}
                    >
                      <Mic className="mr-1 inline h-4 w-4" />
                      {placementSpeech.recording ? "Stop recording" : "Record a short response"}
                    </button>
                    {placementSpeech.transcript && (
                      <p className="text-studio-secondary text-sm">
                        Heard: {placementSpeech.transcript}
                        {placementSpeech.score !== null && ` · ${placementSpeech.score}%`}
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => void submitPlacement()}
                  className="m3-btn-primary w-full rounded-full py-3.5 text-sm font-extrabold text-white"
                >
                  Calculate Recommended CEFR Level
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
