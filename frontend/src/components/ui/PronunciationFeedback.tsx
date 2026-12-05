"use client";

import React from "react";
import { Activity, AlertCircle, CheckCircle2, Sparkles, Volume2 } from "lucide-react";
import { api } from "@/lib/api";
import type { PronunciationReport } from "@/lib/types";

export interface PronunciationFeedbackProps {
  report: PronunciationReport;
}

export function PronunciationFeedback({ report }: PronunciationFeedbackProps) {
  const badgeCls =
    report.overall_score >= 85
      ? "bg-emerald-500/12 text-emerald-700 border-emerald-500/30 dark:bg-emerald-500/20 dark:text-emerald-300"
      : report.overall_score >= 65
        ? "bg-amber-500/15 text-amber-700 border-amber-500/30 dark:bg-amber-500/20 dark:text-amber-300"
        : "bg-rose-500/15 text-rose-700 border-rose-500/30 dark:bg-rose-500/20 dark:text-rose-300";

  return (
    <div className="m3-card space-y-3.5 rounded-2xl p-4 sm:p-5">
      {/* Header Metrics */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-(--primary-text) dark:text-brand-400" />
          <span className="text-studio-primary text-xs font-semibold tracking-wider uppercase">
            Pronunciation &amp; Prosody Assessment
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${badgeCls}`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          Overall {report.overall_score}%
        </span>
      </div>

      {/* Sub-scores Row */}
      <div className="grid grid-cols-3 gap-2.5 text-center">
        <div className="m3-subcard rounded-xl p-2.5">
          <div className="text-studio-muted text-[11px] font-semibold">Lexical</div>
          <div className="text-studio-primary text-sm font-semibold">
            {report.lexical_score}%
          </div>
        </div>
        <div className="m3-subcard rounded-xl p-2.5">
          <div className="text-studio-muted text-[11px] font-semibold">F0 Prosody</div>
          <div className="text-studio-primary text-sm font-semibold">
            {report.prosody_score}%
          </div>
        </div>
        <div className="m3-subcard rounded-xl p-2.5">
          <div className="text-studio-muted text-[11px] font-semibold">Mean Pitch</div>
          <div className="text-studio-primary text-sm font-semibold">
            {report.audio_metrics?.mean_hz ? `${Math.round(report.audio_metrics.mean_hz)} Hz` : "Text"}
          </div>
        </div>
      </div>

      {/* Token-Level Accuracy Pills */}
      {report.tokens && report.tokens.length > 0 && (
        <div className="space-y-1.5">
          <div className="text-studio-muted text-[11px] font-semibold uppercase">
            Word-by-Word Accuracy
          </div>
          <div className="flex flex-wrap gap-1.5">
            {report.tokens.map((t, i) => {
              const cls =
                t.status === "good"
                  ? "border-emerald-500/30 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300"
                  : t.status === "warn"
                    ? "border-amber-500/35 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                    : "border-rose-500/35 bg-rose-500/15 text-rose-700 dark:text-rose-300";
              return (
                <span
                  key={i}
                  title={t.heard ? `Heard: "${t.heard}" (${t.score}%)` : `${t.score}%`}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${cls}`}
                >
                  {t.token}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Meaning-Blocking Warning */}
      {report.meaning_blocking && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs font-medium text-amber-800 dark:text-amber-200">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
          <span>
            Tone or phoneme shift could change meaning in native conversation—try repeating slowly at 0.7x.
          </span>
        </div>
      )}

      {/* Coaching Tip + Saved Audio Replay */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-brand-500/[0.07] p-3 dark:bg-brand-500/[0.12]">
        <div className="flex items-start gap-2 text-xs leading-relaxed">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-(--primary-text) dark:text-brand-300" />
          <span className="text-studio-primary font-medium">{report.coaching_tip}</span>
        </div>

        {report.audio_clip_name && (
          <button
            type="button"
            onClick={() => {
              const audio = new Audio(api.clipUrl(report.audio_clip_name!));
              void audio.play();
            }}
            className="m3-card text-studio-primary inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold hover:border-brand-400"
          >
            <Volume2 className="h-3.5 w-3.5 text-(--primary-text) dark:text-brand-300" />
            Replay My Voice
          </button>
        )}
      </div>
    </div>
  );
}
