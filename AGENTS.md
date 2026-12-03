# iSpeak — Agent Guidelines & Repository Invariants

Welcome to **iSpeak** (`d:/Projects/iSpeak`), a 100% local, offline-first multilingual voice training studio for **Spanish (`es`)**, **Japanese (`ja`)**, and **Mandarin Chinese (`zh`)** spanning **A1 Beginner to C2 Mastery**.

## Non-Negotiable Architectural Invariants
1. **Strictly 100% Offline Runtime:** Never introduce runtime cloud API calls, external telemetry, or remote CDN dependencies. All AI inference (Google Gemma Q4 via `llama-server` on `127.0.0.1:8081`, NumPy F0 prosody scoring, local TTS, and SQLite persistence) must execute strictly locally.
2. **Hardware Budget Awareness (`8 GB RAM` / `4 CPU Threads`):** Keep total active RAM under `~3.5 GB`. Never load multiple multi-gigabyte LLMs simultaneously; route specialist roles through the single RAM-resident Gemma engine in `backend/app/ai/gemma_moe.py`.
3. **18-Track Curriculum Integrity:** Every combination of `(es, ja, zh) × (A1..C2)` must maintain at least one complete unit containing all 4 stage types: `vocab_builder`, `phonetics_lab`, `guided_speaking`, and `voice_roleplay`.
4. **Dialect & Script Parity:** Always preserve `variant_alt` support for Traditional Chinese (`zh-Hant`) and Castilian Spanish (`es-ES`), and maintain ruby phonetics (`phonetic`) + English translations (`english`) on every item.
5. **Never Commit Local Runtime Artifacts:** Keep `backend/.venv/`, `frontend/node_modules/`, `frontend/.next/`, `models/*.gguf|*.onnx|*.bin|*.exe`, and `data/*.db|clips/*|backups/*` excluded via `.gitignore`.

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
