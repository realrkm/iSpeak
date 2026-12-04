"""Unified curriculum registry, variant resolver, and CEFR Placement Test."""
from __future__ import annotations

import copy
import unicodedata
from typing import Any

from app.config import CEFR_LEVELS, CEFR_META, SUPPORTED_LANGUAGES
from app.curriculum.chinese import CHINESE_UNITS
from app.curriculum.deep_expansion import build_expansion_units
from app.curriculum.english import ENGLISH_UNITS
from app.curriculum.french import FRENCH_UNITS
from app.curriculum.japanese import JAPANESE_UNITS
from app.curriculum.spanish import SPANISH_UNITS
from app.curriculum.swahili import SWAHILI_UNITS

ALL_UNITS: dict[str, list[dict[str, Any]]] = {
    "en": ENGLISH_UNITS + build_expansion_units("en"),
    "es": SPANISH_UNITS + build_expansion_units("es"),
    "ja": JAPANESE_UNITS + build_expansion_units("ja"),
    "zh": CHINESE_UNITS + build_expansion_units("zh"),
    "sw": SWAHILI_UNITS + build_expansion_units("sw"),
    "fr": FRENCH_UNITS + build_expansion_units("fr"),
}

PLACEMENT_QUESTIONS: dict[str, list[dict[str, Any]]] = {
    "en": [
        {
            "id": "en-pl-1",
            "level": "A1",
            "prompt": "How do you politely order a coffee?",
            "target_sample": "Could I have a coffee, please?",
            "options": [
                "Could I have a coffee, please?",
                "Coffee give me now.",
                "I am coffee.",
                "Coffee yesterday.",
            ],
            "correct_index": 0,
        },
        {
            "id": "en-pl-2",
            "level": "B1",
            "prompt": "Choose the sentence that sounds most natural:",
            "target_sample": "Even though the train was delayed, we arrived in time.",
            "options": [
                "Despite train delayed, arrived time.",
                "Even though the train was delayed, we arrived in time.",
                "Train delay though we arrive.",
                "The train delays because we arrived.",
            ],
            "correct_index": 1,
        },
        {
            "id": "en-pl-3",
            "level": "C1",
            "prompt": "Select the strongest C1 phrasing for a formal proposal:",
            "target_sample": "The proposal would be viable, provided that the outstanding risks are adequately mitigated.",
            "options": [
                "The idea might work if people try.",
                "The proposal would be viable, provided that the outstanding risks are adequately mitigated.",
                "We should maybe do it later.",
                "It is probably okay.",
            ],
            "correct_index": 1,
        },
    ],
    "es": [
        {
            "id": "es-pl-1",
            "level": "A1",
            "prompt": "How do you politely order a coffee with milk?",
            "target_sample": "Quisiera un café con leche, por favor.",
            "options": [
                "Quisiera un café con leche, por favor.",
                "Café leche dame ahora.",
                "Yo tener café con leche.",
                "No quiero cuenta gracias.",
            ],
            "correct_index": 0,
        },
        {
            "id": "es-pl-2",
            "level": "B1",
            "prompt": "Choose the grammatically accurate subjunctive sentence:",
            "target_sample": "Es fundamental que revisemos el presupuesto antes del viernes.",
            "options": [
                "Es fundamental que revisamos el presupuesto.",
                "Es fundamental que revisemos el presupuesto antes del viernes.",
                "Es fundamental revisaríamos el presupuesto.",
                "Es fundamental que revisaremos ayer.",
            ],
            "correct_index": 1,
        },
        {
            "id": "es-pl-3",
            "level": "C1",
            "prompt": "Select the most natural C1 executive contract phrasing:",
            "target_sample": "Estaríamos dispuestos a ampliar el plazo siempre y cuando se garantice el SLA.",
            "options": [
                "Queremos más tiempo si todo sale bien.",
                "Estaríamos dispuestos a ampliar el plazo siempre y cuando se garantice el SLA.",
                "Ampliaremos plazo porque sí.",
                "Si ampliamos plazo garantizamos tal vez.",
            ],
            "correct_index": 1,
        },
    ],
    "ja": [
        {
            "id": "ja-pl-1",
            "level": "A1",
            "prompt": "How do you politely order one green tea?",
            "target_sample": "緑茶を一つください。",
            "options": [
                "緑茶を一つください。",
                "緑茶は一つ食べる。",
                "緑茶が一つでした。",
                "緑茶に一ついます。",
            ],
            "correct_index": 0,
        },
        {
            "id": "ja-pl-2",
            "level": "B1",
            "prompt": "Choose the natural Japanese workplace phrasing to ask a colleague for a moment:",
            "target_sample": "少し相談があるんですが、今お時間よろしいでしょうか。",
            "options": [
                "今すぐ話してください。",
                "少し相談があるんですが、今お時間よろしいでしょうか。",
                "時間をくださいよ。",
                "相談するから来て。",
            ],
            "correct_index": 1,
        },
        {
            "id": "ja-pl-3",
            "level": "C1",
            "prompt": "Which sentence uses humble Kenjōgo correctly for 'I reviewed your contract'?",
            "target_sample": "契約書を拝見いたしました。",
            "options": [
                "契約書をご覧になりました。",
                "契約書を拝見いたしました。",
                "契約書をおっしゃいました。",
                "契約書を召し上がりました。",
            ],
            "correct_index": 1,
        },
    ],
    "zh": [
        {
            "id": "zh-pl-1",
            "level": "A1",
            "prompt": "What happens to the tones of '你好 (nǐ hǎo)' in natural spoken Mandarin?",
            "target_sample": "nǐ hǎo → ní hǎo (Tone 2 + Tone 3)",
            "options": [
                "Both stay full dipping third tones",
                "The first syllable changes to Tone 2 (ní hǎo)",
                "Both become flat first tones",
                "The second syllable becomes Tone 4",
            ],
            "correct_index": 1,
        },
        {
            "id": "zh-pl-2",
            "level": "B1",
            "prompt": "Complete: '这个方案____效率高，____更容易落地。'",
            "target_sample": "不仅…而且…",
            "options": [
                "因为…或者…",
                "不仅…而且…",
                "虽然…所以…",
                "如果…但是…",
            ],
            "correct_index": 1,
        },
        {
            "id": "zh-pl-3",
            "level": "C1",
            "prompt": "Select the most natural C1 executive negotiation opener:",
            "target_sample": "本着互利共赢的原则，我们可以提供阶梯式折扣。",
            "options": [
                "快点便宜一点吧。",
                "本着互利共赢的原则，我们可以提供阶梯式折扣。",
                "我们要折扣因为很贵。",
                "以后再说打折的事。",
            ],
            "correct_index": 1,
        },
    ],
    "sw": [
        {
            "id": "sw-pl-1",
            "level": "A1",
            "prompt": "How do you politely order ginger tea and reply to 'Shikamoo' in Kenya?",
            "target_sample": "Naomba chai ya tangawizi · Marahaba",
            "options": [
                "Naomba chai ya tangawizi · Marahaba",
                "Lala chai tangawizi · Kwaheri",
                "Sifuri chai · Poa",
                "Tafadhali kwaheri · Asante",
            ],
            "correct_index": 0,
        },
        {
            "id": "sw-pl-2",
            "level": "B1",
            "prompt": "What clock time is 'saa tatu asubuhi' in East African Kiswahili?",
            "target_sample": "9:00 AM (3 hours after 6:00 AM sunrise)",
            "options": [
                "3:00 AM",
                "9:00 AM",
                "12:00 PM",
                "3:00 PM",
            ],
            "correct_index": 1,
        },
        {
            "id": "sw-pl-3",
            "level": "C1",
            "prompt": "Select the most natural C1 formal Kiswahili Sanifu negotiation phrasing:",
            "target_sample": "Tuko tayari kuongeza muda endapo kiwango cha huduma kitahakikishwa.",
            "options": [
                "Tutafanya haraka tu bila mkataba.",
                "Tuko tayari kuongeza muda endapo kiwango cha huduma kitahakikishwa.",
                "Muda mrefu hapana kabisa.",
                "Endapo bei kubwa sana asante.",
            ],
            "correct_index": 1,
        },
    ],
    "fr": [
        {
            "id": "fr-pl-1",
            "level": "A1",
            "prompt": "How do you politely order a coffee at a café in France?",
            "target_sample": "Bonjour, je voudrais un café, s'il vous plaît.",
            "options": [
                "Bonjour, je voudrais un café, s'il vous plaît.",
                "Donne café vite.",
                "Je suis un café.",
                "Café au revoir.",
            ],
            "correct_index": 0,
        },
        {
            "id": "fr-pl-2",
            "level": "B1",
            "prompt": "Choose the accurate subjunctive sentence in French:",
            "target_sample": "Il est essentiel que nous finissions avant vendredi.",
            "options": [
                "Il est essentiel que nous finirons avant vendredi.",
                "Il est essentiel que nous finissions avant vendredi.",
                "Il est essentiel finirions vendredi.",
                "Il est essentiel que nous avons fini hier.",
            ],
            "correct_index": 1,
        },
        {
            "id": "fr-pl-3",
            "level": "C1",
            "prompt": "Select the most natural DALF C1 executive contract clause:",
            "target_sample": "Nous serions disposés à prolonger le contrat sous réserve qu'un SLA soit garanti.",
            "options": [
                "On veut plus de temps si ça marche.",
                "Nous serions disposés à prolonger le contrat sous réserve qu'un SLA soit garanti.",
                "Prolongerons contrat parce que oui.",
                "Sous réserve que pas cher.",
            ],
            "correct_index": 1,
        },
    ],
}


