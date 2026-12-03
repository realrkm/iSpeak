"""FastAPI local inference & curriculum server for iSpeak (100% offline runtime)."""
from __future__ import annotations

import base64
import uuid
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

from app.ai.gemma_moe import gemma_moe
from app.ai.model_manager import model_manager
from app.ai.prosody_scorer import score_pronunciation
from app.ai.tts_engine import tts_engine
from app.config import CEFR_LEVELS, CLIPS_DIR, ROOT_DIR, SUPPORTED_LANGUAGES
from app.curriculum.registry import (
    PLACEMENT_QUESTIONS,
    evaluate_placement,
    get_curriculum_overview,
    get_lesson_by_id,
    get_units_for_language,
)
from app.db.database import Database

app = FastAPI(title="iSpeak Local Offline AI Engine", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://localhost:3000",
        "https://127.0.0.1:3000",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

db = Database()


# ===================== Pydantic Schemas =====================
class CreateProfileRequest(BaseModel):
    display_name: str = Field(..., min_length=1, max_length=40)
    avatar_color: str = "#6366f1"
    daily_xp_goal: int = Field(100, ge=20, le=500)


class UpdateProfileRequest(BaseModel):
    display_name: str | None = Field(None, min_length=1, max_length=40)
    avatar_color: str | None = None
    daily_xp_goal: int | None = Field(None, ge=20, le=500)


class UpdateLanguageStateRequest(BaseModel):
    dialect_variant: str | None = None
    selected_cefr_level: str | None = None
    scaffolding_mode: str | None = None


class CompleteLessonRequest(BaseModel):
    profile_id: str
    lesson_id: str
    overall_score: float = Field(..., ge=0.0, le=100.0)
    pronunciation_score: float = Field(..., ge=0.0, le=100.0)
    duration_seconds: int = Field(90, ge=5)
    summary: dict[str, Any] = Field(default_factory=dict)
    weak_cards: list[dict[str, str]] = Field(default_factory=list)


class PronunciationEvalRequest(BaseModel):
    language_code: str
    expected_text: str
    spoken_text: str
    audio_wav_base64: str | None = None
    expected_contour: list[float] | None = None
    save_clip: bool = False


class TutorTurnRequest(BaseModel):
    profile_id: str
    session_id: str | None = None
    lesson_id: str | None = None
    language_code: str
    dialect_variant: str
    cefr_level: str
    scenario: dict[str, Any]
    history: list[dict[str, Any]] = Field(default_factory=list)
    user_text: str
    expected_hint: str | None = None
    audio_wav_base64: str | None = None
    coach_mode: str = "flow"  # flow | strict
    save_clip: bool = True


class TTSRequest(BaseModel):
    text: str
    language_code: str = "es"
    speed: float = 1.0


class FSRSReviewRequest(BaseModel):
    rating: int = Field(..., ge=1, le=4)


class PlacementSubmitRequest(BaseModel):
    profile_id: str
    language_code: str
    answers: list[int]
    spoken_score: float = 0.0


# ===================== Health & Models =====================
@app.get("/api/health")
def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "offline_only": True,
        "languages": list(SUPPORTED_LANGUAGES.keys()),
        "cefr_levels": CEFR_LEVELS,
        "models": model_manager.list_models(),
    }


@app.get("/api/models")
def get_models() -> dict[str, Any]:
    return model_manager.list_models()


@app.post("/api/models/{model_id}/download")
def download_model(model_id: str) -> dict[str, Any]:
    try:
        return model_manager.start_download(model_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


# ===================== Profiles =====================
@app.get("/api/profiles")
def list_profiles() -> list[dict[str, Any]]:
    return db.list_profiles()


@app.post("/api/profiles")
def create_profile(req: CreateProfileRequest) -> dict[str, Any]:
    return db.create_profile(req.display_name, req.avatar_color, req.daily_xp_goal)


@app.patch("/api/profiles/{profile_id}")
def update_profile(profile_id: str, req: UpdateProfileRequest) -> dict[str, Any]:
    try:
        return db.update_profile(
            profile_id,
            display_name=req.display_name,
            avatar_color=req.avatar_color,
            daily_xp_goal=req.daily_xp_goal,
        )
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@app.delete("/api/profiles/{profile_id}")
def delete_profile(profile_id: str) -> dict[str, bool]:
    try:
        db.delete_profile(profile_id)
        return {"deleted": True}
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@app.patch("/api/profiles/{profile_id}/languages/{language_code}")
def update_lang_state(
    profile_id: str, language_code: str, req: UpdateLanguageStateRequest
) -> dict[str, Any]:
    if language_code not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=400, detail="Unsupported language")
    try:
        return db.update_language_state(
            profile_id=profile_id,
            language_code=language_code,
            dialect_variant=req.dialect_variant,
            selected_cefr_level=req.selected_cefr_level,
            scaffolding_mode=req.scaffolding_mode,
        )
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


