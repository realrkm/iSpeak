# iSpeak — Offline Multilingual AI Voice Studio

<p align="center">
  <img src="docs/images/ispeak-hero.jpg" alt="iSpeak — Offline Multilingual AI Voice Studio Hero Banner" width="100%" />
</p>

<p align="center">
  <strong>100% Local &amp; Air-Gapped Language Training Studio</strong><br />
  English · Spanish (Español) · Japanese (日本語) · Mandarin Chinese (中文) · Kiswahili · French (Français)<br />
  <strong>84 Curated Units (336 Lessons) · A1 Beginner → C2 Executive Mastery</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Runtime-100%25%20Offline%20Local-10b981?style=for-the-badge" alt="100% Offline Local" />
  <img src="https://img.shields.io/badge/AI%20Engine-Google%20Gemma%20Q4%20MoE-6366f1?style=for-the-badge" alt="Google Gemma MoE" />
  <img src="https://img.shields.io/badge/Languages-EN%20%7C%20ES%20%7C%20JA%20%7C%20ZH%20%7C%20SW%20%7C%20FR-f59e0b?style=for-the-badge" alt="EN ES JA ZH SW FR" />
  <img src="https://img.shields.io/badge/Proficiency-CEFR%20A1%E2%80%93C2-0ea5e9?style=for-the-badge" alt="CEFR A1-C2" />
</p>

---

## Table of Contents

