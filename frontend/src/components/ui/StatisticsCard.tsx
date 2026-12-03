"use client";

import React from "react";

export interface StatisticsCardProps {
  label: string;
  value: React.ReactNode;
  sublabel?: string;
  icon: React.ReactNode;
  iconBgClass?: string;
  progressPct?: number;
  progressBarClass?: string;
  watermark?: React.ReactNode;
}

export function StatisticsCard({
  label,
  value,
  sublabel,
  icon,
  iconBgClass = "bg-indigo-600/12 text-[#4338CA] dark:bg-indigo-500/20 dark:text-indigo-300",
  progressPct,
  progressBarClass = "bg-gradient-to-r from-[#4338CA] to-[#7C3AED]",
  watermark,
}: StatisticsCardProps) {
  return (
    <div className="m3-card relative flex flex-col justify-between overflow-hidden rounded-3xl p-5">
      {watermark && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-3 right-4 opacity-12 dark:opacity-10"
        >
          {watermark}
        </div>
      )}

      <div className="relative z-10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <div
            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${iconBgClass}`}
          >
            {icon}
          </div>
          <div>
            <div className="text-studio-muted text-xs font-semibold">{label}</div>
            <div className="text-studio-primary mt-0.5 text-xl font-extrabold tracking-tight sm:text-2xl">
              {value}
            </div>
          </div>
        </div>
        {sublabel && (
          <span className="text-studio-muted relative z-10 rounded-full bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold">
            {sublabel}
          </span>
        )}
      </div>

      {progressPct !== undefined && (
        <div className="relative z-10 mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-500/12 dark:bg-slate-400/15">
          <div
            className={`h-full rounded-full transition-all duration-500 ${progressBarClass}`}
            style={{ width: `${Math.min(100, Math.max(0, progressPct))}%` }}
          />
        </div>
      )}
    </div>
  );
}
