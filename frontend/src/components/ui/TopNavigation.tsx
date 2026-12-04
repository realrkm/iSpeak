"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Award,
  Download,
  Flame,
  Menu,
  Mic,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Star,
  Sun,
} from "lucide-react";
import { api } from "@/lib/api";
import type { LanguageCode, LanguageMeta, Profile } from "@/lib/types";
import { LanguageSelector } from "./LanguageSelector";
import { ProfileSwitcher } from "./ProfileSwitcher";

export interface TopNavigationProps {
  activeLang: LanguageCode;
  dialectVariant: string;
  currentLangMeta?: LanguageMeta;
  profiles: Profile[];
  activeProfile: Profile | null;
  totalXp: number;
  darkMode: boolean;
  sidebarVisible: boolean;
  showSidebarToggle: boolean;
  onToggleSidebar: () => void;
  onToggleDarkMode: () => void;
  onSelectLanguage: (code: LanguageCode) => void;
  onSelectVariant: (variant: string) => void;
  onSelectProfile: (profileId: string) => void;
  onCreateNewProfile: () => void;
  onOpenPlacement: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onSignOut: () => void;
  onOpenMobileDrawer: () => void;
  onResetToDashboard: () => void;
}

export function TopNavigation({
  activeLang,
  dialectVariant,
  currentLangMeta,
  profiles,
  activeProfile,
  totalXp,
  darkMode,
  sidebarVisible,
  showSidebarToggle,
  onToggleSidebar,
  onToggleDarkMode,
  onSelectLanguage,
  onSelectVariant,
  onSelectProfile,
  onCreateNewProfile,
  onOpenPlacement,
  onOpenSettings,
  onOpenProfile,
  onSignOut,
  onOpenMobileDrawer,
  onResetToDashboard,
}: TopNavigationProps) {
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  const streak = activeProfile?.current_streak ?? 0;

  return (
    <header className="m3-nav-surface sticky top-0 z-40 border-b border-[var(--border-subtle)]">
      <div className="flex min-h-[68px] w-full items-center justify-between gap-2 px-3 sm:gap-3 sm:px-6">
        {/* Left: Sidebar Toggle + iSpeak Brand */}
        <div className="flex items-center gap-2 sm:gap-3">
          {showSidebarToggle && (
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label={sidebarVisible ? "Hide navigation sidebar" : "Show navigation sidebar"}
              aria-expanded={sidebarVisible}
              title={sidebarVisible ? "Hide navigation sidebar" : "Show navigation sidebar"}
              className="m3-subcard text-studio-primary hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl lg:flex"
            >
              {sidebarVisible ? <PanelLeftClose className="h-5 w-5" /> : <PanelLeftOpen className="h-5 w-5" />}
            </button>
          )}
          <button
            type="button"
            onClick={onOpenMobileDrawer}
            aria-label="Open navigation sidebar"
            aria-haspopup="dialog"
            className="m3-subcard text-studio-primary flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onResetToDashboard}
            className="flex items-center gap-2 text-left focus:outline-none sm:gap-3"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4F46E5] via-[#6D28D9] to-[#7C3AED] text-white shadow-md shadow-indigo-600/25 sm:h-11 sm:w-11">
              <Mic className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div>
              <div className="text-studio-primary text-base font-extrabold tracking-tight leading-none sm:text-xl">
                iSpeak
              </div>
              <div className="text-studio-muted mt-1 hidden text-[11px] font-medium tracking-tight sm:block">
                Learn • Speak • Go Global
              </div>
            </div>
          </button>
        </div>

        {/* Center: Language Flag Selector */}
        <LanguageSelector
          activeLang={activeLang}
          dialectVariant={dialectVariant}
          currentLangMeta={currentLangMeta}
          onSelectLanguage={onSelectLanguage}
          onSelectVariant={onSelectVariant}
          onOpenPlacement={onOpenPlacement}
        />

        {/* Right: Streak, XP, Profile & Settings/Theme */}
        <div className="flex items-center gap-1.5 sm:gap-3">
          {activeProfile && (
            <div className="hidden items-center gap-3.5 xl:flex">
              {/* Streak */}
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-orange-500/12 text-orange-500">
                  <Flame className="h-4 w-4 fill-orange-500" />
                </div>
                <div className="leading-tight">
                  <div className="text-studio-primary text-xs font-extrabold">
                    {streak} {streak === 1 ? "day" : "days"}
                  </div>
                  <div className="text-studio-muted text-[11px] font-medium">Streak</div>
                </div>
              </div>

              <div className="h-6 w-px bg-[var(--border-subtle)]" />

              {/* Total XP */}
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400/15 text-amber-500">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-500" />
                </div>
                <div className="leading-tight">
                  <div className="text-studio-primary text-xs font-extrabold">{totalXp}</div>
                  <div className="text-studio-muted text-[11px] font-medium">XP</div>
                </div>
              </div>

              <div className="h-6 w-px bg-[var(--border-subtle)]" />
            </div>
          )}

          {/* Compact Streak Pill on Medium Screens */}
          {activeProfile && (
            <div className="m3-subcard hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold text-orange-500 sm:flex xl:hidden">
              <Flame className="h-3.5 w-3.5 fill-orange-500" />
              <span>{streak}d</span>
            </div>
          )}

          {/* Quick Theme Button */}
          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? "Switch to Light Theme" : "Switch to Dark Theme"}
            title={darkMode ? "Switch to Light Theme" : "Switch to Dark Theme"}
            className="m3-subcard text-studio-secondary hover:text-studio-primary hidden h-9 w-9 items-center justify-center rounded-full transition sm:flex"
          >
            {darkMode ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
          </button>

          {/* Settings Gear Menu */}
          <div ref={settingsRef} className="relative">
            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Studio settings and preferences"
              className="m3-subcard text-studio-secondary hover:text-studio-primary flex h-9 w-9 items-center justify-center rounded-full transition"
            >
              <Settings className="h-4 w-4" />
            </button>

            {settingsOpen && (
              <div className="m3-card absolute right-0 z-50 mt-2 w-64 space-y-2 rounded-2xl p-3 shadow-2xl">
                <div className="text-studio-muted px-2 text-[11px] font-bold tracking-wider uppercase">
                  Studio Preferences
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onToggleDarkMode();
                    setSettingsOpen(false);
                  }}
                  className="text-studio-primary flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-semibold hover:bg-slate-500/10"
                >
                  <span className="flex items-center gap-2">
                    {darkMode ? (
                      <Sun className="h-4 w-4 text-amber-400" />
                    ) : (
                      <Moon className="h-4 w-4 text-indigo-600" />
                    )}
                    <span>Appearance</span>
                  </span>
                  <span className="text-studio-muted">{darkMode ? "Dark" : "Light"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSettingsOpen(false);
                    onOpenPlacement();
                  }}
                  className="text-studio-primary flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold hover:bg-slate-500/10"
                >
                  <Award className="h-4 w-4 text-amber-500" />
                  <span>CEFR Level Placement Check</span>
                </button>

                <a
                  href={api.backupUrl()}
                  onClick={() => setSettingsOpen(false)}
                  className="text-studio-primary flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold hover:bg-slate-500/10"
                >
                  <Download className="h-4 w-4 text-emerald-500" />
                  <span>Export Offline Progress ZIP</span>
                </a>
              </div>
            )}
          </div>

          <ProfileSwitcher
            profiles={profiles}
            activeProfile={activeProfile}
            activeLang={activeLang}
            onSelectProfile={onSelectProfile}
            onCreateNewProfile={onCreateNewProfile}
            onOpenProfile={onOpenProfile}
            onSignOut={onSignOut}
          />
        </div>
      </div>
    </header>
  );
}
