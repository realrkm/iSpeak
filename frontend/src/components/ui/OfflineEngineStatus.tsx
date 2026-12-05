"use client";

import React from "react";
import { ChevronRight } from "lucide-react";
import type { ModelsPayload } from "@/lib/types";

export interface OfflineEngineStatusProps {
  models: ModelsPayload | null;
  backendError?: string | null;
  onOpenModels: () => void;
}

export function OfflineEngineStatus({
  models,
  backendError,
  onOpenModels,
}: OfflineEngineStatusProps) {
  const isError = Boolean(backendError);
  const readyCount = models?.ready_count ?? 0;
  const totalCount = models?.total_count ?? 0;
  const isLiveGemma = Boolean(models?.llama_server_online);

  return (
    <button
      type="button"
      onClick={onOpenModels}
      className={`group flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left transition-all ${
        isError
          ? "border-rose-500/35 bg-rose-500/10 hover:bg-rose-500/15"
          : "border-emerald-500/25 bg-emerald-500/[0.08] hover:border-emerald-500/45 hover:bg-emerald-500/[0.13] dark:bg-emerald-500/[0.11]"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <span className="relative flex h-3 w-3 shrink-0">
          {!isError && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-65" />
          )}
          <span
            className={`relative inline-flex h-3 w-3 rounded-full ${
              isError ? "bg-rose-500" : "bg-emerald-500"
            }`}
          />
        </span>
        <div className="min-w-0">
          <div className="text-studio-primary truncate text-xs font-semibold">
            Offline AI Engine
          </div>
          <div
            className={`truncate text-xs font-semibold ${
              isError
                ? "text-rose-600 dark:text-rose-400"
                : "text-emerald-600 dark:text-emerald-400"
            }`}
          >
            {isError
              ? "Disconnected"
              : isLiveGemma
                ? "Ready · Gemma Live"
                : totalCount > 0
                  ? `Ready (${readyCount}/${totalCount} weights)`
                  : "Ready"}
          </div>
        </div>
      </div>
      <ChevronRight
        className={`h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
          isError
            ? "text-rose-500"
            : "text-emerald-600 dark:text-emerald-400"
        }`}
      />
    </button>
  );
}
