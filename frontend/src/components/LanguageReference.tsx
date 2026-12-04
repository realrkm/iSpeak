"use client";

import React, { useEffect, useRef, useState } from "react";
import { Eraser, RotateCcw } from "lucide-react";
import type { LanguageCode } from "@/lib/types";

const REFERENCE: Record<LanguageCode, { title: string; sections: { title: string; body: string }[] }> = {
  en: {
    title: "English reference",
    sections: [
      { title: "Be, have & do", body: "to be: am, is, are · to have: have, has · do: do, does. Auxiliary do supports questions and negatives in simple present." },
      { title: "Present-tense anchors", body: "I/you/we/they speak. He/she/it speaks. Use do/does for questions: Do you speak English? Does she live here?" },
      { title: "English spelling", body: "Use clear punctuation and spelling distinctions: their/there/they're, your/you're, its/it's, to/two/too, and affect/effect." },
    ],
  },
  es: {
    title: "Spanish reference",
    sections: [
      { title: "Ser, estar & tener", body: "Ser: identity and lasting traits. Estar: state and location. Tener: possession, age, and common expressions." },
      { title: "Present-tense anchors", body: "hablar: hablo, hablas, habla, hablamos, habláis, hablan · comer: como, comes, come, comemos, coméis, comen · vivir: vivo, vives, vive, vivimos, vivís, viven." },
      { title: "Orthography", body: "Keep written accents on question words (qué, cómo), distinguish sí/si and él/el, and use ñ in words such as año." },
    ],
  },
  fr: {
    title: "French reference",
    sections: [
      { title: "Être, avoir, aller, faire", body: "être: suis, es, est, sommes, êtes, sont · avoir: ai, as, a, avons, avez, ont · aller: vais, vas, va, allons, allez, vont." },
      { title: "Agreement & liaison", body: "Adjectives generally agree with the noun. Liaison connects a normally silent final consonant to a following vowel where grammar and register allow it." },
      { title: "Orthography", body: "Practice accents (é, è, ê), cedilla (ç), œ, and apostrophes in contractions such as l'école." },
    ],
  },
  ja: {
    title: "Japanese reference",
    sections: [
      { title: "Core particles", body: "は marks the topic; が often marks the subject or new focus; を marks a direct object; に marks a time, destination, or recipient; で marks an action location or means; の links nouns." },
      { title: "Politeness matrix", body: "Plain: 行く · Polite: 行きます · Respectful (Sonkeigo): いらっしゃいます · Humble (Kenjōgo): 参ります. Choose based on who acts and who is being honored." },
      { title: "Stroke order", body: "Common guidance: top to bottom, left to right, horizontal before vertical, and enclosures before closing strokes. Follow a character-specific model when available." },
    ],
  },
  zh: {
    title: "Mandarin reference",
    sections: [
      { title: "Tone sandhi", body: "Two consecutive third tones are commonly pronounced 2nd + 3rd (你好 nǐ hǎo → ní hǎo). 不 becomes bú before a 4th tone; 一 changes tone according to the following tone." },
      { title: "Measure words", body: "个 is general; 本 for bound books; 张 for flat objects; 杯 for cups; 位 for people (polite); 条 for long flexible objects." },
      { title: "Character writing", body: "Use the model as a guide. Common stroke order: top to bottom, left to right, horizontal before vertical, and close an enclosure last." },
    ],
  },
  sw: {
    title: "Kiswahili reference",
    sections: [
      { title: "Ngeli & concord", body: "Common pairs: M-/WA- (mtu/watu), M-/MI- (mti/miti), JI-/MA- (jicho/macho), KI-/VI- (kitabu/vitabu), N-/N- (nyumba/nyumba). Adjectives and verbs agree with the noun class." },
      { title: "Agreement example", body: "Mtu mzuri anasoma · Watu wazuri wanasoma. The noun, adjective, and verb prefixes change together." },
      { title: "Pronunciation & spelling", body: "Keep vowel sounds clear and consistent. Distinguish ng’ (as in ng'ombe) from ng, and write compound forms according to standard Kiswahili orthography." },
    ],
  },
};

const WRITING_WORDS: Record<LanguageCode, string[]> = {
  en: ["beautiful", "because", "comfortable"],
  es: ["mañana", "corazón", "pingüino"],
  fr: ["élève", "garçon", "hôtel"],
  sw: ["ng'ombe", "dhahabu", "shangazi"],
  ja: ["あ", "カ", "日", "人", "語"],
  zh: ["你", "好", "中", "国", "学"],
};

