"use client";

import React, { useEffect, useRef, useState } from "react";
import { Award, Check, ChevronDown, Globe2 } from "lucide-react";
import { LANGUAGE_THEMES, LanguageFlag, ORDERED_LANGUAGES } from "@/lib/brand";
import type { LanguageCode, LanguageMeta } from "@/lib/types";

export interface LanguageSelectorProps {
  activeLang: LanguageCode;
  dialectVariant: string;
  currentLangMeta?: LanguageMeta;
  onSelectLanguage: (code: LanguageCode) => void;
  onSelectVariant: (variant: string) => void;
  onOpenPlacement: () => void;
}

export function LanguageSelector({
  activeLang,
  dialectVariant,
  currentLangMeta,
  onSelectLanguage,
  onSelectVariant,
  onOpenPlacement,
}: LanguageSelectorProps) {
  const [openMenu, setOpenMenu] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpenMenu(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div ref={wrapRef} className="relative flex items-center">
      {/* Desktop Horizontal Flag Pill Bar */}
      <div
        role="tablist"
        aria-label="Target Language Selector"
        className="hidden items-center gap-2 lg:flex"
      >
        {ORDERED_LANGUAGES.map((code) => {
          const isSelected = activeLang === code;
          const meta = LANGUAGE_THEMES[code];
          return (
            <button
              key={code}
              role="tab"
              aria-selected={isSelected}
              type="button"
              onClick={() => {
                if (isSelected) {
                  setOpenMenu((o) => !o);
                } else {
                  onSelectLanguage(code);
                  setOpenMenu(false);
                }
              }}
              className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold transition-all ${
                isSelected
                  ? "m3-btn-primary text-white"
                  : "m3-card text-studio-primary hover:border-indigo-400/50 hover:bg-indigo-500/[0.04]"
              }`}
            >
              <LanguageFlag code={code} size={20} />
              <span>{meta.name}</span>
              {isSelected && <ChevronDown className="h-3.5 w-3.5 opacity-90" />}
            </button>
          );
        })}
      </div>

      {/* Compact Tablet & Mobile Trigger (< lg) */}
      <button
        type="button"
        onClick={() => setOpenMenu((o) => !o)}
        aria-label="Select learning language and dialect"
        className="m3-btn-primary inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-white lg:hidden"
      >
        <LanguageFlag code={activeLang} size={18} />
        <span>{LANGUAGE_THEMES[activeLang].name}</span>
        <ChevronDown className="h-3.5 w-3.5 opacity-90" />
      </button>

      {/* Dialect, Script & Language Popover */}
      {openMenu && (
        <div className="m3-card absolute top-full left-0 z-50 mt-2 w-72 rounded-2xl p-3 shadow-2xl sm:left-auto sm:right-0 md:left-0">
          {/* Mobile & Tablet Language Switcher List */}
          <div className="mb-3 border-b border-slate-200/70 pb-2.5 lg:hidden dark:border-slate-800">
            <div className="text-studio-muted mb-1.5 px-2 text-[11px] font-bold tracking-wider uppercase">
              Target Language
            </div>
            <div className="grid grid-cols-1 gap-1">
              {ORDERED_LANGUAGES.map((code) => {
                const selected = code === activeLang;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      onSelectLanguage(code);
                    }}
                    className={`flex items-center justify-between rounded-xl px-2.5 py-2 text-sm font-semibold transition ${
                      selected
                        ? "bg-indigo-600/12 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
                        : "text-studio-primary hover:bg-slate-500/10"
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <LanguageFlag code={code} size={20} />
                      <span>{LANGUAGE_THEMES[code].name}</span>
                      <span className="text-studio-muted text-xs font-normal">
                        ({LANGUAGE_THEMES[code].englishName})
                      </span>
                    </span>
                    {selected && <Check className="h-4 w-4 text-indigo-600 dark:text-indigo-300" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dialect & Script Variants */}
          {currentLangMeta && currentLangMeta.variants.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-studio-muted flex items-center gap-1.5 px-2 text-[11px] font-bold tracking-wider uppercase">
                <Globe2 className="h-3.5 w-3.5" />
                {currentLangMeta.name} Dialect &amp; Script
              </div>
              {currentLangMeta.variants.map((v) => {
                const active = dialectVariant === v.code;
                return (
                  <button
                    key={v.code}
                    type="button"
                    onClick={() => {
                      onSelectVariant(v.code);
                      setOpenMenu(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                      active
                        ? "bg-indigo-600/10 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-200"
                        : "text-studio-secondary hover:bg-slate-500/10"
                    }`}
                  >
                    <span>{v.label}</span>
                    {active && <Check className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-300" />}
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-2.5 border-t border-slate-200/70 pt-2.5 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setOpenMenu(false);
                onOpenPlacement();
              }}
              className="m3-btn-tonal flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold"
            >
              <Award className="h-4 w-4" />
              Take {LANGUAGE_THEMES[activeLang].englishName} Placement Check
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
