"use client";

import React, { useMemo, useState } from "react";
import {
  Activity,
  Award,
  BarChart3,
  BookCheck,
  CheckCircle2,
  Crown,
  Download,
  Flame,
  Mic,
  Star,
  Trash2,
  Trophy,
} from "lucide-react";
import { api } from "@/lib/api";
import { LANGUAGE_THEMES, LanguageFlag } from "@/lib/brand";
import type { LanguageCode, LanguageMeta, Profile } from "@/lib/types";
import { StatisticsCard } from "./StatisticsCard";

export interface MasteryLedgerViewProps {
  languageCode: LanguageCode;
  currentLangMeta?: LanguageMeta;
  profile: Profile | null;
  wordsMastered: number;
  ledger: Awaited<ReturnType<typeof api.getLedger>> | null;
  onClearClips: () => Promise<void>;
}

export function MasteryLedgerView({
  languageCode,
  currentLangMeta,
  profile,
  wordsMastered,
  ledger,
  onClearClips,
}: MasteryLedgerViewProps) {
  const [stageFilter, setStageFilter] = useState<string>("all");
  const langTheme = LANGUAGE_THEMES[languageCode];

  const levels = currentLangMeta?.levels || [];
  const totalLessonsAll = levels.reduce((acc, l) => acc + l.total_lessons, 0);
  const completedLessonsAll = levels.reduce((acc, l) => acc + l.completed_lessons, 0);
  const overallMasteryPct =
    totalLessonsAll > 0 ? Math.round((completedLessonsAll / totalLessonsAll) * 100) : 0;

  const completions = useMemo(() => ledger?.completions || [], [ledger]);
  const conversations = useMemo(() => ledger?.conversations || [], [ledger]);

  const avgPronunciation = useMemo(() => {
    if (completions.length === 0) return 0;
    const sum = completions.reduce((acc, c) => acc + (c.pronunciation_score || c.overall_score), 0);
    return Math.round(sum / completions.length);
  }, [completions]);

  const totalCrowns = useMemo(
    () => completions.reduce((acc, c) => acc + (c.mastery_crowns || 0), 0),
    [completions]
  );

  const filteredCompletions = useMemo(() => {
    if (stageFilter === "all") return completions;
    return completions.filter((c) => c.stage_type === stageFilter);
  }, [completions, stageFilter]);

  // Dynamic Language-Specific Achievements computed from real learner metrics
  const achievements = useMemo(
    () => [
      {
        id: "first-lesson",
        title: `${langTheme.englishName} Trailblazer`,
        desc: "Complete your first structured stage",
        unlocked: completions.length >= 1,
        icon: <Star className="h-5 w-5" />,
      },
      {
        id: "streak-3",
        title: "Consistent Speaker",
        desc: "Maintain a 3+ day active learning streak",
        unlocked: (profile?.longest_streak || 0) >= 3 || (profile?.current_streak || 0) >= 3,
        icon: <Flame className="h-5 w-5" />,
      },
      {
        id: "prosody-85",
        title: "Native Prosody Tuning",
        desc: "Achieve 85%+ average pronunciation accuracy",
        unlocked: avgPronunciation >= 85,
        icon: <Activity className="h-5 w-5" />,
      },
      {
        id: "roleplay-pro",
        title: "Conversationalist",
        desc: "Complete a live AI Voice Tutor dialogue",
        unlocked:
          conversations.length >= 1 ||
          completions.some((c) => c.stage_type === "voice_roleplay"),
        icon: <Mic className="h-5 w-5" />,
      },
      {
        id: "crown-collector",
        title: "Crown Collector",
        desc: "Earn 6 or more mastery crowns",
        unlocked: totalCrowns >= 6,
        icon: <Crown className="h-5 w-5" />,
      },
      {
        id: "vocab-builder",
        title: "Lexicon Architect",
        desc: "Master 25+ target words & expressions",
        unlocked: wordsMastered >= 25,
        icon: <Trophy className="h-5 w-5" />,
      },
    ],
    [langTheme.englishName, completions, profile, avgPronunciation, conversations, totalCrowns, wordsMastered]
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="m3-card flex flex-wrap items-center justify-between gap-4 rounded-3xl p-6">
        <div className="flex items-center gap-3.5">
          <LanguageFlag code={languageCode} size={42} />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-studio-primary text-xl font-extrabold sm:text-2xl">
                Mastery &amp; Learning Analytics
              </h2>
              <span className="rounded-full bg-indigo-600/12 px-2.5 py-0.5 text-xs font-extrabold text-[#4338CA] dark:bg-indigo-500/20 dark:text-indigo-300">
                {langTheme.englishName}
              </span>
            </div>
            <p className="text-studio-muted text-xs sm:text-sm">
              CEFR progression, pronunciation telemetry, achievements, and offline SQLite backup controls.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <a
            href={api.backupUrl()}
            className="m3-btn-primary inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold text-white"
          >
            <Download className="h-4 w-4" /> Export Offline ZIP
          </a>
          {ledger && (
            <button
              type="button"
              onClick={() => void onClearClips()}
              className="m3-subcard text-studio-secondary hover:text-studio-primary inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clean Clips ({ledger.clips_storage.total_mb} MB)
            </button>
          )}
        </div>
      </div>

      {/* Top Analytics KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatisticsCard
          label="Overall CEFR Mastery"
          value={`${overallMasteryPct}%`}
          sublabel={`${completedLessonsAll}/${totalLessonsAll}`}
          icon={<BarChart3 className="h-6 w-6" />}
          progressPct={overallMasteryPct}
        />
        <StatisticsCard
          label="Stages Logged"
          value={completions.length}
          sublabel={`${totalCrowns} crowns`}
          icon={<BookCheck className="h-6 w-6" />}
          iconBgClass="bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300"
          progressPct={Math.min(100, completions.length * 8)}
          progressBarClass="bg-emerald-500"
        />
        <StatisticsCard
          label="Pronunciation Score"
          value={avgPronunciation > 0 ? `${avgPronunciation}%` : "—"}
          sublabel="F0 Acoustic"
          icon={<Activity className="h-6 w-6" />}
          iconBgClass="bg-violet-500/12 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300"
          progressPct={avgPronunciation}
          progressBarClass="bg-gradient-to-r from-[#7C3AED] to-[#4338CA]"
        />
        <StatisticsCard
          label="Words Mastered"
          value={wordsMastered}
          sublabel={`${profile?.languages?.[languageCode]?.total_xp || 0} XP`}
          icon={<Star className="h-6 w-6 fill-amber-400 text-amber-500" />}
          iconBgClass="bg-amber-500/15 text-amber-600 dark:text-amber-300"
          progressPct={Math.min(100, Math.round((wordsMastered / 150) * 100))}
          progressBarClass="bg-amber-500"
        />
      </div>

      {/* CEFR Progression + Language Achievements Split */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* CEFR Progression Breakdown */}
        <section className="m3-card space-y-4 rounded-3xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="text-studio-primary text-base font-extrabold">
              CEFR Level Progression (A1 → C2)
            </h3>
            <span className="text-studio-muted text-xs font-bold">
              {completedLessonsAll} / {totalLessonsAll} lessons
            </span>
          </div>

          <div className="space-y-3.5">
            {levels.map((lvl) => (
              <div key={lvl.cefr_level} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-studio-primary font-extrabold">
                    {lvl.cefr_level} · {lvl.title}{" "}
                    <span className="text-studio-muted font-medium">({lvl.exam_badge})</span>
                  </span>
                  <span className="text-studio-secondary font-bold">
                    {lvl.completed_lessons}/{lvl.total_lessons} ({lvl.percent_complete}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-indigo-500/12">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#4338CA] to-[#7C3AED] transition-all duration-500"
                    style={{ width: `${lvl.percent_complete}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Language-Specific Achievements */}
        <section className="m3-card space-y-4 rounded-3xl p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h3 className="text-studio-primary flex items-center gap-2 text-base font-extrabold">
              <Award className="h-5 w-5 text-amber-500" />
              {langTheme.englishName} Achievements
            </h3>
            <span className="text-studio-muted text-xs font-bold">
              {achievements.filter((a) => a.unlocked).length} / {achievements.length} unlocked
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`flex items-start gap-3 rounded-2xl border p-3.5 transition ${
                  ach.unlocked
                    ? "border-indigo-500/30 bg-indigo-500/[0.06] dark:bg-indigo-500/[0.12]"
                    : "m3-subcard opacity-60"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                    ach.unlocked
                      ? "bg-gradient-to-br from-[#4338CA] to-[#7C3AED] text-white shadow-xs"
                      : "bg-slate-500/15 text-slate-400"
                  }`}
                >
                  {ach.icon}
                </div>
                <div className="min-w-0">
                  <div className="text-studio-primary truncate text-xs font-extrabold">
                    {ach.title}
                  </div>
                  <div className="text-studio-muted mt-0.5 text-[11px] leading-snug">
                    {ach.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Completed Lessons History */}
      <section className="m3-card space-y-4 rounded-3xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-studio-primary text-base font-extrabold">
            Completed Lessons History
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "all", label: "All Stages" },
              { id: "vocab_builder", label: "Vocabulary" },
              { id: "phonetics_lab", label: "Phonetics" },
              { id: "guided_speaking", label: "Speaking" },
              { id: "voice_roleplay", label: "Roleplay" },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStageFilter(f.id)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  stageFilter === f.id
                    ? "m3-btn-primary text-white"
                    : "m3-subcard text-studio-secondary hover:text-studio-primary"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {filteredCompletions.length === 0 ? (
          <div className="m3-subcard rounded-2xl p-8 text-center">
            <p className="text-studio-muted text-sm font-medium">
              No completed stages match this filter yet. Complete any lesson on your Learning Path to build your history!
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredCompletions.map((c) => (
              <div
                key={c.id}
                className="m3-subcard flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5 text-sm"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                  <div>
                    <div className="text-studio-primary font-extrabold">
                      {c.lesson_id} · {c.cefr_level}{" "}
                      <span className="text-studio-muted font-semibold capitalize">
                        ({c.stage_type.replace("_", " ")})
                      </span>
                    </div>
                    <div className="text-studio-muted text-xs">
                      {new Date(c.completed_at).toLocaleString()}
                      {c.duration_seconds
                        ? ` · ${Math.max(1, Math.round(c.duration_seconds / 60))} min`
                        : ""}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs font-extrabold">
                  <span className="rounded-full bg-emerald-500/12 px-2.5 py-1 text-emerald-700 dark:text-emerald-300">
                    Score {c.overall_score}%
                  </span>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-amber-700 dark:text-amber-300">
                    +{c.xp_earned} XP
                  </span>
                  <span className="flex items-center gap-0.5 text-amber-400">
                    {[1, 2, 3].map((idx) => (
                      <Crown
                        key={idx}
                        className={`h-3.5 w-3.5 ${
                          idx <= c.mastery_crowns
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300 dark:text-slate-700"
                        }`}
                      />
                    ))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Saved Voice Roleplays & Audio Replay */}
      {conversations.length > 0 && (
        <section className="m3-card space-y-4 rounded-3xl p-6">
          <h3 className="text-studio-primary text-base font-extrabold">
            Saved Voice Roleplays &amp; Offline Audio Replay
          </h3>
          <div className="space-y-3">
            {conversations.map((sess) => (
              <div key={sess.id} className="m3-subcard space-y-2.5 rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="text-studio-primary font-extrabold">
                    {sess.cefr_level} · {sess.scenario_title}
                  </span>
                  <span className="rounded-full bg-emerald-500/12 px-3 py-0.5 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                    Avg Pronunciation: {sess.avg_pronunciation_score}%
                  </span>
                </div>
                <div className="space-y-2">
                  {sess.turns.map((t) => (
                    <div
                      key={t.id}
                      className="text-studio-secondary flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm"
                    >
                      <span>
                        <strong className="text-studio-primary uppercase">{t.speaker}:</strong>{" "}
                        {t.target_text}
                      </span>
                      {t.audio_clip_path && (
                        <audio
                          controls
                          src={api.clipUrl(t.audio_clip_path)}
                          className="h-8 w-48 max-w-full"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
