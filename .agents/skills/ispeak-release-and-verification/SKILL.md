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
   All tests (24 tracks × 4 stages, dialect variants, English/other-language placement, F0 pitch DSP, FSRS scheduling, API end-to-end, language reset, mistakes, and ZIP backup) must pass.
2. **Frontend TypeScript & Production Build:**
   ```powershell
   Set-Location d:\Projects\iSpeak\frontend
   npm run build
   ```
   Must exit with code `0` and zero TypeScript errors.
3. **SQLite Schema Changes (`backend/app/db/database.py`):**
   - Always keep `CREATE TABLE IF NOT EXISTS` idempotent.
   - If adding columns to an existing table, add an explicit `ALTER TABLE` migration check on startup and test against an existing `data/ispeak.db` backup.
   - Preserve per-language reset isolation: reset lesson completions, FSRS cards, exam attempts, mistakes, conversations, and language XP only for the selected language.
   - Backup restore must stage and validate the SQLite snapshot and clips before replacement.
4. **Git Hygiene Check:**
   Run `git status --short` and verify NONE of the following are tracked or staged:
   - `backend/.venv/`, `__pycache__/`, `.pytest_cache/`
   - `frontend/node_modules/`, `frontend/.next/`
   - `certs/*.pem`, `certs/*.key`, `certs/*.crt` (keep `certs/.gitkeep` only)
   - `models/*.gguf`, `models/*.onnx`, `models/*.bin`, `models/*.exe`
   - `data/ispeak.db*`, `data/clips/*.wav`, `data/backups/*.zip`
   - Nested `frontend/.git/` folder
5. **Local HTTPS & LAN Smoke Test:**
   - Ensure `scripts/generate_certs.py` produces a valid Local Root CA (`certs/ispeak-root-ca.crt`) and SAN leaf cert (`certs/ispeak-cert.pem` covering `DNS:localhost`, `IP:127.0.0.1`, and the host Wi-Fi LAN IP).
   - Start `.\scripts\start_ispeak.ps1` and verify `GET https://localhost:3000/api/health` and `GET https://<lan-ip>:3000/api/cert/ca` return `200 OK` (and validate cleanly against `certs/ispeak-root-ca.crt`).
   - Confirm `frontend/src/lib/api.ts` defaults to same-origin `""` (proxied by `frontend/server.mjs` to `https://127.0.0.1:8000`) so Android Chrome over Wi-Fi never attempts to fetch `127.0.0.1`.
   - When pushing on Windows if Git Schannel reports `SEC_E_UNTRUSTED_ROOT`, push with `git -c http.sslBackend=openssl push origin main`.

## Feature Verification
- Run targeted frontend ESLint for changed components before `npm run build`.
- Verify navigation label wrapping in desktop sidebar and mobile drawer: icons remain fixed and long labels remain left-aligned.
- Verify PWA manifest, service worker, and same-origin `/api/*` behavior.
- Verify the language selector is alphabetically ordered: English, French, Japanese, Kiswahili, Mandarin Chinese, Spanish.
- Verify English variants `en-US`, `en-GB`, and `en-AU` plus Whisper `en` recognition.
- Verify local runtime artifacts remain ignored: `.venv`, `node_modules`, `.next`, models, certs, database, clips, backups, and Whisper/Piper directories.
