"use client";

import React from "react";
import { Award, Mic, Moon, Sun, X } from "lucide-react";
import { LANGUAGE_THEMES, LanguageFlag, ORDERED_LANGUAGES } from "@/lib/brand";
import type { LanguageCode, LanguageMeta, ModelsPayload } from "@/lib/types";
import { OfflineEngineStatus } from "./OfflineEngineStatus";
import { type NavTab, PRIMARY_NAV_ITEMS } from "./SidebarNavigation";

export interface ResponsiveNavigationProps {
  drawerOpen: boolean;
  activeTab: NavTab;
  activeLang: LanguageCode;
  dialectVariant: string;
  currentLangMeta?: LanguageMeta;
  dueCardsCount: number;
  models: ModelsPayload | null;
  backendError?: string | null;
  darkMode: boolean;
  hideBottomBar?: boolean;
  onCloseDrawer: () => void;
  onSelectTab: (tab: NavTab) => void;
  onSelectLanguage: (code: LanguageCode) => void;
  onSelectVariant: (variant: string) => void;
  onOpenPlacement: () => void;
  onToggleDarkMode: () => void;
}

export function ResponsiveNavigation({
  drawerOpen,
  activeTab,
  activeLang,
  dialectVariant,
  currentLangMeta,
  dueCardsCount,
  models,
  backendError,
  darkMode,
  hideBottomBar = false,
  onCloseDrawer,
  onSelectTab,
  onSelectLanguage,
  onSelectVariant,
  onOpenPlacement,
  onToggleDarkMode,
}: ResponsiveNavigationProps) {
  return (
    <>
      {/* Tablet & Mobile Slide-Over Navigation Drawer */}
      {drawerOpen && (
        <div id="responsive-navigation-drawer" className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Primary navigation sidebar">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={onCloseDrawer}
          />
          <div className="relative z-10 flex h-full w-78 max-w-[85vw] flex-col justify-between overflow-y-auto bg-[var(--surface-nav)] p-5 shadow-2xl">
            <div className="space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#4F46E5] to-[#7C3AED] text-white shadow">
                    <Mic className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-studio-primary text-base font-extrabold">iSpeak</div>
                    <div className="text-studio-muted text-[11px]">Learn • Speak • Go Global</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onCloseDrawer}
                  aria-label="Close navigation sidebar"
                  className="m3-subcard text-studio-secondary flex h-9 w-9 items-center justify-center rounded-xl"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Navigation Items */}
              <nav className="space-y-1.5">
                {PRIMARY_NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onSelectTab(item.id);
                        onCloseDrawer();
                      }}
                      className={`flex min-h-[46px] w-full items-center justify-between rounded-2xl px-4 py-2.5 text-left text-sm font-semibold transition ${
                        active
                          ? "m3-btn-primary text-white"
                          : "text-studio-secondary hover:bg-indigo-500/[0.07]"
                      }`}
                    >
                      <span className="flex min-w-0 flex-1 items-center gap-3">
                        <Icon className="h-[18px] w-[18px] shrink-0" />
                        <span className="min-w-0 flex-1 text-left leading-[1.15]">{item.label}</span>
                      </span>
                      {item.id === "review" && dueCardsCount > 0 && (
                        <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-xs font-bold">
                          {dueCardsCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>

              {/* Language Quick Grid */}
              <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
                <div className="text-studio-muted text-[11px] font-bold tracking-wider uppercase">
                  Languages
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {ORDERED_LANGUAGES.map((code) => {
                    const selected = activeLang === code;
                    return (
                      <button
                        key={code}
                        type="button"
                        onClick={() => onSelectLanguage(code)}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-2 text-xs font-bold transition ${
                          selected
                            ? "border-indigo-500/40 bg-indigo-600/12 text-indigo-700 dark:text-indigo-200"
                            : "m3-subcard text-studio-primary border-transparent"
                        }`}
                      >
                        <LanguageFlag code={code} size={18} />
                        <span className="truncate">{LANGUAGE_THEMES[code].name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dialect Variants */}
              {currentLangMeta && (
                <div className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
                  <div className="text-studio-muted text-[11px] font-bold tracking-wider uppercase">
                    Dialect &amp; Script Variant
                  </div>
                  <div className="space-y-1.5">
                    {currentLangMeta.variants.map((v) => (
                      <button
                        key={v.code}
                        type="button"
                        onClick={() => onSelectVariant(v.code)}
                        className={`w-full rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                          dialectVariant === v.code
                            ? "bg-indigo-600/12 text-indigo-700 dark:text-indigo-200"
                            : "m3-subcard text-studio-secondary"
                        }`}
                      >
                        {v.label}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onCloseDrawer();
                      onOpenPlacement();
                    }}
                    className="m3-btn-tonal mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold"
                  >
                    <Award className="h-4 w-4" /> Take CEFR Placement Check
                  </button>
                </div>
              )}
            </div>

            {/* Bottom Controls */}
            <div className="mt-6 space-y-3 border-t border-[var(--border-subtle)] pt-4">
              <OfflineEngineStatus
                models={models}
                backendError={backendError}
                onOpenModels={() => {
                  onSelectTab("models");
                  onCloseDrawer();
                }}
              />
              <button
                type="button"
                onClick={onToggleDarkMode}
                className="m3-subcard text-studio-primary flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-bold"
              >
                <span>Theme Mode</span>
                <span className="inline-flex items-center gap-1.5">
                  {darkMode ? (
                    <>
                      <Sun className="h-3.5 w-3.5 text-amber-400" /> Dark
                    </>
                  ) : (
                    <>
                      <Moon className="h-3.5 w-3.5 text-indigo-600" /> Light
                    </>
                  )}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Navigation Bar (< lg) */}
      {!hideBottomBar && (
        <nav
          aria-label="Mobile Bottom Navigation"
          className="m3-nav-surface fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-[var(--border-subtle)] px-1.5 py-1.5 lg:hidden"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex min-h-[50px] flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 text-[11px] font-bold transition ${
                  active
                    ? "text-indigo-600 dark:text-indigo-300"
                    : "text-studio-muted hover:text-studio-primary"
                }`}
              >
                <span
                  className={`flex h-7 w-11 items-center justify-center rounded-full transition ${
                    active ? "bg-indigo-600/14 dark:bg-indigo-500/25" : ""
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="max-w-full truncate">{item.shortLabel}</span>
                {item.id === "review" && dueCardsCount > 0 && (
                  <span className="absolute top-1 right-2.5 h-2 w-2 rounded-full bg-indigo-600" />
                )}
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
}
