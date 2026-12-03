"""Automated test suite for iSpeak backend: curriculum, F0 prosody, FSRS, DB, and API."""
from __future__ import annotations

import base64
import io
import math
import wave
from pathlib import Path

import numpy as np
from fastapi.testclient import TestClient

from app.ai.prosody_scorer import extract_f0_contour_from_wav, score_pronunciation
from app.config import CEFR_LEVELS, SUPPORTED_LANGUAGES
from app.curriculum.registry import get_units_for_language
from app.db.database import Database
from app.main import app
from app.srs.fsrs import schedule_fsrs


def _make_tone_wav(freq_start: float = 160.0, freq_end: float = 280.0, duration: float = 0.6, sr: int = 16000) -> bytes:
    """Synthesize a clean rising-pitch sine wave WAV (like Mandarin Tone 2) for DSP verification."""
    t = np.linspace(0, duration, int(sr * duration), endpoint=False)
    freqs = np.linspace(freq_start, freq_end, len(t))
    phase = 2.0 * math.pi * np.cumsum(freqs) / sr
    signal = (0.5 * np.sin(phase) * 32767.0).astype(np.int16)
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(signal.tobytes())
    return buf.getvalue()


def test_all_30_language_level_tracks_and_deep_units_have_4_stages():
    assert set(SUPPORTED_LANGUAGES.keys()) == {"es", "ja", "zh", "sw", "fr"}
    for lang in SUPPORTED_LANGUAGES:
        for level in CEFR_LEVELS:
            units = get_units_for_language(lang, level)
            min_units = 4 if level == "A1" else 2
            assert len(units) >= min_units, f"Expected >= {min_units} units for {lang} {level}, got {len(units)}"
            for u in units:
                stages = {lesson["stage_type"] for lesson in u["lessons"]}
                assert stages == {
                    "vocab_builder",
                    "phonetics_lab",
                    "guided_speaking",
                    "voice_roleplay",
                }, f"Incomplete stages in {u['id']}: {stages}"


def test_numbers_and_letters_foundation_units_and_quizzes():
    for lang in SUPPORTED_LANGUAGES:
        a1_units = get_units_for_language(lang, "A1")
        # 4 expert-sequenced novice foundation units: u0 (Letters/Numbers), u1 (Greetings), u2 (Core Structure), u3 (Time/Routine)
        assert len(a1_units) >= 4
        ids = [u["id"] for u in a1_units[:4]]
        assert ids == [f"{lang}-a1-u0", f"{lang}-a1-u1", f"{lang}-a1-u2", f"{lang}-a1-u3"]
        for u in a1_units:
            stages = {lesson["stage_type"] for lesson in u["lessons"]}
            assert stages == {"vocab_builder", "phonetics_lab", "guided_speaking", "voice_roleplay"}
        l1 = a1_units[0]["lessons"][0]
        assert len(l1["items"]) >= 4
        assert len(l1.get("quizzes", [])) >= 3


def test_dialect_and_script_variant_switching():
    zh_hans = get_units_for_language("zh", "A1", "zh-Hans")[1]["lessons"][0]["items"][0]["target"]
    zh_hant = get_units_for_language("zh", "A1", "zh-Hant")[1]["lessons"][0]["items"][0]["target"]
    assert "请问" in zh_hans
    assert "請問" in zh_hant

    es_latam = get_units_for_language("es", "A1", "es-419")[1]["lessons"][0]["items"][0]["target"]
    es_spain = get_units_for_language("es", "A1", "es-ES")[1]["lessons"][0]["items"][0]["target"]
    assert es_latam != es_spain

    sw_std = get_units_for_language("sw", "A1", "sw-KE")[1]["lessons"][0]["items"][0]["target"]
    sw_coast = get_units_for_language("sw", "A1", "sw-KE-coast")[1]["lessons"][0]["items"][0]["target"]
    assert sw_std != sw_coast

    fr_fr = get_units_for_language("fr", "A1", "fr-FR")[1]["lessons"][0]["items"][0]["target"]
    fr_ca = get_units_for_language("fr", "A1", "fr-CA")[1]["lessons"][0]["items"][0]["target"]
    assert fr_fr != fr_ca


