"""Unified curriculum registry, variant resolver, and CEFR Placement Test."""
from __future__ import annotations

import copy
from typing import Any

from app.config import CEFR_LEVELS, CEFR_META, SUPPORTED_LANGUAGES
from app.curriculum.chinese import CHINESE_UNITS
from app.curriculum.deep_expansion import build_expansion_units
from app.curriculum.french import FRENCH_UNITS
from app.curriculum.japanese import JAPANESE_UNITS
from app.curriculum.spanish import SPANISH_UNITS
from app.curriculum.swahili import SWAHILI_UNITS

ALL_UNITS: dict[str, list[dict[str, Any]]] = {
    "es": SPANISH_UNITS + build_expansion_units("es"),
    "ja": JAPANESE_UNITS + build_expansion_units("ja"),
    "zh": CHINESE_UNITS + build_expansion_units("zh"),
    "sw": SWAHILI_UNITS + build_expansion_units("sw"),
    "fr": FRENCH_UNITS + build_expansion_units("fr"),
}

PLACEMENT_QUESTIONS: dict[str, list[dict[str, Any]]] = {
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
    return _apply_variant(copy.deepcopy(units), use_alt)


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
