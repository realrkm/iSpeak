"use client";

import React, { useEffect, useState } from "react";
import {
  Bell,
  Check,
  CloudOff,
  Database,
  Languages,
  Mic,
  Moon,
  Palette,
  ShieldCheck,
  Sun,
} from "lucide-react";
import { api } from "@/lib/api";
import { ORDERED_LANGUAGES } from "@/lib/brand";
import type { CefrLevel, LanguageCode, LanguageMeta, Profile } from "@/lib/types";

export type ThemeMode = "light" | "dark" | "system";

interface SettingsViewProps {
  darkMode: boolean;
  themeMode: ThemeMode;
  onThemeChange: (mode: ThemeMode) => void;
  profile: Profile | null;
  languageCode: LanguageCode;
  currentLangMeta?: LanguageMeta;
  onSelectLanguage: (language: LanguageCode) => void;
  onUpdateProfile: (profile: Profile) => void;
  onResetComplete: (profile: Profile) => void;
}

interface Preferences {
  animations: boolean;
  voiceAutoPlay: boolean;
}

const LANGUAGE_NAMES: Record<LanguageCode, string> = {
  en: "English",
  es: "Spanish",
  ja: "Japanese",
  zh: "Mandarin Chinese",
  fr: "French",
  sw: "Kiswahili",
};

const settingSections = [
  { id: "general", label: "General", icon: Palette },
  { id: "language", label: "Language & Learning", icon: Languages },
  { id: "audio", label: "Audio & Voice", icon: Mic },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "storage", label: "Data & Storage", icon: Database },
  { id: "about", label: "About", icon: ShieldCheck },
] as const;

const DEFAULT_PREFERENCES: Preferences = { animations: true, voiceAutoPlay: true };

function readPreferences(): Preferences {
  if (typeof window === "undefined") return DEFAULT_PREFERENCES;
  try {
    const saved = window.localStorage.getItem("ispeak_preferences");
    return saved ? { ...DEFAULT_PREFERENCES, ...JSON.parse(saved) } : DEFAULT_PREFERENCES;
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500 disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "bg-(--primary)" : "bg-slate-300 dark:bg-slate-700"
      }`}
    >
      <span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition ${checked ? "left-6" : "left-1"}`} />
    </button>
  );
}

