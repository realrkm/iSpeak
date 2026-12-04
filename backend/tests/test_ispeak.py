"""Automated test suite for iSpeak backend: curriculum, F0 prosody, FSRS, DB, and API."""
from __future__ import annotations

import base64
import io
import math
import sqlite3
import wave
from pathlib import Path

import numpy as np
from fastapi.testclient import TestClient

from app.ai.prosody_scorer import extract_f0_contour_from_wav, score_pronunciation
from app.config import CEFR_LEVELS, SUPPORTED_LANGUAGES
from app.curriculum.registry import build_assessment, get_lexicon_bank, get_units_for_language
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
    assert set(SUPPORTED_LANGUAGES.keys()) == {"en", "es", "ja", "zh", "sw", "fr"}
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
                vocab = next(
                    lesson for lesson in u["lessons"]
                    if lesson["stage_type"] == "vocab_builder"
                )
                assert 8 <= len(vocab["items"]) <= 15, f"Thin vocabulary in {u['id']}"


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


def test_lexicon_bank_has_curated_entries_for_every_track():
    for language_code in SUPPORTED_LANGUAGES:
        bank = get_lexicon_bank(language_code)
        assert set(bank) == set(CEFR_LEVELS)
        for level in CEFR_LEVELS:
            assert bank[level], f"Expected lexicon entries for {language_code} {level}"
            assert all(
                entry["text"].strip() and entry["meaning"].strip()
                for entry in bank[level]
            )


def test_mock_assessments_cover_five_skills_for_every_track():
    required_skills = {"listening", "grammar", "reading", "vocabulary"}
    for language_code in SUPPORTED_LANGUAGES:
        for level in CEFR_LEVELS:
            assessment = build_assessment(language_code, level)
            assert required_skills.issubset(
                {question["skill"] for question in assessment["questions"]}
            ), f"Missing written skill in {language_code} {level}"
            assert assessment["speaking_prompts"], f"Missing speaking in {language_code} {level}"
            assert all(
                0 <= question["correct_index"] < len(question["options"])
                for question in assessment["questions"]
            )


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


def test_personal_lexicon_counts_reviewed_vocabulary(tmp_path: Path, monkeypatch):
    monkeypatch.setattr("app.main.db", Database(tmp_path / "lexicon.db"))
    client = TestClient(app)
    profile = client.post(
        "/api/profiles",
        json={"display_name": "Lexicon test", "avatar_color": "#4338CA"},
    ).json()
    profile_id = profile["id"]

    before = client.get(
        f"/api/lexicon/{profile_id}", params={"language_code": "es"}
    )
    assert before.status_code == 200
    a1_before = next(
        level for level in before.json()["levels"] if level["cefr_level"] == "A1"
    )
    assert a1_before["bank_entries"] > 0
    assert a1_before["reviewed_entries"] == 0
    assert a1_before["mastered_entries"] == 0

    completion = client.post(
        "/api/lessons/complete",
        json={
            "profile_id": profile_id,
            "lesson_id": "es-a1-u1-l1",
            "overall_score": 90,
            "pronunciation_score": 90,
            "duration_seconds": 60,
        },
    )
    assert completion.status_code == 200

    bank_texts = {
        entry["text"] for entry in get_lexicon_bank("es")["A1"]
    }
    due_cards = client.get(f"/api/fsrs/{profile_id}", params={"language_code": "es"}).json()
    vocab_card = next(
        card
        for card in due_cards
        if card["card_type"] == "vocab" and card["target_script"] in bank_texts
    )
    review = client.post(f"/api/fsrs/{vocab_card['id']}/review", json={"rating": 3})
    assert review.status_code == 200

    after = client.get(
        f"/api/lexicon/{profile_id}", params={"language_code": "es"}
    ).json()
    a1_after = next(
        level for level in after["levels"] if level["cefr_level"] == "A1"
    )
    assert a1_after["reviewed_entries"] > 0
    assert a1_after["mastered_entries"] <= a1_after["reviewed_entries"]


