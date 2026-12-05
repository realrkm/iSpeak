"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Check, ChevronDown, Flame, LogOut, Plus, Sparkles } from "lucide-react";
import type { LanguageCode, Profile } from "@/lib/types";

export interface ProfileSwitcherProps {
  profiles: Profile[];
  activeProfile: Profile | null;
  activeLang: LanguageCode;
  onSelectProfile: (profileId: string) => void;
  onCreateNewProfile: () => void;
  onOpenProfile: () => void;
  onSignOut: () => void;
}

function getCleanName(name: string): string {
  return name.replace(/\s*\(Default\)\s*/i, "").trim() || name;
}

function getInitials(name: string): string {
  const clean = getCleanName(name);
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return clean.slice(0, 2).toUpperCase();
}

export function ProfileSwitcher({
  profiles,
  activeProfile,
  activeLang,
  onSelectProfile,
  onCreateNewProfile,
  onOpenProfile,
  onSignOut,
}: ProfileSwitcherProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onOutside);
    return () => document.removeEventListener("mousedown", onOutside);
  }, []);

  if (!activeProfile) return null;

  const shortName = getCleanName(activeProfile.display_name);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Active Learner Profile"
        className="flex min-h-[40px] items-center gap-2.5 rounded-full border border-transparent px-2 py-1 transition hover:border-slate-300/70 hover:bg-slate-500/[0.06] dark:hover:border-slate-700"
      >
        <span
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white shadow-sm ring-2 ring-brand-500/20"
          style={{
            background: `linear-gradient(145deg, ${activeProfile.avatar_color || "#0B7285"}, color-mix(in srgb, ${activeProfile.avatar_color || "#0B7285"} 68%, #000))`,
          }}
        >
          {activeProfile.avatar_data_url ? <Image src={activeProfile.avatar_data_url} alt="" width={36} height={36} unoptimized className="h-full w-full object-cover" /> : getInitials(activeProfile.display_name)}
        </span>
        <span className="text-studio-primary hidden max-w-[110px] truncate text-sm font-semibold sm:inline">
          {shortName}
        </span>
        <ChevronDown className="text-studio-muted hidden h-4 w-4 sm:inline" />
      </button>

      {open && (
        <div className="m3-card absolute right-0 z-50 mt-2 w-64 rounded-2xl p-2.5 shadow-2xl">
          <div className="text-studio-muted px-2.5 py-1.5 text-[11px] font-semibold tracking-wider uppercase">
            Learner Profiles (Offline SQLite)
          </div>
          <div className="mt-1 max-h-60 space-y-1 overflow-y-auto">
            {profiles.map((prof) => {
              const selected = prof.id === activeProfile.id;
              const xp = prof.languages?.[activeLang]?.total_xp || 0;
              return (
                <button
                  key={prof.id}
                  type="button"
                  onClick={() => {
                    onSelectProfile(prof.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left transition ${
                    selected
                      ? "bg-brand-600/10 text-brand-700 dark:bg-brand-500/20 dark:text-brand-200"
                      : "text-studio-primary hover:bg-slate-500/10"
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                      style={{ backgroundColor: prof.avatar_color || "#0B7285" }}
                    >
                      {prof.avatar_data_url ? <Image src={prof.avatar_data_url} alt="" width={32} height={32} unoptimized className="h-full w-full object-cover" /> : getInitials(prof.display_name)}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">{prof.display_name}</div>
                      <div className="text-studio-muted flex items-center gap-2 text-[11px]">
                        <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400">
                          <Flame className="h-3 w-3" /> {prof.current_streak}d
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <Sparkles className="h-3 w-3" /> {xp} XP
                        </span>
                      </div>
                    </div>
                  </div>
                  {selected && <Check className="h-4 w-4 shrink-0 text-brand-600 dark:text-brand-300" />}
                </button>
              );
            })}
          </div>

          <div className="mt-2 border-t border-slate-200/70 pt-2 dark:border-slate-800">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenProfile();
              }}
              className="mb-1 flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-studio-primary hover:bg-slate-500/10"
            >
              <Sparkles className="h-4 w-4" />
              My Profile
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onCreateNewProfile();
              }}
              className="m3-btn-tonal flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              New Learner Profile
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onSignOut();
              }}
              className="mt-1 flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/10"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