const VERB_TABLES: Partial<
  Record<LanguageCode, Record<string, Record<string, Array<[string, string]>>>>
> = {
  es: {
    ser: {
      presente: [["yo", "soy"], ["tú", "eres"], ["él/ella", "es"], ["nosotros", "somos"], ["vosotros", "sois"], ["ellos", "son"]],
      pretérito: [["yo", "fui"], ["tú", "fuiste"], ["él/ella", "fue"], ["nosotros", "fuimos"], ["vosotros", "fuisteis"], ["ellos", "fueron"]],
    },
    estar: {
      presente: [["yo", "estoy"], ["tú", "estás"], ["él/ella", "está"], ["nosotros", "estamos"], ["vosotros", "estáis"], ["ellos", "están"]],
      pretérito: [["yo", "estuve"], ["tú", "estuviste"], ["él/ella", "estuvo"], ["nosotros", "estuvimos"], ["vosotros", "estuvisteis"], ["ellos", "estuvieron"]],
    },
    tener: {
      presente: [["yo", "tengo"], ["tú", "tienes"], ["él/ella", "tiene"], ["nosotros", "tenemos"], ["vosotros", "tenéis"], ["ellos", "tienen"]],
      pretérito: [["yo", "tuve"], ["tú", "tuviste"], ["él/ella", "tuvo"], ["nosotros", "tuvimos"], ["vosotros", "tuvisteis"], ["ellos", "tuvieron"]],
    },
    hablar: {
      presente: [["yo", "hablo"], ["tú", "hablas"], ["él/ella", "habla"], ["nosotros", "hablamos"], ["vosotros", "habláis"], ["ellos", "hablan"]],
      pretérito: [["yo", "hablé"], ["tú", "hablaste"], ["él/ella", "habló"], ["nosotros", "hablamos"], ["vosotros", "hablasteis"], ["ellos", "hablaron"]],
    },
  },
  fr: {
    être: {
      présent: [["je", "suis"], ["tu", "es"], ["il/elle", "est"], ["nous", "sommes"], ["vous", "êtes"], ["ils/elles", "sont"]],
      imparfait: [["je", "étais"], ["tu", "étais"], ["il/elle", "était"], ["nous", "étions"], ["vous", "étiez"], ["ils/elles", "étaient"]],
    },
    avoir: {
      présent: [["j'", "ai"], ["tu", "as"], ["il/elle", "a"], ["nous", "avons"], ["vous", "avez"], ["ils/elles", "ont"]],
      imparfait: [["j'", "avais"], ["tu", "avais"], ["il/elle", "avait"], ["nous", "avions"], ["vous", "aviez"], ["ils/elles", "avaient"]],
    },
    aller: {
      présent: [["je", "vais"], ["tu", "vas"], ["il/elle", "va"], ["nous", "allons"], ["vous", "allez"], ["ils/elles", "vont"]],
      imparfait: [["j'", "allais"], ["tu", "allais"], ["il/elle", "allait"], ["nous", "allions"], ["vous", "alliez"], ["ils/elles", "allaient"]],
    },
    faire: {
      présent: [["je", "fais"], ["tu", "fais"], ["il/elle", "fait"], ["nous", "faisons"], ["vous", "faites"], ["ils/elles", "font"]],
      imparfait: [["je", "faisais"], ["tu", "faisais"], ["il/elle", "faisait"], ["nous", "faisions"], ["vous", "faisiez"], ["ils/elles", "faisaient"]],
    },
  },
};

const KANA_ROWS = [
  [["あ", "ア"], ["い", "イ"], ["う", "ウ"], ["え", "エ"], ["お", "オ"]],
  [["か", "カ"], ["き", "キ"], ["く", "ク"], ["け", "ケ"], ["こ", "コ"]],
  [["さ", "サ"], ["し", "シ"], ["す", "ス"], ["せ", "セ"], ["そ", "ソ"]],
  [["た", "タ"], ["ち", "チ"], ["つ", "ツ"], ["て", "テ"], ["と", "ト"]],
  [["な", "ナ"], ["に", "ニ"], ["ぬ", "ヌ"], ["ね", "ネ"], ["の", "ノ"]],
  [["は", "ハ"], ["ひ", "ヒ"], ["ふ", "フ"], ["へ", "ヘ"], ["ほ", "ホ"]],
  [["ま", "マ"], ["み", "ミ"], ["む", "ム"], ["め", "メ"], ["も", "モ"]],
  [["や", "ヤ"], ["", ""], ["ゆ", "ユ"], ["", ""], ["よ", "ヨ"]],
  [["ら", "ラ"], ["り", "リ"], ["る", "ル"], ["れ", "レ"], ["ろ", "ロ"]],
  [["わ", "ワ"], ["", ""], ["", ""], ["", ""], ["を", "ヲ"]],
  [["ん", "ン"], ["", ""], ["", ""], ["", ""], ["", ""]],
];

