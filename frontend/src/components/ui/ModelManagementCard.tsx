"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Cpu, Download, HardDrive, Loader2 } from "lucide-react";
import type { ModelItem } from "@/lib/types";

export interface ModelManagementCardProps {
  model: ModelItem;
  onDownload: (modelId: string) => void;
}

export function ModelManagementCard({ model, onDownload }: ModelManagementCardProps) {
  const statusPill =
    model.status === "ready"
      ? {
          label: "Installed · Ready",
          cls: "bg-emerald-500/12 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
        }
      : model.status === "downloading"
        ? {
            label: `Downloading ${model.progress_pct}%`,
            cls: "bg-amber-500/15 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300",
          }
        : model.status === "error"
          ? {
              label: "Error",
              cls: "bg-rose-500/15 text-rose-700 dark:text-rose-300",
            }
          : {
              label: "Available",
              cls: "bg-slate-500/12 text-studio-muted",
            };

  return (
    <div className="m3-card flex flex-col justify-between gap-4 rounded-3xl p-5 sm:p-6">
      <div className="space-y-3">
        {/* Top Row */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                model.status === "ready"
                  ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                  : "bg-indigo-600/12 text-[#4338CA] dark:bg-indigo-500/20 dark:text-indigo-300"
              }`}
            >
              <Cpu className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h3 className="text-studio-primary truncate text-base font-extrabold">
                {model.name}
              </h3>
              <div className="text-studio-muted truncate font-mono text-[11px]">
                {model.filename}
              </div>
            </div>
          </div>

          <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-extrabold ${statusPill.cls}`}>
            {statusPill.label}
          </span>
        </div>

        {/* Role Description */}
        <p className="text-studio-secondary text-xs leading-relaxed sm:text-sm">
          {model.role}
        </p>

        {/* Storage & RAM Chips */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="m3-subcard text-studio-primary inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1">
            <HardDrive className="h-3.5 w-3.5 text-[#4338CA] dark:text-indigo-300" />
            Storage: ~{model.size_mb} MB
          </span>
          <span className="m3-subcard text-studio-primary inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1">
            RAM: ~{model.ram_mb} MB
          </span>
          <span className="rounded-xl bg-indigo-500/[0.08] px-2.5 py-1 text-[#4338CA] dark:bg-indigo-500/18 dark:text-indigo-300">
            {model.required_for}
          </span>
        </div>

        {/* Download Progress Bar */}
        {model.status === "downloading" && (
          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-[#4338CA] dark:text-indigo-300">
                Downloading weights...
              </span>
              <span className="text-studio-secondary">
                {Math.round(model.downloaded_mb)} / {model.size_mb} MB ({model.progress_pct}%)
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-indigo-500/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#4338CA] to-[#7C3AED] transition-all duration-300"
                style={{ width: `${model.progress_pct}%` }}
              />
            </div>
          </div>
        )}

        {model.error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 p-2.5 text-xs font-semibold text-rose-700 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{model.error}</span>
          </div>
        )}
      </div>

      {/* Action Button */}
      <div className="border-t border-[var(--border-subtle)] pt-3.5">
        {model.status === "ready" ? (
          <div className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-emerald-500/12 px-4 py-2 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            Offline Weight Verified ({model.actual_mb || model.size_mb} MB)
          </div>
        ) : model.status === "downloading" ? (
          <button
            type="button"
            disabled
            className="m3-subcard text-studio-secondary flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold opacity-80"
          >
            <Loader2 className="h-4 w-4 animate-spin text-[#4338CA]" />
            Installing Locally ({model.progress_pct}%)...
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onDownload(model.id)}
            className="m3-btn-primary flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold text-white"
          >
            <Download className="h-4 w-4" />
            Download &amp; Provision Locally
          </button>
        )}
      </div>
    </div>
  );
}
