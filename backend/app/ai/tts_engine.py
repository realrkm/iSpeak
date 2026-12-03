"""Offline Neural & System TTS Engine (Kokoro-82M ONNX + Windows Offline SAPI fallback)."""
from __future__ import annotations

import base64
import subprocess
import tempfile
from pathlib import Path
from typing import Any

from app.config import MODELS_DIR

LANG_BCP47 = {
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
    "en": "en-US",
}


class OfflineTTSEngine:
    def __init__(self) -> None:
        self.kokoro_path = MODELS_DIR / "kokoro-v1.0.onnx"
        self.kokoro_voices = MODELS_DIR / "voices-v1.0.bin"
        self.piper_dir = MODELS_DIR / "piper"
        self.piper_exe = self.piper_dir / "piper.exe"
        self.piper_sw_model = self.piper_dir / "sw_CD-lanfrica-medium.onnx"
        self.piper_sw_config = self.piper_dir / "sw_CD-lanfrica-medium.onnx.json"

    def is_neural_ready(self) -> bool:
        return self.kokoro_path.exists() and self.kokoro_voices.exists()

    def is_swahili_piper_ready(self) -> bool:
        return (
            self.piper_exe.exists()
            and self.piper_sw_model.exists()
            and self.piper_sw_config.exists()
        )

    def synthesize(
        self,
        text: str,
        language_code: str = "es",
        speed: float = 1.0,
    ) -> dict[str, Any]:
        """Synthesize offline speech WAV (base64) or return browser WebSpeech offline metadata."""
        bcp47 = LANG_BCP47.get(language_code, "en-US")
        speed = max(0.5, min(1.4, float(speed)))

        # Priority 1 for Kiswahili: Local Piper Neural ONNX TTS (sw_CD-lanfrica-medium)
        if bcp47.startswith("sw") and self.is_swahili_piper_ready():
            wav_b64 = self._synthesize_piper_swahili(text, speed)
            if wav_b64:
                return {
                    "engine": "piper-swahili-onnx",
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
                    "en-US": "af_heart",
                }
                lang_map = {
                    "es-MX": "es",
                    "es-ES": "es",
                    "ja-JP": "ja",
                    "zh-CN": "cmn",
                    "zh-TW": "cmn",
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
            except Exception:
                pass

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

        # Browser-native offline SpeechSynthesis fallback (supports es, ja, zh on Windows/Edge/Chrome)
        return {
            "engine": "browser-webspeech-offline",
            "bcp47": bcp47,
            "speed": speed,
            "audio_base64": None,
            "mime_type": None,
            "text": text,
        }

    def _synthesize_piper_swahili(self, text: str, speed: float) -> str | None:
        """Synthesize native Kiswahili WAV offline via local Piper neural ONNX binary."""
        try:
            length_scale = round(1.0 / max(0.5, min(1.4, speed)), 2)
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
                out_path = Path(tf.name)
            proc = subprocess.run(
                [
                    str(self.piper_exe),
                    "--model",
                    str(self.piper_sw_model),
                    "--config",
                    str(self.piper_sw_config),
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
            if proc.returncode == 0 and out_path.exists() and out_path.stat().st_size > 200:
                data = base64.b64encode(out_path.read_bytes()).decode("ascii")
                out_path.unlink(missing_ok=True)
                return data
            out_path.unlink(missing_ok=True)
        except Exception:
            return None
        return None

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