def test_f0_pitch_extraction_and_pronunciation_scoring():
    wav_bytes = _make_tone_wav(160.0, 290.0)
    f0 = extract_f0_contour_from_wav(wav_bytes)
    assert len(f0["contour"]) == 24
    assert f0["mean_hz"] > 140.0
    # Rising tone should have higher pitch at end than start
    assert f0["contour"][-1] > f0["contour"][0]

    report = score_pronunciation(
        expected_text="你好，请问我要一杯热茶",
        spoken_text="你好，请问我要一杯热茶",
        language_code="zh",
        wav_bytes=wav_bytes,
        expected_contour=[0.2, 0.4, 0.6, 0.85],
    )
    assert report["lexical_score"] == 100.0
    assert report["overall_score"] >= 85.0
    assert len(report["user_contour"]) == 24


def test_fsrs_scheduling_progression():
    first = schedule_fsrs(stability=0.0, difficulty=5.0, reps=0, rating=3)
    assert first.stability > 0
    assert first.interval_days >= 0.5

    second = schedule_fsrs(
        stability=first.stability, difficulty=first.difficulty, reps=1, rating=3, elapsed_days=1.0
    )
    assert second.stability > first.stability

    lapse = schedule_fsrs(
        stability=second.stability, difficulty=second.difficulty, reps=2, rating=1, elapsed_days=2.0
    )
    assert lapse.interval_days < 0.05  # ~10 min immediate review on Again


def test_api_end_to_end_profile_lesson_tutor_and_backup(tmp_path: Path):
    client = TestClient(app)

    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.json()["offline_only"] is True

    profiles = client.get("/api/profiles").json()
    assert len(profiles) >= 1
    pid = profiles[0]["id"]

    # Complete a lesson and verify earmarking + FSRS seeding
    comp = client.post(
        "/api/lessons/complete",
        json={
            "profile_id": pid,
            "lesson_id": "es-a1-u1-l1",
            "overall_score": 95.0,
            "pronunciation_score": 93.0,
            "duration_seconds": 75,
        },
    )
    assert comp.status_code == 200
    assert comp.json()["completion"]["mastery_crowns"] == 3

    units = client.get(f"/api/curriculum/es?profile_id={pid}&cefr_level=A1").json()["units"]
    u1 = next(u for u in units if u["id"] == "es-a1-u1")
    assert u1["lessons"][0]["completed"] is True
    assert u1["lessons"][0]["mastery_crowns"] == 3

    # Test Live Tutor turn with real WAV audio clip
    wav_b64 = base64.b64encode(_make_tone_wav()).decode("ascii")
    turn = client.post(
        "/api/tutor/turn",
        json={
            "profile_id": pid,
            "lesson_id": "ja-c1-u1-l4",
            "language_code": "ja",
            "dialect_variant": "ja-JP",
            "cefr_level": "C1",
            "scenario": {
                "persona": "Watanabe-senmu",
                "objectives": ["Open with Kenjōgo"],
            },
            "history": [],
            "user_text": "本日はお時間をいただきありがとうございます。",
            "audio_wav_base64": wav_b64,
            "coach_mode": "flow",
            "save_clip": True,
        },
    )
    assert turn.status_code == 200
    body = turn.json()
    assert body["tutor"]["target_text"]
    assert body["tutor"]["english_translation"]
    assert body["user_clip_name"]

    # Test ZIP backup export
    backup = client.get("/api/backup/export")
    assert backup.status_code == 200
    assert len(backup.content) > 100


def test_kiswahili_offline_neural_tts():
    client = TestClient(app)
    resp = client.post(
        "/api/speech/tts",
        json={"text": "Habari za asubuhi! Karibu sana.", "language_code": "sw-KE", "speed": 1.0},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["bcp47"] == "sw-KE"
    if data["engine"] == "piper-swahili-onnx":
        raw_wav = base64.b64decode(data["audio_base64"])
        assert raw_wav[:4] == b"RIFF"
        assert len(raw_wav) > 5000
