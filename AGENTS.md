# iSpeak — Agent Guidelines & Repository Invariants

Welcome to **iSpeak** (`d:/Projects/iSpeak`), a 100% local, offline-first multilingual voice training studio for **Spanish (`es`)**, **Japanese (`ja`)**, **Mandarin Chinese (`zh`)**, **Kiswahili (`sw`)**, and **French (`fr`)** spanning **A1 Beginner to C2 Mastery** (70 curated units / 280 structured lessons).

## Non-Negotiable Architectural Invariants
1. **Strictly 100% Offline Runtime & End-to-End Local HTTPS:** Never introduce runtime cloud API calls, external telemetry, or remote CDN dependencies. All AI inference (Google Gemma Q4 via `llama-server` on `127.0.0.1:8081`, NumPy F0 prosody scoring, local TTS, and SQLite persistence) runs strictly locally. Both the Next.js server (`frontend/server.mjs` on `https://0.0.0.0:3000`, proxying `/api/*` to `https://127.0.0.1:8000`) and FastAPI (`uvicorn` with `--ssl-keyfile`/`--ssl-certfile`) run over local HTTPS using the auto-generated Local Root CA (`scripts/generate_certs.py`) so PC and Android Chrome Wi-Fi microphones work seamlessly.
2. **Hardware Budget Awareness (`8 GB RAM` / `4 CPU Threads`):** Keep total active RAM under `~3.5 GB`. Never load multiple multi-gigabyte LLMs simultaneously; route specialist roles through the single RAM-resident Gemma engine in `backend/app/ai/gemma_moe.py`.
3. **18-Track Curriculum & 4-Unit Novice Foundation Integrity:** Every combination of `(es, ja, zh) × (A1..C2)` must maintain at least one complete unit containing all 4 stage types (`vocab_builder`, `phonetics_lab`, `guided_speaking`, `voice_roleplay`). Every language's `A1` track must preserve the 4 expert-sequenced novice foundation units (`u0` Letters/Kana/Pinyin & Numbers `0–100`, `u1` Greetings/Ordering, `u2` Core Sentence Structure/Particles/Measure Words, `u3` Time/Days/Routine).
4. **Interactive Pedagogy (Three.js 3D Cards, Games & Quizzes):** Keep `vocab_builder` items rich with `tokens[]` and `quizzes[]` so `FlashcardDeck3D.tsx` (Three.js WebGL), `LessonGames.tsx` (Pairs Match Arena, Sentence Tile Puzzle, Audio Speed Sprint), and `LessonQuiz.tsx` always have high-quality interactive content.
5. **Dialect & Script Parity:** Always preserve `variant_alt` support for Traditional Chinese (`zh-Hant`) and Castilian Spanish (`es-ES`), and maintain ruby phonetics (`phonetic`) + English translations (`english`) on every item.
6. **Never Commit Local Runtime Artifacts or Private Keys:** Keep `backend/.venv/`, `frontend/node_modules/`, `frontend/.next/`, `certs/*.pem|*.key|*.crt`, `models/*.gguf|*.onnx|*.bin|*.exe`, and `data/*.db|clips/*|backups/*` excluded via `.gitignore`.

## Workspace Maintenance Skills
Activate the matching skill in `.agents/skills/` before modifying specialized subsystems:
- `ispeak-curriculum-authoring` — Adding languages, units, A1–C2 lessons, gloss tokens, or placement items.
- `ispeak-moe-model-maintenance` — Updating Google Gemma Q4, Kokoro TTS, Silero VAD, ASR, or MoE expert prompts.
- `ispeak-speech-prosody-tuning` — Tuning F0 pitch extraction, tone/accent scoring, or WebAudio VAD/barge-in.
- `ispeak-release-and-verification` — Running full test suites, SQLite backup checks, production builds, and Git releases.

## Standard Verification Commands (Windows PowerShell)
```powershell
# Backend tests
Set-Location backend; $env:PYTHONPATH="."; .\.venv\Scripts\pytest.exe -v

# Frontend TypeScript & production build
Set-Location frontend; npm run build
```
