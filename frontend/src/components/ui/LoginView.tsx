"use client";

import React, { useState } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe2,
  KeyRound,
  LockKeyhole,
  Mail,
  Mic,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { api } from "@/lib/api";
import { LANGUAGE_THEMES, LanguageFlag, ORDERED_LANGUAGES } from "@/lib/brand";
import type { Profile } from "@/lib/types";

type AuthMode = "login" | "register" | "recover";

interface LoginViewProps {
  profiles: Profile[];
  onSelectProfile: (profileId: string, rememberMe: boolean) => void;
  onAuthenticated: (profile: Profile, rememberMe: boolean) => void;
}

export function LoginView({ profiles, onSelectProfile, onAuthenticated }: LoginViewProps) {
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [recoveryKey, setRecoveryKey] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingRegistration, setPendingRegistration] = useState<{
    profile: Profile;
    recoveryKey: string;
  } | null>(null);
  const [rotatedRecoveryKey, setRotatedRecoveryKey] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    if (busy) return;
    if (mode === "register" && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if ((mode === "register" || mode === "recover") && password.length < 10) {
      setError("Use at least 10 characters for your password.");
      return;
    }

    setBusy(true);
    try {
      if (mode === "login") {
        const result = await api.loginLocalAccount(email, password);
        onAuthenticated(result.profile, rememberMe);
      } else if (mode === "register") {
        const result = await api.registerLocalAccount(name.trim(), email, password);
        setPendingRegistration({ profile: result.profile, recoveryKey: result.recovery_key });
      } else {
        const result = await api.recoverLocalAccount(email, recoveryKey, password);
        setRotatedRecoveryKey(result.recovery_key);
        setMode("login");
        setPassword("");
        setRecoveryKey("");
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message.replace(/^API \d+: /, "") : "Could not complete the request.");
    } finally {
      setBusy(false);
    }
  };

  const copyRecoveryKey = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
    } catch {
      setError("Clipboard access is unavailable. Select and copy the recovery key manually.");
    }
  };

  const changeMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setRotatedRecoveryKey(null);
    setCopied(false);
  };

  const title = mode === "login" ? "Welcome back" : mode === "register" ? "Create Your Account" : "Recover Your Account";
  const legacyProfiles = profiles.filter((profile) => !profile.email);
  const description =
    mode === "login"
      ? "Sign in to continue your language journey."
      : mode === "register"
        ? "Create a private learner account stored on this device."
        : "Use your saved recovery key to reset your local password.";

  return (
    <main className="min-h-screen bg-[var(--surface-1)]">
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_.95fr]">
        <section className="relative flex min-h-[220px] flex-col overflow-hidden auth-hero p-6 text-white sm:min-h-[260px] sm:p-9 lg:min-h-0 lg:justify-between lg:p-16">
          <div className="pointer-events-none absolute -right-10 top-12 opacity-15 sm:right-6 lg:top-1/4">
            <Globe2 className="h-48 w-48 sm:h-64 sm:w-64 lg:h-80 lg:w-80" strokeWidth={0.7} />
          </div>
          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-brand-700 shadow-lg">
              <Mic className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold tracking-tight sm:text-3xl">iSpeak</div>
              <div className="text-xs font-medium text-brand-100">Learn • Speak • Go Global</div>
            </div>
          </div>
          <div className="relative z-10 mt-7 max-w-xl sm:mt-8 lg:mt-auto lg:mb-auto lg:pt-12">
            <h1 className="text-3xl leading-[1.08] tracking-tight sm:text-4xl lg:text-[46px]">
              Master languages.<br /><span className="text-[#5EEAD4]">Unlock opportunities.</span>
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-100 sm:text-base">
              AI-powered language learning in your pocket, anytime, anywhere.
            </p>
            <div className="mt-5 grid max-w-lg grid-cols-3 gap-x-3 gap-y-3 sm:grid-cols-6 lg:mt-8">
              {ORDERED_LANGUAGES.map((code) => (
                <div key={code} className="flex flex-col items-center gap-1 text-center">
                  <LanguageFlag code={code} size={34} />
                  <span className="text-[10px] font-semibold leading-tight text-white/90 sm:text-[11px]">
                    {LANGUAGE_THEMES[code].englishName}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="relative z-10 mt-5 hidden items-center gap-3 rounded-2xl border border-white/15 bg-white/10 p-3 backdrop-blur-sm sm:flex lg:mt-8 lg:max-w-md">
            <ShieldCheck className="h-6 w-6 shrink-0 text-emerald-300" />
            <div>
              <div className="text-sm font-semibold">Learn Anywhere. Speak Everywhere.</div>
              <div className="text-xs text-brand-100">Your learning data stays on this device.</div>
            </div>
          </div>
          <div className="pointer-events-none absolute -bottom-16 -right-2 h-48 w-48 rounded-full bg-white/10 blur-3xl lg:-right-12 lg:h-80 lg:w-80" />
        </section>

        <section className="flex items-center justify-center bg-[var(--surface-1)] px-5 py-8 sm:px-10 sm:py-10 lg:px-12">
          <div className="w-full max-w-[440px]">
            {pendingRegistration ? (
              <div className="space-y-5">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <div className="text-center">
                  <h2 className="text-studio-primary text-2xl font-bold">Save your recovery key</h2>
                  <p className="text-studio-secondary mt-2 text-sm">This key is required to reset your password. It is shown only once and is not sent by email.</p>
                </div>
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <code className="block break-all text-center text-base font-bold tracking-wide text-studio-primary">{pendingRegistration.recoveryKey}</code>
                  <button type="button" onClick={() => void copyRecoveryKey(pendingRegistration.recoveryKey)} className="m3-btn-tonal mt-3 min-h-10 w-full rounded-xl px-3 py-2 text-sm font-semibold">
                    {copied ? "Copied" : "Copy recovery key"}
                  </button>
                </div>
                {error && <p role="alert" className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm font-semibold text-rose-700 dark:text-rose-300">{error}</p>}
                <button type="button" onClick={() => onAuthenticated(pendingRegistration.profile, rememberMe)} className="m3-btn-primary flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white">
                  Continue to iSpeak <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <>
                <div className="mb-7">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-600 text-white lg:hidden"><Mic className="h-6 w-6" /></div>
                  <h2 className="text-studio-primary text-3xl">{title}</h2>
                                    <p className="text-studio-secondary mt-3 text-sm sm:text-base">{description}</p>
                </div>

                {rotatedRecoveryKey && (
                  <div role="status" className="mb-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                    <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">Password updated. Save your new recovery key.</p>
                    <code className="mt-2 block break-all text-center font-bold text-studio-primary">{rotatedRecoveryKey}</code>
                    <button type="button" onClick={() => void copyRecoveryKey(rotatedRecoveryKey)} className="m3-btn-tonal mt-3 min-h-10 w-full rounded-xl px-3 py-2 text-sm font-semibold">{copied ? "Copied" : "Copy recovery key"}</button>
                    {error && <p role="alert" className="mt-2 text-xs font-semibold text-rose-700 dark:text-rose-300">{error}</p>}
                  </div>
                )}

                {mode === "login" && legacyProfiles.length > 0 && (
                  <div className="mb-5">
                    <div className="text-studio-muted mb-2 text-xs font-semibold uppercase tracking-wide">Legacy profiles on this device</div>
                    <div className="max-h-32 space-y-2 overflow-y-auto">
                      {legacyProfiles.map((profile) => (
                        <button
                          key={profile.id}
                          type="button"
                          onClick={() => onSelectProfile(profile.id, rememberMe)}
                          className="m3-subcard flex min-h-12 w-full items-center justify-between rounded-2xl px-3 py-2 text-left transition hover:border-brand-400"
                        >
                          <span className="flex min-w-0 items-center gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-brand-600 text-xs font-semibold text-white">
                              {profile.avatar_data_url ? <Image src={profile.avatar_data_url} alt="" width={36} height={36} unoptimized className="h-full w-full object-cover" /> : profile.display_name.slice(0, 2).toUpperCase()}
                            </span>
                            <span className="min-w-0">
                              <span className="text-studio-primary block truncate text-sm font-semibold">{profile.display_name}</span>
                              <span className="text-studio-muted block text-xs">{profile.email || "Saved on this device"}</span>
                            </span>
                          </span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-brand-500" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <form onSubmit={(event) => void handleSubmit(event)} className="space-y-3.5">
                  {mode === "register" && (
                    <AuthInput icon={<UserRound />} label="Full name" autoComplete="name" value={name} onChange={setName} placeholder="Your name" required maxLength={40} />
                  )}
                  <AuthInput icon={<Mail />} label="Email address" type="email" autoComplete="email" value={email} onChange={setEmail} placeholder="Enter your email address" required />
                  {mode === "recover" && (
                    <AuthInput icon={<KeyRound />} label="Offline recovery key" value={recoveryKey} onChange={setRecoveryKey} placeholder="Enter the key saved at registration" required />
                  )}
                  {mode !== "recover" ? (
                    <PasswordInput
                      label="Password"
                      value={password}
                      onChange={setPassword}
                      showPassword={showPassword}
                      setShowPassword={setShowPassword}
                      autoComplete={mode === "register" ? "new-password" : "current-password"}
                      required
                      minLength={mode === "register" ? 10 : 1}
                    />
                  ) : (
                    <PasswordInput
                      label="New password"
                      value={password}
                      onChange={setPassword}
                      showPassword={showPassword}
                      setShowPassword={setShowPassword}
                      autoComplete="new-password"
                      required
                      minLength={10}
                    />
                  )}
                  {mode === "register" && (
                    <PasswordInput
                      label="Confirm password"
                      value={confirmPassword}
                      onChange={setConfirmPassword}
                      showPassword={showPassword}
                      setShowPassword={setShowPassword}
                      autoComplete="new-password"
                      required
                      minLength={10}
                    />
                  )}
                  {mode === "login" && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-studio-secondary inline-flex min-h-11 items-center gap-2 text-sm">
                        <input type="checkbox" checked={rememberMe} onChange={(event) => setRememberMe(event.target.checked)} className="h-4 w-4 accent-brand-700" />
                        Remember me
                      </label>
                      <button type="button" onClick={() => changeMode("recover")} className="min-h-11 px-1 text-sm font-semibold text-brand-700 hover:text-brand-900 dark:text-brand-300">
                        Forgot password?
                      </button>
                    </div>
                  )}
                  {error && <p role="alert" className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm font-semibold text-rose-700 dark:text-rose-300">{error}</p>}
                  <button
                    type="submit"
                    disabled={busy || (mode === "register" && password !== confirmPassword)}
                    className="m3-btn-primary mt-1 flex min-h-12 w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-[15px] font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {mode === "recover" ? <KeyRound className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                    {busy ? "Please wait…" : mode === "login" ? "Sign In" : mode === "register" ? "Create Account" : "Reset Password"}
                  </button>
                </form>

                {mode === "register" && (
                  <p className="text-studio-muted mt-3 text-center text-xs">The email is an on-device account identifier. iSpeak does not send email or sync accounts.</p>
                )}
                {mode === "recover" && (
                  <p className="text-studio-muted mt-3 text-center text-xs">Recovery is offline and requires your saved recovery key. No email will be sent.</p>
                )}
                <div className="text-studio-muted mt-6 text-center text-sm">
                  {mode === "login" ? "Don’t have an account?" : mode === "register" ? "Already have an account?" : "Remember your password?"}{" "}
                  <button type="button" onClick={() => changeMode(mode === "login" ? "register" : "login")} className="min-h-11 px-1 font-bold text-brand-700 hover:text-brand-900 dark:text-brand-300">
                    {mode === "login" ? "Create Account" : "Sign In"}
                  </button>
                </div>
                {mode !== "login" && (
                  <button type="button" onClick={() => changeMode("login")} className="mx-auto mt-2 flex min-h-10 items-center gap-1 text-xs font-semibold text-studio-muted hover:text-studio-primary">
                    <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
                  </button>
                )}
                <div className="mt-6 flex items-center justify-center gap-2 text-center text-xs font-medium text-studio-muted">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                  Works offline · Your data stays on your device
                </div>
                <p className="text-studio-muted mt-3 text-center text-[11px]">
                  Google, Microsoft, and Apple sign-in are unavailable in this offline-only edition.
                </p>
              </>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function AuthInput({
  icon,
  label,
  value,
  onChange,
  ...props
}: {
  icon: React.ReactElement<{ className?: string }>;
  label: string;
  value: string;
  onChange: (value: string) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  return (
    <label className="block">
      <span className="text-studio-secondary mb-1.5 block text-xs font-semibold">{label}</span>
      <span className="m3-subcard flex min-h-12 items-center gap-3 rounded-xl border border-[var(--border-strong)] px-4 transition focus-within:border-(--primary) focus-within:ring-4 focus-within:ring-(--primary)/15">
        {React.cloneElement(icon, { className: "h-[18px] w-[18px] shrink-0 text-studio-muted" })}
        <input {...props} value={value} onChange={(event) => onChange(event.target.value)} className="w-full bg-transparent py-3 text-sm text-[var(--text-primary)] outline-none placeholder:text-studio-muted" />
      </span>
    </label>
  );
}

function PasswordInput({
  label,
  value,
  onChange,
  showPassword,
  setShowPassword,
  ...props
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type">) {
  return (
    <label className="block">
      <span className="text-studio-secondary mb-1.5 block text-xs font-semibold">{label}</span>
      <span className="m3-subcard flex min-h-12 items-center gap-3 rounded-xl border border-[var(--border-strong)] px-4 transition focus-within:border-(--primary) focus-within:ring-4 focus-within:ring-(--primary)/15">
        <LockKeyhole className="h-[18px] w-[18px] shrink-0 text-studio-muted" />
        <input {...props} type={showPassword ? "text" : "password"} value={value} onChange={(event) => onChange(event.target.value)} className="w-full bg-transparent py-3 text-sm text-[var(--text-primary)] outline-none placeholder:text-studio-muted" placeholder="Enter your password" />
        <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-studio-muted hover:text-studio-primary focus-visible:outline-2 focus-visible:outline-brand-500">
          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </span>
    </label>
  );
}
