"use client";

import React from "react";
import { Clock } from "lucide-react";

export interface DailyGoalCardProps {
  todayMinutes: number;
  goalMinutes: number;
  todayXp: number;
  dailyXpGoal: number;
}

export function DailyGoalCard({
  todayMinutes,
  goalMinutes,
  todayXp,
  dailyXpGoal,
}: DailyGoalCardProps) {
  const minPct = Math.min(100, Math.round((todayMinutes / Math.max(goalMinutes, 1)) * 100));
  const xpPct = Math.min(100, Math.round((todayXp / Math.max(dailyXpGoal, 1)) * 100));
  const progressPct = Math.max(minPct, xpPct);

  return (
    <div className="m3-card flex flex-col justify-between rounded-3xl p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-600/12 text-[#4338CA] dark:bg-indigo-500/20 dark:text-indigo-300">
            <Clock className="h-6 w-6" />
          </div>
          <div>
            <div className="text-studio-muted text-xs font-semibold">Daily Goal</div>
            <div className="text-studio-primary mt-0.5 text-xl font-extrabold tracking-tight sm:text-2xl">
              {todayMinutes} / {goalMinutes}{" "}
              <span className="text-base font-bold">min</span>
            </div>
          </div>
        </div>
        <span className="rounded-full bg-indigo-600/10 px-2.5 py-1 text-[11px] font-bold text-[#4338CA] dark:bg-indigo-500/20 dark:text-indigo-300">
          {todayXp}/{dailyXpGoal} XP
        </span>
      </div>

      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-indigo-500/12 dark:bg-indigo-400/15">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#4338CA] to-[#7C3AED] transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>
    </div>
  );
}
