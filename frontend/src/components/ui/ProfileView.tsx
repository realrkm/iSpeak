"use client";

import React, { useState } from "react";
import NextImage from "next/image";
import {
  Award,
  CheckCircle2,
  Download,
  Flame,
  KeyRound,
  LockKeyhole,
  LogOut,
  Shield,
  Star,
  Trash2,
  Trophy,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { api } from "@/lib/api";
import type { LanguageCode, Profile } from "@/lib/types";

interface ProfileViewProps {
  profile: Profile | null;
  languageCode: LanguageCode;
  wordsMastered: number;
  onUpdateProfile: (profile: Profile) => void;
  onDeleteProfile: (profileId: string) => Promise<void>;
  onSignOut: () => void;
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

function cleanName(value: string) {
  return value.replace(/\s*\(Default\)\s*/i, "").trim();
}

async function resizePhoto(file: File): Promise<string> {
  if (file.size > 10 * 1024 * 1024) throw new Error("Choose an image smaller than 10 MB.");
  const source = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.onload = () => typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("The selected image is invalid."));
    reader.readAsDataURL(file);
  });
  const image = await new Promise<HTMLImageElement>((resolve, reject) => {
    const loaded = new Image();
    loaded.onerror = () => reject(new Error("The selected file is not a readable image."));
    loaded.onload = () => resolve(loaded);
    loaded.src = source;
  });
  const scale = Math.min(1, 512 / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not prepare the profile photo.");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

export function ProfileView({
  profile,
  languageCode,
  wordsMastered,
  onUpdateProfile,
  onDeleteProfile,
  onSignOut,
  onChangePassword,
}: ProfileViewProps) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(() => profile ? cleanName(profile.display_name) : "");
  const [goal, setGoal] = useState(() => profile?.daily_xp_goal || 100);
  const [avatarData, setAvatarData] = useState<string | null>(() => profile?.avatar_data_url || null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [passwordForm, setPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleteName, setDeleteName] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [backupFile, setBackupFile] = useState<File | null>(null);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const [backupError, setBackupError] = useState<string | null>(null);
  const [restoring, setRestoring] = useState(false);

  if (!profile) {
    return <div className="m3-card rounded-3xl p-8 text-center text-sm text-studio-muted">No learner profile selected.</div>;
  }

  const langState = profile.languages[languageCode];
  const displayedName = cleanName(profile.display_name);
  const initials = displayedName.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  const xp = langState?.total_xp || 0;
  const achievements = [
    { title: "First 100 XP", earned: xp >= 100, icon: <Trophy className="h-4 w-4" /> },
    { title: "3-day study streak", earned: profile.longest_streak >= 3, icon: <Flame className="h-4 w-4" /> },
    { title: "Vocabulary explorer", earned: wordsMastered >= 10, icon: <Star className="h-4 w-4" /> },
  ];

  const saveProfile = async () => {
    setSavingProfile(true);
    setProfileError(null);
    try {
      const payload: { display_name: string; daily_xp_goal: number; avatar_data_url?: string } = {
        display_name: name.trim() || displayedName,
        daily_xp_goal: goal,
      };
      if (avatarData !== profile.avatar_data_url) payload.avatar_data_url = avatarData || "";
      onUpdateProfile(await api.updateProfile(profile.id, payload));
      setEditing(false);
    } catch (reason) {
      setProfileError(reason instanceof Error ? reason.message : "Could not save your profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePhoto = async (file?: File) => {
    if (!file) return;
    setProfileError(null);
    try {
      setAvatarData(await resizePhoto(file));
    } catch (reason) {
      setProfileError(reason instanceof Error ? reason.message : "Could not prepare your photo.");
    }
  };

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

  const savePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);
    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }
    setSavingPassword(true);
    try {
      await onChangePassword(currentPassword, newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPasswordForm(false);
      setPasswordMessage("Your local password was changed.");
    } catch (reason) {
      setPasswordError(reason instanceof Error ? reason.message : "Could not change your password.");
    } finally {
      setSavingPassword(false);
    }
  };

  const confirmDelete = async () => {
    if (deleteName.trim() !== displayedName) return;
    setDeleting(true);
    setDeleteError(null);
    try {
      await onDeleteProfile(profile.id);
    } catch (reason) {
      setDeleteError(reason instanceof Error ? reason.message : "Could not delete this account.");
      setDeleting(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="m3-card h-fit rounded-3xl p-6 text-center">
        <div className="relative mx-auto h-24 w-24">
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full text-2xl font-bold text-white ring-4 ring-brand-500/15" style={{ background: `linear-gradient(145deg, ${profile.avatar_color}, color-mix(in srgb, ${profile.avatar_color} 68%, #000))` }}>
            {avatarData ? <NextImage src={avatarData} alt={`${displayedName} profile`} width={96} height={96} unoptimized className="h-full w-full object-cover" /> : initials || <UserRound className="h-10 w-10" />}
          </div>
          {editing && <label title="Choose profile photo" className="absolute -bottom-1 -right-1 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-brand-600 text-white shadow-lg"><Upload className="h-4 w-4" /><input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => void handlePhoto(event.target.files?.[0])} /></label>}
        </div>
        {editing ? (
          <div className="mt-5 space-y-3 text-left">
            <label className="text-studio-muted block text-xs font-semibold">Display name
              <input value={name} onChange={(event) => setName(event.target.value)} maxLength={40} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 py-2.5 text-sm text-[var(--text-primary)]" />
            </label>
            <label className="text-studio-muted block text-xs font-semibold">Daily XP goal
              <select value={goal} onChange={(event) => setGoal(Number(event.target.value))} className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-2)] px-3 py-2.5 text-sm text-[var(--text-primary)]">
                <option value={50}>50 XP · Casual</option>
                <option value={100}>100 XP · Regular</option>
                <option value={150}>150 XP · Intensive</option>
              </select>
            </label>
            {avatarData && <button type="button" onClick={() => setAvatarData("")} className="text-xs font-semibold text-rose-600">Remove profile photo</button>}
            {profileError && <p role="alert" className="text-xs font-semibold text-rose-600">{profileError}</p>}
            <button type="button" disabled={savingProfile} onClick={() => void saveProfile()} className="m3-btn-primary w-full rounded-full py-2.5 text-sm font-semibold text-white disabled:opacity-50">{savingProfile ? "Saving…" : "Save Changes"}</button>
            <button type="button" disabled={savingProfile} onClick={() => { setEditing(false); setProfileError(null); setName(displayedName); setGoal(profile.daily_xp_goal); setAvatarData(profile.avatar_data_url); }} className="m3-subcard w-full rounded-full py-2.5 text-sm font-semibold text-studio-secondary">Cancel</button>
          </div>
        ) : (
          <>
            <h2 className="text-studio-primary mt-4 text-xl font-bold">{displayedName}</h2>
            {profile.email && <div className="text-studio-muted mt-1 break-all text-xs">{profile.email}</div>}
            <div className="mt-2 inline-flex rounded-full bg-brand-500/10 px-3 py-1 text-xs font-semibold text-brand-600 dark:text-brand-300">Local learner</div>
            <button type="button" onClick={() => { setEditing(true); setProfileError(null); }} className="m3-btn-primary mt-5 w-full rounded-full py-2.5 text-sm font-semibold text-white">Edit Profile</button>
          </>
        )}
        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="m3-subcard rounded-2xl p-3"><Trophy className="mx-auto h-5 w-5 text-amber-500" /><div className="text-studio-primary mt-1 text-lg font-bold">{xp}</div><div className="text-studio-muted text-[10px] font-semibold">XP · {languageCode.toUpperCase()}</div></div>
          <div className="m3-subcard rounded-2xl p-3"><Flame className="mx-auto h-5 w-5 text-orange-500" /><div className="text-studio-primary mt-1 text-lg font-bold">{profile.current_streak}</div><div className="text-studio-muted text-[10px] font-semibold">Day streak</div></div>
          <div className="m3-subcard rounded-2xl p-3"><Award className="mx-auto h-5 w-5 text-brand-500" /><div className="text-studio-primary mt-1 text-lg font-bold">{langState?.selected_cefr_level || "A1"}</div><div className="text-studio-muted text-[10px] font-semibold">CEFR</div></div>
        </div>
      </aside>

      <div className="space-y-5">
        <section className="m3-card rounded-3xl p-5">
          <h3 className="text-studio-primary text-lg font-bold">Learning Statistics &amp; Achievements</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="m3-subcard rounded-2xl p-4"><Star className="h-5 w-5 text-amber-500" /><div className="text-studio-primary mt-2 text-sm font-semibold">{wordsMastered} words mastered</div><div className="text-studio-muted mt-1 text-xs">Across your active language</div></div>
            <div className="m3-subcard rounded-2xl p-4"><Flame className="h-5 w-5 text-orange-500" /><div className="text-studio-primary mt-2 text-sm font-semibold">{profile.longest_streak} days longest streak</div><div className="text-studio-muted mt-1 text-xs">Learning streak record</div></div>
            <div className="m3-subcard rounded-2xl p-4"><Shield className="h-5 w-5 text-emerald-500" /><div className="text-studio-primary mt-2 text-sm font-semibold">Private on-device data</div><div className="text-studio-muted mt-1 text-xs">No cloud account sync</div></div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3">
            {achievements.map((achievement) => (
              <div key={achievement.title} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${achievement.earned ? "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300" : "border-[var(--border-subtle)] text-studio-muted"}`}>
                {achievement.earned ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : achievement.icon}
                <span>{achievement.title}{achievement.earned ? " · Earned" : ""}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="m3-card rounded-3xl p-5">
          <h3 className="text-studio-primary text-lg font-bold">Learning Preferences</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div className="m3-subcard rounded-2xl p-4"><Award className="h-5 w-5 text-brand-500" /><div className="text-studio-primary mt-2 text-sm font-semibold">{langState?.selected_cefr_level || "A1"} level</div><div className="text-studio-muted mt-1 text-xs">Current course level</div></div>
            <div className="m3-subcard rounded-2xl p-4"><Star className="h-5 w-5 text-amber-500" /><div className="text-studio-primary mt-2 text-sm font-semibold">{profile.daily_xp_goal} XP daily goal</div><div className="text-studio-muted mt-1 text-xs">Change in Edit Profile or Settings</div></div>
            <div className="m3-subcard rounded-2xl p-4"><LockKeyhole className="h-5 w-5 text-emerald-500" /><div className="text-studio-primary mt-2 text-sm font-semibold">Offline profile</div><div className="text-studio-muted mt-1 text-xs">Stored in local SQLite</div></div>
          </div>
        </section>

        <section className="m3-card rounded-3xl p-5">
          <h3 className="text-studio-primary text-lg font-bold">Privacy &amp; Security</h3>
          <p className="text-studio-muted mt-1 text-xs">Local sign-in protects the app interface on this device; it is not device encryption or an authorization boundary for other software with local API access.</p>
          <div className="mt-4 space-y-2">
            {profile.email && (
              <div className="m3-subcard flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
                <div><div className="text-studio-primary text-sm font-semibold">Local account email</div><div className="text-studio-muted mt-0.5 break-all text-xs">{profile.email}</div></div>
                {!passwordForm && <button type="button" onClick={() => { setPasswordForm(true); setPasswordMessage(null); setPasswordError(null); }} className="min-h-10 rounded-full border border-[var(--border-subtle)] px-4 py-2 text-xs font-semibold text-studio-primary">Change password</button>}
              </div>
            )}
            {passwordForm && (
              <form onSubmit={(event) => void savePassword(event)} className="m3-subcard space-y-3 rounded-2xl p-4">
                <div className="text-studio-primary flex items-center gap-2 text-sm font-semibold"><KeyRound className="h-4 w-4 text-brand-500" />Change local password</div>
                <input type="password" autoComplete="current-password" required value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} placeholder="Current password" className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] px-3 py-2.5 text-sm text-[var(--text-primary)]" />
                <input type="password" autoComplete="new-password" minLength={10} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} placeholder="New password (10+ characters)" className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] px-3 py-2.5 text-sm text-[var(--text-primary)]" />
                <input type="password" autoComplete="new-password" minLength={10} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder="Confirm new password" className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-1)] px-3 py-2.5 text-sm text-[var(--text-primary)]" />
                {passwordError && <p role="alert" className="text-xs font-semibold text-rose-600">{passwordError}</p>}
                <div className="flex flex-wrap gap-2"><button disabled={savingPassword} className="m3-btn-primary min-h-10 rounded-full px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">{savingPassword ? "Saving…" : "Update password"}</button><button type="button" disabled={savingPassword} onClick={() => setPasswordForm(false)} className="m3-subcard min-h-10 rounded-full px-4 py-2 text-xs font-semibold text-studio-secondary">Cancel</button></div>
              </form>
            )}
            {passwordMessage && <p role="status" className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{passwordMessage}</p>}
            {!profile.email && <div className="m3-subcard rounded-2xl p-4 text-sm text-studio-secondary">This is a legacy local learner profile without email/password sign-in. Its learning data remains available on this device.</div>}

            <a href={api.backupUrl()} className="m3-subcard flex min-h-12 items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold text-studio-primary"><span className="flex items-center gap-2"><Download className="h-4 w-4 text-brand-500" />Export learning data</span><span>→</span></a>
            <div className="m3-subcard space-y-3 rounded-2xl p-4">
              <div>
                <div className="text-studio-primary flex items-center gap-2 text-sm font-semibold"><Upload className="h-4 w-4 text-brand-500" />Restore learning data</div>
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
                className="text-studio-secondary block w-full text-xs file:mr-3 file:rounded-full file:border-0 file:bg-brand-500/10 file:px-3 file:py-2 file:font-semibold"
              />
              <button type="button" disabled={!backupFile || restoring} onClick={() => void restoreBackup()} className="m3-btn-primary min-h-10 rounded-full px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">
                {restoring ? "Validating and restoring…" : "Restore backup"}
              </button>
              {backupError && <p role="alert" className="text-xs font-semibold text-rose-600">{backupError}</p>}
              {backupMessage && <div className="space-y-2"><p role="status" className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">{backupMessage}</p><button type="button" onClick={() => window.location.reload()} className="m3-btn-tonal rounded-full px-4 py-2 text-xs font-semibold">Reload now</button></div>}
            </div>
            <button type="button" onClick={onSignOut} className="m3-subcard flex min-h-12 w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold text-studio-primary"><span className="flex items-center gap-2"><LogOut className="h-4 w-4 text-brand-500" />Sign out</span><span>→</span></button>

            {!deleteConfirm ? (
              <button type="button" onClick={() => { setDeleteConfirm(true); setDeleteName(""); setDeleteError(null); }} className="flex min-h-12 w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold text-rose-600 hover:bg-rose-500/10"><span className="flex items-center gap-2"><Trash2 className="h-4 w-4" />Delete account &amp; local progress</span><span>→</span></button>
            ) : (
              <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4">
                <div className="text-sm font-semibold text-rose-700 dark:text-rose-300">Permanently delete {displayedName} and all local learning progress?</div>
                <p className="text-studio-secondary mt-1 text-xs">This cannot be undone. Type the profile name to confirm deletion.</p>
                <input value={deleteName} onChange={(event) => setDeleteName(event.target.value)} aria-label="Type profile name to confirm deletion" className="mt-3 w-full rounded-xl border border-rose-500/30 bg-[var(--surface-1)] px-3 py-2.5 text-sm text-[var(--text-primary)]" />
                {deleteError && <p role="alert" className="mt-2 text-xs font-semibold text-rose-600">{deleteError}</p>}
                <div className="mt-3 flex flex-wrap gap-2"><button type="button" disabled={deleting || deleteName.trim() !== displayedName} onClick={() => void confirmDelete()} className="min-h-10 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50">{deleting ? "Deleting…" : "Delete Permanently"}</button><button type="button" disabled={deleting} onClick={() => { setDeleteConfirm(false); setDeleteName(""); }} className="m3-subcard flex min-h-10 items-center gap-1 rounded-full px-4 py-2 text-xs font-semibold text-studio-secondary"><X className="h-3.5 w-3.5" />Cancel</button></div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