# ===================== Curriculum & Placement =====================
@app.get("/api/curriculum/overview")
def curriculum_overview(profile_id: str = Query(...), language_code: str = Query("es")) -> dict[str, Any]:
    mastery = db.get_lesson_mastery_map(profile_id, language_code)
    overview = get_curriculum_overview(mastery)
    return {
        "languages": overview,
        "mastery_map": mastery,
    }


@app.get("/api/curriculum/{language_code}")
def get_language_curriculum(
    language_code: str,
    profile_id: str = Query(...),
    cefr_level: str | None = Query(None),
    dialect_variant: str | None = Query(None),
) -> dict[str, Any]:
    if language_code not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=404, detail="Language not found")
    units = get_units_for_language(language_code, cefr_level, dialect_variant)
    mastery = db.get_lesson_mastery_map(profile_id, language_code)
    # Annotate each lesson with completion checkmark & crown tier
    for unit in units:
        done_count = 0
        for lesson in unit["lessons"]:
            m = mastery.get(lesson["id"])
            lesson["completed"] = m is not None
            lesson["mastery_crowns"] = m["mastery_crowns"] if m else 0
            lesson["best_score"] = m["best_score"] if m else None
            lesson["best_pronunciation"] = m["best_pronunciation"] if m else None
            lesson["attempts"] = m["attempts"] if m else 0
            lesson["last_completed_at"] = m["last_completed_at"] if m else None
            if m:
                done_count += 1
        unit["completed_lessons"] = done_count
        unit["total_lessons"] = len(unit["lessons"])
    return {"language": SUPPORTED_LANGUAGES[language_code], "units": units}


@app.get("/api/lessons/{lesson_id}")
def get_lesson(lesson_id: str, dialect_variant: str | None = Query(None)) -> dict[str, Any]:
    res = get_lesson_by_id(lesson_id, dialect_variant)
    if not res:
        raise HTTPException(status_code=404, detail="Lesson not found")
    unit, lesson = res
    return {"unit": {k: v for k, v in unit.items() if k != "lessons"}, "lesson": lesson}


@app.post("/api/lessons/complete")
def complete_lesson(req: CompleteLessonRequest) -> dict[str, Any]:
    res = get_lesson_by_id(req.lesson_id)
    if not res:
        raise HTTPException(status_code=404, detail="Lesson not found")
    unit, lesson = res
    completion = db.record_lesson_completion(
        profile_id=req.profile_id,
        lesson_id=lesson["id"],
        unit_id=unit["id"],
        language_code=unit["language_code"],
        cefr_level=unit["cefr_level"],
        stage_type=lesson["stage_type"],
        overall_score=req.overall_score,
        pronunciation_score=req.pronunciation_score,
        duration_seconds=req.duration_seconds,
        summary=req.summary,
    )
    # Seed FSRS cards from lesson vocabulary & any weak items
    for item in lesson.get("items", []):
        if item.get("target") and item.get("english"):
            db.upsert_fsrs_card(
                profile_id=req.profile_id,
                language_code=unit["language_code"],
                cefr_level=unit["cefr_level"],
                card_type="phoneme_tone" if lesson["stage_type"] == "phonetics_lab" else "vocab",
                front_prompt=item["english"],
                target_script=item["target"],
                phonetic_ruby=item.get("phonetic", ""),
                english_translation=item["english"],
                notes=item.get("tip", lesson.get("grammar_note", "")),
            )
    for wc in req.weak_cards:
        db.upsert_fsrs_card(
            profile_id=req.profile_id,
            language_code=unit["language_code"],
            cefr_level=unit["cefr_level"],
            card_type="phoneme_tone",
            front_prompt=wc.get("english", "Pronunciation Practice"),
            target_script=wc.get("target", ""),
            phonetic_ruby=wc.get("phonetic", ""),
            english_translation=wc.get("english", ""),
            notes=wc.get("notes", "Flagged during speaking practice"),
        )
    return {
        "completion": completion,
        "profile": db.get_profile(req.profile_id),
    }


@app.get("/api/placement/{language_code}")
def get_placement(language_code: str) -> dict[str, Any]:
    if language_code not in PLACEMENT_QUESTIONS:
        raise HTTPException(status_code=404, detail="Language not found")
    return {
        "language_code": language_code,
        "questions": PLACEMENT_QUESTIONS[language_code],
    }


@app.post("/api/placement/submit")
def submit_placement(req: PlacementSubmitRequest) -> dict[str, Any]:
    result = evaluate_placement(req.language_code, req.answers, req.spoken_score)
    db.update_language_state(
        profile_id=req.profile_id,
        language_code=req.language_code,
        selected_cefr_level=result["recommended_level"],
    )
    return {"result": result, "profile": db.get_profile(req.profile_id)}


# ===================== Speech, Prosody & MoE Voice Tutor =====================
def _save_wav_clip(wav_bytes: bytes | None) -> str | None:
    if not wav_bytes or len(wav_bytes) < 100:
        return None
    filename = f"clip_{uuid.uuid4().hex[:12]}.wav"
    path = CLIPS_DIR / filename
    path.write_bytes(wav_bytes)
    return filename


