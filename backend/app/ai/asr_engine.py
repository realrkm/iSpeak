"""Local Whisper.cpp speech recognition for 16 kHz microphone WAV."""
from __future__ import annotations

import os
import shutil
import subprocess
import tempfile
import wave
from io import BytesIO
from pathlib import Path
from typing import Any

from app.config import CPU_THREADS, MODELS_DIR

WHISPER_LANGUAGES = {"en": "en", "es": "es", "ja": "ja", "zh": "zh", "sw": "sw", "fr": "fr"}


class OfflineASREngine:
    def __init__(self) -> None:
        self.model_path = MODELS_DIR / "whisper-small-int8.bin"
        self.runtime_dir = MODELS_DIR / "whisper.cpp"

    def executable_path(self) -> Path | None:
        configured = os.environ.get("ISPEAK_WHISPER_CLI")
        if configured:
            path = Path(configured)
            return path if path.is_file() else None
        for name in ("whisper-cli.exe", "whisper-cli"):
            path = shutil.which(name)
            if path:
                return Path(path)
        if self.runtime_dir.is_dir():
            return next(
                (
                    path
                    for path in self.runtime_dir.rglob("whisper-cli*")
                    if path.is_file() and path.suffix.lower() in ("", ".exe")
                ),
                None,
            )
        return None

    def status(self) -> dict[str, Any]:
        executable = self.executable_path()
        model_ready = self.model_path.is_file() and self.model_path.stat().st_size > 1024 * 1024
        return {
            "engine": "whisper.cpp",
            "ready": executable is not None and model_ready,
            "executable": str(executable) if executable else None,
            "model_path": str(self.model_path) if model_ready else None,
            "threads": CPU_THREADS,
        }

    def transcribe(self, wav_bytes: bytes, language_code: str) -> str:
        if language_code not in WHISPER_LANGUAGES:
            raise ValueError(f"Unsupported transcription language: {language_code}")
        executable = self.executable_path()
        if executable is None:
            raise RuntimeError(
                "Whisper.cpp is not installed. Run scripts/setup_whisper_cli.py "
                "or set ISPEAK_WHISPER_CLI to a local whisper-cli executable."
            )
        if not self.model_path.is_file() or self.model_path.stat().st_size <= 1024 * 1024:
            raise RuntimeError(f"Whisper model is missing: {self.model_path}")

        try:
            with wave.open(BytesIO(wav_bytes), "rb") as audio:
                if (
                    audio.getnchannels() != 1
                    or audio.getframerate() != 16000
                    or audio.getsampwidth() != 2
                    or audio.getcomptype() != "NONE"
                ):
                    raise ValueError("Audio must be uncompressed 16 kHz, mono, 16-bit PCM WAV.")
                if audio.getnframes() < 1600:
                    raise ValueError("Audio must be at least 0.1 seconds long.")
        except (wave.Error, EOFError) as exc:
            raise ValueError("Audio is not a valid WAV file.") from exc

        with tempfile.TemporaryDirectory(prefix="ispeak-asr-") as temp_dir:
            input_path = Path(temp_dir) / "microphone.wav"
            output_prefix = Path(temp_dir) / "transcript"
            output_path = output_prefix.with_suffix(".txt")
            input_path.write_bytes(wav_bytes)
            command = [
                str(executable),
                "-m",
                str(self.model_path),
                "-f",
                str(input_path),
                "-l",
                WHISPER_LANGUAGES[language_code],
                "-t",
                str(max(1, min(CPU_THREADS, 4))),
                "-nt",
                "-np",
                "-otxt",
                "-of",
                str(output_prefix),
            ]
            try:
                result = subprocess.run(
                    command,
                    capture_output=True,
                    text=True,
                    timeout=180,
                    check=False,
                )
            except subprocess.TimeoutExpired as exc:
                raise RuntimeError("Local speech recognition timed out after 180 seconds.") from exc
            except OSError as exc:
                raise RuntimeError(f"Could not launch local Whisper.cpp: {exc}") from exc
            if result.returncode != 0:
                detail = (result.stderr or result.stdout).strip()
                raise RuntimeError(f"Whisper.cpp failed ({result.returncode}): {detail[-1000:]}")
            if not output_path.is_file():
                raise RuntimeError("Whisper.cpp completed without producing a transcript.")
            return output_path.read_text(encoding="utf-8-sig").strip()


offline_asr = OfflineASREngine()