def _apply_variant(obj: Any, use_alt: bool) -> Any:
    """Swap `target` with `variant_alt` when Traditional Chinese (zh-Hant) or Castilian (es-ES) is active."""
    if not use_alt:
        return obj
    if isinstance(obj, list):
        return [_apply_variant(x, use_alt) for x in obj]
    if isinstance(obj, dict):
        out = {k: _apply_variant(v, use_alt) for k, v in obj.items()}
        if "variant_alt" in out and out["variant_alt"]:
            out["target"] = out["variant_alt"]
        if "prompt_variant_alt" in out and out["prompt_variant_alt"]:
            out["prompt_target"] = out["prompt_variant_alt"]
        return out
    return obj


def get_units_for_language(
    language_code: str,
    cefr_level: str | None = None,
    dialect_variant: str | None = None,
) -> list[dict[str, Any]]:
    units = ALL_UNITS.get(language_code, [])
    if cefr_level:
        units = [u for u in units if u["cefr_level"] == cefr_level]
    use_alt = dialect_variant in ("zh-Hant", "es-ES", "sw-KE-coast", "fr-CA")
    resolved = _apply_variant(copy.deepcopy(units), use_alt)
    _ensure_unit_vocabulary_density(resolved, language_code, use_alt)
    return resolved


def _ensure_unit_vocabulary_density(
    units: list[dict[str, Any]], language_code: str, use_alt: bool
) -> None:
    for unit in units:
        vocabulary = next(
            (lesson for lesson in unit["lessons"] if lesson["stage_type"] == "vocab_builder"),
            None,
        )
        if vocabulary is None:
            continue
        items = vocabulary.setdefault("items", [])
        seen = {
            normalize_lexicon_entry(str(item.get("target", "")))
            for item in items
            if str(item.get("target", "")).strip()
        }

        def append_item(
            target: str,
            phonetic: str,
            english: str,
            tokens: list[dict[str, Any]] | None = None,
            tip: str = "",
        ) -> None:
            key = normalize_lexicon_entry(target)
            if not key or key in seen or len(items) >= 12:
                return
            items.append(
                {
                    "target": target,
                    "phonetic": phonetic,
                    "english": english,
                    "tip": tip,
                    "tokens": tokens or [
                        {"text": target, "phonetic": phonetic, "meaning": english, "pos": "phrase"}
                    ],
                }
            )
            seen.add(key)

        for lesson in unit["lessons"]:
            if lesson is vocabulary:
                continue
            for item in lesson.get("items", []):
                append_item(
                    str(item.get("target", "")).strip(),
                    str(item.get("phonetic", "")).strip(),
                    str(item.get("english", "")).strip(),
                    tip=str(item.get("tip", "")),
                )
            for prompt in lesson.get("prompts", []):
                append_item(
                    str(prompt.get("expected_target", "")).strip(),
                    str(prompt.get("expected_phonetic", "")).strip(),
                    str(prompt.get("expected_english", "")).strip(),
                    tip="Recall phrase from the speaking stage.",
                )
            scenario = lesson.get("scenario") or {}
            append_item(
                str(scenario.get("opening_target", "")).strip(),
                str(scenario.get("opening_phonetic", "")).strip(),
                str(scenario.get("opening_english", "")).strip(),
                tip="Opening phrase from the roleplay stage.",
            )

        for item in list(items):
            for token in item.get("tokens", []):
                append_item(
                    str(token.get("text", "")).strip(),
                    str(token.get("phonetic", "")).strip(),
                    str(token.get("meaning", "")).strip(),
                    tokens=[token],
                    tip="Word-bank entry from this unit's clickable gloss.",
                )

        if len(items) < 8:
            peer_units = sorted(
                (
                    peer for peer in ALL_UNITS.get(language_code, [])
                    if peer["id"] != unit["id"]
                ),
                key=lambda peer: abs(
                    CEFR_LEVELS.index(peer["cefr_level"])
                    - CEFR_LEVELS.index(unit["cefr_level"])
                ),
            )
            for peer in peer_units:
                if len(items) >= 8:
                    break
                peer_vocab = next(
                    (
                        lesson
                        for lesson in peer["lessons"]
                        if lesson["stage_type"] == "vocab_builder"
                    ),
                    {},
                )
                for peer_item in peer_vocab.get("items", []):
                    adapted = _apply_variant(copy.deepcopy(peer_item), use_alt)
                    append_item(
                        str(adapted.get("target", "")).strip(),
                        str(adapted.get("phonetic", "")).strip(),
                        str(adapted.get("english", "")).strip(),
                        tokens=adapted.get("tokens"),
                        tip="Cumulative vocabulary reinforcement from a neighboring unit.",
                    )
                    if len(items) >= 8 or len(items) >= 12:
                        break
                if len(items) >= 8 or len(items) >= 12:
                    break


