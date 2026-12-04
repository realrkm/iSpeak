r"""Offline Model Manager for D:\Projects\iSpeak\models with background provisioning & health checks."""
from __future__ import annotations

import asyncio
import hashlib
import threading
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import httpx

from app.config import LLAMA_SERVER_URL, MODELS_DIR

MODEL_CATALOG: list[dict[str, Any]] = [
    {
        "id": "gemma_tutor",
        "name": "Google Gemma 3 4B-IT (Q4_K_M GGUF)",
        "role": "Core Multilingual MoE Tutor Backbone (4 Routed Experts)",
        "filename": "gemma-3-4b-it-Q4_K_M.gguf",
        "size_mb": 2490,
        "ram_mb": 2650,
        "url": "https://huggingface.co/bartowski/google_gemma-3-4b-it-GGUF/resolve/main/google_gemma-3-4b-it-Q4_K_M.gguf",
        "required_for": "Open-ended C1/C2 roleplay & local adaptive drill generation",
    },
    {
        "id": "silero_vad",
        "name": "Silero VAD v5 (ONNX)",
        "role": "Hands-Free Voice Activity Detection & Barge-In",
        "filename": "silero_vad.onnx",
        "size_mb": 2.3,
        "ram_mb": 15,
        "url": "https://github.com/snakers4/silero-vad/raw/master/src/silero_vad/data/silero_vad.onnx",
        "required_for": "Instant hands-free speech boundary detection",
    },
    {
        "id": "kokoro_tts",
        "name": "Kokoro-82M Multilingual Neural TTS (ONNX)",
        "role": "Native Offline Voices (Spanish, Japanese, Mandarin, English)",
        "filename": "kokoro-v1.0.onnx",
        "size_mb": 310,
        "ram_mb": 260,
        "url": "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx",
        "required_for": "Studio-grade neural offline voice playback & spoken coaching",
    },
    {
        "id": "kokoro_voices",
        "name": "Kokoro Multilingual Voice Pack",
        "role": "Local voices for Spanish, Japanese, Mandarin, and French",
        "filename": "voices-v1.0.bin",
        "size_mb": 27,
        "ram_mb": 0,
        "url": "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin",
        "required_for": "Offline neural speech playback in ES / JA / ZH / FR",
    },
    {
        "id": "piper_swahili_tts",
        "name": "Piper Neural Kiswahili TTS (sw_CD-lanfrica-medium ONNX)",
        "role": "Native Offline Kiswahili Voice Synthesis (1.0x & 0.7x Slow)",
        "filename": "piper/sw_CD-lanfrica-medium.onnx",
        "size_mb": 63,
        "ram_mb": 95,
        "dependencies": ["piper_swahili_config"],
        "url": "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/sw/sw_CD/lanfrica/medium/sw_CD-lanfrica-medium.onnx",
        "required_for": "100% offline native Kiswahili speech playback on PC & Android",
    },
    {
        "id": "piper_swahili_config",
        "name": "Piper Kiswahili Voice Config",
        "role": "Metadata for the local Kiswahili neural voice",
        "filename": "piper/sw_CD-lanfrica-medium.onnx.json",
        "size_mb": 0.01,
        "ram_mb": 0,
        "url": "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/sw/sw_CD/lanfrica/medium/sw_CD-lanfrica-medium.onnx.json",
        "required_for": "Piper Kiswahili voice setup",
    },
    {
        "id": "piper_spanish_latam_tts",
        "name": "Piper Neural Spanish (Latin America)",
        "role": "Offline Spanish voice for es-419",
        "filename": "piper/es_MX-ald-medium.onnx",
        "size_mb": 65,
        "ram_mb": 95,
        "dependencies": ["piper_spanish_latam_config"],
        "url": "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/es/es_MX/ald/medium/es_MX-ald-medium.onnx",
        "required_for": "Local neural Spanish speech for Latin American Spanish",
    },
    {
        "id": "piper_spanish_latam_config",
        "name": "Piper Latin American Spanish Voice Config",
        "role": "Metadata for the local Latin American Spanish voice",
        "filename": "piper/es_MX-ald-medium.onnx.json",
        "size_mb": 0.01,
        "ram_mb": 0,
        "url": "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/es/es_MX/ald/medium/es_MX-ald-medium.onnx.json",
        "required_for": "Piper Latin American Spanish voice setup",
    },
    {
        "id": "piper_spanish_spain_tts",
        "name": "Piper Neural Spanish (Spain)",
        "role": "Offline Castilian Spanish voice for es-ES",
        "filename": "piper/es_ES-davefx-medium.onnx",
        "size_mb": 63,
        "ram_mb": 95,
        "dependencies": ["piper_spanish_spain_config"],
        "url": "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/es/es_ES/davefx/medium/es_ES-davefx-medium.onnx",
        "required_for": "Local neural Castilian Spanish speech",
    },
    {
        "id": "piper_spanish_spain_config",
        "name": "Piper Castilian Spanish Voice Config",
        "role": "Metadata for the local Castilian Spanish voice",
        "filename": "piper/es_ES-davefx-medium.onnx.json",
        "size_mb": 0.01,
        "ram_mb": 0,
        "url": "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/es/es_ES/davefx/medium/es_ES-davefx-medium.onnx.json",
        "required_for": "Piper Castilian Spanish voice setup",
    },
    {
        "id": "piper_french_tts",
        "name": "Piper Neural French (France)",
        "role": "Offline Metropolitan French voice",
        "filename": "piper/fr_FR-siwis-medium.onnx",
        "size_mb": 63,
        "ram_mb": 95,
        "dependencies": ["piper_french_config"],
        "url": "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx",
        "required_for": "Local neural French speech for France and Canada",
    },
    {
        "id": "piper_french_config",
        "name": "Piper French Voice Config",
        "role": "Metadata for the local French neural voice",
        "filename": "piper/fr_FR-siwis-medium.onnx.json",
        "size_mb": 0.01,
        "ram_mb": 0,
        "url": "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/fr/fr_FR/siwis/medium/fr_FR-siwis-medium.onnx.json",
        "required_for": "Piper French voice setup",
    },
    {
        "id": "piper_mandarin_tts",
        "name": "Piper Neural Mandarin (Mainland)",
        "role": "Offline Mandarin voice for zh-Hans and zh-Hant",
        "filename": "piper/zh_CN-huayan-medium.onnx",
        "size_mb": 64,
        "ram_mb": 95,
        "dependencies": ["piper_mandarin_config"],
        "url": "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/zh/zh_CN/huayan/medium/zh_CN-huayan-medium.onnx",
        "required_for": "Local neural Mandarin speech",
    },
    {
        "id": "piper_mandarin_config",
        "name": "Piper Mandarin Voice Config",
        "role": "Metadata for the local Mandarin neural voice",
        "filename": "piper/zh_CN-huayan-medium.onnx.json",
        "size_mb": 0.01,
        "ram_mb": 0,
        "url": "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/zh/zh_CN/huayan/medium/zh_CN-huayan-medium.onnx.json",
        "required_for": "Piper Mandarin voice setup",
    },
    {
        "id": "asr_multilingual",
        "name": "Multilingual Speech Recognizer (Whisper Small INT8)",
        "role": "Offline Speech-to-Text for ES / JA / ZH",
        "filename": "whisper-small-int8.bin",
        "size_mb": 245,
        "ram_mb": 380,
        "url": "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small-q5_1.bin",
        "required_for": "Air-gapped offline speech transcription in all five languages",
    },
]


