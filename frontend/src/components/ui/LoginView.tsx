"use client";

import React, { useState } from "react";
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mic, ShieldCheck, UserRound } from "lucide-react";
import { LanguageFlag, ORDERED_LANGUAGES } from "@/lib/brand";
import type { Profile } from "@/lib/types";

interface LoginViewProps {
  profiles: Profile[];
  onSelectProfile: (profileId: string) => void;
  onCreateProfile: (name: string) => Promise<void>;
}

export function LoginView({ profiles, onSelectProfile, onCreateProfile }: LoginViewProps) {
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const continueAsProfile = () => {
    if (profiles[0]) onSelectProfile(profiles[0].id);
  };

  return (
    <main className="min-h-screen bg-[var(--bg-app)] p-3 sm:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-24px)] max-w-6xl overflow-hidden rounded-[28px] border border-[var(--border-subtle)] bg-[var(--surface-1)] shadow-2xl lg:grid-cols-[1.05fr_.95fr]">
        <section className="relative hidden overflow-hidden bg-gradient-to-br from-[#4338CA] via-[#4F46E5] to-[#7C3AED] p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="flex items-center gap-3"><div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15"><Mic className="h-6 w-6" /></div><div><div className="text-2xl font-extrabold">iSpeak</div><div className="text-xs text-white/75">Learn • Speak • Go Global</div></div></div>
            <h1 className="mt-16 max-w-md text-4xl font-extrabold leading-tight">Master Languages.<br />Unlock Opportunities.</h1>
          </div>
          <div className="flex items-center gap-4"><ShieldCheck className="h-6 w-6" /><div className="text-sm font-bold">100% offline · Private by design</div></div>
          <div className="absolute -right-16 -bottom-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
          <div className="mt-10 grid grid-cols-3 gap-3 sm:grid-cols-6">
            {ORDERED_LANGUAGES.map((code) => <div key={code} className="text-center"><LanguageFlag code={code} size={38} /><div className="mt-1 text-xs text-white/90">{code.toUpperCase()}</div></div>)}
          </div>
        </section>

        <section className="flex items-center justify-center p-6 sm:p-10">
          <div className="w-full max-w-md">
            <div className="mb-8 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-600 text-white lg:hidden"><Mic className="h-6 w-6" /></div>
              <h2 className="text-studio-primary text-3xl font-extrabold">Welcome Back</h2>
              <p className="text-studio-muted mt-2 text-sm">Continue with your local iSpeak learner profile.</p>
            </div>

            {profiles.length > 0 && (
              <button type="button" onClick={continueAsProfile} className="m3-subcard mb-4 flex w-full items-center justify-between rounded-2xl p-3.5 text-left">
                <span className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-extrabold text-white" style={{ backgroundColor: profiles[0].avatar_color }}>{profiles[0].display_name.slice(0, 2).toUpperCase()}</span><span><span className="text-studio-primary block text-sm font-bold">{profiles[0].display_name}</span><span className="text-studio-muted block text-xs">Saved on this device</span></span></span><ArrowRight className="h-4 w-4 text-indigo-500" />
              </button>
            )}

            <form onSubmit={(e) => { e.preventDefault(); if (name.trim()) void onCreateProfile(name.trim()); }} className="space-y-3">
              <label className="block"><span className="text-studio-secondary mb-1.5 block text-xs font-bold">Learner name</span><div className="m3-subcard flex items-center rounded-2xl px-4"><UserRound className="h-4.5 w-4.5 text-studio-muted" /><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your profile name" className="w-full bg-transparent px-3 py-3.5 text-sm text-[var(--text-primary)] outline-none" /></div></label>
              <label className="block"><span className="text-studio-secondary mb-1.5 block text-xs font-bold">Offline access (optional)</span><div className="m3-subcard flex items-center rounded-2xl px-4"><LockKeyhole className="h-4.5 w-4.5 text-studio-muted" /><input type={showPassword ? "text" : "password"} placeholder="Password" className="w-full bg-transparent px-3 py-3.5 text-sm text-[var(--text-primary)] outline-none" /><button type="button" onClick={() => setShowPassword((v) => !v)} aria-label="Toggle password visibility" className="text-studio-muted">{showPassword ? <EyeOff className="h-4.5 w-4.5" /> : <Eye className="h-4.5 w-4.5" />}</button></div></label>
              <button type="submit" disabled={!name.trim()} className="m3-btn-primary mt-2 flex w-full items-center justify-center gap-2 rounded-full py-3.5 text-sm font-extrabold text-white disabled:opacity-50"><ArrowRight className="h-4 w-4" />Continue Offline</button>
            </form>

            <div className="text-studio-muted mt-6 text-center text-xs">No cloud account is required. Learning remains stored locally.</div>
          </div>
        </section>
      </div>
    </main>
  );
}