def test_exam_api_scores_skills_and_persists_passing_badge(tmp_path: Path, monkeypatch):
    monkeypatch.setattr("app.main.db", Database(tmp_path / "exam.db"))
    client = TestClient(app)
    profile = client.post(
        "/api/profiles",
        json={"display_name": "Exam test", "avatar_color": "#4338CA"},
    ).json()
    profile_id = profile["id"]

    response = client.get(
        f"/api/exams/es",
        params={"profile_id": profile_id, "cefr_level": "A1"},
    )
    assert response.status_code == 200
    assert response.json()["timed_minutes"] == 45
    assert all("correct_index" not in question for question in response.json()["questions"])

    exam = build_assessment("es", "A1")
    payload = {
        "profile_id": profile_id,
        "language_code": "es",
        "cefr_level": "A1",
        "answers": {
            question["id"]: question["correct_index"]
            for question in exam["questions"]
        },
        "spoken_answers": [
            prompt["expected_target"] for prompt in exam["speaking_prompts"]
        ],
    }
    submitted = client.post("/api/exams/submit", json=payload)
    assert submitted.status_code == 200
    result = submitted.json()
    assert result["passed"] is True
    assert result["attempt"]["exam_badge"] == "DELE A1"
    assert set(result["skill_scores"]) == {
        "listening",
        "speaking",
        "vocabulary",
        "grammar",
        "reading",
    }
    assert all(score == 100 for score in result["skill_scores"].values())

    history = client.get(
        "/api/exams/es",
        params={"profile_id": profile_id, "cefr_level": "A1"},
    ).json()["attempts"]
    assert history[0]["passed"] is True


def test_placement_includes_listening_and_spoken_check():
    client = TestClient(app)
    placement = client.get("/api/placement/ja")
    assert placement.status_code == 200
    body = placement.json()
    assert any(question.get("audio_text") for question in body["questions"])
    assert body["speaking_prompt"]["expected_target"]


