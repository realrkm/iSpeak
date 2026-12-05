"use client";

import React, { useState } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import type { LanguageCode, LanguageMeta, ModelsPayload, Profile } from "@/lib/types";
import { ResponsiveNavigation } from "./ResponsiveNavigation";
import { type NavTab, SidebarNavigation } from "./SidebarNavigation";
import { TopNavigation } from "./TopNavigation";

export interface AppShellProps {
  activeTab: NavTab;
  activeLang: LanguageCode;
  dialectVariant: string;
  currentLangMeta?: LanguageMeta;
  profiles: Profile[];
  activeProfile: Profile | null;
  totalXp: number;
  dueCardsCount: number;
  models: ModelsPayload | null;
  backendError: string | null;
  darkMode: boolean;
  isLessonActive: boolean;
  onToggleDarkMode: () => void;
  onSelectTab: (tab: NavTab) => void;
  onSelectLanguage: (code: LanguageCode) => void;
  onSelectVariant: (variant: string) => void;
  onSelectProfile: (profileId: string) => void;
  onCreateNewProfile: () => void;
  onOpenPlacement: () => void;
  onOpenSettings: () => void;
  onOpenProfile: () => void;
  onSignOut: () => void;
  onRetryBackend: () => void;
  onResetToDashboard: () => void;
  children: React.ReactNode;
}

export function AppShell({
  activeTab,
  activeLang,
  dialectVariant,
  currentLangMeta,
  profiles,
  activeProfile,
  totalXp,
  dueCardsCount,
  models,
  backendError,
  darkMode,
  isLessonActive,
  onToggleDarkMode,
  onSelectTab,
  onSelectLanguage,
  onSelectVariant,
  onSelectProfile,
  onCreateNewProfile,
  onOpenPlacement,
  onOpenSettings,
  onOpenProfile,
  onSignOut,
  onRetryBackend,
  onResetToDashboard,
  children,
}: AppShellProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarVisible, setSidebarVisible] = useState(true);

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
      <TopNavigation
        activeLang={activeLang}
        dialectVariant={dialectVariant}
        currentLangMeta={currentLangMeta}
        profiles={profiles}
        activeProfile={activeProfile}
        totalXp={totalXp}
        darkMode={darkMode}
        sidebarVisible={sidebarVisible}
        showSidebarToggle={!isLessonActive}
        onToggleSidebar={() => setSidebarVisible((visible) => !visible)}
        onToggleDarkMode={onToggleDarkMode}
        onSelectLanguage={onSelectLanguage}
        onSelectVariant={onSelectVariant}
        onSelectProfile={onSelectProfile}
        onCreateNewProfile={onCreateNewProfile}
        onOpenPlacement={onOpenPlacement}
        onOpenSettings={onOpenSettings}
        onOpenProfile={onOpenProfile}
        onSignOut={onSignOut}
        onOpenMobileDrawer={() => setDrawerOpen(true)}
        onResetToDashboard={onResetToDashboard}
      />

      <div className="flex flex-1">
        {!isLessonActive && sidebarVisible && (
          <SidebarNavigation
            activeTab={activeTab}
            dueCardsCount={dueCardsCount}
            models={models}
            backendError={backendError}
            onSelectTab={onSelectTab}
            onOpenPlacement={onOpenPlacement}
          />
        )}

        <main
          className={`min-w-0 flex-1 px-4 py-6 sm:px-7 lg:px-8 ${
            isLessonActive ? "pb-10" : "pb-24 lg:pb-10"
          }`}
        >
          <div className="mx-auto max-w-[1220px]">
            {backendError && (
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/35 bg-rose-500/10 px-4 py-3 text-sm font-medium text-rose-700 dark:text-rose-200">
                <span className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-500" />
                  <span>Local Offline AI Engine Unreachable: {backendError}</span>
                </span>
                <button
                  type="button"
                  onClick={onRetryBackend}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs hover:bg-rose-500"
                >
                  <RefreshCw className="h-3.5 w-3.5" /> Retry Connection
                </button>
              </div>
            )}

            {children}
          </div>
        </main>
      </div>

      <ResponsiveNavigation
        drawerOpen={drawerOpen}
        activeTab={activeTab}
        activeLang={activeLang}
        dialectVariant={dialectVariant}
        currentLangMeta={currentLangMeta}
        dueCardsCount={dueCardsCount}
        models={models}
        backendError={backendError}
        darkMode={darkMode}
        hideBottomBar={isLessonActive}
        onCloseDrawer={() => setDrawerOpen(false)}
        onSelectTab={onSelectTab}
        onSelectLanguage={onSelectLanguage}
        onSelectVariant={onSelectVariant}
        onOpenPlacement={onOpenPlacement}
        onToggleDarkMode={onToggleDarkMode}
      />
    </div>
  );
}
