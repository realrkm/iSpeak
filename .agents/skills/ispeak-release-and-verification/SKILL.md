---
name: ispeak-release-and-verification
description: >-
  Run end-to-end verification, SQLite schema/backup checks, frontend production builds,
  and safe GitHub staging/committing for iSpeak without leaking local databases, audio clips,
  or multi-GB model weights.
---

# iSpeak Release & Verification Runbook

Use this skill before committing changes, cutting a release, or modifying the SQLite schema or API contracts.

## Pre-Commit Verification Steps
1. **Backend Test Suite:**
   ```powershell
   Set-Location d:\Projects\iSpeak\backend
   $env:PYTHONPATH="."
   .\.venv\Scripts\pytest.exe -v
   ```
   All tests (18 tracks × 4 stages, dialect variants, F0 pitch DSP, FSRS scheduling, API end-to-end & ZIP backup) must pass.
2. **Frontend TypeScript & Production Build:**
   ```powershell
   Set-Location d:\Projects\iSpeak\frontend
   npm run build
   ```
   Must exit with code `0` and zero TypeScript errors.
3. **SQLite Schema Changes (`backend/app/db/database.py`):**
   - Always keep `CREATE TABLE IF NOT EXISTS` idempotent.
   - If adding columns to an existing table, add an explicit `ALTER TABLE` migration check on startup and test against an existing `data/ispeak.db` backup.
4. **Git Hygiene Check:**
   Run `git status --short` and verify NONE of the following are tracked or staged:
   - `backend/.venv/`, `__pycache__/`, `.pytest_cache/`
   - `frontend/node_modules/`, `frontend/.next/`
   - `models/*.gguf`, `models/*.onnx`, `models/*.bin`, `models/*.exe`
   - `data/ispeak.db*`, `data/clips/*.wav`, `data/backups/*.zip`
   - Nested `frontend/.git/` folder
5. **Live Smoke Test:**
   Start `.\scripts\start_ispeak.ps1` and verify `GET http://127.0.0.1:8000/api/health` returns `{"status": "ok", "offline_only": true}` and `http://localhost:3000` loads cleanly.
