"use client";

import React, { useState } from "react";
import {
  Bell,
  CloudOff,
  Database,
  Languages,
  Mic,
  Moon,
  Palette,
  ShieldCheck,
  Sun,
  Volume2,
} from "lucide-react";
import { api } from "@/lib/api";
import type { LanguageCode, Profile } from "@/lib/types";

interface SettingsViewProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  profile: Profile | null;
  languageCode: LanguageCode;
  onResetComplete: (profile: Profile) => void;
}

interface Preferences {
  animations: boolean;
  autosave: boolean;
  offline: boolean;
  notifications: boolean;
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
];

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 rounded-full transition ${checked ? "bg-[#4338CA]" : "bg-slate-300 dark:bg-slate-700"}`}
    >
      <span
        className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-sm transition ${checked ? "left-6" : "left-1"}`}
      />
    </button>
  );
}

export function SettingsView({
  darkMode,
  onToggleDarkMode,
  profile,
  languageCode,
  onResetComplete,
}: SettingsViewProps) {
  const [activeSection, setActiveSection] = useState("general");
  const [resetConfirm, setResetConfirm] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const [resetMessage, setResetMessage] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<Preferences>(() => {
    const defaults = {
      animations: true,
      autosave: true,
      offline: true,
      notifications: true,
      voiceAutoPlay: true,
    };
    if (typeof window === "undefined") return defaults;
    try {
      const saved = window.localStorage.getItem("ispeak_preferences");
      return saved
        ? { ...defaults, ...(JSON.parse(saved) as Partial<Preferences>) }
        : defaults;
    } catch {
      return defaults;
    }
  });

  const updatePreference = (key: keyof typeof preferences, value: boolean) => {
    setPreferences((prev) => {
      const next = { ...prev, [key]: value };
      try {
        window.localStorage.setItem("ispeak_preferences", JSON.stringify(next));
      } catch {
        // Preferences remain active for this session.
      }
      return next;
    });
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
      setResetMessage("Language progress was reset. Lessons, reviews, and exams are ready to start again.");
    } catch (reason) {
      setResetError(reason instanceof Error ? reason.message : "Could not reset language progress.");
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-studio-primary text-2xl font-extrabold sm:text-3xl">Settings</h1>
        <p className="text-studio-muted mt-1 text-sm">Customize your iSpeak experience and learning preferences.</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="m3-card h-fit rounded-3xl p-3">
          {settingSections.map((section) => {
            const Icon = section.icon;
            const active = activeSection === section.id;
            return (
              <button
                key={section.id}
                type="button"
                onClick={() => setActiveSection(section.id)}
                className={`mb-1 flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left text-sm font-bold transition ${
                  active ? "m3-btn-primary text-white" : "text-studio-secondary hover:bg-indigo-500/[0.07]"
                }`}
              >
                <Icon className="h-4.5 w-4.5" />
                {section.label}
              </button>
            );
          })}
        </aside>

        <section className="m3-card rounded-3xl p-5 sm:p-6">
          {activeSection === "general" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-studio-primary text-lg font-extrabold">General</h2>
                <p className="text-studio-muted text-sm">Appearance and interface behavior.</p>
              </div>
              <div className="m3-subcard flex items-center justify-between rounded-2xl p-4">
                <div className="flex items-center gap-3">
                  {darkMode ? <Moon className="h-5 w-5 text-indigo-400" /> : <Sun className="h-5 w-5 text-amber-500" />}
                  <div><div className="text-studio-primary text-sm font-bold">Theme</div><div className="text-studio-muted text-xs">{darkMode ? "Dark" : "Light"} mode</div></div>
                </div>
                <button type="button" onClick={onToggleDarkMode} className="m3-btn-primary rounded-full px-4 py-2 text-xs font-bold text-white">
                  {darkMode ? "Switch to Light" : "Switch to Dark"}
                </button>
              </div>
              {[
                ["animations", "Interface animations", "Use smooth transitions and visual feedback"],
                ["autosave", "Auto-save progress", "Save learning and review progress automatically"],
              ].map(([key, label, description]) => (
                <div key={key} className="m3-subcard flex items-center justify-between rounded-2xl p-4">
                  <div><div className="text-studio-primary text-sm font-bold">{label}</div><div className="text-studio-muted text-xs">{description}</div></div>
                  <Toggle checked={preferences[key as keyof typeof preferences]} onChange={(v) => updatePreference(key as keyof typeof preferences, v)} label={label} />
                </div>
              ))}
            </div>
          )}

          {activeSection === "language" && (
            <div className="space-y-5">
              <h2 className="text-studio-primary text-lg font-extrabold">Language &amp; Learning</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                {["Interface language", "Scaffolding level", "Daily study goal", "Learning reminder"].map((label) => (
                  <label key={label} className="m3-subcard rounded-2xl p-4 text-sm font-bold text-studio-primary">
                    {label}
                    <select className="mt-2 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)]">
                      <option>{label === "Interface language" ? "English" : label === "Daily study goal" ? "30 minutes" : "Adaptive"}</option>
                    </select>
                  </label>
                ))}
              </div>
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/[0.06] p-4">
                <div className="text-studio-primary text-sm font-bold">
                  Reset {LANGUAGE_NAMES[languageCode]} progress
                </div>
                <p className="text-studio-muted mt-1 text-xs leading-relaxed">
                  Start this language from A1 again. This removes lesson completions, FSRS reviews,
                  exams, mistakes, conversations, and its language XP.
                </p>
                {resetError && <p role="alert" className="mt-3 text-xs font-semibold text-rose-600">{resetError}</p>}
                {resetMessage && <p role="status" className="mt-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">{resetMessage}</p>}
                {!resetConfirm ? (
                  <button
                    type="button"
                    disabled={!profile || resetting}
                    onClick={() => setResetConfirm(true)}
                    className="mt-3 rounded-full border border-rose-500/40 px-4 py-2 text-xs font-extrabold text-rose-600 disabled:opacity-50"
                  >
                    Reset this language
                  </button>
                ) : (
                  <div className="mt-3">
                    <div className="text-sm font-bold text-rose-700 dark:text-rose-300">
                      Reset all {LANGUAGE_NAMES[languageCode]} learning progress permanently?
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={resetting}
                        onClick={() => void resetLanguage()}
                        className="rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                      >
                        {resetting ? "Resetting…" : "Reset Permanently"}
                      </button>
                      <button
                        type="button"
                        disabled={resetting}
                        onClick={() => setResetConfirm(false)}
                        className="m3-subcard rounded-full px-4 py-2 text-xs font-bold text-studio-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeSection === "audio" && (
            <div className="space-y-4">
              <h2 className="text-studio-primary text-lg font-extrabold">Audio &amp; Voice</h2>
              {[
                ["voiceAutoPlay", "Auto-play tutor audio", "Play target-language responses after AI turns"],
                ["offline", "Prefer offline voice", "Use local TTS and ASR whenever available"],
              ].map(([key, label, description]) => (
                <div key={key} className="m3-subcard flex items-center justify-between rounded-2xl p-4">
                  <div className="flex items-center gap-3"><Volume2 className="h-5 w-5 text-indigo-500" /><div><div className="text-studio-primary text-sm font-bold">{label}</div><div className="text-studio-muted text-xs">{description}</div></div></div>
                  <Toggle checked={preferences[key as keyof typeof preferences]} onChange={(v) => updatePreference(key as keyof typeof preferences, v)} label={label} />
                </div>
              ))}
            </div>
          )}

          {activeSection === "notifications" && (
            <div className="m3-subcard flex items-center justify-between rounded-2xl p-4">
              <div><div className="text-studio-primary text-sm font-bold">Learning notifications</div><div className="text-studio-muted text-xs">Remind me about due reviews and daily goals</div></div>
              <Toggle checked={preferences.notifications} onChange={(v) => updatePreference("notifications", v)} label="Learning notifications" />
            </div>
          )}

          {activeSection === "storage" && (
            <div className="space-y-4">
              <h2 className="text-studio-primary text-lg font-extrabold">Data &amp; Storage</h2>
              <div className="m3-subcard flex items-center gap-3 rounded-2xl p-4"><CloudOff className="h-5 w-5 text-emerald-500" /><div><div className="text-studio-primary text-sm font-bold">Offline-first storage</div><div className="text-studio-muted text-xs">Progress and voice clips remain on this device.</div></div></div>
            </div>
          )}

          {activeSection === "about" && (
            <div className="m3-subcard space-y-2 rounded-2xl p-5">
              <h2 className="text-studio-primary text-lg font-extrabold">About iSpeak</h2>
              <p className="text-studio-secondary text-sm">Private, 100% local multilingual learning with CEFR curriculum, FSRS review, and on-device voice AI.</p>
              <div className="text-studio-muted text-xs">Version 1.0 · Local HTTPS Edition</div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