export function SettingsView({
  darkMode,
  themeMode,
  onThemeChange,
  profile,
  languageCode,
  currentLangMeta,
  onSelectLanguage,
  onUpdateProfile,
  onResetComplete,
}: SettingsViewProps) {
  const [activeSection, setActiveSection] = useState<(typeof settingSections)[number]["id"]>("general");
  const [resetConfirm, setResetConfirm] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<Preferences>(readPreferences);
  const [savingPreference, setSavingPreference] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle("animations-disabled", !preferences.animations);
  }, [preferences.animations]);

  const updatePreference = (key: keyof Preferences, value: boolean) => {
    const next = { ...preferences, [key]: value };
    setPreferences(next);
    try {
      window.localStorage.setItem("ispeak_preferences", JSON.stringify(next));
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : "Could not save this preference.");
    }
  };

  const updateLanguageState = async (updates: {
    selected_cefr_level?: CefrLevel;
    dialect_variant?: string;
    scaffolding_mode?: string;
  }) => {
    if (!profile) return;
    setSavingPreference(true);
    setActionError(null);
    try {
      onUpdateProfile(await api.updateLanguageState(profile.id, languageCode, updates));
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : "Could not update learning preferences.");
    } finally {
      setSavingPreference(false);
    }
  };

  const updateGoal = async (goal: number) => {
    if (!profile) return;
    setSavingPreference(true);
    setActionError(null);
    try {
      onUpdateProfile(await api.updateProfile(profile.id, { daily_xp_goal: goal }));
    } catch (reason) {
      setActionError(reason instanceof Error ? reason.message : "Could not update the daily goal.");
    } finally {
      setSavingPreference(false);
    }
  };

  const resetLanguage = async () => {
    if (!profile) return;
    setResetting(true);
    setResetError(null);
    setResetMessage(null);
    try {
      const updated = await api.resetLanguageProgress(profile.id, languageCode);
      onResetComplete(updated);
      setResetConfirm(false);
      setResetMessage(`${LANGUAGE_NAMES[languageCode]} progress was reset. You can start again from A1.`);
    } catch (reason) {
      setResetError(reason instanceof Error ? reason.message : "Could not reset language progress.");
    } finally {
      setResetting(false);
    }
  };

  const sectionHeading = settingSections.find((section) => section.id === activeSection);

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600 dark:text-brand-300">Personalize iSpeak</p>
        <h1 className="text-studio-primary mt-1 text-3xl font-bold">Settings</h1>
        <p className="text-studio-muted mt-1 text-sm">Manage your local learning experience and preferences.</p>
      </header>

      <div className="grid gap-5 lg:grid-cols-[250px_minmax(0,1fr)]">
        <nav aria-label="Settings categories" className="m3-card h-fit rounded-3xl p-2 sm:p-3">
          {settingSections.map((section) => {
            const Icon = section.icon;
            const active = activeSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => setActiveSection(section.id)}
                className={`mb-1 flex min-h-12 w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left text-sm font-semibold transition last:mb-0 ${
                  active ? "m3-btn-primary text-white" : "text-studio-secondary hover:bg-brand-500/[0.07]"
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span>{section.label}</span>
              </button>
            );
          })}
        </nav>

        <section className="m3-card min-w-0 rounded-3xl p-4 sm:p-6">
          <div className="mb-5 border-b border-[var(--border-subtle)] pb-4">
            <h2 className="text-studio-primary text-xl font-bold">{sectionHeading?.label}</h2>
            <p className="text-studio-muted mt-1 text-sm">
              {activeSection === "general" && "Appearance, language display, and interface behavior."}
              {activeSection === "language" && "Configure the learning track and your daily target."}
              {activeSection === "audio" && "Manage speech playback and offline speech behavior."}
              {activeSection === "notifications" && "Review notification capabilities for this offline app."}
              {activeSection === "storage" && "Your learning data stays on this device."}
              {activeSection === "about" && "Application version and privacy information."}
            </p>
          </div>

          {activeSection === "general" && (
            <div className="space-y-5">
              <div>
                <div className="text-studio-primary mb-2 text-sm font-semibold">Theme</div>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    ["light", "Light", <Sun key="sun" className="h-4 w-4" />],
                    ["dark", "Dark", <Moon key="moon" className="h-4 w-4" />],
                    ["system", "System", <Palette key="system" className="h-4 w-4" />],
                  ] as const).map(([mode, label, icon]) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={themeMode === mode}
                      onClick={() => onThemeChange(mode)}
                      className={`flex min-h-11 items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition ${
                        themeMode === mode
                          ? "border-brand-500 bg-brand-600/10 text-brand-700 dark:text-brand-200"
                          : "m3-subcard text-studio-secondary border-transparent"
                      }`}
                    >
                      {icon}{label}{themeMode === mode && <Check className="h-4 w-4" />}
                    </button>
                  ))}
                </div>
                <p className="text-studio-muted mt-2 text-xs">
                  {themeMode === "system" ? `Following your device's ${darkMode ? "dark" : "light"} appearance.` : `${themeMode === "dark" ? "Dark" : "Light"} appearance is active.`}
                </p>
              </div>
              <SettingRow title="Interface language" description="Only English is currently available for the application interface.">
                <span className="m3-subcard rounded-xl px-3 py-2 text-sm font-semibold">English</span>
              </SettingRow>
              <SettingRow title="Interface animations" description="Respect reduced-motion preference and turn off decorative transitions.">
                <Toggle checked={preferences.animations} onChange={(value) => updatePreference("animations", value)} label="Interface animations" />
              </SettingRow>
              <SettingRow title="Auto-save learning progress" description="Progress is saved locally as you learn and cannot be disabled.">
                <Toggle checked onChange={() => undefined} label="Auto-save learning progress" disabled />
              </SettingRow>
            </div>
          )}

          {activeSection === "language" && (
            <div className="space-y-4">
              <label className="m3-subcard block rounded-2xl p-4 text-sm font-semibold">
                <span className="text-studio-primary">Learning language</span>
                <select
                  value={languageCode}
                  onChange={(event) => onSelectLanguage(event.target.value as LanguageCode)}
                  className="mt-2 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] px-3 text-sm font-semibold text-[var(--text-primary)]"
                >
                  {ORDERED_LANGUAGES.map((code) => <option key={code} value={code}>{LANGUAGE_NAMES[code]}</option>)}
                </select>
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="m3-subcard rounded-2xl p-4 text-sm font-semibold">
                  <span className="text-studio-primary">CEFR level</span>
                  <select
                    disabled={!profile || savingPreference}
                    value={profile?.languages[languageCode]?.selected_cefr_level || "A1"}
                    onChange={(event) => void updateLanguageState({ selected_cefr_level: event.target.value as CefrLevel })}
                    className="mt-2 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] px-3 text-sm font-semibold text-[var(--text-primary)]"
                  >
                    {["A1", "A2", "B1", "B2", "C1", "C2"].map((level) => <option key={level}>{level}</option>)}
                  </select>
                </label>
                <label className="m3-subcard rounded-2xl p-4 text-sm font-semibold">
                  <span className="text-studio-primary">Dialect &amp; script</span>
                  <select
                    disabled={!profile || savingPreference}
                    value={profile?.languages[languageCode]?.dialect_variant || currentLangMeta?.default_variant || ""}
                    onChange={(event) => void updateLanguageState({ dialect_variant: event.target.value })}
                    className="mt-2 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] px-3 text-sm font-semibold text-[var(--text-primary)]"
                  >
                    {(currentLangMeta?.variants || []).map((variant) => <option key={variant.code} value={variant.code}>{variant.label}</option>)}
                  </select>
                </label>
              </div>
              <label className="m3-subcard block rounded-2xl p-4 text-sm font-semibold">
                <span className="text-studio-primary">Daily learning goal</span>
                <select
                  disabled={!profile || savingPreference}
                  value={profile?.daily_xp_goal || 100}
                  onChange={(event) => void updateGoal(Number(event.target.value))}
                  className="mt-2 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] px-3 text-sm font-semibold text-[var(--text-primary)]"
                >
                  <option value={50}>50 XP · Casual</option>
                  <option value={100}>100 XP · Regular</option>
                  <option value={150}>150 XP · Intensive</option>
                </select>
              </label>
              <label className="m3-subcard block rounded-2xl p-4 text-sm font-semibold">
                <span className="text-studio-primary">Learning scaffolding</span>
                <select
                  disabled={!profile || savingPreference}
                  value={profile?.languages[languageCode]?.scaffolding_mode || "adaptive"}
                  onChange={(event) => void updateLanguageState({ scaffolding_mode: event.target.value })}
                  className="mt-2 min-h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] px-3 text-sm font-semibold text-[var(--text-primary)]"
                >
                  <option value="adaptive">Adaptive</option>
                  <option value="always_on">Always show learning aids</option>
                  <option value="audio_first">Audio first</option>
                </select>
              </label>
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.06] p-4">
                <div className="text-studio-primary text-sm font-semibold">Reset {LANGUAGE_NAMES[languageCode]} progress</div>
                <p className="text-studio-muted mt-1 text-xs leading-relaxed">
                  Removes this language&apos;s lessons, reviews, exams, mistakes, conversations, and XP; other languages remain unchanged.
                </p>
                {resetError && <p role="alert" className="mt-3 text-xs font-semibold text-rose-600">{resetError}</p>}
                {resetMessage && <p role="status" className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">{resetMessage}</p>}
                {!resetConfirm ? (
                  <button type="button" disabled={!profile || resetting} onClick={() => setResetConfirm(true)} className="mt-3 min-h-10 rounded-full border border-rose-500/40 px-4 py-2 text-xs font-semibold text-rose-600 disabled:opacity-50">Reset this language</button>
                ) : (
                  <div className="mt-3">
                    <p className="text-sm font-semibold text-rose-700 dark:text-rose-300">Reset all {LANGUAGE_NAMES[languageCode]} learning progress permanently?</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" disabled={resetting} onClick={() => void resetLanguage()} className="min-h-10 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">{resetting ? "Resetting…" : "Reset Permanently"}</button>
                      <button type="button" disabled={resetting} onClick={() => setResetConfirm(false)} className="m3-subcard min-h-10 rounded-full px-4 py-2 text-xs font-semibold text-studio-secondary">Cancel</button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === "audio" && (
            <div className="space-y-4">
              <SettingRow title="Auto-play tutor replies" description="Preference saved locally; explicit play buttons remain available.">
                <Toggle checked={preferences.voiceAutoPlay} onChange={(value) => updatePreference("voiceAutoPlay", value)} label="Auto-play tutor replies" />
              </SettingRow>
              <SettingRow title="Offline speech" description="Speech recognition and synthesis use local engines or installed device voices only.">
                <span className="rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">Offline only</span>
              </SettingRow>
              {actionError && <p role="alert" className="text-sm font-semibold text-rose-600">{actionError}</p>}
            </div>
          )}

          {activeSection === "notifications" && (
            <div className="m3-subcard flex items-start gap-3 rounded-2xl p-4">
              <Bell className="mt-0.5 h-5 w-5 shrink-0 text-brand-500" />
              <div>
                <div className="text-studio-primary text-sm font-semibold">Local reminder scheduling unavailable</div>
                <p className="text-studio-secondary mt-1 text-sm">iSpeak does not use cloud push notifications or run a background scheduler. Your study plan and due reviews are available whenever you open the app.</p>
              </div>
            </div>
          )}

          {activeSection === "storage" && (
            <div className="space-y-4">
              <div className="m3-subcard flex items-start gap-3 rounded-2xl p-4">
                <CloudOff className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                <div><div className="text-studio-primary text-sm font-semibold">On-device storage</div><div className="text-studio-secondary mt-1 text-sm">Profiles, progress, and preferences are stored locally. No learning data is uploaded.</div></div>
              </div>
              <SettingRow title="Backup and restore" description="Export or restore a complete local ZIP backup, including profiles and progress.">
                <a href={api.backupUrl()} className="m3-btn-tonal inline-flex min-h-10 items-center rounded-full px-4 py-2 text-xs font-semibold">Export ZIP</a>
              </SettingRow>
              <SettingRow title="Restore backup" description="Restore learning data from the Profile page.">
                <span className="text-studio-muted text-xs">Profile → Restore learning data</span>
              </SettingRow>
            </div>
          )}

          {activeSection === "about" && (
            <div className="m3-subcard space-y-3 rounded-2xl p-5">
              <h3 className="text-studio-primary text-lg font-bold">About iSpeak</h3>
              <p className="text-studio-secondary text-sm">Private, offline-first multilingual learning with CEFR curriculum, FSRS review, local speech AI, and SQLite persistence.</p>
              <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-sm">
                <span className="text-studio-muted">Version</span><span className="text-studio-primary font-semibold">1.0 · Local HTTPS Edition</span>
              </div>
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300"><ShieldCheck className="h-4 w-4" /> Your data stays on this device.</div>
            </div>
          )}

          {actionError && activeSection === "language" && <p role="alert" className="mt-4 text-sm font-semibold text-rose-600">{actionError}</p>}
        </section>
      </div>
    </div>
  );
}

function SettingRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="m3-subcard flex flex-wrap items-center justify-between gap-4 rounded-2xl p-4">
      <div className="min-w-0 flex-1">
        <div className="text-studio-primary text-sm font-semibold">{title}</div>
        <p className="text-studio-muted mt-1 text-xs leading-relaxed">{description}</p>
      </div>
      {children}
    </div>
  );
}
