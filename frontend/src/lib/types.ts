export type LanguageCode = "es" | "ja" | "zh" | "sw" | "fr";
export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export type ScaffoldingMode = "adaptive" | "always_on" | "audio_first";
export type StageType = "vocab_builder" | "phonetics_lab" | "guided_speaking" | "voice_roleplay";

export interface LanguageState {
  profile_id: string;
  language_code: LanguageCode;
  dialect_variant: string;
  selected_cefr_level: CefrLevel;
  total_xp: number;
  scaffolding_mode: ScaffoldingMode;
}

export interface Profile {
  id: string;
  display_name: string;
  avatar_color: string;
  daily_xp_goal: number;
  current_streak: number;
  longest_streak: number;
  last_active_date: string | null;
  today_xp: number;
  languages: Record<LanguageCode, LanguageState>;
}

export interface LevelSummary {
  cefr_level: CefrLevel;
  title: string;
  subtitle: string;
  exam_badge: string;
  unit_count: number;
  total_lessons: number;
  completed_lessons: number;
  percent_complete: number;
}

export interface LanguageMeta {
  code: LanguageCode;
  name: string;
  native_name: string;
  accent: string;
  default_variant: string;
  variants: { code: string; label: string }[];
  exam_map: Record<CefrLevel, string>;
  levels?: LevelSummary[];
}

export interface GlossToken {
  text: string;
  phonetic: string;
  meaning: string;
  pos: string;
}

export interface LessonItem {
  target: string;
  phonetic: string;
  english: string;
  tip?: string;
  expected_contour?: number[];
  tokens?: GlossToken[];
}

export interface SpeakingPrompt {
  prompt_target: string;
  prompt_phonetic: string;
  prompt_english: string;
  expected_target: string;
  expected_phonetic: string;
  expected_english: string;
}

export interface RoleplayScenario {
  persona: string;
  opening_target: string;
  opening_phonetic: string;
  opening_english: string;
  objectives: string[];
}

export interface QuizQuestion {
  question: string;
  audio_text?: string;
  options: string[];
  correct_index: number;
  explanation?: string;
}

export interface Lesson {
  id: string;
  stage_type: StageType;
  title: string;
  subtitle: string;
  xp_reward: number;
  grammar_note?: string;
  focus_feature?: string;
  items?: LessonItem[];
  quizzes?: QuizQuestion[];
  prompts?: SpeakingPrompt[];
  scenario?: RoleplayScenario;
  completed?: boolean;
  mastery_crowns?: number;
  best_score?: number | null;
  best_pronunciation?: number | null;
  attempts?: number;
  last_completed_at?: string | null;
}

export interface Unit {
  id: string;
  language_code: LanguageCode;
  cefr_level: CefrLevel;
  exam_badge: string;
  order: number;
  title: string;
  description: string;
  domain: string;
  lessons: Lesson[];
  completed_lessons?: number;
  total_lessons?: number;
}

export interface PronunciationReport {
  overall_score: number;
  lexical_score: number;
  prosody_score: number;
  meaning_blocking: boolean;
  tokens: { token: string; status: "good" | "warn" | "error"; score: number; heard?: string }[];
  trouble_tokens: string[];
  coaching_tip: string;
  user_contour: number[];
  reference_contour: number[];
  audio_clip_name?: string | null;
  audio_metrics: {
    duration_sec: number;
    voiced_ratio: number;
    mean_hz: number;
  };
}

export interface TutorTurnResponse {
  session_id: string;
  user_clip_name: string | null;
  pronunciation: PronunciationReport;
  tutor: {
    engine: string;
    experts_activated: string[];
    voice_interrupt: boolean;
    target_text: string;
    phonetic_ruby: string;
    english_translation: string;
    expert_notes: {
      grammar: string;
      register: string;
      pronunciation: string;
    };
    completed_objective_index: number | null;
  };
  tts: {
    engine: string;
    bcp47: string;
    speed: number;
    audio_base64: string | null;
    mime_type: string | null;
    text?: string;
  };
}

export interface FSRSCard {
  id: string;
  language_code: LanguageCode;
  cefr_level: CefrLevel;
  card_type: string;
  front_prompt: string;
  target_script: string;
  phonetic_ruby: string;
  english_translation: string;
  notes: string;
  stability: number;
  difficulty: number;
  reps: number;
  due_at: string;
}

export interface ModelItem {
  id: string;
  name: string;
  role: string;
  filename: string;
  size_mb: number;
  ram_mb: number;
  installed: boolean;
  actual_mb: number;
  status: "idle" | "downloading" | "ready" | "error";
  progress_pct: number;
  downloaded_mb: number;
  error: string | null;
  required_for: string;
}

export interface ModelsPayload {
  models_dir: string;
  llama_server_online: boolean;
  llama_server_url: string;
  active_engine_mode: string;
  ready_count: number;
  total_count: number;
  total_disk_mb: number;
  models: ModelItem[];
}
