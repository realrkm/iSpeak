"""Configuration and hardware-aware settings for iSpeak local engine."""
from __future__ import annotations

import os
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parents[2]
BACKEND_DIR = ROOT_DIR / "backend"
MODELS_DIR = Path(os.environ.get("ISPEAK_MODELS_DIR", ROOT_DIR / "models"))
DATA_DIR = Path(os.environ.get("ISPEAK_DATA_DIR", ROOT_DIR / "data"))
CLIPS_DIR = DATA_DIR / "clips"
BACKUPS_DIR = DATA_DIR / "backups"
DB_PATH = DATA_DIR / "ispeak.db"

for _d in (MODELS_DIR, DATA_DIR, CLIPS_DIR, BACKUPS_DIR):
    _d.mkdir(parents=True, exist_ok=True)

# Hardware-aware tuning for 8 GB RAM / 4-thread Windows CPU
LLAMA_SERVER_HOST = os.environ.get("ISPEAK_LLAMA_HOST", "127.0.0.1")
LLAMA_SERVER_PORT = int(os.environ.get("ISPEAK_LLAMA_PORT", "8081"))
LLAMA_SERVER_URL = f"http://{LLAMA_SERVER_HOST}:{LLAMA_SERVER_PORT}"
CPU_THREADS = int(os.environ.get("ISPEAK_CPU_THREADS", "4"))

SUPPORTED_LANGUAGES = {
    "en": {
        "code": "en",
        "name": "English",
        "native_name": "English",
        "accent": "blue",
        "default_variant": "en-US",
        "variants": [
            {"code": "en-US", "label": "American English"},
            {"code": "en-GB", "label": "British English"},
            {"code": "en-AU", "label": "Australian English"},
        ],
        "exam_map": {
            "A1": "Cambridge A1",
            "A2": "Cambridge A2",
            "B1": "Cambridge B1",
            "B2": "Cambridge B2",
            "C1": "Cambridge C1",
            "C2": "Cambridge C2",
        },
    },
    "es": {
        "code": "es",
        "name": "Spanish",
        "native_name": "Español",
        "accent": "amber",
        "default_variant": "es-419",
        "variants": [
            {"code": "es-419", "label": "Latin American Spanish"},
            {"code": "es-ES", "label": "Castilian (Spain) Spanish"},
        ],
        "exam_map": {
            "A1": "DELE A1",
            "A2": "DELE A2",
            "B1": "DELE B1",
            "B2": "DELE B2",
            "C1": "DELE C1",
            "C2": "DELE C2",
        },
    },
    "ja": {
        "code": "ja",
        "name": "Japanese",
        "native_name": "日本語",
        "accent": "indigo",
        "default_variant": "ja-JP",
        "variants": [
            {"code": "ja-JP", "label": "Standard Tokyo (Polite → Keigo)"},
        ],
        "exam_map": {
            "A1": "JLPT N5",
            "A2": "JLPT N4",
            "B1": "JLPT N3",
            "B2": "JLPT N2",
            "C1": "JLPT N1",
            "C2": "JLPT N1+ Executive",
        },
    },
    "zh": {
        "code": "zh",
        "name": "Mandarin Chinese",
        "native_name": "中文 (普通话)",
        "accent": "emerald",
        "default_variant": "zh-Hans",
        "variants": [
            {"code": "zh-Hans", "label": "Simplified Chinese (简体)"},
            {"code": "zh-Hant", "label": "Traditional Chinese (繁體)"},
        ],
        "exam_map": {
            "A1": "HSK 1–2",
            "A2": "HSK 3",
            "B1": "HSK 4",
            "B2": "HSK 5",
            "C1": "HSK 6",
            "C2": "HSK 7–9",
        },
    },
    "sw": {
        "code": "sw",
        "name": "Kiswahili",
        "native_name": "Kiswahili",
        "accent": "rose",
        "default_variant": "sw-KE",
        "variants": [
            {"code": "sw-KE", "label": "Standard Kenyan (Kiswahili Sanifu)"},
            {"code": "sw-KE-coast", "label": "Coastal & Conversational (Pwani / Nairobi)"},
        ],
        "exam_map": {
            "A1": "CHAKITA A1",
            "A2": "CHAKITA A2",
            "B1": "CHAKITA B1",
            "B2": "CHAKITA B2",
            "C1": "CHAKITA C1",
            "C2": "CHAKITA C2",
        },
    },
    "fr": {
        "code": "fr",
        "name": "French",
        "native_name": "Français",
        "accent": "sky",
        "default_variant": "fr-FR",
        "variants": [
            {"code": "fr-FR", "label": "Metropolitan French (France)"},
            {"code": "fr-CA", "label": "Canadian French (Québécois)"},
        ],
        "exam_map": {
            "A1": "DELF A1",
            "A2": "DELF A2",
            "B1": "DELF B1",
            "B2": "DELF B2",
            "C1": "DALF C1",
            "C2": "DALF C2",
        },
    },
}

CEFR_LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"]

CEFR_META = {
    "A1": {"title": "Beginner", "subtitle": "Foundations, core sounds & everyday survival"},
    "A2": {"title": "Elementary", "subtitle": "Routine conversations, travel & simple storytelling"},
    "B1": {"title": "Intermediate", "subtitle": "Independent communication, opinions & workplace basics"},
    "B2": {"title": "Upper-Intermediate", "subtitle": "Fluency, nuanced debate & professional teamwork"},
    "C1": {"title": "Advanced Professional", "subtitle": "Executive negotiations, formal register & domain fluency"},
    "C2": {"title": "Mastery", "subtitle": "Near-native diplomacy, rhetoric, idioms & rapid discourse"},
}
