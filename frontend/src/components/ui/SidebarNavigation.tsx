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
              className={`group relative flex min-h-[42px] w-full items-center justify-between rounded-[10px] px-3 py-2 text-left text-sm transition-colors ${
                active
                  ? "bg-[var(--primary-soft-strong)] font-semibold text-(--primary-text) before:absolute before:top-2.5 before:bottom-2.5 before:-left-4 before:w-[3px] before:rounded-r-full before:bg-(--primary-text)"
                  : "font-medium text-studio-secondary hover:bg-[var(--surface-2)] hover:text-studio-primary"
              }`}
            >
              <span className="flex min-w-0 flex-1 items-center gap-3.5">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition ${
                    active
                      ? "text-(--primary-text)"
                      : "text-studio-muted group-hover:text-studio-primary"
                  }`}
                >
                  <Icon className="h-[19px] w-[19px]" />
                </span>
                <span className="min-w-0 flex-1 text-left leading-[1.15]">{item.label}</span>
              </span>

              {item.id === "review" && dueCardsCount > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
                    "bg-(--primary) text-white"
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

        <div className="relative overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-2)] p-4 text-left">
          <div className="mx-auto mb-2 flex h-9 w-9 items-center justify-center rounded-full bg-brand-600/12 text-brand-600 dark:bg-brand-400/20 dark:text-brand-300">
            <Globe className="h-5 w-5" />
          </div>
          <div className="text-studio-primary text-xs font-semibold leading-snug">
            Master Languages.
            <br />
            Open New Worlds.
          </div>
          <button
            type="button"
            onClick={onOpenPlacement}
            className="mt-2.5 inline-flex items-center justify-center rounded-lg bg-white/80 px-3 py-1 text-[11px] font-semibold text-brand-700 shadow-2xs transition hover:bg-white dark:bg-slate-900/70 dark:text-brand-300 dark:hover:bg-slate-900"
          >
            CEFR Placement Check →
          </button>
        </div>
      </div>
    </aside>
  );
}
