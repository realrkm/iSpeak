"use client";

import React, { useMemo, useState } from "react";
import { BookOpenText, Check, CircleHelp, Headphones, Volume2 } from "lucide-react";
import { speakOffline } from "@/lib/audio";
import type { LanguageCode, QuizQuestion, SpeakingPrompt, Unit } from "@/lib/types";

interface StoryLine {
  speaker: "Tutor" | "Learner";
  target: string;
  phonetic: string;
  english: string;
}

interface GradedStory {
  id: string;
  title: string;
  cefrLevel: Unit["cefr_level"];
  domain: string;
  lines: StoryLine[];
  glossary: { text: string; meaning: string }[];
  questions: QuizQuestion[];
}

function createStories(units: Unit[]): GradedStory[] {
  return units.flatMap((unit) => {
    const roleplay = unit.lessons.find((lesson) => lesson.scenario)?.scenario;
    const speaking = unit.lessons.find((lesson) => lesson.prompts)?.prompts ?? [];
    if (!roleplay) return [];

    const lines: StoryLine[] = [
      {
        speaker: "Tutor" as const,
        target: roleplay.opening_target,
        phonetic: roleplay.opening_phonetic,
        english: roleplay.opening_english,
      },
      ...speaking.flatMap((prompt) => [
        {
          speaker: "Tutor" as const,
          target: prompt.prompt_target,
          phonetic: prompt.prompt_phonetic,
          english: prompt.prompt_english,
        },
        {
          speaker: "Learner" as const,
          target: prompt.expected_target,
          phonetic: prompt.expected_phonetic,
          english: prompt.expected_english,
        },
      ]),
    ].filter((line) => line.target.trim());

    const vocabLesson = unit.lessons.find((lesson) => lesson.stage_type === "vocab_builder");
    const glossary = (vocabLesson?.items ?? []).flatMap((item) =>
      (item.tokens ?? []).map((token) => ({ text: token.text, meaning: token.meaning }))
    );
    const questions = buildComprehensionQuestions(speaking, roleplay.opening_english);

    return [
      {
        id: unit.id,
        title: unit.title,
        cefrLevel: unit.cefr_level,
        domain: unit.domain,
        lines,
        glossary,
        questions,
      },
    ];
  });
}

function buildComprehensionQuestions(
  prompts: SpeakingPrompt[],
  openingTranslation: string
): QuizQuestion[] {
  return prompts.slice(0, 3).map((prompt, index) => {
    const alternatives = [
      ...prompts
        .filter((candidate) => candidate !== prompt)
        .map((candidate) => candidate.expected_english),
      openingTranslation,
    ].filter(
      (translation, optionIndex, all) =>
        translation !== prompt.expected_english &&
        translation &&
        all.indexOf(translation) === optionIndex
    );
    const options = alternatives.slice(0, 3);
    const correctIndex = Math.min(index % 4, options.length);
    options.splice(correctIndex, 0, prompt.expected_english);
    return {
      question: `What does the learner say after: ${prompt.prompt_english}`,
      audio_text: prompt.prompt_target,
      options,
      correct_index: correctIndex,
    };
  });
}

function findGloss(text: string, index: number, glossary: GradedStory["glossary"]) {
  return [...glossary]
    .sort((left, right) => right.text.length - left.text.length)
    .find((entry) => text.slice(index).toLocaleLowerCase().startsWith(entry.text.toLocaleLowerCase()));
}

function StorySentence({
  line,
  glossary,
  onTranslate,
}: {
  line: StoryLine;
  glossary: GradedStory["glossary"];
  onTranslate: (meaning: string) => void;
}) {
  const segments: React.ReactNode[] = [];
  let index = 0;
  while (index < line.target.length) {
    const match = findGloss(line.target, index, glossary);
    if (match) {
      segments.push(
        <button
          key={`gloss-${index}`}
          type="button"
          onClick={() => onTranslate(match.meaning)}
          className="rounded-sm decoration-dotted underline underline-offset-4 hover:bg-indigo-500/10"
          aria-label={`Translate ${match.text}`}
        >
          {line.target.slice(index, index + match.text.length)}
        </button>
      );
      index += match.text.length;
      continue;
    }

    const remaining = line.target.slice(index);
    const character = Array.from(remaining)[0];
    const charLength = character.length;
    const isCjk = /[\u3040-\u30ff\u3400-\u9fff]/u.test(character);
    const isWordCharacter = /[\p{L}\p{N}]/u.test(character);
    let text = character;
    if (!isCjk && isWordCharacter) {
      const word = remaining.match(/^[\p{L}\p{N}'’'-]+/u)?.[0];
      if (word) text = word;
    }
    segments.push(
      <button
        key={`word-${index}`}
        type="button"
        onClick={() => onTranslate(line.english)}
        className="rounded-sm hover:bg-indigo-500/10"
        aria-label={`Translate ${text}`}
      >
        {text}
      </button>
    );
    index += text.length || charLength;
  }

  return <>{segments}</>;
}