export function LanguageReference({ languageCode }: { languageCode: LanguageCode }) {
  const [wordIndex, setWordIndex] = useState(0);
  const [manualTarget, setManualTarget] = useState("");
  const [typed, setTyped] = useState("");
  const [selectedVerb, setSelectedVerb] = useState("");
  const [selectedTense, setSelectedTense] = useState("");
  const [hour, setHour] = useState("3");
  const [minute, setMinute] = useState("30");
  const [meridiem, setMeridiem] = useState<"AM" | "PM">("PM");
  const target = manualTarget || WRITING_WORDS[languageCode][wordIndex % WRITING_WORDS[languageCode].length];
  const scriptPractice = languageCode === "ja" || languageCode === "zh";
  const verbs = VERB_TABLES[languageCode];
  const verbName = selectedVerb || Object.keys(verbs || {})[0] || "";
  const verbTenses = verbs?.[verbName] || {};
  const tenseName = selectedTense || Object.keys(verbTenses)[0] || "";
  const conjugations = verbTenses[tenseName] || [];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-indigo-600 dark:text-indigo-300">
          Grammar &amp; reference
        </p>
        <h1 className="text-studio-primary mt-1 text-3xl font-extrabold">{REFERENCE[languageCode].title}</h1>
        <p className="text-studio-muted mt-2 text-sm">Quick reference and short writing practice for the selected language.</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        {REFERENCE[languageCode].sections.map((section) => (
          <section key={section.title} className="m3-card rounded-3xl p-5">
            <h2 className="text-studio-primary text-lg font-extrabold">{section.title}</h2>
            <p className="text-studio-secondary mt-2 text-sm leading-relaxed">{section.body}</p>
          </section>
        ))}
      </div>

      {verbs && (
        <section className="m3-card space-y-4 rounded-3xl p-5">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <h2 className="text-studio-primary text-xl font-extrabold">Interactive verb table</h2>
              <p className="text-studio-muted mt-1 text-sm">Choose a verb and tense to review each conjugation.</p>
            </div>
            <label className="text-studio-muted text-xs font-bold">
              Verb
              <select value={verbName} onChange={(event) => { setSelectedVerb(event.target.value); setSelectedTense(""); }} className="m3-subcard mt-1 block rounded-xl px-3 py-2 text-sm">
                {Object.keys(verbs).map((verb) => <option key={verb}>{verb}</option>)}
              </select>
            </label>
            <label className="text-studio-muted text-xs font-bold">
              Tense
              <select value={tenseName} onChange={(event) => setSelectedTense(event.target.value)} className="m3-subcard mt-1 block rounded-xl px-3 py-2 text-sm">
                {Object.keys(verbTenses).map((tense) => <option key={tense}>{tense}</option>)}
              </select>
            </label>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[320px] text-left text-sm">
              <thead><tr className="text-studio-muted border-b border-[var(--border-subtle)] text-xs uppercase"><th className="px-3 py-2">Person</th><th className="px-3 py-2">{verbName} · {tenseName}</th></tr></thead>
              <tbody>
                {conjugations.map(([person, form]) => (
                  <tr key={person} className="border-b border-[var(--border-subtle)] last:border-0">
                    <th scope="row" className="text-studio-secondary px-3 py-2 font-semibold">{person}</th>
                    <td className="text-studio-primary px-3 py-2 font-extrabold">{form}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {languageCode === "ja" && (
        <section className="m3-card space-y-3 rounded-3xl p-5">
          <h2 className="text-studio-primary text-xl font-extrabold">Hiragana &amp; Katakana chart</h2>
          <p className="text-studio-muted text-sm">Select a character to practice drawing it below.</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[340px] text-center">
              <tbody>
                {KANA_ROWS.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map(([hiragana, katakana], cellIndex) => (
                      <td key={cellIndex} className="p-1">
                        {hiragana && <button type="button" onClick={() => setManualTarget(hiragana)} className="m3-subcard rounded-lg px-2 py-1 text-lg">{hiragana}</button>}
                        {katakana && <button type="button" onClick={() => setManualTarget(katakana)} className="m3-subcard ml-1 rounded-lg px-2 py-1 text-lg">{katakana}</button>}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {languageCode === "ja" && (
        <ReferenceTable
          title="Particle matrix"
          headers={["Particle", "Typical role", "Example"]}
          rows={[
            ["は", "Topic", "私は学生です"],
            ["が", "Subject / focus", "雨が降っています"],
            ["を", "Direct object", "本を読みます"],
            ["に", "Time / destination", "七時に学校に行きます"],
            ["で", "Action place / means", "図書館で勉強します"],
            ["の", "Noun linker / possession", "友だちの本"],
          ]}
        />
      )}
      {languageCode === "ja" && (
        <ReferenceTable
          title="Keigo register matrix"
          headers={["Register", "Use", "行く example"]}
          rows={[
            ["Plain", "Peers / casual context", "行く"],
            ["Polite (Teineigo)", "Neutral polite conversation", "行きます"],
            ["Respectful (Sonkeigo)", "Elevate the listener's action", "いらっしゃいます"],
            ["Humble (Kenjōgo)", "Lower the speaker's action", "参ります"],
          ]}
        />
      )}

      {languageCode === "zh" && (
        <ReferenceTable
          title="Measure-word guide"
          headers={["Measure word", "Use", "Example"]}
          rows={[
            ["个", "General", "一个学生"],
            ["本", "Bound books", "两本书"],
            ["张", "Flat objects", "一张纸"],
            ["杯", "Cups / glasses", "一杯茶"],
            ["位", "People, polite", "一位老师"],
            ["条", "Long, flexible things", "一条路"],
          ]}
        />
      )}

      {languageCode === "sw" && (
        <ReferenceTable
          title="Ngeli noun-class concordance"
          headers={["Class pair", "Example (singular / plural)", "Concord example"]}
          rows={[
            ["M-/WA-", "mtu / watu", "mtu mzuri anasoma · watu wazuri wanasoma"],
            ["M-/MI-", "mti / miti", "mti mkubwa · miti mikubwa"],
            ["JI-/MA-", "jicho / macho", "jicho kubwa · macho makubwa"],
            ["KI-/VI-", "kitabu / vitabu", "kitabu kizuri · vitabu vizuri"],
            ["N-/N-", "nyumba / nyumba", "nyumba kubwa · nyumba kubwa"],
          ]}
        />
      )}

      <section className="m3-card space-y-4 rounded-3xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-studio-primary text-xl font-extrabold">
              {scriptPractice ? "Character writing canvas" : "Accent & spelling drill"}
            </h2>
            <p className="text-studio-muted mt-1 text-sm">
              {scriptPractice
                ? "Copy the model by hand. Use the stroke-order rules above as a guide."
                : "Type the target with its correct accents and spelling."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setWordIndex((index) => (index + 1) % WRITING_WORDS[languageCode].length);
              setManualTarget("");
              setTyped("");
            }}
            className="m3-btn-tonal inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold"
          >
            <RotateCcw className="h-4 w-4" /> New target
          </button>
        </div>

        {scriptPractice ? (
          <div className="grid gap-4 md:grid-cols-[120px_1fr]">
            <div className="m3-subcard flex min-h-28 items-center justify-center rounded-2xl text-6xl font-bold" lang={languageCode}>
              {target}
            </div>
            <DrawingCanvas key={target} />
          </div>
        ) : (
          <div className="m3-subcard rounded-2xl p-4">
            <label className="text-studio-muted block text-xs font-bold" htmlFor="orthography-input">Type this word</label>
            <p className="text-studio-primary my-2 text-2xl font-extrabold" lang={languageCode}>{target}</p>
            <input
              id="orthography-input"
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              className="m3-card w-full rounded-xl px-4 py-3 text-base"
              autoComplete="off"
              spellCheck={false}
            />
            {typed.length > 0 && (
              <p className={`mt-2 text-sm font-bold ${typed.trim() === target ? "text-emerald-600" : "text-amber-600"}`}>
                {typed.trim() === target ? "Correct spelling" : "Check the accents and spelling"}
              </p>
            )}
          </div>
        )}
      </section>

      {languageCode === "sw" && (
        <section className="m3-card space-y-3 rounded-3xl p-5">
          <h2 className="text-studio-primary text-xl font-extrabold">Swahili clock-time converter</h2>
          <div className="flex flex-wrap items-end gap-3">
            <label className="text-studio-muted text-xs font-bold">
              Hour
              <input type="number" min="1" max="12" value={hour} onChange={(e) => setHour(e.target.value)} className="m3-subcard mt-1 block w-20 rounded-xl px-3 py-2 text-base" />
            </label>
            <label className="text-studio-muted text-xs font-bold">
              Minute
              <input type="number" min="0" max="59" value={minute} onChange={(e) => setMinute(e.target.value)} className="m3-subcard mt-1 block w-20 rounded-xl px-3 py-2 text-base" />
            </label>
            <select value={meridiem} onChange={(e) => setMeridiem(e.target.value as "AM" | "PM")} className="m3-subcard h-10 rounded-xl px-3 text-sm font-bold">
              <option>AM</option><option>PM</option>
            </select>
            <p className="text-studio-primary text-lg font-extrabold">
              saa {swahiliHour(hour, meridiem)}{Number(minute) ? ` na dakika ${minute}` : ""} {meridiem === "AM" ? "asubuhi" : "mchana/jioni"}
            </p>
          </div>
          <p className="text-studio-muted text-xs">Traditional Swahili time counts from approximately 6:00; local usage can vary by context.</p>
        </section>
      )}
    </div>
  );
}

function ReferenceTable({
  title,
  headers,
  rows,
}: {
  title: string;
  headers: string[];
  rows: string[][];
}) {
  return (
    <section className="m3-card space-y-3 rounded-3xl p-5">
      <h2 className="text-studio-primary text-xl font-extrabold">{title}</h2>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead><tr className="text-studio-muted border-b border-[var(--border-subtle)] text-xs uppercase">{headers.map((header) => <th key={header} className="px-3 py-2">{header}</th>)}</tr></thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]} className="border-b border-[var(--border-subtle)] last:border-0">
                {row.map((cell, index) => <td key={`${row[0]}-${index}`} className={`px-3 py-2 ${index === 0 ? "text-studio-primary font-extrabold" : "text-studio-secondary"}`}>{cell}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function swahiliHour(value: string, meridiem: "AM" | "PM"): number {
  const hour = Number(value);
  if (!Number.isInteger(hour) || hour < 1 || hour > 12) return 0;
  const conventional = meridiem === "PM" && hour !== 12 ? hour + 12 : meridiem === "AM" && hour === 12 ? 0 : hour;
  return ((conventional % 12 + 6 - 1) % 12) + 1;
}

function DrawingCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const bounds = canvas.getBoundingClientRect();
    const ratio = window.devicePixelRatio || 1;
    canvas.width = bounds.width * ratio;
    canvas.height = bounds.height * ratio;
    const context = canvas.getContext("2d");
    context?.scale(ratio, ratio);
    if (context) {
      context.lineWidth = 4;
      context.lineCap = "round";
      context.strokeStyle = "#4338ca";
    }
  }, []);

  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const start = (event: React.PointerEvent<HTMLCanvasElement>) => {
    drawing.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    const { x, y } = point(event);
    const context = event.currentTarget.getContext("2d");
    context?.beginPath();
    context?.moveTo(x, y);
  };
  const draw = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const { x, y } = point(event);
    const context = event.currentTarget.getContext("2d");
    context?.lineTo(x, y);
    context?.stroke();
  };

  return (
    <div className="space-y-2">
      <canvas
        ref={canvasRef}
        aria-label="Handwriting practice canvas"
        onPointerDown={start}
        onPointerMove={draw}
        onPointerUp={() => { drawing.current = false; }}
        onPointerCancel={() => { drawing.current = false; }}
        className="h-48 w-full touch-none rounded-2xl border border-dashed border-indigo-400/50 bg-white dark:bg-slate-950"
      />
      <button
        type="button"
        onClick={() => {
          const canvas = canvasRef.current;
          canvas?.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
        }}
        className="m3-btn-tonal inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold"
      >
        <Eraser className="h-4 w-4" /> Clear canvas
      </button>
    </div>
  );
}
