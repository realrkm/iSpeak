---
name: ispeak-moe-model-maintenance
description: >-
  Maintain, upgrade, or troubleshoot iSpeak's 100% local Hybrid Mixture-of-Experts (MoE) AI stack:
  Google Gemma Q4 (llama-server), the 4-Expert Router, Kokoro-82M ONNX TTS, Silero VAD,
  multilingual ASR, and the built-in Offline Model Manager.
---

# iSpeak MoE & Offline Model Maintenance Runbook

Use this skill when upgrading Google Gemma weights, tuning the 4 pedagogical experts, modifying TTS/ASR engines, or debugging local model downloads.

## Key Files
- `backend/app/ai/model_manager.py` — `MODEL_CATALOG`, background HTTP downloader, disk & `llama-server` health checks.
- `backend/app/ai/gemma_moe.py` — `GemmaMoERouter`, `EXPERT_SYSTEM_PROMPTS` (4 experts), `localhost:8081` OpenAI-compatible client, and offline pedagogical fallback.
- `backend/app/ai/tts_engine.py` — `OfflineTTSEngine` (Kokoro-82M ONNX → Windows offline SAPI → browser offline SpeechSynthesis).
- `backend/app/ai/asr_engine.py` — Local Whisper.cpp ASR for `en`, `es`, `ja`, `zh`, `sw`, and `fr`.
- `scripts/setup_models.py` — CLI provisioner for `D:\Projects\iSpeak\models`.
- `scripts/start_ispeak.ps1` — Auto-launches `llama-server.exe` when present alongside Gemma GGUF.

## Hardware & Offline Constraints
- Target host: **8 GB RAM / 4 logical CPU cores / no discrete CUDA GPU**.
- Always select `Q4_K_M` or `Q4_K_S` quantized Google Gemma edge models (`E2B` / `4B`, `<= 2.6 GB RAM`) so total active memory (Windows + Browser + FastAPI + Gemma + ONNX speech) stays safely under `8 GB`.
- Keep `--threads 4` and `-c 4096` for `llama-server.exe`.
- Never remove the deterministic offline fallback in `GemmaMoERouter._offline_curated_reply()`—it guarantees progressive activation while weights download.
- Preserve language-specific curated fallbacks, including English US/UK/Australia. Do not allow English requests to fall through to Mandarin fallback replies.
- Keep all runtime inference and model downloads local/offline; browser speech fallback must prefer `localService` voices only.

## Adding or Upgrading a Model
1. Add/update the entry in `MODEL_CATALOG` inside `backend/app/ai/model_manager.py` with accurate `size_mb`, `ram_mb`, `filename`, and `url`.
2. Ensure `.gitignore` ignores the model file extension so multi-GB binaries are never staged in Git.
3. Verify `GET /api/models` returns the updated catalog and `POST /api/models/{model_id}/download` streams cleanly to `.part` before atomic rename.
4. Test both modes: with `llama-server` stopped (progressive fallback) and with `llama-server` running on `127.0.0.1:8081`.
5. For ASR changes, require 16 kHz mono 16-bit PCM WAV and validate the `en`/`es`/`ja`/`zh`/`sw`/`fr` Whisper language code mapping.
6. For English TTS, route `en-US`, `en-GB`, and `en-AU`; prefer provisioned Piper/Kokoro, then Windows SAPI, never remote/browser cloud voice services.