def normalize_lexicon_entry(text: str) -> str:
    return " ".join(unicodedata.normalize("NFKC", text).casefold().split())


def get_lexicon_bank(language_code: str) -> dict[str, list[dict[str, str]]]:
    bank: dict[str, dict[str, dict[str, str]]] = {level: {} for level in CEFR_LEVELS}
    for unit in get_units_for_language(language_code):
        for lesson in unit["lessons"]:
            if lesson["stage_type"] != "vocab_builder":
                continue
            for item in lesson.get("items", []):
                tokens = item.get("tokens") or [
                    {
                        "text": item.get("target", ""),
                        "phonetic": item.get("phonetic", ""),
                        "meaning": item.get("english", ""),
                    }
                ]
                for token in tokens:
                    text = str(token.get("text", "")).strip()
                    key = normalize_lexicon_entry(text)
                    if not key:
                        continue
                    bank[unit["cefr_level"]].setdefault(
                        key,
                        {
                            "text": text,
                            "phonetic": str(token.get("phonetic", "")),
                            "meaning": str(token.get("meaning") or item.get("english", "")),
                        },
                    )
    return {
        level: sorted(entries.values(), key=lambda entry: normalize_lexicon_entry(entry["text"]))
        for level, entries in bank.items()
    }


def build_assessment(language_code: str, cefr_level: str, unit_id: str | None = None) -> dict[str, Any]:
    candidates = [
        unit
        for unit in ALL_UNITS.get(language_code, [])
        if unit["cefr_level"] == cefr_level and (unit_id is None or unit["id"] == unit_id)
    ]
    if unit_id and not candidates:
        raise KeyError(f"Unit not found for {language_code} {cefr_level}: {unit_id}")
    if not candidates:
        raise KeyError(f"No curriculum available for {language_code} {cefr_level}")

    questions: list[dict[str, Any]] = []
    seen: set[str] = set()
    reading_items: list[tuple[dict[str, Any], dict[str, Any]]] = []
    vocabulary_tokens: list[dict[str, str]] = []
    for unit in candidates:
        vocab = next(
            (lesson for lesson in unit["lessons"] if lesson["stage_type"] == "vocab_builder"),
            {},
        )
        for quiz in vocab.get("quizzes", []):
            key = normalize_lexicon_entry(quiz.get("question", ""))
            if not key or key in seen or len(questions) >= 12:
                continue
            seen.add(key)
            questions.append(
                {
                    "id": f"{unit['id']}-q{len(questions) + 1}",
                    "skill": "listening" if quiz.get("audio_text") else "grammar",
                    "prompt": quiz["question"],
                    "audio_text": quiz.get("audio_text"),
                    "options": quiz["options"],
                    "correct_index": quiz["correct_index"],
                    "explanation": quiz.get("explanation", ""),
                    "unit_id": unit["id"],
                }
            )
        for item in vocab.get("items", []):
            reading_items.append((unit, item))
            for token in item.get("tokens", []):
                text = str(token.get("text", "")).strip()
                meaning = str(token.get("meaning", "")).strip()
                if text and meaning:
                    vocabulary_tokens.append(
                        {
                            "text": text,
                            "meaning": meaning,
                            "unit_id": unit["id"],
                        }
                    )

    reading_answers = list(
        dict.fromkeys(
            str(item.get("english", "")).strip()
            for candidate in ALL_UNITS.get(language_code, [])
            for lesson in candidate["lessons"]
            if lesson["stage_type"] == "vocab_builder"
            for item in lesson.get("items", [])
        )
    )
    for index, (unit, item) in enumerate(reading_items):
        target = str(item.get("target", "")).strip()
        answer = str(item.get("english", "")).strip()
        if not target or not answer or normalize_lexicon_entry(target) in seen:
            continue
        alternatives = list(
            dict.fromkeys(
                candidate_answer
                for candidate_answer in reading_answers
                if candidate_answer != answer
            )
        )[:3]
        if len(alternatives) < 2:
            continue
        options = alternatives[:]
        correct_index = (len(questions) + index) % (len(options) + 1)
        options.insert(correct_index, answer)
        questions.append(
            {
                "id": f"{unit['id']}-r{index + 1}",
                "skill": "reading",
                "prompt": "Choose the meaning that matches this passage.",
                "passage": target,
                "options": options,
                "correct_index": correct_index,
                "explanation": answer,
                "unit_id": unit["id"],
            }
        )
        seen.add(normalize_lexicon_entry(target))
        if len(questions) >= 24:
            break

    all_rules = [
        (candidate, lesson["grammar_note"].strip())
        for candidate in ALL_UNITS.get(language_code, [])
        for lesson in candidate["lessons"]
        if lesson["stage_type"] == "vocab_builder"
        and lesson.get("grammar_note", "").strip()
    ]
    for unit in candidates:
        vocab = next(
            (lesson for lesson in unit["lessons"] if lesson["stage_type"] == "vocab_builder"),
            {},
        )
        rule = str(vocab.get("grammar_note", "")).strip()
        if not rule:
            continue
        alternatives = list(
            dict.fromkeys(
                other_rule
                for other_unit, other_rule in all_rules
                if other_unit["id"] != unit["id"] and other_rule != rule
            )
        )[:3]
        if len(alternatives) < 2:
            continue
        options = alternatives[:]
        correct_index = len(questions) % (len(options) + 1)
        options.insert(correct_index, rule)
        questions.append(
            {
                "id": f"{unit['id']}-g1",
                "skill": "grammar",
                "prompt": f"Which grammar principle is emphasized in {unit['title']}?",
                "options": options,
                "correct_index": correct_index,
                "explanation": rule,
                "unit_id": unit["id"],
            }
        )

    token_meanings = list(dict.fromkeys(token["meaning"] for token in vocabulary_tokens))
    for index, token in enumerate(vocabulary_tokens):
        alternatives = [
            meaning for meaning in token_meanings if meaning != token["meaning"]
        ][:3]
        if len(alternatives) < 2:
            continue
        options = alternatives[:]
        correct_index = (len(questions) + index) % (len(options) + 1)
        options.insert(correct_index, token["text"])
        questions.append(
            {
                "id": f"{token['unit_id']}-v{index + 1}",
                "skill": "vocabulary",
                "prompt": f"Which target-language expression means '{token['meaning']}'?",
                "options": options,
                "correct_index": correct_index,
                "explanation": token["text"],
                "unit_id": token["unit_id"],
            }
        )
        if len(questions) >= 30:
            break

    speaking_prompts = []
    for unit in candidates:
        lesson = next(
            (lesson for lesson in unit["lessons"] if lesson["stage_type"] == "guided_speaking"),
            {},
        )
        for prompt in lesson.get("prompts", [])[:2]:
            speaking_prompts.append(
                {
                    "unit_id": unit["id"],
                    "prompt": prompt["prompt_target"],
                    "phonetic": prompt.get("prompt_phonetic", ""),
                    "translation": prompt.get("prompt_english", ""),
                    "expected_target": prompt["expected_target"],
                    "expected_phonetic": prompt.get("expected_phonetic", ""),
                    "expected_english": prompt.get("expected_english", ""),
                }
            )

    return {
        "language_code": language_code,
        "cefr_level": cefr_level,
        "unit_id": unit_id,
        "exam_badge": SUPPORTED_LANGUAGES[language_code]["exam_map"][cefr_level],
        "timed_minutes": 20 if unit_id else 45,
        "pass_threshold": 70,
        "questions": questions,
        "speaking_prompts": speaking_prompts[:3],
    }


