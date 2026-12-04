"use client";

import React, { useState } from "react";
import {
  Award,
  Download,
  Flame,
  Lock,
  Shield,
  Star,
  Trash2,
  Trophy,
  Upload,
  UserRound,
} from "lucide-react";
import { api } from "@/lib/api";
import type { LanguageCode, Profile } from "@/lib/types";

interface ProfileViewProps {
  profile: Profile | null;
  languageCode: LanguageCode;
  wordsMastered: number;
  onUpdateProfile: (profile: Profile) => void;
  onDeleteProfile: (profileId: string) => void;
}

export function ProfileView({
  profile,
  languageCode,
  wordsMastered,
  onUpdateProfile,
  onDeleteProfile,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile?.display_name.replace(/\s*\(Default\)\s*/i, "").trim() || "");
  const [goal, setGoal] = useState(profile?.daily_xp_goal || 100);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [backupFile, setBackupFile] = useState<File | null>(null);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);

  if (!profile) {
    return <div className="m3-card rounded-3xl p-8 text-center text-sm text-studio-muted">No learner profile selected.</div>;
  }

  const langState = profile.languages[languageCode];
  const saveProfile = async () => {
    const updated = await api.updateProfile(profile.id, { display_name: name.trim() || profile.display_name, daily_xp_goal: goal });
    onUpdateProfile(updated);
    setEditing(false);
  };

  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const restoreBackup = async () => {
    if (!backupFile) return;
    if (!window.confirm("Restore this backup and replace all current learner data and saved clips?")) return;
    setRestoring(true);
    setBackupError(null);
    setBackupMessage(null);
    try {
      const result = await api.importBackup(backupFile);
      setBackupMessage(
        `Restored ${result.profile_count} profile(s) and ${result.clip_count} audio clip(s). Reload iSpeak to use the restored data.`
      );
    } catch (reason) {
      setBackupError(reason instanceof Error ? reason.message : "Backup restore failed.");
    } finally {
      setRestoring(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="m3-card h-fit rounded-3xl p-6 text-center">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full text-2xl font-extrabold text-white ring-4 ring-indigo-500/15" style={{ background: `linear-gradient(135deg, ${profile.avatar_color}, #7C3AED)` }}>
          {initials || <UserRound className="h-10 w-10" />}
        </div>
        {editing ? (
          <div className="mt-5 space-y-3 text-left">
            <label className="text-studio-muted text-xs font-bold">Display name
              <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 py-2.5 text-sm text-[var(--text-primary)]" />
            </label>
            <label className="text-studio-muted text-xs font-bold">Daily XP goal
              <select value={goal} onChange={(e) => setGoal(Number(e.target.value))} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 py-2.5 text-sm text-[var(--text-primary)]">
                <option value={50}>50 XP · Casual</option>
                <option value={100}>100 XP · Regular</option>
                <option value={150}>150 XP · Intensive</option>
              </select>
            </label>
            <button type="button" onClick={() => void saveProfile()} className="m3-btn-primary w-full rounded-full py-2.5 text-sm font-bold text-white">Save Changes</button>
            <button type="button" onClick={() => setEditing(false)} className="m3-subcard w-full rounded-full py-2.5 text-sm font-bold text-studio-secondary">Cancel</button>
          </div>
        ) : (
          <>
            <h2 className="text-studio-primary mt-4 text-xl font-extrabold">{profile.display_name.replace(/\s*\(Default\)\s*/i, "").trim()}</h2>
            <div className="mt-1 inline-flex rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-extrabold text-emerald-600">Premium Learner</div>
            <button type="button" onClick={() => setEditing(true)} className="m3-btn-primary mt-5 w-full rounded-full py-2.5 text-sm font-bold text-white">Edit Profile</button>
          </>
        )}
        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="m3-subcard rounded-2xl p-3"><Trophy className="mx-auto h-5 w-5 text-amber-500" /><div className="text-studio-primary mt-1 text-lg font-extrabold">{profile.languages[languageCode]?.total_xp || 0}</div><div className="text-studio-muted text-[10px] font-bold">XP</div></div>
          <div className="m3-subcard rounded-2xl p-3"><Flame className="mx-auto h-5 w-5 text-orange-500" /><div className="text-studio-primary mt-1 text-lg font-extrabold">{profile.current_streak}</div><div className="text-studio-muted text-[10px] font-bold">Days</div></div>
          <div className="m3-subcard rounded-2xl p-3"><Award className="mx-auto h-5 w-5 text-indigo-500" /><div className="text-studio-primary mt-1 text-lg font-extrabold">{langState?.selected_cefr_level || "A1"}</div><div className="text-studio-muted text-[10px] font-bold">Level</div></div>
        </div>
      </aside>

      <div className="space-y-5">
        <section className="m3-card rounded-3xl p-5">
          <h3 className="text-studio-primary text-lg font-extrabold">Learning Preferences</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="m3-subcard rounded-2xl p-4"><Star className="h-5 w-5 text-amber-500" /><div className="text-studio-primary mt-2 text-sm font-bold">{wordsMastered} words mastered</div></div>
            <div className="m3-subcard rounded-2xl p-4"><Shield className="h-5 w-5 text-emerald-500" /><div className="text-studio-primary mt-2 text-sm font-bold">Offline profile</div></div>
            <div className="m3-subcard rounded-2xl p-4"><Lock className="h-5 w-5 text-indigo-500" /><div className="text-studio-primary mt-2 text-sm font-bold">Private on-device data</div></div>
          </div>
        </section>

        <section className="m3-card rounded-3xl p-5">
          <h3 className="text-studio-primary text-lg font-extrabold">Account &amp; Privacy</h3>
          <div className="mt-4 space-y-2">
            <a href={api.backupUrl()} className="m3-subcard flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold text-studio-primary"><span className="flex items-center gap-2"><Download className="h-4 w-4 text-indigo-500" />Export learning data</span><span>→</span></a>
            <div className="m3-subcard space-y-3 rounded-2xl p-4">
              <div>
                <div className="text-studio-primary flex items-center gap-2 text-sm font-bold">
                  <Upload className="h-4 w-4 text-indigo-500" /> Restore learning data
                </div>
                <p className="text-studio-muted mt-1 text-xs">Choose an iSpeak ZIP backup. Restoring replaces current profiles, progress, and clips.</p>
              </div>
              <input
                type="file"
                accept=".zip,application/zip"
                onChange={(event) => {
                  setBackupFile(event.target.files?.[0] || null);
                  setBackupMessage(null);
                  setBackupError(null);
                }}
                className="text-studio-secondary block w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-indigo-500/10 file:px-3 file:py-2 file:font-bold"
              />
              <button
                type="button"
                disabled={!backupFile || restoring}
                onClick={() => void restoreBackup()}
                className="m3-btn-primary rounded-full px-4 py-2 text-xs font-extrabold text-white disabled:opacity-50"
              >
                {restoring ? "Validating and restoring…" : "Restore backup"}
              </button>
              {backupError && <p role="alert" className="text-xs font-semibold text-rose-600">{backupError}</p>}
              {backupMessage && (
                <div className="space-y-2">
                  <p role="status" className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{backupMessage}</p>
                  <button type="button" onClick={() => window.location.reload()} className="m3-btn-tonal rounded-full px-4 py-2 text-xs font-bold">Reload now</button>
                </div>
              )}
            </div>
            {!deleteConfirm ? (
              <button type="button" onClick={() => setDeleteConfirm(true)} className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold text-rose-600 hover:bg-rose-500/10"><span className="flex items-center gap-2"><Trash2 className="h-4 w-4" />Delete account</span><span>→</span></button>
            ) : (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4">
                <div className="text-sm font-bold text-rose-700 dark:text-rose-300">Permanently delete this learner and all local progress?</div>
                <div className="mt-3 flex gap-2"><button type="button" onClick={() => onDeleteProfile(profile.id)} className="rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white">Delete Permanently</button><button type="button" onClick={() => setDeleteConfirm(false)} className="m3-subcard rounded-full px-4 py-2 text-xs font-bold text-studio-secondary">Cancel</button></div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
