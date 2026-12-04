import type {
  CefrLevel,
  Assessment,
  AssessmentAttempt,
  AdaptiveDrill,
  FSRSCard,
  LanguageCode,
  LanguageMeta,
  LexiconProgress,
  MistakeRecord,
  ModelsPayload,
  Profile,
  PronunciationReport,
  SpeechStatus,
  TutorTurnResponse,
  Unit,
} from "./types";

// Empty default uses same-origin `/api/*` proxied via Next.js rewrites to 127.0.0.1:8000,
// so LAN devices (like Android Chrome over Wi-Fi) work without localhost or CORS failures.
export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const text = await res.text();
    let message = text;
    try {
      const body: unknown = JSON.parse(text);
      if (body && typeof body === "object" && "detail" in body && typeof body.detail === "string") {
        message = body.detail;
      }
    } catch {
      // Keep plain-text API errors intact.
    }
    throw new Error(`API ${res.status}: ${message}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  health: () => req<{ status: string; offline_only: boolean; models: ModelsPayload }>("/api/health"),
  getSpeechStatus: () => req<SpeechStatus>("/api/speech/status"),
  registerLocalAccount: (display_name: string, email: string, password: string) =>
    req<{ profile: Profile; recovery_key: string }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ display_name, email, password }),
    }),
  loginLocalAccount: (email: string, password: string) =>
    req<{ profile: Profile }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  recoverLocalAccount: (email: string, recovery_key: string, new_password: string) =>
    req<{ profile: Profile; recovery_key: string }>("/api/auth/recover", {
      method: "POST",
      body: JSON.stringify({ email, recovery_key, new_password }),
    }),
  changeLocalPassword: (profile_id: string, current_password: string, new_password: string) =>
    req<{ changed: boolean }>("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ profile_id, current_password, new_password }),
    }),
  listProfiles: () => req<Profile[]>("/api/profiles"),
  createProfile: (display_name: string, avatar_color: string, daily_xp_goal = 100) =>
    req<Profile>("/api/profiles", {
      method: "POST",
      body: JSON.stringify({ display_name, avatar_color, daily_xp_goal }),
    }),
  updateProfile: (
    profileId: string,
    payload: {
      display_name?: string;
      avatar_color?: string;
      daily_xp_goal?: number;
      avatar_data_url?: string;
    }
  ) =>
    req<Profile>(`/api/profiles/${encodeURIComponent(profileId)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  deleteProfile: (profileId: string) =>
    req<{ deleted: boolean }>(`/api/profiles/${encodeURIComponent(profileId)}`, {
      method: "DELETE",
    }),
  resetLanguageProgress: (profileId: string, lang: LanguageCode) =>
    req<Profile>(
      `/api/profiles/${encodeURIComponent(profileId)}/languages/${lang}/reset`,
      { method: "POST" }
    ),
  updateLanguageState: (
    profileId: string,
    lang: LanguageCode,
    payload: { dialect_variant?: string; selected_cefr_level?: CefrLevel; scaffolding_mode?: string }
  ) =>
    req<Profile>(`/api/profiles/${profileId}/languages/${lang}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  getOverview: (profileId: string, lang: LanguageCode) =>
    req<{ languages: Record<LanguageCode, LanguageMeta>; mastery_map: Record<string, unknown> }>(
      `/api/curriculum/overview?profile_id=${encodeURIComponent(profileId)}&language_code=${lang}`
    ),
  getUnits: (profileId: string, lang: LanguageCode, level: CefrLevel, dialect: string) =>
    req<{ language: LanguageMeta; units: Unit[] }>(
      `/api/curriculum/${lang}?profile_id=${encodeURIComponent(profileId)}&cefr_level=${level}&dialect_variant=${encodeURIComponent(dialect)}`
    ),
  completeLesson: (payload: {
    profile_id: string;
    lesson_id: string;
    overall_score: number;
    pronunciation_score: number;
    duration_seconds: number;
    summary?: Record<string, unknown>;
    weak_cards?: { target: string; phonetic: string; english: string; notes: string }[];
    mistakes?: { prompt: string; target: string; phonetic?: string; english?: string; notes?: string }[];
  }) =>
    req<{ completion: Record<string, unknown>; profile: Profile }>("/api/lessons/complete", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  evaluateSpeech: (payload: {
    language_code: LanguageCode;
    expected_text: string;
    spoken_text: string;
    audio_wav_base64?: string | null;
    expected_contour?: number[];
    save_clip?: boolean;
  }) =>
    req<PronunciationReport>("/api/speech/evaluate", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  tutorTurn: (payload: {
    profile_id: string;
    session_id?: string | null;
    lesson_id?: string | null;
    language_code: LanguageCode;
    dialect_variant: string;
    cefr_level: CefrLevel;
    scenario: Record<string, unknown>;
    history: Record<string, unknown>[];
    user_text: string;
    expected_hint?: string | null;
    audio_wav_base64?: string | null;
    coach_mode: "flow" | "strict";
    save_clip?: boolean;
  }) =>
    req<TutorTurnResponse>("/api/tutor/turn", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  tts: (text: string, language_code: string, speed = 1.0) =>
    req<{ engine: string; bcp47: string; speed: number; audio_base64: string | null; mime_type: string | null }>(
      "/api/speech/tts",
      {
        method: "POST",
        body: JSON.stringify({ text, language_code, speed }),
      }
    ),
  transcribeSpeech: (audio_wav_base64: string, language_code: LanguageCode) =>
    req<{ transcript: string; language_code: LanguageCode; engine: string; offline: boolean }>(
      "/api/speech/transcribe",
      {
        method: "POST",
        body: JSON.stringify({ audio_wav_base64, language_code }),
      }
    ),
  getLedger: (profileId: string, lang?: LanguageCode) =>
    req<{
      completions: Array<{
        id: string;
        lesson_id: string;
        unit_id: string;
        language_code: LanguageCode;
        cefr_level: CefrLevel;
        stage_type: string;
        mastery_crowns: number;
        overall_score: number;
        pronunciation_score: number;
        xp_earned: number;
        duration_seconds?: number;
        completed_at: string;
      }>;
      conversations: Array<{
        id: string;
        language_code: LanguageCode;
        cefr_level: CefrLevel;
        scenario_title: string;
        avg_pronunciation_score: number;
        started_at: string;
        turns: Array<{
          id: string;
          speaker: string;
          target_text: string;
          phonetic_ruby: string;
          english_translation: string;
          pronunciation_score: number | null;
          audio_clip_path: string | null;
        }>;
      }>;
      clips_storage: { clip_count: number; total_mb: number };
    }>(`/api/ledger/${encodeURIComponent(profileId)}${lang ? `?language_code=${lang}` : ""}`),
  clearClips: () => req<{ removed_clips: number }>("/api/clips", { method: "DELETE" }),
  getFsrsDue: (profileId: string, lang?: LanguageCode) =>
    req<FSRSCard[]>(`/api/fsrs/${encodeURIComponent(profileId)}${lang ? `?language_code=${lang}` : ""}`),
  reviewFsrsCard: (cardId: string, rating: number) =>
    req<{ card_id: string; interval_days: number; due_at: string }>(`/api/fsrs/${cardId}/review`, {
      method: "POST",
      body: JSON.stringify({ rating }),
    }),
  getLexicon: (profileId: string, lang: LanguageCode) =>
    req<LexiconProgress>(
      `/api/lexicon/${encodeURIComponent(profileId)}?language_code=${encodeURIComponent(lang)}`
    ),
  getAssessment: (
    profileId: string,
    lang: LanguageCode,
    level: CefrLevel,
    unitId?: string
  ) => {
    const params = new URLSearchParams({
      profile_id: profileId,
      cefr_level: level,
    });
    if (unitId) params.set("unit_id", unitId);
    return req<Assessment>(`/api/exams/${lang}?${params.toString()}`);
  },
  submitAssessment: (payload: {
    profile_id: string;
    language_code: LanguageCode;
    cefr_level: CefrLevel;
    unit_id?: string | null;
    answers: Record<string, number>;
    spoken_answers: string[];
    spoken_audio_wav_base64?: (string | null)[];
  }) =>
    req<{
      attempt: AssessmentAttempt;
      skill_scores: AssessmentAttempt["skill_scores"];
      speaking_reports: { prompt: string; expected: string; score: number; coaching_tip: string }[];
      passed: boolean;
      pass_threshold: number;
    }>("/api/exams/submit", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  generateAdaptiveDrill: (
    profile_id: string,
    language_code: LanguageCode,
    dialect_variant: string,
    cefr_level: CefrLevel
  ) =>
    req<AdaptiveDrill>("/api/practice/generate", {
      method: "POST",
      body: JSON.stringify({ profile_id, language_code, dialect_variant, cefr_level }),
    }),
  getMistakes: (profileId: string, languageCode: LanguageCode) =>
    req<MistakeRecord[]>(
      `/api/mistakes/${encodeURIComponent(profileId)}?language_code=${encodeURIComponent(languageCode)}`
    ),
  resolveMistake: (profileId: string, mistakeId: string) =>
    req<{ id: string; status: "resolved"; resolved_at: string }>(
      `/api/mistakes/${encodeURIComponent(profileId)}/${encodeURIComponent(mistakeId)}/resolve`,
      { method: "POST" }
    ),
  getPlacement: (lang: LanguageCode) =>
    req<{
      language_code: LanguageCode;
      questions: {
        id: string;
        level: CefrLevel;
        prompt: string;
        target_sample: string;
        audio_text?: string | null;
        options: string[];
      }[];
      speaking_prompt: { prompt: string; translation: string; expected_target: string } | null;
    }>(`/api/placement/${lang}`),
  submitPlacement: (profileId: string, lang: LanguageCode, answers: number[], spokenScore = 0) =>
    req<{
      result: { recommended_level: CefrLevel; correct_count: number; total_questions: number; exam_badge: string };
      profile: Profile;
    }>("/api/placement/submit", {
      method: "POST",
      body: JSON.stringify({
        profile_id: profileId,
        language_code: lang,
        answers,
        spoken_score: spokenScore,
      }),
    }),
  getModels: () => req<ModelsPayload>("/api/models"),
  downloadModel: (modelId: string) =>
    req<{ model_id: string; status: string }>(`/api/models/${modelId}/download`, { method: "POST" }),
  clipUrl: (clipName: string) => `${API_BASE}/api/clips/${encodeURIComponent(clipName)}`,
  backupUrl: () => `${API_BASE}/api/backup/export`,
  importBackup: async (backupFile: File) => {
    const form = new FormData();
    form.append("confirmed", "true");
    form.append("backup_file", backupFile);
    const response = await fetch(`${API_BASE}/api/backup/import`, {
      method: "POST",
      body: form,
    });
    if (!response.ok) {
      throw new Error(`API ${response.status}: ${await response.text()}`);
    }
    return response.json() as Promise<{ restored: boolean; profile_count: number; clip_count: number }>;
  },
};
