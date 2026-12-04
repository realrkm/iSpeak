---
name: ispeak-curriculum-authoring
description: >-
  Author, expand, or refine curated A1-C2 language units, 4-stage lessons, dialect/script variants
  (English US/UK/Australia, LatAm/Spain Spanish, Simplified/Traditional Chinese,
  Tokyo Polite-to-Keigo Japanese), expected F0 pitch contours, and CEFR placement questions in iSpeak.
---

# iSpeak Curriculum Authoring Runbook

Use this skill whenever adding new units, expanding existing CEFR tracks (`A1`–`C2`), introducing a new language, or updating placement questions.

## Key Files
- `backend/app/config.py` — `SUPPORTED_LANGUAGES`, `CEFR_LEVELS`, `CEFR_META`, and exam badge mappings (`Cambridge`, `DELE`, `JLPT`, `HSK`, `DELF-DALF`, `CHAKITA`).
- `backend/app/curriculum/english.py` — English (`en-US` default, `en-GB` and `en-AU` variants), A1 foundations, and A2-C2 practice units.
- `backend/app/curriculum/spanish.py` — Spanish (`es-419` default, `es-ES` via `variant_alt`).
- `backend/app/curriculum/japanese.py` — Japanese (`ja-JP`, Kanji + Furigana + Romaji + H/L pitch accent, Polite → Keigo).
- `backend/app/curriculum/chinese.py` — Mandarin (`zh-Hans` default, `zh-Hant` via `variant_alt`, tone-marked Pinyin + tone sandhi).
- `backend/app/curriculum/registry.py` — Unified loader, `_apply_variant()`, `PLACEMENT_QUESTIONS`, and `evaluate_placement()`.

## Novice A1 Foundation Sequence (Required per Language)
Every language's `A1` track follows an expert-sequenced 4-unit foundation before `A2`:
- `u0`: **Letters / Kana / Pinyin & Numbers `0–100`** (core sounds, tricky consonants/vowels, digits, phone/price pronunciation)
- `u1`: **First Greetings & Café / Ramen / Tea House Ordering**
- `u2`: **Core Sentence Structure** (Spanish `Ser/Estar/Tener` & gender; Japanese `SOV` & particles `は・を・に・で・の`; Mandarin `SVO`, `是/有/在`, measure words & `不/没`)
- `u3`: **Telling Time, Days of the Week, Family & Daily Routine Verbs**

## Unit Schema Contract (Must Follow Strictly)
Every unit dictionary MUST include:
- `id`: `<lang>-<level_lower>-u<n>` (e.g., `es-b2-u2`)
- `language_code`: `"en" | "es" | "ja" | "zh" | "sw" | "fr"`
- `cefr_level`: `"A1" | "A2" | "B1" | "B2" | "C1" | "C2"`
- `exam_badge`, `order`, `title`, `description`, `domain`
- `lessons`: list of **4 lessons** covering all four `stage_type` values:
  1. `vocab_builder` — Requires `grammar_note`, `items[]` with `target`, optional `variant_alt`, `phonetic`, `english`, and clickable `tokens[]` (`text`, `phonetic`, `meaning`, `pos` — these directly power **Three.js 3D Flashcards**, **Pairs Match Arena**, **Sentence Tile Puzzles**, and **Audio Speed Sprint**!), plus optional custom `quizzes[]` (`question`, `audio_text`, `options`, `correct_index`, `explanation`).
  2. `phonetics_lab` — Requires `focus_feature` and `items[]` with `target`, `phonetic`, `english`, `tip`, and `expected_contour` (normalized floats in `[0.15, 0.9]`).
  3. `guided_speaking` — Requires `prompts[]` with `prompt_target`, `prompt_phonetic`, `prompt_english`, `expected_target`, `expected_phonetic`, `expected_english`.
  4. `voice_roleplay` — Requires `scenario` with `persona`, `opening_target`, `opening_phonetic`, `opening_english`, and 3 measurable `objectives[]`.

## Verification Checklist
1. Ensure all lesson `id` strings are globally unique across all languages.
2. Confirm `zh-Hant` and `es-ES` items populate `variant_alt` so variant toggling visibly updates script/phrasing.
3. Run the backend test suite to verify the 24-track & 4-stage invariant:
   ```powershell
   Set-Location d:\Projects\iSpeak\backend
   $env:PYTHONPATH="."
   .\.venv\Scripts\pytest.exe -v
   ```
4. Confirm every A1 track has `u0`, `u1`, `u2`, and `u3` foundations.
5. Confirm every unit contains 8–15 vocabulary-builder items after registry enrichment.
6. Keep `variant_alt`, rubies/phonetics, English translations, quizzes, clickable gloss tokens, and 4 stage types intact.
7. Keep language selection alphabetically ordered in the frontend: English, French, Japanese, Kiswahili, Mandarin Chinese, Spanish.

## Language Reset
- Per-language reset is implemented through `POST /api/profiles/{profile_id}/languages/{language_code}/reset`.
- Reset only that language's completions, FSRS cards, exam attempts, mistakes, conversations, and language XP.
- Reset the language level back to A1 and preserve the profile plus progress in every other language.
- The Settings UI must show the full language name, not only a two-letter code.
