"use client";

import React, { useEffect, useState } from "react";
import {
  Cpu,
  HardDrive,
  MemoryStick,
  RefreshCw,
  Server,
  ShieldCheck,
} from "lucide-react";
import { API_BASE, api } from "@/lib/api";
import type { ModelsPayload, SpeechStatus } from "@/lib/types";
import { ModelManagementCard } from "./ModelManagementCard";
import { StatisticsCard } from "./StatisticsCard";

export interface OfflineModelsViewProps {
  models: ModelsPayload | null;
  onRefresh: () => void;
  onDownloadModel: (modelId: string) => void;
}

export function OfflineModelsView({
  models,
  onRefresh,
  onDownloadModel,
}: OfflineModelsViewProps) {
  const [speechStatus, setSpeechStatus] = useState<SpeechStatus | null>(null);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const readyCount = models?.ready_count ?? 0;
  const totalCount = Math.max(models?.total_count ?? 1, 1);
  const readyPct = Math.round((readyCount / totalCount) * 100);
  const totalDiskMb = models?.total_disk_mb ?? 0;

  const installedRamMb = (models?.models || [])
    .filter((m) => m.installed || m.status === "ready")
    .reduce((acc, m) => acc + m.ram_mb, 0);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const status = await api.getSpeechStatus();
        if (active) {
          setSpeechStatus(status);
          setSpeechError(null);
        }
      } catch (reason) {
        if (active) {
          setSpeechError(reason instanceof Error ? reason.message : "Could not read local speech readiness.");
        }
      }
    };
    void refresh();
    const timer = window.setInterval(() => void refresh(), 5000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div className="space-y-6">
      {/* Offline AI Architecture Hero Card */}
      <section className="m3-card relative overflow-hidden rounded-3xl p-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/12 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
              <ShieldCheck className="h-4 w-4" />
              100% Local &amp; Private · Zero Cloud Telemetry
            </div>
            <h2 className="text-studio-primary text-2xl font-extrabold tracking-tight">
              Offline AI Engine &amp; Model Manager
            </h2>
            <p className="text-studio-secondary max-w-2xl text-sm">
              All speech synthesis, acoustic F0 prosody scoring, spaced repetition, and Google Gemma MoE tutoring run directly on your machine over local HTTPS.
            </p>
            {models?.models_dir && (
              <div className="text-studio-muted pt-1 text-xs font-medium">
                Local weights directory:{" "}
                <code className="rounded-md bg-indigo-500/10 px-2 py-0.5 font-mono font-bold text-[#4338CA] dark:text-indigo-300">
                  {models.models_dir}
                </code>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`${API_BASE}/api/cert/ca`}
              className="m3-btn-tonal inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold"
            >
              Trust Local HTTPS Root CA
            </a>
            <button
              type="button"
              onClick={onRefresh}
              className="m3-subcard text-studio-primary inline-flex min-h-[42px] items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold hover:border-indigo-400"
            >
              <RefreshCw className="h-4 w-4 text-[#4338CA] dark:text-indigo-300" />
              Refresh Status
            </button>
          </div>
        </div>

        {/* Live Server Status Strip */}
        <div className="m3-subcard mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-2 font-extrabold text-emerald-600 dark:text-emerald-400">
              <Server className="h-4 w-4" />
              FastAPI HTTPS Engine: Online
            </span>
            <span className="text-studio-muted">•</span>
            <span className="text-studio-primary font-bold">
              Gemma llama-server:{" "}
              <span
                className={
                  models?.llama_server_online
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-amber-600 dark:text-amber-400"
                }
              >
                {models?.llama_server_online
                  ? `Connected (${models.llama_server_url})`
                  : "Progressive Local MoE Fallback Active"}
              </span>
            </span>
          </div>
          {models?.active_engine_mode && (
            <span className="rounded-full bg-indigo-600/12 px-3 py-1 font-extrabold text-[#4338CA] uppercase dark:bg-indigo-500/20 dark:text-indigo-300">
              Mode: {models.active_engine_mode}
            </span>
          )}
        </div>
      </section>

      {/* Hardware & Readiness Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatisticsCard
          label="Model Readiness"
          value={`${readyCount} / ${models?.total_count ?? 0}`}
          sublabel={`${readyPct}% ready`}
          icon={<Cpu className="h-6 w-6" />}
          progressPct={readyPct}
        />
        <StatisticsCard
          label="Local Disk Used"
          value={`${Math.round(totalDiskMb)} MB`}
          sublabel="On-device"
          icon={<HardDrive className="h-6 w-6" />}
          iconBgClass="bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-300"
          progressPct={Math.min(100, Math.round((totalDiskMb / 3500) * 100))}
          progressBarClass="bg-emerald-500"
        />
        <StatisticsCard
          label="Active RAM Footprint"
          value={`~${installedRamMb || 650} MB`}
          sublabel="< 3.5 GB Budget"
          icon={<MemoryStick className="h-6 w-6" />}
          iconBgClass="bg-violet-500/12 text-violet-600 dark:bg-violet-500/20 dark:text-violet-300"
          progressPct={Math.min(100, Math.round(((installedRamMb || 650) / 3500) * 100))}
          progressBarClass="bg-gradient-to-r from-[#7C3AED] to-[#4338CA]"
        />
      </div>

      <section className="m3-card space-y-4 rounded-3xl p-5">
        <div>
          <h2 className="text-studio-primary text-xl font-extrabold">Offline Speech Readiness</h2>
          <p className="text-studio-muted mt-1 text-sm">Voice playback and transcription status on this device.</p>
        </div>
        {speechError ? (
          <p role="alert" className="rounded-2xl bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-200">{speechError}</p>
        ) : speechStatus ? (
          <>
            <p className={`text-sm font-bold ${speechStatus.asr.ready ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"}`}>
              Local Whisper.cpp ASR: {speechStatus.asr.ready ? "ready" : "runtime or model missing"}
            </p>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { label: "Spanish (Latin America)", ready: speechStatus.tts.piper_voices_ready.es || speechStatus.tts.kokoro_ready },
                { label: "Spanish (Spain)", ready: speechStatus.tts.piper_voices_ready["es-ES"] || speechStatus.tts.kokoro_ready },
                { label: "Japanese", ready: speechStatus.tts.kokoro_ready },
                { label: "Mandarin", ready: speechStatus.tts.piper_voices_ready.zh || speechStatus.tts.kokoro_ready },
                { label: "Kiswahili", ready: speechStatus.tts.piper_voices_ready.sw },
                { label: "French", ready: speechStatus.tts.piper_voices_ready.fr || speechStatus.tts.kokoro_ready },
              ].map((voice) => (
                <div key={voice.label} className="m3-subcard flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-xs">
                  <span className="text-studio-primary font-semibold">{voice.label}</span>
                  <span className={`font-extrabold ${voice.ready ? "text-emerald-600 dark:text-emerald-300" : "text-amber-600 dark:text-amber-300"}`}>
                    {voice.ready ? "Neural ready" : "Voice not provisioned"}
                  </span>
                </div>
              ))}
            </div>
            {!speechStatus.tts.kokoro_runtime_ready && speechStatus.tts.kokoro_weights_ready && (
              <p className="text-studio-muted text-xs">
                Kokoro model files are present, but its Python/ONNX runtime is unavailable in this environment.
              </p>
            )}
          </>
        ) : (
          <p className="text-studio-muted text-sm">Checking local speech services…</p>
        )}
      </section>

      {/* Model Cards Grid */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {(models?.models || []).map((m) => (
          <ModelManagementCard
            key={m.id}
            model={m}
            onDownload={onDownloadModel}
          />
        ))}
      </div>
    </div>
  );
}