export function GradedStories({
  units,
  languageCode,
  dialectVariant,
}: {
  units: Unit[];
  languageCode: LanguageCode;
  dialectVariant: string;
}) {
  const stories = useMemo(() => createStories(units), [units]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [showEnglish, setShowEnglish] = useState(false);
  const [showPhonetics, setShowPhonetics] = useState(false);
  const [translations, setTranslations] = useState<Record<number, string>>({});
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const activeStory = stories.find((story) => story.id === selectedId) ?? stories[0];

  if (!activeStory) {
    return (
      <section className="m3-card rounded-3xl p-8 text-center">
        <BookOpenText className="mx-auto h-8 w-8 text-indigo-500" />
        <h2 className="text-studio-primary mt-3 text-xl font-extrabold">No stories for this level yet</h2>
        <p className="text-studio-secondary mt-2 text-sm">
          Add a unit with a roleplay and guided-speaking stage to build a listening dialogue.
        </p>
      </section>
    );
  }

  const selectStory = (id: string) => {
    setSelectedId(id);
    setTranslations({});
    setAnswers({});
    setShowResults(false);
    setShowEnglish(false);
    setShowPhonetics(false);
  };

  const submitAnswers = () => setShowResults(true);
  const correctCount = activeStory.questions.reduce(
    (count, question, index) => count + (answers[index] === question.correct_index ? 1 : 0),
    0
  );

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(230px,0.75fr)_minmax(0,1.7fr)]">
      <aside className="m3-card h-fit rounded-3xl p-4">
        <div className="mb-3 flex items-center gap-2 px-2">
          <Headphones className="h-5 w-5 text-indigo-500" />
          <h2 className="text-studio-primary font-extrabold">Graded dialogues</h2>
        </div>
        <div className="space-y-2">
          {stories.map((story) => (
            <button
              key={story.id}
              type="button"
              onClick={() => selectStory(story.id)}
              className={`w-full rounded-2xl p-3 text-left transition ${
                activeStory.id === story.id
                  ? "bg-indigo-600 text-white"
                  : "m3-subcard text-studio-primary hover:border-indigo-400"
              }`}
            >
              <span className="block text-[11px] font-extrabold uppercase tracking-wide opacity-75">
                {story.cefrLevel} · {story.domain}
              </span>
              <span className="mt-1 block text-sm font-bold">{story.title}</span>
            </button>
          ))}
        </div>
      </aside>

      <section className="m3-card space-y-5 rounded-3xl p-5 sm:p-7">
        <header className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="rounded-full bg-indigo-500/12 px-2.5 py-1 text-[11px] font-extrabold text-indigo-700 dark:text-indigo-200">
              {activeStory.cefrLevel} listening
            </span>
            <h1 className="text-studio-primary mt-2 text-2xl font-extrabold">{activeStory.title}</h1>
            <p className="text-studio-secondary mt-1 text-sm">{activeStory.domain}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setShowPhonetics((visible) => !visible)}
              className="m3-btn-tonal rounded-full px-3 py-2 text-xs font-bold"
            >
              {showPhonetics ? "Hide phonetics" : "Show phonetics"}
            </button>
            <button
              type="button"
              onClick={() => setShowEnglish((visible) => !visible)}
              className="m3-btn-tonal rounded-full px-3 py-2 text-xs font-bold"
            >
              {showEnglish ? "Hide translation" : "Show translation"}
            </button>
          </div>
        </header>

        <div className="space-y-3">
          {activeStory.lines.map((line, index) => (
            <article key={`${activeStory.id}-${index}`} className="m3-subcard rounded-2xl p-4">
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase ${
                    line.speaker === "Tutor"
                      ? "bg-indigo-500/12 text-indigo-700 dark:text-indigo-200"
                      : "bg-emerald-500/12 text-emerald-700 dark:text-emerald-200"
                  }`}
                >
                  {line.speaker}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-studio-primary text-lg font-bold leading-relaxed">
                    <StorySentence
                      line={line}
                      glossary={activeStory.glossary}
                      onTranslate={(meaning) =>
                        setTranslations((current) => ({ ...current, [index]: meaning }))
                      }
                    />
                  </p>
                  {showPhonetics && line.phonetic && (
                    <p className="text-studio-muted mt-1 text-sm">{line.phonetic}</p>
                  )}
                  {(showEnglish || translations[index]) && (
                    <p className="mt-2 text-sm font-medium text-indigo-700 dark:text-indigo-200">
                      {translations[index] || line.english}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void speakOffline(line.target, dialectVariant || languageCode)}
                  aria-label={`Play ${line.speaker} sentence`}
                  className="m3-btn-tonal flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {activeStory.questions.length > 0 && (
          <section className="border-t border-[var(--border-subtle)] pt-5">
            <div className="mb-3 flex items-center gap-2">
              <CircleHelp className="h-4 w-4 text-indigo-500" />
              <h2 className="text-studio-primary font-extrabold">Check your understanding</h2>
            </div>
            <div className="space-y-4">
              {activeStory.questions.map((question, questionIndex) => (
                <div key={`${activeStory.id}-q-${questionIndex}`} className="space-y-2">
                  <p className="text-studio-primary text-sm font-semibold">{question.question}</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {question.options.map((option, optionIndex) => {
                      const chosen = answers[questionIndex] === optionIndex;
                      const isCorrect = optionIndex === question.correct_index;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            setAnswers((current) => ({ ...current, [questionIndex]: optionIndex }))
                          }
                          className={`rounded-xl border px-3 py-2 text-left text-xs font-medium ${
                            showResults && isCorrect
                              ? "border-emerald-500 bg-emerald-500/10"
                              : chosen
                                ? "border-indigo-500 bg-indigo-500/10"
                                : "m3-subcard border-transparent"
                          }`}
                        >
                          {option}
                        </button>
                      );
                    })}
                  </div>
                  {showResults && question.explanation && (
                    <p className="text-studio-muted text-xs">{question.explanation}</p>
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={submitAnswers}
                disabled={Object.keys(answers).length !== activeStory.questions.length}
                className="m3-btn-primary rounded-full px-5 py-2.5 text-xs font-extrabold text-white disabled:opacity-50"
              >
                Check answers
              </button>
              {showResults && (
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-300">
                  <Check className="h-4 w-4" /> {correctCount} / {activeStory.questions.length} correct
                </span>
              )}
            </div>
          </section>
        )}
      </section>
    </div>
  );
}
