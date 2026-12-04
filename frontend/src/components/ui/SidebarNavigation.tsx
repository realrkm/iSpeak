"use client";

import React from "react";
import {
  BarChart3,
  BadgeCheck,
  BookOpen,
  Headphones,
  Download,
  Globe,
  Mic,
  RefreshCw,
  CalendarCheck,
  BookMarked,
} from "lucide-react";
import type { ModelsPayload } from "@/lib/types";
import { OfflineEngineStatus } from "./OfflineEngineStatus";

export type NavTab =
  | "path"
  | "stories"
  | "exams"
  | "coach"
  | "handbook"
  | "tutor"
  | "review"
  | "ledger"
  | "models"
  | "settings"
  | "profile";

export interface SidebarNavigationProps {
  activeTab: NavTab;
  dueCardsCount: number;
  models: ModelsPayload | null;
  backendError?: string | null;
  onSelectTab: (tab: NavTab) => void;
  onOpenPlacement: () => void;
}

export const PRIMARY_NAV_ITEMS: {
  id: NavTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "path", label: "Learning Path", shortLabel: "Path", icon: BookOpen },
  { id: "stories", label: "Listening Stories", shortLabel: "Stories", icon: Headphones },
  { id: "exams", label: "Exams & Checkpoints", shortLabel: "Exams", icon: BadgeCheck },
  { id: "coach", label: "Daily Coach & Mistakes", shortLabel: "Study Coach", icon: CalendarCheck },
  { id: "handbook", label: "Grammar & Writing", shortLabel: "Reference", icon: BookMarked },
  { id: "tutor", label: "Live Voice Tutor", shortLabel: "Tutor", icon: Mic },
  { id: "review", label: "FSRS Review", shortLabel: "Review", icon: RefreshCw },
  { id: "ledger", label: "Mastery Ledger", shortLabel: "Mastery", icon: BarChart3 },
  { id: "models", label: "Offline AI", shortLabel: "Offline AI", icon: Download },
];

export function SidebarNavigation({
  activeTab,
  dueCardsCount,
  models,
  backendError,
  onSelectTab,
  onOpenPlacement,
}: SidebarNavigationProps) {
  return (
    <aside
      id="primary-sidebar-navigation"
      aria-label="Primary Sidebar Navigation"
      className="hidden w-[256px] shrink-0 flex-col justify-between overflow-y-auto border-r border-[var(--border-subtle)] bg-[var(--surface-nav)] px-4 py-6 lg:sticky lg:top-[69px] lg:flex lg:h-[calc(100vh-69px)]"
    >
      {/* Navigation Links */}
      <nav className="space-y-1.5">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={active ? "page" : undefined}
              className={`group relative flex min-h-[48px] w-full items-center justify-between rounded-2xl px-4 py-3 text-left text-[15px] font-semibold transition-all ${
                active
                  ? "m3-btn-primary text-white"
                  : "text-studio-secondary hover:bg-indigo-500/[0.06] hover:text-studio-primary"
              }`}
            >
              <span className="flex min-w-0 flex-1 items-center gap-3.5">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition ${
                    active
                      ? "bg-white/18 text-white"
                      : "text-studio-primary group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                  }`}
                >
                  <Icon className="h-[19px] w-[19px]" />
                </span>
                <span className="min-w-0 flex-1 text-left leading-[1.15]">{item.label}</span>
              </span>

              {item.id === "review" && dueCardsCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                    active
                      ? "bg-white/25 text-white"
                      : "bg-indigo-600/12 text-indigo-700 dark:bg-indigo-500/25 dark:text-indigo-200"
                  }`}
                >
                  {dueCardsCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom Status & Brand Inspiration Card */}
      <div className="mt-8 space-y-3.5">
        <OfflineEngineStatus
          models={models}
          backendError={backendError}
          onOpenModels={() => onSelectTab("models")}
        />

        <div className="relative overflow-hidden rounded-2xl border border-indigo-500/15 bg-gradient-to-br from-indigo-500/[0.08] via-violet-500/[0.06] to-fuchsia-500/[0.08] p-4 text-center">
          <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-indigo-600/12 text-indigo-600 dark:bg-indigo-400/20 dark:text-indigo-300">
            <Globe className="h-5 w-5" />
          </div>
          <div className="text-studio-primary text-xs font-extrabold leading-snug">
            Master Languages.
            <br />
            Open New Worlds.
          </div>
          <button
            type="button"
            onClick={onOpenPlacement}
            className="mt-2.5 inline-flex items-center justify-center rounded-lg bg-white/80 px-3 py-1 text-[11px] font-bold text-indigo-700 shadow-2xs transition hover:bg-white dark:bg-slate-900/70 dark:text-indigo-300 dark:hover:bg-slate-900"
          >
            CEFR Placement Check →
          </button>
        </div>
      </div>
    </aside>
  );
}