1. [Overview](#overview)
2. [System Architecture & Hybrid Mixture of Experts](#system-architecture--hybrid-mixture-of-experts)
3. [How Google Gemma Works Inside iSpeak](#how-google-gemma-works-inside-ispeak)
4. [Live Voice Conversation & Acoustic Prosody Flow](#live-voice-conversation--acoustic-prosody-flow)
5. [Curated Curriculum Matrix (24 Tracks)](#curated-curriculum-matrix-24-tracks)
6. [Local SQLite Persistence & FSRS Spaced Repetition](#local-sqlite-persistence--fsrs-spaced-repetition)
7. [Quick Start & Offline Model Provisioning](#quick-start--offline-model-provisioning)
8. [Rebuilding the Production Bundle](#rebuilding-the-production-bundle)
9. [API Reference](#api-reference)
10. [Repository Structure](#repository-structure)
11. [AI Agent Maintenance Skills & Guidelines](#ai-agent-maintenance-skills--guidelines)
12. [Testing & Verification](#testing--verification)

---

## Overview

**iSpeak** is a sleek, voice-first language training application engineered to take learners from **A1 Beginner** all the way to **C2 Advanced Professional & Executive Mastery** completely **offline** on standard consumer hardware (`8 GB RAM`, `4 CPU threads`, no discrete GPU required).

### Core Highlights
- **100% Local-Only HTTPS Runtime (PC & Wi-Fi LAN / Android Chrome):** Zero cloud API calls at runtime. Both the Next.js Studio (`https://localhost:3000` / `https://<lan-ip>:3000` via `frontend/server.mjs`) and FastAPI AI Engine (`https://127.0.0.1:8000`) run over end-to-end local HTTPS with an auto-generated **Local Root CA** (`scripts/generate_certs.py`) and same-origin `/api/*` proxying so Wi-Fi LAN devices and Android Chrome microphones work seamlessly.
- **Hybrid Specialist Mixture-of-Experts (MoE):** Combines a single RAM-resident **Google Gemma (`Q4_K_M`)** engine routed across **4 pedagogical experts** (*Roleplay Partner*, *Grammar Diagnostician*, *Register & Culture Coach*, *Adaptive Drill Planner*) with dedicated CPU-friendly ONNX speech micro-experts.
- **Three.js WebGL 3D Flashcards, Quizzes & Games Arcade:** Interactive WebGL **Three.js** beveled 3D flip cards (dynamic high-DPI CJK/Latin canvas textures, hover parallax tilt, orbiting studio lighting, spring-damped 180° flip, Reverse Recall), audio-enabled **Lesson Quizzes**, and 3 playable mastery games (*Pairs Match Arena*, *Sentence & Word-Order Tile Puzzle*, and *Audio Speed Sprint*).
- **Graded Listening Dialogues & Personal Lexicon:** Unit roleplays become level-graded, sentence-playable dialogues with clickable glosses and comprehension checks; the CEFR lexicon tracker counts authored entries and FSRS-stable recall instead of estimated vocabulary totals.
- **Unit Vocabulary Banks & Writing Practice:** Every unit exposes 8–15 phrase/word cards assembled from its authored stages and level vocabulary. The reference tab adds grammar aids, accent typing, and a touch/stylus writing canvas.
- **Assessments & Study Coach:** Timed unit/tier mock exams, five-skill scores, listening/speaking placement checks, a daily 15-minute study sequence, and a persistent mistake inbox are available outside lessons.
- **Air-Gapped Speech Setup:** Microphone transcription uses local Whisper.cpp only. Piper neural voices can be provisioned for Spanish, Mandarin, French, and Kiswahili; Japanese neural TTS uses Kokoro where its ONNX Python runtime is available.
- **Installable PWA & Backup Restore:** The HTTPS app provides a manifest/app-shell cache and confirmed ZIP restore for local SQLite progress and saved clips.
- **Expert-Sequenced Novice-to-Mastery Curriculum:** Starts every language with a **4-unit A1 foundation** (*Letters/Kana/Pinyin & Numbers 0–100*, *Greetings & Ordering*, *Core Sentence Structure / Particles / Measure Words*, *Time, Weekdays & Daily Routine*) before progressing cleanly from `A2` through `C1`/`C2` Executive Mastery.
- **Acoustic Prosody & Pronunciation Correction:** Extracts real **F0 fundamental frequency pitch contours** from your 16 kHz microphone WAV audio to compare **Mandarin tones (T1–T4 + sandhi)**, **Japanese H/L pitch accent & mora rhythm**, and **Spanish syllable stress & pure vowels** against native target curves, delivering visual diffs, `1.0x`/`0.7x` slow native playback, and spoken corrective coaching.
- **Seamless Voice Conversation UX:** Hands-free **Voice Activity Detection (VAD)** with instant **barge-in**, a **Push-to-Talk** toggle, and **Flow-Preserving Coaching** (logging minor slips on a live side-card while only interrupting by voice for meaning-blocking errors—unless **Strict Coach** mode is enabled).
- **Duolingo-Inspired Progression Without Punitive Lockouts:** 6-tier CEFR path (`A1`–`C2` mapped to **DELE**, **JLPT N5–N1+**, and **HSK 1–9**) with free tier switching, optional Placement Check, completion checkmarks, 3-star Mastery Crowns, streaks, XP, **FSRS v4.5** spaced repetition (with 3D flip review cards), and a searchable **Mastery Ledger** with saved voice clip replay and one-click offline ZIP backups.

---

## System Architecture & Hybrid Mixture of Experts

<p align="center">
  <img src="docs/images/ispeak-architecture.jpg" alt="iSpeak Offline Hybrid MoE Architecture" width="100%" />
</p>

```mermaid
flowchart LR
    subgraph UI["Next.js 16 HTTPS Voice Studio (https://localhost:3000 & LAN Wi-Fi)"]
        Path["Winding Lesson Path & CEFR Switcher (A1-C2)"]
        Cards3D["Three.js WebGL 3D Flashcards, Quizzes & Games Arcade"]
        Orb["Reactive Voice Orb + F0 Pitch Contour Canvas"]
        Ledger["Mastery Ledger, FSRS 3D Hub & Model Manager"]
    end

    subgraph API["FastAPI Local HTTPS Engine (https://127.0.0.1:8000)"]
        Endpoints["REST & Voice Evaluation Pipeline (/api/* proxied via server.mjs)"]
        Router["MoE Pedagogical Orchestrator"]
        FSRS["FSRS v4.5 Scheduler"]
    end

    subgraph SpeechMoE["Dedicated Speech & Acoustic Micro-Experts"]
        VAD["Hands-Free VAD & Barge-In"]
        Prosody["NumPy F0 Pitch & Phoneme Alignment Scorer"]
        TTS["Kokoro-82M ONNX / Offline SAPI & WebSpeech TTS"]
    end

    subgraph GemmaMoE["Google Gemma Q4 Local Engine (localhost:8081)"]
        E1["Expert 1: Roleplay Persona Partner"]
        E2["Expert 2: Grammar & Syntax Diagnostician"]
        E3["Expert 3: Register, Keigo & Culture Coach"]
        E4["Expert 4: Adaptive Drill Planner"]
    end

    subgraph Store["Local Disk Storage"]
        DB[("SQLite WAL DB (data/ispeak.db)")]
        Clips[("Saved WAV Clips (data/clips/)")]
        Models[("Offline Weights (models/)")]
    end

    UI <-->|"HTTP JSON + Base64 WAV"| API
    Endpoints --> VAD --> Prosody --> Router
    Router --> E1 & E2 & E3 & E4
    Router --> TTS --> Endpoints
    API <--> FSRS <--> DB
    Endpoints --> Clips
    SpeechMoE -.-> Models
    GemmaMoE -.-> Models
```

### Hardware & Memory Budget (`8 GB RAM` / `4 CPU Threads`)

| Local Component | Runtime / Format | Disk Footprint | Active RAM |
| :--- | :--- | :---: | :---: |
| **Google Gemma 3 4B-IT (`Q4_K_M`)** | `llama-server` (AVX2 CPU, 4 threads) | `~2.49 GB` | `~2.65 GB` |
| **Kokoro-82M Multilingual Neural TTS** | ONNX Runtime CPU (`es`, `ja`, `zh`, `en`) | `~310 MB` | `~260 MB` |
| **Multilingual Offline ASR** | Whisper Small INT8 / GGML | `~245 MB` | `~380 MB` |
| **Silero VAD v5** | ONNX Runtime CPU | `~2.3 MB` | `~15 MB` |
| **NumPy F0 Acoustic Prosody Scorer** | Pure NumPy DSP (in-process) | `< 1 MB` | `< 60 MB` |
| **Total Active Footprint** | **100% Offline** | **`~3.05 GB`** | **`~3.36 GB`** |

---

## How Google Gemma Works Inside iSpeak

**Google Gemma** serves as the local, 100% offline conversational and pedagogical engine behind iSpeak's **Live Voice Roleplay** tutor and **MoE Side-Card**:

1. **Local Hosting & Provisioning (`models/`):**
   - `backend/app/ai/model_manager.py` registers `gemma-3-4b-it-Q4_K_M.gguf` (`~2.49 GB` disk / `~2.65 GB` active RAM), provisioned into `models/` via the in-app **Offline AI Models** tab or `scripts/setup_models.py`.
   - When `llama-server.exe` and `gemma-3-4b-it-Q4_K_M.gguf` are present in `models/`, `scripts/start_ispeak.ps1` automatically starts `llama-server` strictly on localhost (`http://127.0.0.1:8081`, `--threads 4 -c 4096`) to stay comfortably within an `8 GB RAM` / `4 CPU thread` budget.
2. **Single-Pass Multi-Expert Turn Execution (`POST /api/tutor/turn`):**
   - When you speak in a **Stage 4 Boss Voice Roleplay**, `backend/app/ai/prosody_scorer.py` first analyzes your 16 kHz WAV audio with NumPy to extract an F0 pitch contour, pronunciation score, and any `trouble_tokens`.
   - `backend/app/ai/gemma_moe.py` (`GemmaMoERouter._call_local_gemma`) then sends a local OpenAI-compatible request to `http://127.0.0.1:8081/v1/chat/completions` containing your active language, dialect (`es-419`/`es-ES`, `ja-JP`, `zh-Hans`/`zh-Hant`), CEFR tier (`A1`–`C2`), scenario persona, mission objectives, recent turn history, spoken transcript, acoustic scores, and `coach_mode` (`flow` vs. `strict`).
   - To keep voice latency snappy on CPU without waiting for 4 sequential LLM calls, Gemma returns **one structured JSON payload** combining all specialist outputs:
     - `target_text`, `phonetic_ruby`, and `english_translation` — the in-character bilingual reply spoken back via offline TTS.
     - `grammar_note`, `register_note`, and `spoken_coaching_tip` — rendered in the **Google Gemma MoE Side-Card**, and spoken aloud before the reply when **Strict Coach** mode is enabled or a pronunciation error is meaning-blocking.
     - `completed_objective_index` — automatically checks off mission objectives as you achieve them.
3. **Graceful Progressive Offline Fallback:**
   - If `llama-server` is not yet running on `127.0.0.1:8081` (for example, while Gemma weights are still downloading), `GemmaMoERouter` falls back automatically to `_offline_curated_reply()` so every roleplay works out of the box, and switches seamlessly to `google-gemma-local-moe` as soon as `llama-server` comes online.

---

## Live Voice Conversation & Acoustic Prosody Flow

```mermaid
sequenceDiagram
    participant User as Learner (Mic / Voice Orb)
    participant UI as Next.js Studio (WebAudio 16kHz)
    participant API as FastAPI Local Engine
    participant DSP as F0 Prosody & Phoneme Scorer
    participant MoE as Google Gemma 4-Expert Router
    participant TTS as Offline Multilingual TTS

    User->>UI: Speaks aloud (Barge-in stops active tutor speech)
    UI->>API: Sends 16kHz PCM WAV + Transcript + Coach Mode
    API->>DSP: Extract F0 pitch curve (75–420 Hz) + token alignment
    DSP-->>API: Overall Score, Prosody Score, Pitch Curve, Trouble Tokens
    API->>MoE: Route utterance + prosody report across 4 Experts
    MoE-->>API: Bilingual Reply + Ruby Phonetics + Grammar/Register Notes
    API->>TTS: Synthesize target phrase (1.0x / 0.7x)
    TTS-->>UI: Audio stream + Pitch Curve Diff + MoE Side-Card Feedback
```

### Language-Specific Phonetic & Script Intelligence
- **Spanish (`es-419` Latin American default · `es-ES` Castilian toggle):** Evaluates vowel purity, tonic syllable stress (*hablo* vs. *habló*), and tap/trill *r* (*pero* vs. *perro*) while accepting both *seseo* and *distinción* accents.
- **Japanese (`ja-JP` Standard Tokyo · Polite *Desu/Masu* → Executive *Keigo*):** Renders Kanji + Furigana + Romaji + High/Low (`H`/`L`) pitch patterns; evaluates mora rhythm (long vowels, *sokuon* `っ`) and *Sonkeigo*/*Kenjōgo* appropriateness at `C1`/`C2`.
- **Mandarin Chinese (`zh-Hans` Simplified default · `zh-Hant` Traditional toggle):** Renders Hanzi + tone-marked Pinyin; evaluates Tone 1–4 pitch slope contours, 3rd-tone sandhi (*nǐ hǎo* → *ní hǎo*), retroflex vs. alveolar contrasts, and *Chengyu* cadence.
- **Kiswahili (`sw-KE` Standard Kenyan *Kiswahili Sanifu* default · `sw-KE-coast` Coastal/Conversational toggle):** Teaches pure 5-vowel articulation, penultimate syllable stress, digraphs (`ng'`, `ny`, `dh`, `gh`), *Ngeli* noun classes (`M-/Wa-`, `Ki-/Vi-`), East African sunrise-based clock time (*saa moja = 7 AM*), *Methali* proverbs, and C1/C2 executive/parliamentary Sanifu, backed by offline **Piper Neural Kiswahili TTS**.
- **French (`fr-FR` Metropolitan French default · `fr-CA` Canadian Québécois toggle):** Teaches accents (`é, è, ê, ç`), nasal vowels (`an, on, in, un`), silent final letters & liaison, numbers `0–100` (including `70–99`), *Être/Avoir*, *Passé Composé vs. Imparfait*, subjunctive (*il faut que / sous réserve que*), and **DELF A1–B2 / DALF C1–C2** executive diplomacy.

---

## Curated Curriculum Matrix (24 Tracks)

Every language ships offline across all **6 CEFR tiers** with **4 structured lesson stages per unit**—starting with a **4-unit novice-to-confident A1 foundation** (*Letters/Kana/Pinyin & Numbers 0–100*, *Greetings & Ordering*, *Core Sentence Structure / Particles / Measure Words*, and *Time, Weekdays & Daily Routine*):
1. **Stage 1 — Vocab & Grammar Builder (Three.js 3D Cards + Games & Puzzles + Quiz + Study Sheet):** Real WebGL **Three.js** interactive 3D flip flashcards with hover parallax & studio lighting, an **Interactive Games & Puzzles Arcade** (*Pairs Match Arena*, *Sentence Tile Unscramble Puzzle*, *Audio Speed Sprint*), audio-enabled quizzes, clickable word-tap popovers, and `1.0x`/`0.7x` audio.
2. **Stage 2 — Phonetics & Tone Lab:** Minimal-pair & numbers/letters shadowing with live F0 Pitch Curve comparison and syllable-level color coding.
3. **Stage 3 — Guided Speaking Drills:** Realistic Q&A prompts scored immediately with spoken coaching tips.
4. **Stage 4 — Boss Mission (Live Voice Roleplay):** Goal-driven multi-turn voice conversation with live mission objective tracking and Google Gemma MoE coaching.

| CEFR Tier | English | Spanish | Japanese | Mandarin Chinese | Kiswahili | French |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **A1 Beginner (4 Units)** | Cambridge A1 | DELE A1 | JLPT N5 | HSK 1–2 | CHAKITA A1 | DELF A1 |
| **A2 Elementary** | Cambridge A2 | DELE A2 | JLPT N4 | HSK 3 | CHAKITA A2 | DELF A2 |
| **B1 Intermediate** | Cambridge B1 | DELE B1 | JLPT N3 | HSK 4 | CHAKITA B1 | DELF B1 |
| **B2 Upper-Int.** | Cambridge B2 | DELE B2 | JLPT N2 | HSK 5 | CHAKITA B2 | DELF B2 |
| **C1 Professional** | Cambridge C1 | DELE C1 | JLPT N1 | HSK 6 | CHAKITA C1 | DALF C1 |
| **C2 Mastery** | Cambridge C2 | DELE C2 | JLPT N1+ | HSK 7–9 | CHAKITA C2 | DALF C2 |

---

## Local SQLite Persistence & FSRS Spaced Repetition

```mermaid
erDiagram
    PROFILES ||--o{ LANGUAGE_STATES : tracks
    PROFILES ||--o{ LESSON_COMPLETIONS : earmarks
    PROFILES ||--o{ CONVERSATION_SESSIONS : records
    CONVERSATION_SESSIONS ||--o{ CONVERSATION_TURNS : logs
    PROFILES ||--o{ FSRS_CARDS : schedules

    PROFILES {
        string id PK
        string display_name
        int current_streak
        int daily_xp_goal
    }
    LANGUAGE_STATES {
        string profile_id FK
        string language_code
        string dialect_variant
        string selected_cefr_level
        int total_xp
    }
    LESSON_COMPLETIONS {
        string id PK
        string lesson_id
        int mastery_crowns
        float overall_score
        float pronunciation_score
        datetime completed_at
    }
    FSRS_CARDS {
        string id PK
        string card_type
        string target_script
        float stability
        float difficulty
        datetime due_at
    }
```

---

## Quick Start & Offline Model Provisioning

### Prerequisites
- **Windows 10/11** (or macOS/Linux with equivalent shell commands)
- **Python 3.11+** (tested on Python 3.15)
- **Node.js 20+** and **npm**

### 1. One-Command HTTPS Launch (Windows PowerShell)
```powershell
.\scripts\start_ispeak.ps1
```
- **Voice Studio UI (HTTPS):** `https://localhost:3000` (and `https://<your-pc-lan-ip>:3000` on Wi-Fi / Android Chrome)
- **Local Offline AI Engine (HTTPS):** `https://127.0.0.1:8000`
- Local Root CA (`certs/ispeak-root-ca.crt`) and SAN TLS certificates (`certs/ispeak-cert.pem`, `certs/ispeak-key.pem`) are generated automatically on first run via `scripts/generate_certs.py` (private keys are never committed to Git).
- **Eliminate Browser TLS Warning Once (Trusted Padlock):**
  - **Windows PC:** Run `certutil -user -addstore Root certs\ispeak-root-ca.crt` and restart Chrome/Edge.
  - **Android Chrome (Wi-Fi):** Download `https://<your-pc-lan-ip>:3000/api/cert/ca` and install it under **Settings → Security & privacy → Encryption & credentials → Install a certificate → CA certificate**.

### 2. Provision Offline AI Models (`~3 GB`)
Download weights once into `models/` via either:
- **In-App Model Manager:** Open the **Offline AI Models** tab in the left navigation rail and click **Download to D:** on any model.
- **CLI Provisioner:**
  ```powershell
  .\backend\.venv\Scripts\python.exe .\scripts\setup_models.py
  ```
- Install the pinned Windows speech runtimes (Whisper model weights are provisioned separately through Offline AI):
  ```powershell
  .\backend\.venv\Scripts\python.exe .\scripts\setup_whisper_cli.py
  .\backend\.venv\Scripts\python.exe .\scripts\setup_piper_runtime.py
  ```
- In **Offline AI**, download a Piper voice model to install that voice and its config automatically. Available voices include Latin American/Castilian Spanish, Mandarin, French, and Kiswahili. Japanese Piper weights are not present in the official Piper catalog; Kokoro neural Japanese requires a compatible `kokoro-onnx` and `onnxruntime` install. This workspace is on Python 3.15, which has no matching ONNX Runtime wheel, so Japanese speech requires a locally installed browser voice until Kokoro can run in a supported Python environment.
- *(Optional)* Place precompiled `llama-server.exe` from [llama.cpp releases](https://github.com/ggml-org/llama.cpp/releases) inside `models/` alongside `gemma-3-4b-it-Q4_K_M.gguf`, and `start_ispeak.ps1` will automatically boot the local Google Gemma MoE server on `http://127.0.0.1:8081`.

---

## Rebuilding the Production Bundle

The production bundle is the Next.js frontend output generated in `frontend/.next/`. From the repository root, run:

```powershell
Set-Location .\frontend

# Only needed if frontend dependencies are not installed yet or package-lock.json changed
npm ci

npm run build
Set-Location ..
```

After the build succeeds, start or restart iSpeak to serve the rebuilt frontend:

```powershell
.\scripts\start_ispeak.ps1
```

`npm run build` rebuilds the frontend only. It does not package the Python backend, model weights, certificates, or local learner data into a standalone installer; those remain separate parts of the local iSpeak setup. For frontend development without a production build, use `npm run dev` from `frontend/`.

---

## API Reference

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Engine health, offline status, and model summary |
| `GET` / `POST` | `/api/profiles` | List or create local learner profiles |
| `PATCH` | `/api/profiles/{id}/languages/{lang}` | Switch CEFR tier, dialect/script variant, or scaffolding |
| `GET` | `/api/curriculum/{lang}` | Fetch units & lessons annotated with completion checkmarks & crowns |
| `POST` | `/api/lessons/complete` | Log completion, award XP/crowns/streak, and seed phrase and gloss FSRS cards |
| `GET` | `/api/lexicon/{profile_id}?language_code={lang}` | Per-CEFR personal vocabulary bank, reviewed entries, and stable-recall mastery |
| `GET` / `POST` | `/api/placement/{lang}` · `/api/placement/submit` | CEFR Placement Check questions & automatic level placement |
| `POST` | `/api/speech/evaluate` | Score spoken attempt + 16 kHz WAV F0 pitch contour analysis |
| `GET` | `/api/speech/status` | Readiness of offline ASR and provisioned local TTS voices |
| `POST` | `/api/speech/transcribe` | Transcribe 16 kHz WAV locally via Whisper.cpp |
| `POST` | `/api/speech/tts` | Offline speech synthesis (`1.0x` normal / `0.7x` slow) |
| `POST` | `/api/tutor/turn` | Execute 4-Expert Google Gemma MoE roleplay turn & save voice clip |
| `GET` / `DELETE` | `/api/ledger/{id}` · `/api/clips` | Mastery Ledger, saved voice recordings, and one-click clip cleanup |
| `GET` / `POST` | `/api/fsrs/{id}` · `/api/fsrs/{card_id}/review` | FSRS v4.5 due cards and review scheduling (`1–4`) |
| `GET` | `/api/mistakes/{profile_id}` · `POST /api/mistakes/{profile_id}/{mistake_id}/resolve` | Read and resolve missed-quiz/pronunciation items |
| `GET` | `/api/backup/export` | Download a SQLite-snapshot ZIP backup (`ispeak.db` + `clips/`) |
| `POST` | `/api/backup/import` | Confirm and restore a validated ZIP backup (`ispeak.db` + `clips/`) |
| `GET` | `/api/cert/ca` | Download public Local Root CA (`ispeak-root-ca.crt`) for trusting HTTPS on PC & Android |
| `GET` / `POST` | `/api/models` · `/api/models/{id}/download` | Inspect local models and trigger background downloads |

---

## Repository Structure

```text
iSpeak/
├── AGENTS.md                           # Always-on agent invariants & repo rules
├── .agents/skills/                     # Reusable workspace skills for future AI maintenance
│   ├── ispeak-curriculum-authoring/    # Curriculum & variant authoring runbook
│   ├── ispeak-moe-model-maintenance/   # Local Gemma Q4 & ONNX model runbook
│   ├── ispeak-speech-prosody-tuning/   # F0 DSP, tone/pitch & VAD tuning runbook
│   └── ispeak-release-and-verification/# Verification, SQLite safety & Git hygiene
├── backend/
│   ├── app/
│   │   ├── main.py                     # FastAPI REST endpoints
│   │   ├── config.py                   # Paths, hardware threads & language metadata
│   │   ├── db/database.py              # Multi-profile SQLite store & ZIP backup
│   │   ├── srs/fsrs.py                 # FSRS v4.5 spaced-repetition scheduler
│   │   ├── curriculum/                 # Curated A1-C2 packs (spanish, japanese, chinese, registry)
│   │   └── ai/                         # gemma_moe, prosody_scorer, tts_engine, model_manager
│   └── tests/test_ispeak.py            # Automated backend & DSP test suite
├── frontend/
│   ├── server.mjs                      # Custom HTTPS server + same-origin /api/* proxy to FastAPI
│   └── src/
│       ├── app/                        # Next.js App Router pages & 3D utility CSS
│       ├── components/                 # StudioApp, LessonPlayer, FlashcardDeck3D (Three.js), LessonGames, LessonQuiz, VoiceOrb, PitchCanvas
│       └── lib/                        # Typed API client, WebAudio 16kHz WAV + VAD, types
├── certs/                              # Auto-generated Local Root CA & SAN TLS certs (gitignored)
├── docs/images/                        # Custom README studio & architecture illustrations
├── scripts/                            # generate_certs.py, setup_models.py & start_ispeak.ps1
├── models/                             # Local offline model weights (gitignored)
└── data/                               # Local SQLite DB, voice clips & backups (gitignored)
```

---

## AI Agent Maintenance Skills & Guidelines

This repository ships with built-in **Antigravity / AI Agent customization files** so future coding agents can maintain, extend, and verify iSpeak safely without violating offline or memory invariants:

- **[AGENTS.md](AGENTS.md):** Core architectural invariants (strictly offline runtime, 8 GB RAM budget, 18-track curriculum contract, Git hygiene).
- **[ispeak-curriculum-authoring](.agents/skills/ispeak-curriculum-authoring/SKILL.md):** Step-by-step schema contract for adding units, languages, `variant_alt` scripts, gloss tokens, and F0 contours.
- **[ispeak-moe-model-maintenance](.agents/skills/ispeak-moe-model-maintenance/SKILL.md):** Guidelines for upgrading Google Gemma Q4 weights, tuning the 4 MoE experts, and maintaining Kokoro TTS / Silero VAD / ASR.
- **[ispeak-speech-prosody-tuning](.agents/skills/ispeak-speech-prosody-tuning/SKILL.md):** Runbook for tuning NumPy autocorrelation F0 extraction, Mandarin tone slope weighting, and WebAudio VAD/barge-in thresholds.
- **[ispeak-release-and-verification](.agents/skills/ispeak-release-and-verification/SKILL.md):** Pre-commit verification checklist, SQLite migration safety, and production build checks.

---

## Testing & Verification

```powershell
# 1. Run backend pytest suite (curriculum, variants, F0 pitch DSP, FSRS, API & ZIP backup)
Set-Location backend
$env:PYTHONPATH="."
.\.venv\Scripts\pytest.exe -v

# 2. Run frontend TypeScript & Next.js production build
Set-Location ..\frontend
npm run build
```