@app.post("/api/speech/evaluate")
def evaluate_speech(req: PronunciationEvalRequest) -> dict[str, Any]:
    wav_bytes = base64.b64decode(req.audio_wav_base64) if req.audio_wav_base64 else None
    report = score_pronunciation(
        expected_text=req.expected_text,
        spoken_text=req.spoken_text,
        language_code=req.language_code,
        wav_bytes=wav_bytes,
        expected_contour=req.expected_contour,
    )
    clip_name = _save_wav_clip(wav_bytes) if req.save_clip else None
    report["audio_clip_name"] = clip_name
    return report


@app.post("/api/speech/tts")
def synthesize_speech(req: TTSRequest) -> dict[str, Any]:
    return tts_engine.synthesize(req.text, req.language_code, req.speed)


@app.post("/api/tutor/turn")
def tutor_turn(req: TutorTurnRequest) -> dict[str, Any]:
    wav_bytes = base64.b64decode(req.audio_wav_base64) if req.audio_wav_base64 else None
    clip_name = _save_wav_clip(wav_bytes) if req.save_clip else None

    session_id = req.session_id or db.create_conversation_session(
        profile_id=req.profile_id,
        language_code=req.language_code,
        cefr_level=req.cefr_level,
        scenario_title=req.scenario.get("persona", "Live Voice Session"),
        lesson_id=req.lesson_id,
        coach_mode=req.coach_mode,
    )

    pron_report = score_pronunciation(
        expected_text=req.expected_hint or req.user_text,
        spoken_text=req.user_text,
        language_code=req.language_code,
        wav_bytes=wav_bytes,
    )

    db.add_conversation_turn(
        session_id=session_id,
        speaker="user",
        target_text=req.user_text,
        pronunciation_score=pron_report["overall_score"],
        pitch_contour={
            "user": pron_report["user_contour"],
            "reference": pron_report["reference_contour"],
        },
        audio_clip_path=clip_name,
        expert_feedback={"tokens": pron_report["tokens"], "tip": pron_report["coaching_tip"]},
    )

    tutor_reply = gemma_moe.generate_tutor_turn(
        language_code=req.language_code,
        dialect_variant=req.dialect_variant,
        cefr_level=req.cefr_level,
        scenario=req.scenario,
        history=req.history,
        user_text=req.user_text,
        pronunciation_report=pron_report,
        coach_mode=req.coach_mode,
    )

    db.add_conversation_turn(
        session_id=session_id,
        speaker="tutor",
        target_text=tutor_reply["target_text"],
        phonetic_ruby=tutor_reply["phonetic_ruby"],
        english_translation=tutor_reply["english_translation"],
        expert_feedback=tutor_reply["expert_notes"],
    )

    tts_payload = tts_engine.synthesize(
        tutor_reply["target_text"],
        language_code=req.dialect_variant or req.language_code,
        speed=1.0,
    )

    return {
        "session_id": session_id,
        "user_clip_name": clip_name,
        "pronunciation": pron_report,
        "tutor": tutor_reply,
        "tts": tts_payload,
    }


@app.get("/api/clips/{clip_name}")
def get_clip(clip_name: str) -> FileResponse:
    safe_name = Path(clip_name).name
    path = CLIPS_DIR / safe_name
    if not path.exists():
        raise HTTPException(status_code=404, detail="Clip not found")
    return FileResponse(str(path), media_type="audio/wav", filename=safe_name)


# ===================== Ledger, FSRS & Backups =====================
@app.get("/api/ledger/{profile_id}")
def get_ledger(
    profile_id: str,
    language_code: str | None = Query(None),
    cefr_level: str | None = Query(None),
) -> dict[str, Any]:
    return {
        "completions": db.get_completion_ledger(profile_id, language_code, cefr_level),
        "conversations": db.list_conversation_sessions(profile_id, language_code),
        "clips_storage": db.get_clips_storage_stats(),
    }


@app.delete("/api/clips")
def clear_clips() -> dict[str, Any]:
    return db.clear_saved_clips()


@app.get("/api/fsrs/{profile_id}")
def get_due_cards(profile_id: str, language_code: str | None = Query(None)) -> list[dict[str, Any]]:
    return db.list_due_fsrs_cards(profile_id, language_code)


@app.post("/api/fsrs/{card_id}/review")
def review_card(card_id: str, req: FSRSReviewRequest) -> dict[str, Any]:
    try:
        return db.review_fsrs_card(card_id, req.rating)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))


@app.get("/api/backup/export")
def export_backup() -> FileResponse:
    zip_path = db.create_backup_zip()
    return FileResponse(
        str(zip_path),
        media_type="application/zip",
        filename=zip_path.name,
    )


@app.get("/api/cert/ca")
def download_root_ca() -> FileResponse:
    """Serve the public Local Root CA certificate (never the private key) for trusting HTTPS on PC/Android."""
    ca_path = ROOT_DIR / "certs" / "ispeak-root-ca.crt"
    if not ca_path.exists():
        raise HTTPException(status_code=404, detail="Root CA not generated yet. Run scripts/generate_certs.py")
    return FileResponse(
        str(ca_path),
        media_type="application/x-x509-ca-cert",
        filename="ispeak-root-ca.crt",
    )
