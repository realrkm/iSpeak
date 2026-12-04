"""FastAPI local inference & curriculum server for iSpeak (100% offline runtime)."""
from __future__ import annotations

import base64
import re
import sqlite3
import tempfile
import uuid
from pathlib import Path
from typing import Any

from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field, field_validator

from app.ai.asr_engine import offline_asr
from app.ai.gemma_moe import gemma_moe
from app.ai.model_manager import model_manager
from app.ai.prosody_scorer import score_pronunciation
from app.ai.tts_engine import tts_engine
from app.config import BACKUPS_DIR, CEFR_LEVELS, CLIPS_DIR, ROOT_DIR, SUPPORTED_LANGUAGES
from app.curriculum.registry import (
    PLACEMENT_QUESTIONS,
    build_assessment,
    evaluate_placement,
    get_curriculum_overview,
    get_lexicon_bank,
    get_lesson_by_id,
    normalize_lexicon_entry,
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


def _validate_email(value: str) -> str:
    email = value.strip().casefold()
    if len(email) > 254 or not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise ValueError("Enter a valid email address.")
    return email


class LocalAccountRegisterRequest(BaseModel):
    display_name: str = Field(..., min_length=1, max_length=40)
    email: str = Field(..., min_length=5, max_length=254)
    password: str = Field(..., min_length=10, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return _validate_email(value)


class LocalAccountLoginRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=254)
    password: str = Field(..., min_length=1, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return _validate_email(value)


class LocalAccountRecoveryRequest(BaseModel):
    email: str = Field(..., min_length=5, max_length=254)
    recovery_key: str = Field(..., min_length=10, max_length=100)
    new_password: str = Field(..., min_length=10, max_length=128)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return _validate_email(value)


class ChangeLocalPasswordRequest(BaseModel):
    profile_id: str
    current_password: str = Field(..., min_length=1, max_length=128)
    new_password: str = Field(..., min_length=10, max_length=128)


def _validate_avatar_data_url(value: str) -> str:
    if value == "":
        return value
    match = re.fullmatch(
        r"data:image/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)", value
    )
    if not match:
        raise HTTPException(status_code=400, detail="Profile photo must be a PNG, JPEG, or WebP image.")
    try:
        image_bytes = base64.b64decode(match.group(2), validate=True)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail="Profile photo data is invalid.") from exc
    if not image_bytes or len(image_bytes) > 1024 * 1024:
        raise HTTPException(status_code=413, detail="Profile photos must be smaller than 1 MB.")
    signatures = {
        "png": image_bytes.startswith(b"\x89PNG\r\n\x1a\n"),
        "jpeg": image_bytes.startswith(b"\xff\xd8\xff"),
        "webp": image_bytes.startswith(b"RIFF") and image_bytes[8:12] == b"WEBP",
    }
    if not signatures[match.group(1)]:
        raise HTTPException(status_code=400, detail="The selected image does not match its file type.")
    return value


class UpdateProfileRequest(BaseModel):
    display_name: str | None = Field(None, min_length=1, max_length=40)
    avatar_color: str | None = None
    daily_xp_goal: int | None = Field(None, ge=20, le=500)
    avatar_data_url: str | None = Field(None, max_length=1_500_000)


class UpdateLanguageStateRequest(BaseModel):
    dialect_variant: str | None = None
    selected_cefr_level: str | None = None
    scaffolding_mode: str | None = None


class LessonMistakeInput(BaseModel):
    prompt: str = Field("", max_length=500)
    target: str = Field(..., min_length=1, max_length=500)
    phonetic: str = Field("", max_length=300)
    english: str = Field("", max_length=500)
    notes: str = Field("", max_length=1000)


class CompleteLessonRequest(BaseModel):
    profile_id: str
    lesson_id: str
    overall_score: float = Field(..., ge=0.0, le=100.0)
    pronunciation_score: float = Field(..., ge=0.0, le=100.0)
    duration_seconds: int = Field(90, ge=5)
    summary: dict[str, Any] = Field(default_factory=dict)
    weak_cards: list[dict[str, str]] = Field(default_factory=list)
    mistakes: list[LessonMistakeInput] = Field(default_factory=list, max_length=50)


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


class TranscriptionRequest(BaseModel):
    language_code: str
    audio_wav_base64: str = Field(..., min_length=16, max_length=30_000_000)


class FSRSReviewRequest(BaseModel):
    rating: int = Field(..., ge=1, le=4)


class PlacementSubmitRequest(BaseModel):
    profile_id: str
    language_code: str
    answers: list[int]
    spoken_score: float = 0.0


class ExamSubmitRequest(BaseModel):
    profile_id: str
    language_code: str
    cefr_level: str
    unit_id: str | None = None
    answers: dict[str, int]
    spoken_answers: list[str] = Field(default_factory=list, max_length=3)
    spoken_audio_wav_base64: list[str | None] = Field(default_factory=list, max_length=3)


class AdaptiveDrillRequest(BaseModel):
    profile_id: str
    language_code: str
    dialect_variant: str
    cefr_level: str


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
@app.post("/api/auth/register", status_code=201)
def register_local_account(req: LocalAccountRegisterRequest) -> dict[str, Any]:
    try:
        profile, recovery_key = db.register_local_account(
            req.display_name.strip(), req.email, req.password
        )
    except sqlite3.IntegrityError as exc:
        raise HTTPException(status_code=409, detail="An account with this email already exists on this device.") from exc
    return {"profile": profile, "recovery_key": recovery_key}


@app.post("/api/auth/login")
def login_local_account(req: LocalAccountLoginRequest) -> dict[str, Any]:
    profile = db.authenticate_local_account(req.email, req.password)
    if profile is None:
        raise HTTPException(status_code=401, detail="Email or password is incorrect.")
    return {"profile": profile}


@app.post("/api/auth/recover")
def recover_local_account(req: LocalAccountRecoveryRequest) -> dict[str, Any]:
    result = db.recover_local_account(req.email, req.recovery_key, req.new_password)
    if result is None:
        raise HTTPException(status_code=400, detail="Email or recovery key is incorrect.")
    profile, replacement_key = result
    return {"profile": profile, "recovery_key": replacement_key}


@app.post("/api/auth/change-password")
def change_local_password(req: ChangeLocalPasswordRequest) -> dict[str, bool]:
    try:
        db.get_profile(req.profile_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    if not db.change_local_password(req.profile_id, req.current_password, req.new_password):
        raise HTTPException(status_code=401, detail="Current password is incorrect or this is a legacy local profile.")
    return {"changed": True}


@app.get("/api/profiles")
def list_profiles() -> list[dict[str, Any]]:
    return db.list_profiles()


@app.post("/api/profiles")
def create_profile(req: CreateProfileRequest) -> dict[str, Any]:
    return db.create_profile(req.display_name, req.avatar_color, req.daily_xp_goal)


@app.patch("/api/profiles/{profile_id}")
def update_profile(profile_id: str, req: UpdateProfileRequest) -> dict[str, Any]:
    try:
        avatar_data_url = (
            _validate_avatar_data_url(req.avatar_data_url)
            if req.avatar_data_url is not None
            else None
        )
        return db.update_profile(
            profile_id,
            display_name=req.display_name,
            avatar_color=req.avatar_color,
            daily_xp_goal=req.daily_xp_goal,
            avatar_data_url=avatar_data_url,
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


@app.post("/api/profiles/{profile_id}/languages/{language_code}/reset")
def reset_language_progress(profile_id: str, language_code: str) -> dict[str, Any]:
    if language_code not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=400, detail="Unsupported language")
    try:
        return db.reset_language_progress(profile_id, language_code)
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
        for token in item.get("tokens", []):
            text = str(token.get("text", "")).strip()
            meaning = str(token.get("meaning", "")).strip()
            if text and meaning:
                db.upsert_fsrs_card(
                    profile_id=req.profile_id,
                    language_code=unit["language_code"],
                    cefr_level=unit["cefr_level"],
                    card_type="vocab",
                    front_prompt=meaning,
                    target_script=text,
                    phonetic_ruby=token.get("phonetic", ""),
                    english_translation=meaning,
                    notes=lesson.get("grammar_note", ""),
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
    for mistake in req.mistakes:
        target = mistake.target.strip()
        if not target:
            continue
        db.record_mistake(
            profile_id=req.profile_id,
            language_code=unit["language_code"],
            cefr_level=unit["cefr_level"],
            lesson_id=lesson["id"],
            prompt=mistake.prompt.strip() or "Review this question",
            target=target,
            phonetic=mistake.phonetic.strip(),
            english=mistake.english.strip(),
            notes=mistake.notes.strip(),
        )
        db.upsert_fsrs_card(
            profile_id=req.profile_id,
            language_code=unit["language_code"],
            cefr_level=unit["cefr_level"],
            card_type="mistake",
            front_prompt=mistake.english.strip() or "Fix this mistake",
            target_script=target,
            phonetic_ruby=mistake.phonetic.strip(),
            english_translation=mistake.english.strip(),
            notes=mistake.notes.strip() or mistake.prompt.strip(),
        )
    return {
        "completion": completion,
        "profile": db.get_profile(req.profile_id),
    }


@app.get("/api/lexicon/{profile_id}")
def get_personal_lexicon(
    profile_id: str, language_code: str = Query(...)
) -> dict[str, Any]:
    if language_code not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=404, detail="Language not found")
    try:
        db.get_profile(profile_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    reviewed_cards = {
        normalize_lexicon_entry(card["target_script"]): card
        for card in db.list_fsrs_lexicon_cards(profile_id, language_code)
    }
    bank = get_lexicon_bank(language_code)
    mastery_stability_days = 21.0
    levels = []
    for level, entries in bank.items():
        reviewed = 0
        mastered = 0
        for entry in entries:
            card = reviewed_cards.get(normalize_lexicon_entry(entry["text"]))
            if card and card["reps"] > 0:
                reviewed += 1
            if (
                card
                and card["reps"] >= 2
                and card["stability"] >= mastery_stability_days
            ):
                mastered += 1
        levels.append(
            {
                "cefr_level": level,
                "bank_entries": len(entries),
                "reviewed_entries": reviewed,
                "mastered_entries": mastered,
            }
        )
    return {
        "profile_id": profile_id,
        "language_code": language_code,
        "mastery_stability_days": mastery_stability_days,
        "levels": levels,
    }


@app.get("/api/placement/{language_code}")
def get_placement(language_code: str) -> dict[str, Any]:
    if language_code not in PLACEMENT_QUESTIONS:
        raise HTTPException(status_code=404, detail="Language not found")
    listening_question = next(
        (
            question
            for question in build_assessment(language_code, "A1")["questions"]
            if question["skill"] == "listening"
        ),
        None,
    )
    speaking_unit = next(
        (unit for unit in get_units_for_language(language_code, "A1") if unit["lessons"]),
        None,
    )
    speaking_lesson = next(
        (
            lesson
            for lesson in speaking_unit["lessons"]
            if lesson["stage_type"] == "guided_speaking"
            and lesson.get("prompts")
        ),
        None,
    ) if speaking_unit else None
    speaking_prompt = speaking_lesson["prompts"][0] if speaking_lesson else None
    questions = list(PLACEMENT_QUESTIONS[language_code])
    if listening_question:
        questions.append(
            {
                "id": f"{language_code}-pl-listen",
                "level": "A1",
                "prompt": "Listen to the phrase and choose its meaning.",
                "target_sample": listening_question.get("audio_text", ""),
                "audio_text": listening_question.get("audio_text"),
                "options": listening_question["options"],
                "correct_index": listening_question["correct_index"],
            }
        )
    return {
        "language_code": language_code,
        "questions": questions,
        "speaking_prompt": (
            {
                "prompt": speaking_prompt["prompt_target"],
                "translation": speaking_prompt["prompt_english"],
                "expected_target": speaking_prompt["expected_target"],
            }
            if speaking_prompt
            else None
        ),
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


@app.get("/api/exams/{language_code}")
def get_assessment(
    language_code: str,
    profile_id: str = Query(...),
    cefr_level: str = Query(...),
    unit_id: str | None = Query(None),
) -> dict[str, Any]:
    if language_code not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=404, detail="Language not found")
    if cefr_level not in CEFR_LEVELS:
        raise HTTPException(status_code=400, detail="Invalid CEFR level")
    try:
        db.get_profile(profile_id)
        assessment = build_assessment(language_code, cefr_level, unit_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    assessment["questions"] = [
        {key: value for key, value in question.items() if key != "correct_index"}
        for question in assessment["questions"]
    ]
    assessment["attempts"] = db.list_exam_attempts(
        profile_id, language_code, cefr_level
    )
    return assessment


@app.post("/api/exams/submit")
def submit_assessment(req: ExamSubmitRequest) -> dict[str, Any]:
    if req.language_code not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=404, detail="Language not found")
    if req.cefr_level not in CEFR_LEVELS:
        raise HTTPException(status_code=400, detail="Invalid CEFR level")
    try:
        db.get_profile(req.profile_id)
        assessment = build_assessment(
            req.language_code, req.cefr_level, req.unit_id
        )
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    question_ids = {question["id"] for question in assessment["questions"]}
    if set(req.answers) - question_ids:
        raise HTTPException(status_code=400, detail="Answer contains an unknown question")

    skills = ("listening", "speaking", "vocabulary", "grammar", "reading")
    earned: dict[str, list[float]] = {skill: [] for skill in skills}
    for question in assessment["questions"]:
        answer = req.answers.get(question["id"])
        if answer is not None and not 0 <= answer < len(question["options"]):
            raise HTTPException(status_code=400, detail="Answer index is out of range")
        earned[question["skill"]].append(
            100.0 if answer == question["correct_index"] else 0.0
        )

    speaking_reports = []
    for index, prompt in enumerate(assessment["speaking_prompts"]):
        response = req.spoken_answers[index].strip() if index < len(req.spoken_answers) else ""
        wav_b64 = (
            req.spoken_audio_wav_base64[index]
            if index < len(req.spoken_audio_wav_base64)
            else None
        )
        try:
            wav_bytes = base64.b64decode(wav_b64, validate=True) if wav_b64 else None
        except ValueError as exc:
            raise HTTPException(status_code=400, detail="Invalid speaking WAV audio") from exc
        report = score_pronunciation(
            expected_text=prompt["expected_target"],
            spoken_text=response,
            language_code=req.language_code,
            wav_bytes=wav_bytes,
        )
        earned["speaking"].append(report["overall_score"] if response else 0.0)
        speaking_reports.append(
            {
                "prompt": prompt["prompt"],
                "expected": prompt["expected_target"],
                "score": report["overall_score"] if response else 0.0,
                "coaching_tip": report["coaching_tip"],
            }
        )

    skill_scores = {
        skill: round(sum(scores) / len(scores), 1) if scores else 0.0
        for skill, scores in earned.items()
    }
    overall_score = round(sum(skill_scores.values()) / len(skills), 1)
    passed = overall_score >= assessment["pass_threshold"] and all(
        score >= 50.0 for score in skill_scores.values()
    )
    attempt = db.record_exam_attempt(
        profile_id=req.profile_id,
        language_code=req.language_code,
        cefr_level=req.cefr_level,
        unit_id=req.unit_id,
        exam_badge=assessment["exam_badge"],
        passed=passed,
        overall_score=overall_score,
        skill_scores=skill_scores,
    )
    return {
        "attempt": attempt,
        "skill_scores": skill_scores,
        "speaking_reports": speaking_reports,
        "passed": passed,
        "pass_threshold": assessment["pass_threshold"],
    }


@app.post("/api/practice/generate")
def generate_adaptive_drill(req: AdaptiveDrillRequest) -> dict[str, Any]:
    if req.language_code not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=404, detail="Language not found")
    if req.cefr_level not in CEFR_LEVELS:
        raise HTTPException(status_code=400, detail="Invalid CEFR level")
    try:
        db.get_profile(req.profile_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))

    weak_items = db.list_due_fsrs_cards(
        req.profile_id, req.language_code, limit=12
    )
    if not weak_items:
        weak_items = [
            {
                "target_script": entry["text"],
                "phonetic_ruby": entry["phonetic"],
                "english_translation": entry["meaning"],
                "notes": "From your current CEFR vocabulary bank.",
            }
            for entry in get_lexicon_bank(req.language_code)[req.cefr_level][:6]
        ]
    try:
        return gemma_moe.generate_adaptive_drill(
            language_code=req.language_code,
            dialect_variant=req.dialect_variant,
            cefr_level=req.cefr_level,
            weak_items=weak_items,
        )
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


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


@app.get("/api/speech/status")
def speech_status() -> dict[str, Any]:
    piper_voices = {
        language_code: tts_engine.is_piper_voice_ready(variant)
        for language_code, variant in {
            "es": "es-MX",
            "es-ES": "es-ES",
            "ja": "ja-JP",
            "zh": "zh-CN",
            "sw": "sw-KE",
            "fr": "fr-FR",
        }.items()
    }
    return {
        "asr": offline_asr.status(),
        "tts": {
            "kokoro_ready": tts_engine.is_neural_ready(),
            "kokoro_weights_ready": tts_engine.is_neural_weights_ready(),
            "kokoro_runtime_ready": tts_engine.is_kokoro_runtime_ready(),
            "swahili_piper_ready": tts_engine.is_swahili_piper_ready(),
            "piper_voices_ready": piper_voices,
        },
    }


@app.post("/api/speech/transcribe")
def transcribe_speech(req: TranscriptionRequest) -> dict[str, Any]:
    if req.language_code not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=400, detail="Unsupported transcription language")
    try:
        wav_bytes = base64.b64decode(req.audio_wav_base64, validate=True)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail="Audio must be valid base64 WAV data") from exc
    try:
        transcript = offline_asr.transcribe(wav_bytes, req.language_code)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    return {
        "transcript": transcript,
        "language_code": req.language_code,
        "engine": "whisper.cpp",
        "offline": True,
    }