@dataclass
class DownloadState:
    status: str = "idle"  # idle | downloading | ready | error
    progress_pct: float = 0.0
    downloaded_mb: float = 0.0
    error: str | None = None


class ModelManager:
    def __init__(self, models_dir: Path | None = None) -> None:
        self.models_dir = models_dir or MODELS_DIR
        self.models_dir.mkdir(parents=True, exist_ok=True)
        self._states: dict[str, DownloadState] = {
            m["id"]: DownloadState() for m in MODEL_CATALOG
        }
        self._lock = threading.Lock()

    def _model_path(self, entry: dict[str, Any]) -> Path:
        return self.models_dir / entry["filename"]

    def check_llama_server_alive(self) -> bool:
        try:
            resp = httpx.get(f"{LLAMA_SERVER_URL}/health", timeout=0.6)
            return resp.status_code == 200
        except Exception:
            return False

    def list_models(self) -> dict[str, Any]:
        llama_alive = self.check_llama_server_alive()
        items = []
        total_disk_mb = 0.0
        ready_count = 0
        for entry in MODEL_CATALOG:
            path = self._model_path(entry)
            exists = path.exists() and path.stat().st_size > 1024
            actual_mb = round(path.stat().st_size / (1024 * 1024), 2) if exists else 0.0
            total_disk_mb += actual_mb
            st = self._states[entry["id"]]
            if exists and st.status != "downloading":
                status = "ready"
                ready_count += 1
            else:
                status = st.status
            items.append(
                {
                    **entry,
                    "path": str(path),
                    "installed": exists,
                    "actual_mb": actual_mb,
                    "status": status,
                    "progress_pct": 100.0 if status == "ready" else round(st.progress_pct, 1),
                    "downloaded_mb": actual_mb if status == "ready" else round(st.downloaded_mb, 1),
                    "error": st.error,
                }
            )
        return {
            "models_dir": str(self.models_dir),
            "llama_server_online": llama_alive,
            "llama_server_url": LLAMA_SERVER_URL,
            "active_engine_mode": "gemma_local_live" if llama_alive else "progressive_offline_ready",
            "ready_count": ready_count,
            "total_count": len(MODEL_CATALOG),
            "total_disk_mb": round(total_disk_mb, 1),
            "models": items,
        }

    def start_download(self, model_id: str) -> dict[str, Any]:
        entry = next((m for m in MODEL_CATALOG if m["id"] == model_id), None)
        if not entry:
            raise KeyError(f"Unknown model id: {model_id}")
        for dependency_id in entry.get("dependencies", []):
            self.start_download(dependency_id)
        with self._lock:
            st = self._states[model_id]
            if st.status == "downloading":
                return {"model_id": model_id, "status": "downloading"}
            st.status = "downloading"
            st.progress_pct = 0.0
            st.downloaded_mb = 0.0
            st.error = None

        thread = threading.Thread(
            target=self._download_worker, args=(entry,), daemon=True
        )
        thread.start()
        return {"model_id": model_id, "status": "downloading"}

    def _download_worker(self, entry: dict[str, Any]) -> None:
        model_id = entry["id"]
        target_path = self._model_path(entry)
        tmp_path = target_path.with_suffix(target_path.suffix + ".part")
        st = self._states[model_id]
        try:
            target_path.parent.mkdir(parents=True, exist_ok=True)
            with httpx.stream("GET", entry["url"], follow_redirects=True, timeout=60.0) as resp:
                resp.raise_for_status()
                total = int(resp.headers.get("content-length") or (entry["size_mb"] * 1024 * 1024))
                written = 0
                with open(tmp_path, "wb") as f:
                    for chunk in resp.iter_bytes(chunk_size=1024 * 256):
                        if not chunk:
                            continue
                        f.write(chunk)
                        written += len(chunk)
                        st.downloaded_mb = written / (1024 * 1024)
                        st.progress_pct = min(99.5, (written / max(total, 1)) * 100.0)
            tmp_path.replace(target_path)
            st.status = "ready"
            st.progress_pct = 100.0
        except Exception as exc:
            tmp_path.unlink(missing_ok=True)
            st.status = "error"
            st.error = str(exc)


model_manager = ModelManager()
