"""Offline Neural & System TTS Engine (Kokoro-82M ONNX + Windows Offline SAPI fallback)."""
from __future__ import annotations

import base64
import importlib.util
import subprocess
import tempfile
from pathlib import Path
from typing import Any

from app.config import MODELS_DIR

LANG_BCP47 = {
    "en": "en-US",
    "en-US": "en-US",
    "en-GB": "en-GB",
    "en-AU": "en-AU",
    "es": "es-MX",
    "es-419": "es-MX",
    "es-ES": "es-ES",
    "ja": "ja-JP",
    "ja-JP": "ja-JP",
    "zh": "zh-CN",
    "zh-Hans": "zh-CN",
    "zh-Hant": "zh-TW",
    "sw": "sw-KE",
    "sw-KE": "sw-KE",
    "sw-KE-coast": "sw-KE",
    "fr": "fr-FR",
    "fr-FR": "fr-FR",
    "fr-CA": "fr-CA",
}


class OfflineTTSEngine:
    def __init__(self) -> None:
        self.kokoro_path = MODELS_DIR / "kokoro-v1.0.onnx"
        self.kokoro_voices = MODELS_DIR / "voices-v1.0.bin"
        self.piper_dir = MODELS_DIR / "piper"
        self.piper_exe = self.piper_dir / "piper.exe"
        self.piper_voice_files = {
            "es-MX": "es_MX-ald-medium",
            "es-ES": "es_ES-davefx-medium",
            "fr-FR": "fr_FR-siwis-medium",
            "fr-CA": "fr_FR-siwis-medium",
            "zh-CN": "zh_CN-huayan-medium",
            "zh-TW": "zh_CN-huayan-medium",
            "sw-KE": "sw_CD-lanfrica-medium",
        }

    def is_neural_ready(self) -> bool:
        return (
            self.is_neural_weights_ready()
            and importlib.util.find_spec("kokoro_onnx") is not None
            and importlib.util.find_spec("onnxruntime") is not None
        )

    def is_neural_weights_ready(self) -> bool:
        return self.kokoro_path.is_file() and self.kokoro_voices.is_file()

    def is_kokoro_runtime_ready(self) -> bool:
        return (
            importlib.util.find_spec("kokoro_onnx") is not None
            and importlib.util.find_spec("onnxruntime") is not None
        )

    def is_swahili_piper_ready(self) -> bool:
        return self.is_piper_voice_ready("sw-KE")

    def is_piper_voice_ready(self, bcp47: str) -> bool:
        voice = self.piper_voice_files.get(bcp47)
        if not voice:
            return False
        return all(
            (self.piper_dir / f"{voice}{suffix}").is_file()
            for suffix in (".onnx", ".onnx.json")
        ) and self.piper_exe.is_file()

    def synthesize(
        self,
        text: str,
        language_code: str = "es",
        speed: float = 1.0,
    ) -> dict[str, Any]:
        """Synthesize offline speech WAV (base64) or return browser WebSpeech offline metadata."""
        bcp47 = LANG_BCP47.get(language_code, "en-US")
        speed = max(0.5, min(1.4, float(speed)))

        # Prefer the provisioned local Piper voice; Kokoro remains the fallback for Japanese.
        if self.is_piper_voice_ready(bcp47):
            wav_b64 = self._synthesize_piper_voice(text, bcp47, speed)
            if wav_b64:
                return {
                    "engine": "piper-neural-onnx",
                    "bcp47": bcp47,
                    "speed": speed,
                    "audio_base64": wav_b64,
                    "mime_type": "audio/wav",
                }

        # Try Kokoro-ONNX if installed & model weights present
        if self.is_neural_ready():
            try:
                from kokoro_onnx import Kokoro  # type: ignore
                import io
                import wave
                import numpy as np

                voice_map = {
                    "es-MX": "ef_dora",
                    "es-ES": "em_alex",
                    "ja-JP": "jf_alpha",
                    "zh-CN": "zf_xiaobei",
                    "zh-TW": "zf_xiaobei",
                    "fr-FR": "ff_siwis",
                    "fr-CA": "ff_siwis",
                    "en-US": "af_heart",
                }
                lang_map = {
                    "es-MX": "es",
                    "es-ES": "es",
                    "ja-JP": "ja",
                    "zh-CN": "cmn",
                    "zh-TW": "cmn",
                    "fr-FR": "fr-fr",
                    "fr-CA": "fr-fr",
                    "en-US": "en-us",
                }
                kokoro = Kokoro(str(self.kokoro_path), str(self.kokoro_voices))
                samples, sr = kokoro.create(
                    text,
                    voice=voice_map.get(bcp47, "af_heart"),
                    speed=speed,
                    lang=lang_map.get(bcp47, "en-us"),
                )
                pcm = (np.clip(samples, -1.0, 1.0) * 32767.0).astype(np.int16)
                buf = io.BytesIO()
                with wave.open(buf, "wb") as wf:
                    wf.setnchannels(1)
                    wf.setsampwidth(2)
                    wf.setframerate(sr)
                    wf.writeframes(pcm.tobytes())
                return {
                    "engine": "kokoro-82m-onnx",
                    "bcp47": bcp47,
                    "speed": speed,
                    "audio_base64": base64.b64encode(buf.getvalue()).decode("ascii"),
                    "mime_type": "audio/wav",
                }
            except Exception as exc:
                raise RuntimeError(f"Kokoro offline TTS failed: {exc}") from exc

        # Offline Windows SAPI WAV synthesis fallback (works 100% offline for installed OS voices)
        if bcp47.startswith("en"):
            wav_b64 = self._synthesize_windows_sapi(text, bcp47, speed)
            if wav_b64:
                return {
                    "engine": "windows-sapi-offline",
                    "bcp47": bcp47,
                    "speed": speed,
                    "audio_base64": wav_b64,
                    "mime_type": "audio/wav",
                }

        # Metadata lets the UI use locally installed browser voices when available.
        return {
            "engine": "browser-webspeech-offline",
            "bcp47": bcp47,
            "speed": speed,
            "audio_base64": None,
            "mime_type": None,
            "text": text,
            "offline_voice_required": True,
        }

    def _synthesize_piper_voice(self, text: str, bcp47: str, speed: float) -> str:
        """Synthesize offline audio with a provisioned Piper voice."""
        voice = self.piper_voice_files[bcp47]
        model_path = self.piper_dir / f"{voice}.onnx"
        config_path = self.piper_dir / f"{voice}.onnx.json"
        out_path: Path | None = None
        try:
            length_scale = round(1.0 / max(0.5, min(1.4, speed)), 2)
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
                out_path = Path(tf.name)
            proc = subprocess.run(
                [
                    str(self.piper_exe),
                    "--model",
                    str(model_path),
                    "--config",
                    str(config_path),
                    "--length_scale",
                    str(length_scale),
                    "--output_file",
                    str(out_path),
                ],
                input=(text.strip() + "\n").encode("utf-8"),
                cwd=str(self.piper_dir),
                capture_output=True,
                timeout=15,
                check=False,
            )
            if proc.returncode != 0:
                detail = (proc.stderr or proc.stdout).decode("utf-8", errors="replace").strip()
                raise RuntimeError(f"Piper voice synthesis failed ({proc.returncode}): {detail[-1000:]}")
            if not out_path.is_file() or out_path.stat().st_size <= 200:
                raise RuntimeError("Piper completed without producing a valid WAV file.")
            return base64.b64encode(out_path.read_bytes()).decode("ascii")
        except subprocess.TimeoutExpired as exc:
            raise RuntimeError("Piper voice synthesis timed out after 15 seconds.") from exc
        except OSError as exc:
            raise RuntimeError(f"Could not launch local Piper: {exc}") from exc
        finally:
            if out_path is not None:
                out_path.unlink(missing_ok=True)

    def _synthesize_windows_sapi(self, text: str, bcp47: str, speed: float) -> str | None:
        try:
            rate = int(round((speed - 1.0) * 8))
            rate = max(-6, min(6, rate))
            safe_text = text.replace("'", "''")
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
                out_path = Path(tf.name)
            ps = (
                "Add-Type -AssemblyName System.Speech; "
                "$s = New-Object System.Speech.Synthesis.SpeechSynthesizer; "
                f"$s.Rate = {rate}; "
                f"$s.SetOutputToWaveFile('{out_path}'); "
                f"$s.Speak('{safe_text}'); "
                "$s.Dispose();"
            )
            subprocess.run(
                ["powershell", "-NoProfile", "-Command", ps],
                capture_output=True,
                timeout=8,
                check=False,
            )
            if out_path.exists() and out_path.stat().st_size > 200:
                data = base64.b64encode(out_path.read_bytes()).decode("ascii")
                out_path.unlink(missing_ok=True)
                return data
            out_path.unlink(missing_ok=True)
        except Exception:
            return None
        return None


tts_engine = OfflineTTSEngine()