@app.post("/api/speech/tts")
def synthesize_speech(req: TTSRequest) -> dict[str, Any]:
    try:
        return tts_engine.synthesize(req.text, req.language_code, req.speed)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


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


@app.get("/api/mistakes/{profile_id}")
def get_mistakes(
    profile_id: str, language_code: str = Query(...), status: str = Query("open")
) -> list[dict[str, Any]]:
    if language_code not in SUPPORTED_LANGUAGES:
        raise HTTPException(status_code=400, detail="Unsupported language")
    if status not in {"open", "resolved"}:
        raise HTTPException(status_code=400, detail="Invalid mistake status")
    try:
        db.get_profile(profile_id)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc))
    return db.list_mistakes(profile_id, language_code, status)


@app.post("/api/mistakes/{profile_id}/{mistake_id}/resolve")
def resolve_mistake(profile_id: str, mistake_id: str) -> dict[str, Any]:
    try:
        db.get_profile(profile_id)
        return db.resolve_mistake(profile_id, mistake_id)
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


@app.post("/api/backup/import")
async def import_backup(
    confirmed: bool = Form(...),
    backup_file: UploadFile = File(...),
) -> dict[str, Any]:
    if not confirmed:
        raise HTTPException(status_code=400, detail="Confirm backup replacement before restoring.")
    if not backup_file.filename or Path(backup_file.filename).suffix.lower() != ".zip":
        raise HTTPException(status_code=400, detail="Choose a ZIP backup file.")

    max_upload_bytes = 512 * 1024 * 1024
    BACKUPS_DIR.mkdir(parents=True, exist_ok=True)
    archive_path: Path | None = None
    try:
        with tempfile.NamedTemporaryFile(
            prefix="ispeak-upload-", suffix=".zip", dir=BACKUPS_DIR, delete=False
        ) as temp:
            archive_path = Path(temp.name)
            total_bytes = 0
            while chunk := await backup_file.read(1024 * 1024):
                total_bytes += len(chunk)
                if total_bytes > max_upload_bytes:
                    raise HTTPException(status_code=413, detail="Backup upload exceeds the 512 MiB limit.")
                temp.write(chunk)
        if archive_path is None:
            raise RuntimeError("Backup upload could not be staged.")
        return db.restore_backup_zip(archive_path)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    finally:
        await backup_file.close()
        if archive_path is not None:
            archive_path.unlink(missing_ok=True)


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