def get_lesson_by_id(lesson_id: str, dialect_variant: str | None = None) -> tuple[dict[str, Any], dict[str, Any]] | None:
    use_alt = dialect_variant in ("zh-Hant", "es-ES", "sw-KE-coast", "fr-CA")
    for lang_units in ALL_UNITS.values():
        for unit in lang_units:
            for lesson in unit["lessons"]:
                if lesson["id"] == lesson_id:
                    return (
                        _apply_variant(copy.deepcopy(unit), use_alt),
                        _apply_variant(copy.deepcopy(lesson), use_alt),
                    )
    return None


def get_curriculum_overview(mastery_map: dict[str, dict[str, Any]] | None = None) -> dict[str, Any]:
    mastery_map = mastery_map or {}
    summary: dict[str, Any] = {}
    for lang_code, meta in SUPPORTED_LANGUAGES.items():
        levels_info = []
        for level in CEFR_LEVELS:
            units = [u for u in ALL_UNITS.get(lang_code, []) if u["cefr_level"] == level]
            total_lessons = sum(len(u["lessons"]) for u in units)
            completed_lessons = sum(
                1
                for u in units
                for lesson in u["lessons"]
                if lesson["id"] in mastery_map
            )
            levels_info.append(
                {
                    "cefr_level": level,
                    "title": CEFR_META[level]["title"],
                    "subtitle": CEFR_META[level]["subtitle"],
                    "exam_badge": meta["exam_map"][level],
                    "unit_count": len(units),
                    "total_lessons": total_lessons,
                    "completed_lessons": completed_lessons,
                    "percent_complete": round((completed_lessons / total_lessons) * 100, 1)
                    if total_lessons
                    else 0.0,
                }
            )
        summary[lang_code] = {**meta, "levels": levels_info}
    return summary


def evaluate_placement(language_code: str, answers: list[int], spoken_score: float = 0.0) -> dict[str, Any]:
    questions = PLACEMENT_QUESTIONS.get(language_code, [])
    correct = 0
    for q, ans in zip(questions, answers):
        if ans == q["correct_index"]:
            correct += 1
    ratio = correct / max(len(questions), 1)
    combined = ratio * 0.75 + (min(max(spoken_score, 0.0), 100.0) / 100.0) * 0.25 if spoken_score > 0 else ratio
    if combined >= 0.9:
        rec = "C1"
    elif combined >= 0.72:
        rec = "B2"
    elif combined >= 0.55:
        rec = "B1"
    elif combined >= 0.35:
        rec = "A2"
    else:
        rec = "A1"
    return {
        "language_code": language_code,
        "correct_count": correct,
        "total_questions": len(questions),
        "recommended_level": rec,
        "exam_badge": SUPPORTED_LANGUAGES[language_code]["exam_map"][rec],
    }