def test_kiswahili_offline_neural_tts():
    client = TestClient(app)
    resp = client.post(
        "/api/speech/tts",
        json={"text": "Habari za asubuhi! Karibu sana.", "language_code": "sw-KE", "speed": 1.0},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["bcp47"] == "sw-KE"
    if data["engine"] == "piper-neural-onnx":
        raw_wav = base64.b64decode(data["audio_base64"])
        assert raw_wav[:4] == b"RIFF"
        assert len(raw_wav) > 5000


def test_reset_language_progress_isolated_to_one_language(tmp_path: Path, monkeypatch):
    test_db = Database(tmp_path / "reset-progress.db")
    monkeypatch.setattr("app.main.db", test_db)

    profile = test_db.create_profile("Reset learner")
    profile_id = profile["id"]

    test_db.record_lesson_completion(
        profile_id=profile_id,
        lesson_id="es-a1-u1-l1",
        unit_id="es-a1-u1",
        language_code="es",
        cefr_level="A1",
        stage_type="vocab_builder",
        overall_score=90,
        pronunciation_score=88,
    )
    test_db.record_lesson_completion(
        profile_id=profile_id,
        lesson_id="ja-a1-u1-l1",
        unit_id="ja-a1-u1",
        language_code="ja",
        cefr_level="A1",
        stage_type="vocab_builder",
        overall_score=92,
        pronunciation_score=90,
    )
    test_db.record_mistake(
        profile_id=profile_id,
        language_code="es",
        cefr_level="A1",
        lesson_id="es-a1-u1-l1",
        prompt="Choose the greeting",
        target="Buenos días",
        phonetic="",
        english="Good morning",
        notes="Practice again",
    )
    test_db.update_language_state(
        profile_id=profile_id,
        language_code="es",
        selected_cefr_level="B1",
    )

    response = TestClient(app).post(
        f"/api/profiles/{profile_id}/languages/es/reset"
    )

    assert response.status_code == 200
    updated = response.json()
    assert updated["languages"]["es"]["selected_cefr_level"] == "A1"
    assert updated["languages"]["es"]["total_xp"] == 0
    assert updated["languages"]["ja"]["selected_cefr_level"] == "A1"
    assert test_db.get_lesson_mastery_map(profile_id, "es") == {}
    assert test_db.get_lesson_mastery_map(profile_id, "ja")
    assert test_db.list_mistakes(profile_id, "es") == []


def test_mistake_inbox_records_and_resolves_lesson_mistakes(tmp_path: Path, monkeypatch):
    monkeypatch.setattr("app.main.db", Database(tmp_path / "mistakes.db"))
    client = TestClient(app)
    profile = client.post(
        "/api/profiles",
        json={"display_name": "Mistake test", "avatar_color": "#4338CA"},
    ).json()
    profile_id = profile["id"]

    completed = client.post(
        "/api/lessons/complete",
        json={
            "profile_id": profile_id,
            "lesson_id": "es-a1-u1-l1",
            "overall_score": 65,
            "pronunciation_score": 60,
            "duration_seconds": 60,
            "mistakes": [{
                "prompt": "Choose the right greeting",
                "target": "Buenos días",
                "phonetic": "bweh-nos DEE-as",
                "english": "Good morning",
                "notes": "Review the morning greeting",
            }],
        },
    )
    assert completed.status_code == 200
    inbox = client.get(
        f"/api/mistakes/{profile_id}", params={"language_code": "es"}
    )
    assert inbox.status_code == 200
    assert len(inbox.json()) == 1
    mistake_id = inbox.json()[0]["id"]

    resolved = client.post(f"/api/mistakes/{profile_id}/{mistake_id}/resolve")
    assert resolved.status_code == 200
    assert client.get(
        f"/api/mistakes/{profile_id}", params={"language_code": "es"}
    ).json() == []
    assert len(client.get(
        f"/api/mistakes/{profile_id}",
        params={"language_code": "es", "status": "resolved"},
    ).json()) == 1


def test_backup_import_replaces_database_and_restores_clips(tmp_path: Path, monkeypatch):
    backup_dir = tmp_path / "backups"
    clip_dir = tmp_path / "clips"
    monkeypatch.setattr("app.db.database.BACKUPS_DIR", backup_dir)
    monkeypatch.setattr("app.db.database.CLIPS_DIR", clip_dir)
    monkeypatch.setattr("app.main.BACKUPS_DIR", backup_dir)

    source_path = tmp_path / "source" / "ispeak.db"
    source = Database(source_path)
    source.create_profile("Restored profile")
    target = Database(tmp_path / "target" / "ispeak.db")
    target.create_profile("Replace this profile")
    backup_dir.mkdir(parents=True, exist_ok=True)
    clip_dir.mkdir(parents=True, exist_ok=True)
    (clip_dir / "restored.wav").write_bytes(b"RIFF\x00\x00\x00\x00WAVE")
    archive_path = source.create_backup_zip()

    monkeypatch.setattr("app.main.db", target)
    response = TestClient(app).post(
        "/api/backup/import",
        data={"confirmed": "true"},
        files={"backup_file": (archive_path.name, archive_path.read_bytes(), "application/zip")},
    )
    assert response.status_code == 200
    assert response.json()["restored"] is True
    assert response.json()["clip_count"] == 1
    names = {profile["display_name"] for profile in target.list_profiles()}
    assert "Restored profile" in names
    assert "Replace this profile" not in names
    assert (clip_dir / "restored.wav").read_bytes() == b"RIFF\x00\x00\x00\x00WAVE"


def test_local_account_registration_login_recovery_and_password_change(tmp_path: Path, monkeypatch):
    monkeypatch.setattr("app.main.db", Database(tmp_path / "local-auth.db"))
    client = TestClient(app)
    registration = client.post(
        "/api/auth/register",
        json={
            "display_name": "Offline learner",
            "email": "Learner@Example.com",
            "password": "first-password-123",
        },
    )
    assert registration.status_code == 201
    result = registration.json()
    profile_id = result["profile"]["id"]
    recovery_key = result["recovery_key"]
    assert result["profile"]["email"] == "learner@example.com"
    assert "password_hash" not in result["profile"]
    assert "recovery_key_hash" not in result["profile"]

    duplicate = client.post(
        "/api/auth/register",
        json={
            "display_name": "Duplicate",
            "email": "learner@example.com",
            "password": "another-password-123",
        },
    )
    assert duplicate.status_code == 409
    assert client.post(
        "/api/auth/login",
        json={"email": "learner@example.com", "password": "wrong-password"},
    ).status_code == 401
    assert client.post(
        "/api/auth/login",
        json={"email": "LEARNER@example.com", "password": "first-password-123"},
    ).json()["profile"]["id"] == profile_id

    recovered = client.post(
        "/api/auth/recover",
        json={
            "email": "learner@example.com",
            "recovery_key": recovery_key,
            "new_password": "second-password-456",
        },
    )
    assert recovered.status_code == 200
    rotated_key = recovered.json()["recovery_key"]
    assert rotated_key != recovery_key
    assert client.post(
        "/api/auth/recover",
        json={
            "email": "learner@example.com",
            "recovery_key": recovery_key,
            "new_password": "third-password-789",
        },
    ).status_code == 400
    assert client.post(
        "/api/auth/login",
        json={"email": "learner@example.com", "password": "second-password-456"},
    ).status_code == 200

    changed = client.post(
        "/api/auth/change-password",
        json={
            "profile_id": profile_id,
            "current_password": "second-password-456",
            "new_password": "final-password-789",
        },
    )
    assert changed.status_code == 200
    assert client.post(
        "/api/auth/login",
        json={"email": "learner@example.com", "password": "final-password-789"},
    ).status_code == 200


def test_existing_profile_database_migrates_avatar_without_losing_profile(tmp_path: Path):
    db_path = tmp_path / "legacy-profiles.db"
    with sqlite3.connect(db_path) as connection:
        connection.execute(
            """
            CREATE TABLE profiles (
                id TEXT PRIMARY KEY,
                display_name TEXT NOT NULL,
                avatar_color TEXT NOT NULL DEFAULT '#6366f1',
                daily_xp_goal INTEGER NOT NULL DEFAULT 100,
                current_streak INTEGER NOT NULL DEFAULT 0,
                longest_streak INTEGER NOT NULL DEFAULT 0,
                last_active_date TEXT,
                created_at TEXT NOT NULL
            )
            """
        )
        connection.execute(
            "INSERT INTO profiles (id, display_name, created_at) VALUES (?, ?, ?)",
            ("legacy-profile", "Legacy learner", "2024-01-01T00:00:00+00:00"),
        )

    migrated = Database(db_path)
    profile = migrated.get_profile("legacy-profile")
    assert profile["display_name"] == "Legacy learner"
    assert profile["avatar_data_url"] is None
    assert profile["email"] is None
    assert profile["languages"]["en"]["selected_cefr_level"] == "A1"


def test_profile_avatar_validation_rejects_mismatched_images(tmp_path: Path, monkeypatch):
    monkeypatch.setattr("app.main.db", Database(tmp_path / "avatar.db"))
    client = TestClient(app)
    profile = client.post(
        "/api/profiles",
        json={"display_name": "Photo learner", "avatar_color": "#4338CA"},
    ).json()

    valid_png = "data:image/png;base64," + base64.b64encode(b"\x89PNG\r\n\x1a\n").decode("ascii")
    saved = client.patch(
        f"/api/profiles/{profile['id']}",
        json={"avatar_data_url": valid_png},
    )
    assert saved.status_code == 200
    assert saved.json()["avatar_data_url"] == valid_png

    invalid_png = "data:image/png;base64," + base64.b64encode(b"not an image").decode("ascii")
    rejected = client.patch(
        f"/api/profiles/{profile['id']}",
        json={"avatar_data_url": invalid_png},
    )
    assert rejected.status_code == 400
