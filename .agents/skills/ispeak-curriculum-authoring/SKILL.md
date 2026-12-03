---
name: ispeak-curriculum-authoring
description: >-
  Author, expand, or refine curated A1-C2 language units, 4-stage lessons, dialect/script variants
  (LatAm/Spain Spanish, Simplified/Traditional Chinese, Tokyo Polite-to-Keigo Japanese),
  expected F0 pitch contours, and CEFR placement questions in iSpeak.
---

# iSpeak Curriculum Authoring Runbook

Use this skill whenever adding new units, expanding existing CEFR tracks (`A1`–`C2`), introducing a new language, or updating placement questions.

## Key Files
- `backend/app/config.py` — `SUPPORTED_LANGUAGES`, `CEFR_LEVELS`, `CEFR_META`, exam badge mappings (`DELE`, `JLPT`, `HSK`).
- `backend/app/curriculum/spanish.py` — Spanish (`es-419` default, `es-ES` via `variant_alt`).
- `backend/app/curriculum/japanese.py` — Japanese (`ja-JP`, Kanji + Furigana + Romaji + H/L pitch accent, Polite → Keigo).
- `backend/app/curriculum/chinese.py` — Mandarin (`zh-Hans` default, `zh-Hant` via `variant_alt`, tone-marked Pinyin + tone sandhi).
- `backend/app/curriculum/registry.py` — Unified loader, `_apply_variant()`, `PLACEMENT_QUESTIONS`, and `evaluate_placement()`.

## Unit Schema Contract (Must Follow Strictly)
Every unit dictionary MUST include:
- `id`: `<lang>-<level_lower>-u<n>` (e.g., `es-b2-u2`)
- `language_code`: `"es" | "ja" | "zh"`
- `cefr_level`: `"A1" | "A2" | "B1" | "B2" | "C1" | "C2"`
- `exam_badge`, `order`, `title`, `description`, `domain`
- `lessons`: list of **4 lessons** covering all four `stage_type` values:
  1. `vocab_builder` — Requires `grammar_note` and `items[]` with `target`, optional `variant_alt`, `phonetic`, `english`, and clickable `tokens[]` (`text`, `phonetic`, `meaning`, `pos`).
  2. `phonetics_lab` — Requires `focus_feature` and `items[]` with `target`, `phonetic`, `english`, `tip`, and `expected_contour` (normalized floats in `[0.15, 0.9]`).
  3. `guided_speaking` — Requires `prompts[]` with `prompt_target`, `prompt_phonetic`, `prompt_english`, `expected_target`, `expected_phonetic`, `expected_english`.
  4. `voice_roleplay` — Requires `scenario` with `persona`, `opening_target`, `opening_phonetic`, `opening_english`, and 3 measurable `objectives[]`.

## Verification Checklist
1. Ensure all lesson `id` strings are globally unique across all languages.
2. Confirm `zh-Hant` and `es-ES` items populate `variant_alt` so variant toggling visibly updates script/phrasing.
3. Run the backend test suite to verify the 18-track & 4-stage invariant:
   ```powershell
   Set-Location d:\Projects\iSpeak\backend
   $env:PYTHONPATH="."
   .\.venv\Scripts\pytest.exe -v
   ```
