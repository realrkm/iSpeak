"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Award, Clock3, Headphones, Mic, Play, RotateCcw, Send } from "lucide-react";
import { api } from "@/lib/api";
import { speakOffline, startVoiceCapture, type VoiceCaptureHandle } from "@/lib/audio";
import type {
  Assessment,
  AssessmentAttempt,
  CefrLevel,
  LanguageCode,
  Unit,
} from "@/lib/types";

const SKILLS = [
  ["listening", "Listening"],
  ["speaking", "Speaking"],
  ["vocabulary", "Vocabulary"],
  ["grammar", "Grammar"],
  ["reading", "Reading"],
] as const;

function SkillRadar({ scores }: { scores: AssessmentAttempt["skill_scores"] }) {
  const points = SKILLS.map(([key], index) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / SKILLS.length;
    const radius = Math.max(0, Math.min(100, scores[key])) * 0.9;
    return `${100 + Math.cos(angle) * radius},${100 + Math.sin(angle) * radius}`;
  }).join(" ");

  return (
    <div className="m3-subcard rounded-2xl p-4">
      <h3 className="text-studio-primary mb-2 text-sm font-extrabold">Five-skill breakdown</h3>
      <svg viewBox="0 0 200 200" role="img" aria-label="Five-skill mastery radar" className="mx-auto w-full max-w-[260px]">
        {[25, 50, 75, 100].map((radius) => (
          <polygon
            key={radius}
            points={SKILLS.map((_, index) => {
              const angle = -Math.PI / 2 + (index * 2 * Math.PI) / SKILLS.length;
              return `${100 + Math.cos(angle) * radius * 0.9},${100 + Math.sin(angle) * radius * 0.9}`;
            }).join(" ")}
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.16"
          />
        ))}
        <polygon points={points} fill="rgb(79 70 229 / 0.25)" stroke="#4f46e5" strokeWidth="2" />
        {SKILLS.map(([key, label], index) => {
          const angle = -Math.PI / 2 + (index * 2 * Math.PI) / SKILLS.length;
          const x = 100 + Math.cos(angle) * 92;
          const y = 100 + Math.sin(angle) * 92;
          return (
            <text
              key={key}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-current text-[9px] font-semibold"
            >
              {label}
            </text>
          );
        })}
      </svg>
      <div className="grid grid-cols-2 gap-2 text-xs">
        {SKILLS.map(([key, label]) => (
          <div key={key} className="flex justify-between gap-2">
            <span className="text-studio-muted">{label}</span>
            <strong className="text-studio-primary">{scores[key]}%</strong>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AssessmentCenter({
  profileId,
  languageCode,
  cefrLevel,
  dialectVariant,
  units,
}: {
  profileId: string;
  languageCode: LanguageCode;
  cefrLevel: CefrLevel;
  dialectVariant: string;
  units: Unit[];
}) {
  const [unitId, setUnitId] = useState("");
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [spokenAnswers, setSpokenAnswers] = useState<string[]>([]);
  const [spokenAudio, setSpokenAudio] = useState<(string | null)[]>([]);
  const [attemptResult, setAttemptResult] = useState<{
    attempt: AssessmentAttempt;
    speaking_reports: { prompt: string; expected: string; score: number; coaching_tip: string }[];
  } | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [examStarted, setExamStarted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeMic, setActiveMic] = useState<number | null>(null);
  const captureRef = useRef<VoiceCaptureHandle | null>(null);
  const timerDeadline = useRef<number | null>(null);

  const unitChoices = useMemo(
    () => units.filter((unit) => unit.cefr_level === cefrLevel),
    [units, cefrLevel]
  );

  useEffect(() => {
    if (!examStarted) return;
    const tick = () => {
      if (timerDeadline.current === null) return;
      setRemainingSeconds(Math.max(0, Math.ceil((timerDeadline.current - Date.now()) / 1000)));
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [examStarted]);

  useEffect(
    () => () => {
      void captureRef.current?.stop();
    },
    []
  );

  const startExam = async () => {
    setLoading(true);
    setError(null);
    try {
      const exam = await api.getAssessment(profileId, languageCode, cefrLevel, unitId || undefined);
      setAssessment(exam);
      setAnswers({});
      setSpokenAnswers(exam.speaking_prompts.map(() => ""));
      setSpokenAudio(exam.speaking_prompts.map(() => null));
      setAttemptResult(null);
      setRemainingSeconds(exam.timed_minutes * 60);
      timerDeadline.current = Date.now() + exam.timed_minutes * 60 * 1000;
      setExamStarted(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to load the exam.");
    } finally {
      setLoading(false);
    }
  };

  const toggleMic = async (index: number) => {
    if (activeMic === index && captureRef.current) {
      const result = await captureRef.current.stop();
      captureRef.current = null;
      setActiveMic(null);
      if (result.transcript) {
        setSpokenAnswers((current) =>
          current.map((answer, answerIndex) =>
            answerIndex === index ? result.transcript : answer
          )
        );
      }
      setSpokenAudio((current) =>
        current.map((audio, answerIndex) =>
          answerIndex === index ? result.wavBase64 : audio
        )
      );
      return;
    }
    try {
      captureRef.current = await startVoiceCapture({
        languageCode: dialectVariant || languageCode,
        vadEnabled: false,
        onTranscriptionError: (reason) =>
          setError(`Offline transcription unavailable: ${reason.message}. Type your response instead.`),
        onVadAutoStop: (result) => {
          captureRef.current = null;
          setActiveMic(null);
          if (result.transcript) {
            setSpokenAnswers((current) =>
              current.map((answer, answerIndex) =>
                answerIndex === index ? result.transcript : answer
              )
            );
          }
          setSpokenAudio((current) =>
            current.map((audio, answerIndex) =>
              answerIndex === index ? result.wavBase64 : audio
            )
          );
        },
      });
      setActiveMic(index);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Microphone could not be started.");
    }
  };

  const submitExam = async () => {
    if (!assessment) return;
    setLoading(true);
    setError(null);
    try {
      const result = await api.submitAssessment({
        profile_id: profileId,
        language_code: languageCode,
        cefr_level: cefrLevel,
        unit_id: unitId || null,
        answers,
        spoken_answers: spokenAnswers,
        spoken_audio_wav_base64: spokenAudio,
      });
      setAttemptResult({ attempt: result.attempt, speaking_reports: result.speaking_reports });
      setExamStarted(false);
      timerDeadline.current = null;
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to submit exam.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setExamStarted(false);
    setAssessment(null);
    setAttemptResult(null);
    setAnswers({});
    setSpokenAnswers([]);
    setSpokenAudio([]);
    setError(null);
    timerDeadline.current = null;
  };

  if (attemptResult) {
    const attempt = attemptResult.attempt;
    return (
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.3fr)_minmax(280px,0.8fr)]">
        <section className="m3-card space-y-5 rounded-3xl p-6">
          <div className="text-center">
            <Award className={`mx-auto h-12 w-12 ${attempt.passed ? "text-amber-500" : "text-slate-400"}`} />
            <h1 className="text-studio-primary mt-2 text-2xl font-extrabold">
              {attempt.passed ? `${attempt.exam_badge} complete` : "Keep practicing"}
            </h1>
            <p className="text-studio-secondary mt-1 text-sm">
              {attempt.passed
                ? `Passed with ${attempt.overall_score}%`
                : `${attempt.overall_score}% · ${assessment?.pass_threshold ?? 70}% needed and each skill must reach 50%`}
            </p>
            {attempt.passed && (
              <span className="mt-3 inline-flex rounded-full bg-amber-500/12 px-3 py-1 text-xs font-extrabold text-amber-700 dark:text-amber-200">
                Course completion badge earned
              </span>
            )}
          </div>
          <SkillRadar scores={attempt.skill_scores} />
          {attemptResult.speaking_reports.map((report) => (
            <div key={report.prompt} className="m3-subcard rounded-xl p-3 text-sm">
              <p className="text-studio-primary font-bold">{report.prompt}</p>
              <p className="text-studio-secondary mt-1">Target: {report.expected}</p>
              <p className="text-studio-muted mt-1">{report.score}% · {report.coaching_tip}</p>
            </div>
          ))}
          <button type="button" onClick={reset} className="m3-btn-primary w-full rounded-full py-3 text-sm font-extrabold text-white">
            <RotateCcw className="mr-2 inline h-4 w-4" /> Back to exams
          </button>
        </section>
        <aside className="m3-card h-fit rounded-3xl p-5">
          <h2 className="text-studio-primary font-extrabold">Attempts</h2>
          <ul className="mt-3 space-y-2">
            {(assessment?.attempts ?? []).map((oldAttempt) => (
              <li key={oldAttempt.id} className="m3-subcard rounded-xl p-3 text-sm">
                <strong>{oldAttempt.overall_score}%</strong> · {oldAttempt.passed ? "Passed" : "Try again"}
                <span className="text-studio-muted block text-xs">{new Date(oldAttempt.completed_at).toLocaleDateString()}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    );
  }

  if (!examStarted || !assessment) {
    return (
      <section className="m3-card mx-auto max-w-3xl space-y-5 rounded-3xl p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <Award className="h-7 w-7 text-indigo-500" />
          <div>
            <h1 className="text-studio-primary text-2xl font-extrabold">Course assessments</h1>
            <p className="text-studio-secondary text-sm">Unit checkpoints and timed CEFR capstone mocks.</p>
          </div>
        </div>
        <div className="m3-subcard space-y-3 rounded-2xl p-4">
          <label className="text-studio-primary block text-sm font-bold" htmlFor="exam-unit">
            Exam scope
          </label>
          <select
            id="exam-unit"
            value={unitId}
            onChange={(event) => setUnitId(event.target.value)}
            className="m3-card w-full rounded-xl px-3 py-3 text-sm"
          >
            <option value="">Full {cefrLevel} capstone · all units</option>
            {unitChoices.map((unit) => (
              <option key={unit.id} value={unit.id}>{`Unit ${unit.order}: ${unit.title}`}</option>
            ))}
          </select>
          <p className="text-studio-muted text-xs">Includes listening, grammar, reading, vocabulary, and a spoken response. Passing requires 70% overall and at least 50% in every skill.</p>
        </div>
        {error && <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-200">{error}</p>}
        <button type="button" disabled={loading} onClick={() => void startExam()} className="m3-btn-primary w-full rounded-full py-3.5 text-sm font-extrabold text-white disabled:opacity-50">
          <Play className="mr-2 inline h-4 w-4" /> {loading ? "Preparing..." : "Start timed assessment"}
        </button>
        {assessment?.attempts.length ? (
          <p className="text-studio-muted text-xs">{assessment.attempts.length} saved attempts for this tier.</p>
        ) : null}
      </section>
    );
  }

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;

  return (
    <div className="space-y-5">
      <header className="m3-card sticky top-2 z-20 flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <div>
          <span className="text-studio-muted text-xs font-extrabold">{assessment.exam_badge} · {unitId ? "Unit checkpoint" : "CEFR capstone"}</span>
          <h1 className="text-studio-primary text-lg font-extrabold">Timed assessment</h1>
        </div>
        <div className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-extrabold ${remainingSeconds < 60 ? "bg-rose-500/15 text-rose-600" : "m3-subcard text-studio-primary"}`}>
          <Clock3 className="h-4 w-4" /> {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
        </div>
      </header>

      {error && <p role="alert" className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-700 dark:text-rose-200">{error}</p>}

      <section className="m3-card space-y-5 rounded-3xl p-5 sm:p-7">
        <div className="flex items-center gap-2">
          <Headphones className="h-5 w-5 text-indigo-500" />
          <h2 className="text-studio-primary text-lg font-extrabold">Listening, grammar, vocabulary & reading</h2>
        </div>
        {assessment.questions.map((question, index) => (
          <article key={question.id} className="m3-subcard space-y-3 rounded-2xl p-4">
            <div className="text-studio-muted flex items-center justify-between text-[11px] font-extrabold uppercase">
              <span>{question.skill}</span>
              <span>{index + 1} / {assessment.questions.length}</span>
            </div>
            {question.passage && <p className="text-studio-primary rounded-xl bg-indigo-500/5 p-3 text-lg font-bold">{question.passage}</p>}
            <p className="text-studio-primary text-sm font-semibold">{question.prompt}</p>
            {question.audio_text && (
              <button type="button" onClick={() => void speakOffline(question.audio_text || "", dialectVariant || languageCode)} className="m3-btn-tonal rounded-full px-3 py-2 text-xs font-bold">
                <Headphones className="mr-1 inline h-4 w-4" /> Play prompt
              </button>
            )}
            <div className="grid gap-2 sm:grid-cols-2">
              {question.options.map((option, optionIndex) => (
                <button
                  key={`${question.id}-${optionIndex}`}
                  type="button"
                  disabled={remainingSeconds === 0}
                  onClick={() => setAnswers((current) => ({ ...current, [question.id]: optionIndex }))}
                  className={`m3-subcard rounded-xl border px-3 py-2.5 text-left text-sm ${answers[question.id] === optionIndex ? "border-indigo-500 bg-indigo-500/10 font-bold" : "border-transparent"}`}
                >
                  {option}
                </button>
              ))}
            </div>
          </article>
        ))}
      </section>

      <section className="m3-card space-y-4 rounded-3xl p-5 sm:p-7">
        <h2 className="text-studio-primary text-lg font-extrabold">Speaking roleplay</h2>
        {assessment.speaking_prompts.map((prompt, index) => (
          <article key={`${prompt.unit_id}-${index}`} className="m3-subcard space-y-3 rounded-2xl p-4">
            <p className="text-studio-primary font-bold">{prompt.prompt}</p>
            <p className="text-studio-muted text-sm">{prompt.translation}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" disabled={remainingSeconds === 0} onClick={() => void toggleMic(index)} className={`rounded-full px-4 py-2 text-xs font-extrabold ${activeMic === index ? "bg-rose-600 text-white" : "m3-btn-tonal"}`}>
                <Mic className="mr-1 inline h-4 w-4" /> {activeMic === index ? "Stop recording" : "Record response"}
              </button>
            </div>
            <textarea
              aria-label={`Spoken response ${index + 1}`}
              disabled={remainingSeconds === 0}
              value={spokenAnswers[index] ?? ""}
              onChange={(event) =>
                setSpokenAnswers((current) => current.map((answer, answerIndex) => answerIndex === index ? event.target.value : answer))
              }
              placeholder="Your spoken transcript appears here; you can also type your response."
              className="m3-card min-h-20 w-full rounded-xl p-3 text-sm"
            />
          </article>
        ))}
      </section>

      <footer className="m3-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
        <span className="text-studio-muted text-xs">{Object.keys(answers).length} / {assessment.questions.length} questions answered</span>
        <div className="flex gap-2">
          <button type="button" onClick={reset} className="m3-subcard rounded-full px-4 py-2.5 text-xs font-bold">Exit exam</button>
          <button type="button" disabled={loading} onClick={() => void submitExam()} className="m3-btn-primary rounded-full px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-50">
            <Send className="mr-1 inline h-4 w-4" /> {loading ? "Submitting..." : remainingSeconds === 0 ? "Submit (time expired)" : "Submit exam"}
          </button>
        </div>
      </footer>
    </div>
  );
}
