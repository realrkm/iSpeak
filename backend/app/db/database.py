"""Multi-profile SQLite store, mastery ledger, FSRS cards, voice clips, and ZIP backup."""
from __future__ import annotations

import json
import shutil
import sqlite3
import uuid
import zipfile
from contextlib import contextmanager
from datetime import date, datetime, timedelta, timezone
from pathlib import Path
from typing import Any, Iterator

from app.config import BACKUPS_DIR, CLIPS_DIR, DB_PATH, SUPPORTED_LANGUAGES
from app.srs.fsrs import schedule_fsrs

SCHEMA_SQL = """
PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;

CREATE TABLE IF NOT EXISTS profiles (
    id TEXT PRIMARY KEY,
    display_name TEXT NOT NULL,
    avatar_color TEXT NOT NULL DEFAULT '#6366f1',
    daily_xp_goal INTEGER NOT NULL DEFAULT 100,
    current_streak INTEGER NOT NULL DEFAULT 0,
    longest_streak INTEGER NOT NULL DEFAULT 0,
    last_active_date TEXT,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS language_states (
    profile_id TEXT NOT NULL,
    language_code TEXT NOT NULL,
    dialect_variant TEXT NOT NULL,
    selected_cefr_level TEXT NOT NULL DEFAULT 'A1',
    total_xp INTEGER NOT NULL DEFAULT 0,
    scaffolding_mode TEXT NOT NULL DEFAULT 'adaptive',
    PRIMARY KEY (profile_id, language_code),
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS lesson_completions (
    id TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    lesson_id TEXT NOT NULL,
    unit_id TEXT NOT NULL,
    language_code TEXT NOT NULL,
    cefr_level TEXT NOT NULL,
    stage_type TEXT NOT NULL,
    mastery_crowns INTEGER NOT NULL DEFAULT 1,
    overall_score REAL NOT NULL,
    pronunciation_score REAL NOT NULL,
    xp_earned INTEGER NOT NULL DEFAULT 25,
    duration_seconds INTEGER NOT NULL DEFAULT 60,
    summary_json TEXT NOT NULL DEFAULT '{}',
    completed_at TEXT NOT NULL,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_completions_profile_lang
    ON lesson_completions(profile_id, language_code, cefr_level);

CREATE TABLE IF NOT EXISTS conversation_sessions (
    id TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    lesson_id TEXT,
    language_code TEXT NOT NULL,
    cefr_level TEXT NOT NULL,
    scenario_title TEXT NOT NULL,
    coach_mode TEXT NOT NULL DEFAULT 'flow',
    avg_pronunciation_score REAL NOT NULL DEFAULT 0,
    completed_objectives_json TEXT NOT NULL DEFAULT '[]',
    started_at TEXT NOT NULL,
    ended_at TEXT,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS conversation_turns (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    speaker TEXT NOT NULL,
    target_text TEXT NOT NULL,
    phonetic_ruby TEXT NOT NULL DEFAULT '',
    english_translation TEXT NOT NULL DEFAULT '',
    pronunciation_score REAL,
    pitch_contour_json TEXT NOT NULL DEFAULT '{}',
    audio_clip_path TEXT,
    expert_feedback_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL,
    FOREIGN KEY (session_id) REFERENCES conversation_sessions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS fsrs_cards (
    id TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    language_code TEXT NOT NULL,
    cefr_level TEXT NOT NULL DEFAULT 'A1',
    card_type TEXT NOT NULL DEFAULT 'vocab',
    front_prompt TEXT NOT NULL,
    target_script TEXT NOT NULL,
    phonetic_ruby TEXT NOT NULL DEFAULT '',
    english_translation TEXT NOT NULL,
    notes TEXT NOT NULL DEFAULT '',
    stability REAL NOT NULL DEFAULT 0.0,
    difficulty REAL NOT NULL DEFAULT 5.0,
    reps INTEGER NOT NULL DEFAULT 0,
    lapses INTEGER NOT NULL DEFAULT 0,
    last_reviewed_at TEXT,
    due_at TEXT NOT NULL,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_fsrs_due
    ON fsrs_cards(profile_id, language_code, due_at);
"""


class Database:
    def __init__(self, db_path: Path | None = None) -> None:
        self.db_path = db_path or DB_PATH
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()

    @contextmanager
    def connect(self) -> Iterator[sqlite3.Connection]:
        conn = sqlite3.connect(str(self.db_path))
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys=ON;")
        try:
            yield conn
            conn.commit()
        finally:
            conn.close()

    def _init_db(self) -> None:
        with self.connect() as conn:
            conn.executescript(SCHEMA_SQL)
            existing = conn.execute("SELECT COUNT(*) AS c FROM profiles").fetchone()["c"]
            if existing == 0:
                self._create_profile_in_conn(conn, "Alex (Default)", "#6366f1", 100)
            else:
                # Auto-backfill newly added languages (e.g. Kiswahili 'sw') for existing profiles
                pids = [r["id"] for r in conn.execute("SELECT id FROM profiles").fetchall()]
                for pid in pids:
                    for code, meta in SUPPORTED_LANGUAGES.items():
                        conn.execute(
                            """
                            INSERT OR IGNORE INTO language_states
                                (profile_id, language_code, dialect_variant, selected_cefr_level, total_xp, scaffolding_mode)
                            VALUES (?, ?, ?, 'A1', 0, 'adaptive')
                            """,
                            (pid, code, meta["default_variant"]),
                        )

    def _create_profile_in_conn(
        self,
        conn: sqlite3.Connection,
        display_name: str,
        avatar_color: str = "#6366f1",
        daily_xp_goal: int = 100,
    ) -> dict[str, Any]:
        pid = f"prof_{uuid.uuid4().hex[:10]}"
        now = datetime.now(timezone.utc).isoformat()
        conn.execute(
            """
            INSERT INTO profiles (id, display_name, avatar_color, daily_xp_goal, current_streak, longest_streak, created_at)
            VALUES (?, ?, ?, ?, 0, 0, ?)
            """,
            (pid, display_name, avatar_color, daily_xp_goal, now),
        )
        for code, meta in SUPPORTED_LANGUAGES.items():
            conn.execute(
                """
                INSERT INTO language_states (profile_id, language_code, dialect_variant, selected_cefr_level, total_xp, scaffolding_mode)
                VALUES (?, ?, ?, 'A1', 0, 'adaptive')
                """,
                (pid, code, meta["default_variant"]),
            )
        return self._row_to_profile(conn, pid)

    def _row_to_profile(self, conn: sqlite3.Connection, profile_id: str) -> dict[str, Any]:
        row = conn.execute("SELECT * FROM profiles WHERE id = ?", (profile_id,)).fetchone()
        if not row:
            raise KeyError(f"Profile not found: {profile_id}")
        langs = conn.execute(
            "SELECT * FROM language_states WHERE profile_id = ?", (profile_id,)
        ).fetchall()
        today_str = date.today().isoformat()
        today_xp = conn.execute(
            """
            SELECT COALESCE(SUM(xp_earned), 0) AS xp
            FROM lesson_completions
            WHERE profile_id = ? AND substr(completed_at, 1, 10) = ?
            """,
            (profile_id, today_str),
        ).fetchone()["xp"]
        return {
            **dict(row),
            "today_xp": today_xp,
            "languages": {r["language_code"]: dict(r) for r in langs},
        }

    # --- Profiles ---
    def list_profiles(self) -> list[dict[str, Any]]:
        with self.connect() as conn:
            rows = conn.execute("SELECT id FROM profiles ORDER BY created_at ASC").fetchall()
            return [self._row_to_profile(conn, r["id"]) for r in rows]

    def get_profile(self, profile_id: str) -> dict[str, Any]:
        with self.connect() as conn:
            return self._row_to_profile(conn, profile_id)

    def create_profile(
        self, display_name: str, avatar_color: str = "#10b981", daily_xp_goal: int = 100
    ) -> dict[str, Any]:
        with self.connect() as conn:
            return self._create_profile_in_conn(conn, display_name, avatar_color, daily_xp_goal)

    def update_profile(
        self,
        profile_id: str,
        display_name: str | None = None,
        avatar_color: str | None = None,
        daily_xp_goal: int | None = None,
    ) -> dict[str, Any]:
        with self.connect() as conn:
            row = conn.execute("SELECT id FROM profiles WHERE id = ?", (profile_id,)).fetchone()
            if not row:
                raise KeyError(f"Profile not found: {profile_id}")

            updates: list[str] = []
            values: list[Any] = []
            if display_name is not None:
                updates.append("display_name = ?")
                values.append(display_name)
            if avatar_color is not None:
                updates.append("avatar_color = ?")
                values.append(avatar_color)
            if daily_xp_goal is not None:
                updates.append("daily_xp_goal = ?")
                values.append(daily_xp_goal)
            if updates:
                values.append(profile_id)
                conn.execute(
                    f"UPDATE profiles SET {', '.join(updates)} WHERE id = ?",
                    tuple(values),
                )
            return self._row_to_profile(conn, profile_id)

    def delete_profile(self, profile_id: str) -> None:
        with self.connect() as conn:
            row = conn.execute("SELECT id FROM profiles WHERE id = ?", (profile_id,)).fetchone()
            if not row:
                raise KeyError(f"Profile not found: {profile_id}")
            conn.execute("DELETE FROM profiles WHERE id = ?", (profile_id,))

    def update_language_state(
        self,
        profile_id: str,
        language_code: str,
        dialect_variant: str | None = None,
        selected_cefr_level: str | None = None,
        scaffolding_mode: str | None = None,
    ) -> dict[str, Any]:
        with self.connect() as conn:
            cur = conn.execute(
                "SELECT * FROM language_states WHERE profile_id = ? AND language_code = ?",
                (profile_id, language_code),
            ).fetchone()
            if not cur:
                raise KeyError(f"Language state not found: {profile_id}/{language_code}")
            conn.execute(
                """
                UPDATE language_states
                SET dialect_variant = ?, selected_cefr_level = ?, scaffolding_mode = ?
                WHERE profile_id = ? AND language_code = ?
                """,
                (
                    dialect_variant or cur["dialect_variant"],
                    selected_cefr_level or cur["selected_cefr_level"],
                    scaffolding_mode or cur["scaffolding_mode"],
                    profile_id,
                    language_code,
                ),
            )
            return self._row_to_profile(conn, profile_id)

    # --- Lesson Completion & Mastery Ledger ---
    def record_lesson_completion(
        self,
        profile_id: str,
        lesson_id: str,
        unit_id: str,
        language_code: str,
        cefr_level: str,
        stage_type: str,
        overall_score: float,
        pronunciation_score: float,
        duration_seconds: int = 90,
        summary: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        now_dt = datetime.now(timezone.utc)
        now_iso = now_dt.isoformat()
        today_str = date.today().isoformat()
        yesterday_str = (date.today() - timedelta(days=1)).isoformat()

        # Crown tier: 1 = Completed (>=60%), 2 = Practiced (>=80%), 3 = Mastered (>=92%)
        crowns = 3 if overall_score >= 92 else (2 if overall_score >= 80 else 1)
        xp_earned = int(round(20 + (overall_score / 100.0) * 30 + (crowns * 5)))

        cid = f"comp_{uuid.uuid4().hex[:10]}"
        with self.connect() as conn:
            conn.execute(
                """
                INSERT INTO lesson_completions (
                    id, profile_id, lesson_id, unit_id, language_code, cefr_level,
                    stage_type, mastery_crowns, overall_score, pronunciation_score,
                    xp_earned, duration_seconds, summary_json, completed_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    cid,
                    profile_id,
                    lesson_id,
                    unit_id,
                    language_code,
                    cefr_level,
                    stage_type,
                    crowns,
                    round(overall_score, 1),
                    round(pronunciation_score, 1),
                    xp_earned,
                    duration_seconds,
                    json.dumps(summary or {}, ensure_ascii=False),
                    now_iso,
                ),
            )
            # Update language XP
            conn.execute(
                """
                UPDATE language_states
                SET total_xp = total_xp + ?
                WHERE profile_id = ? AND language_code = ?
                """,
                (xp_earned, profile_id, language_code),
            )
            # Update streak
            prof = conn.execute("SELECT * FROM profiles WHERE id = ?", (profile_id,)).fetchone()
            last_day = prof["last_active_date"]
            streak = prof["current_streak"]
            if last_day == today_str:
                new_streak = max(1, streak)
            elif last_day == yesterday_str:
                new_streak = streak + 1
            else:
                new_streak = 1
            longest = max(prof["longest_streak"], new_streak)
            conn.execute(
                """
                UPDATE profiles
                SET current_streak = ?, longest_streak = ?, last_active_date = ?
                WHERE id = ?
                """,
                (new_streak, longest, today_str, profile_id),
            )

        return {
            "id": cid,
            "lesson_id": lesson_id,
            "mastery_crowns": crowns,
            "overall_score": round(overall_score, 1),
            "pronunciation_score": round(pronunciation_score, 1),
            "xp_earned": xp_earned,
            "completed_at": now_iso,
        }

    def get_lesson_mastery_map(
        self, profile_id: str, language_code: str
    ) -> dict[str, dict[str, Any]]:
        """Best mastery state per lesson_id so the UI can earmark completed lessons with checkmarks & crowns."""
        with self.connect() as conn:
            rows = conn.execute(
                """
                SELECT lesson_id,
                       MAX(mastery_crowns) AS mastery_crowns,
                       MAX(overall_score) AS best_score,
                       MAX(pronunciation_score) AS best_pronunciation,
                       COUNT(*) AS attempts,
                       MAX(completed_at) AS last_completed_at
                FROM lesson_completions
                WHERE profile_id = ? AND language_code = ?
                GROUP BY lesson_id
                """,
                (profile_id, language_code),
            ).fetchall()
            return {r["lesson_id"]: dict(r) for r in rows}

    def get_completion_ledger(
        self,
        profile_id: str,
        language_code: str | None = None,
        cefr_level: str | None = None,
        limit: int = 100,
    ) -> list[dict[str, Any]]:
        clauses = ["profile_id = ?"]
        params: list[Any] = [profile_id]
        if language_code:
            clauses.append("language_code = ?")
            params.append(language_code)
        if cefr_level:
            clauses.append("cefr_level = ?")
            params.append(cefr_level)
        params.append(limit)
        sql = f"""
            SELECT * FROM lesson_completions
            WHERE {' AND '.join(clauses)}
            ORDER BY completed_at DESC
            LIMIT ?
        """
        with self.connect() as conn:
            rows = conn.execute(sql, params).fetchall()
            out = []
            for r in rows:
                item = dict(r)
                item["summary"] = json.loads(item.pop("summary_json") or "{}")
                out.append(item)
            return out

    # --- Conversations & Voice Clips ---
    def create_conversation_session(
        self,
        profile_id: str,
        language_code: str,
        cefr_level: str,
        scenario_title: str,
        lesson_id: str | None = None,
        coach_mode: str = "flow",
    ) -> str:
        sid = f"sess_{uuid.uuid4().hex[:10]}"
        now = datetime.now(timezone.utc).isoformat()
        with self.connect() as conn:
            conn.execute(
                """
                INSERT INTO conversation_sessions (
                    id, profile_id, lesson_id, language_code, cefr_level,
                    scenario_title, coach_mode, started_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (sid, profile_id, lesson_id, language_code, cefr_level, scenario_title, coach_mode, now),
            )
        return sid

    def add_conversation_turn(
        self,
        session_id: str,
        speaker: str,
        target_text: str,
        phonetic_ruby: str = "",
        english_translation: str = "",
        pronunciation_score: float | None = None,
        pitch_contour: dict[str, Any] | None = None,
        audio_clip_path: str | None = None,
        expert_feedback: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        tid = f"turn_{uuid.uuid4().hex[:10]}"
        now = datetime.now(timezone.utc).isoformat()
        with self.connect() as conn:
            conn.execute(
                """
                INSERT INTO conversation_turns (
                    id, session_id, speaker, target_text, phonetic_ruby,
                    english_translation, pronunciation_score, pitch_contour_json,
                    audio_clip_path, expert_feedback_json, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    tid,
                    session_id,
                    speaker,
                    target_text,
                    phonetic_ruby,
                    english_translation,
                    pronunciation_score,
                    json.dumps(pitch_contour or {}, ensure_ascii=False),
                    audio_clip_path,
                    json.dumps(expert_feedback or {}, ensure_ascii=False),
                    now,
                ),
            )
            if pronunciation_score is not None:
                avg_row = conn.execute(
                    """
                    SELECT AVG(pronunciation_score) AS avg_p
                    FROM conversation_turns
                    WHERE session_id = ? AND pronunciation_score IS NOT NULL
                    """,
                    (session_id,),
                ).fetchone()
                conn.execute(
                    "UPDATE conversation_sessions SET avg_pronunciation_score = ? WHERE id = ?",
                    (round(avg_row["avg_p"] or 0.0, 1), session_id),
                )
        return {"id": tid, "created_at": now}

    def list_conversation_sessions(
        self, profile_id: str, language_code: str | None = None, limit: int = 30
    ) -> list[dict[str, Any]]:
        with self.connect() as conn:
            if language_code:
                sessions = conn.execute(
                    """
                    SELECT * FROM conversation_sessions
                    WHERE profile_id = ? AND language_code = ?
                    ORDER BY started_at DESC LIMIT ?
                    """,
                    (profile_id, language_code, limit),
                ).fetchall()
            else:
                sessions = conn.execute(
                    """
                    SELECT * FROM conversation_sessions
                    WHERE profile_id = ?
                    ORDER BY started_at DESC LIMIT ?
                    """,
                    (profile_id, limit),
                ).fetchall()
            results = []
            for s in sessions:
                sdict = dict(s)
                turns = conn.execute(
                    "SELECT * FROM conversation_turns WHERE session_id = ? ORDER BY created_at ASC",
                    (s["id"],),
                ).fetchall()
                sdict["turns"] = [
                    {
                        **{k: v for k, v in dict(t).items() if k not in ("pitch_contour_json", "expert_feedback_json")},
                        "pitch_contour": json.loads(t["pitch_contour_json"] or "{}"),
                        "expert_feedback": json.loads(t["expert_feedback_json"] or "{}"),
                    }
                    for t in turns
                ]
                results.append(sdict)
            return results

    # --- FSRS Cards ---
    def upsert_fsrs_card(
        self,
        profile_id: str,
        language_code: str,
        cefr_level: str,
        card_type: str,
        front_prompt: str,
        target_script: str,
        phonetic_ruby: str,
        english_translation: str,
        notes: str = "",
    ) -> dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        with self.connect() as conn:
            existing = conn.execute(
                """
                SELECT * FROM fsrs_cards
                WHERE profile_id = ? AND language_code = ? AND target_script = ?
                """,
                (profile_id, language_code, target_script),
            ).fetchone()
            if existing:
                return dict(existing)
            cid = f"card_{uuid.uuid4().hex[:10]}"
            conn.execute(
                """
                INSERT INTO fsrs_cards (
                    id, profile_id, language_code, cefr_level, card_type,
                    front_prompt, target_script, phonetic_ruby, english_translation,
                    notes, stability, difficulty, reps, lapses, due_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0.0, 5.0, 0, 0, ?)
                """,
                (
                    cid,
                    profile_id,
                    language_code,
                    cefr_level,
                    card_type,
                    front_prompt,
                    target_script,
                    phonetic_ruby,
                    english_translation,
                    notes,
                    now,
                ),
            )
            return dict(conn.execute("SELECT * FROM fsrs_cards WHERE id = ?", (cid,)).fetchone())

    def list_due_fsrs_cards(
        self, profile_id: str, language_code: str | None = None, limit: int = 25
    ) -> list[dict[str, Any]]:
        now = datetime.now(timezone.utc).isoformat()
        with self.connect() as conn:
            if language_code:
                rows = conn.execute(
                    """
                    SELECT * FROM fsrs_cards
                    WHERE profile_id = ? AND language_code = ? AND due_at <= ?
                    ORDER BY due_at ASC LIMIT ?
                    """,
                    (profile_id, language_code, now, limit),
                ).fetchall()
            else:
                rows = conn.execute(
                    """
                    SELECT * FROM fsrs_cards
                    WHERE profile_id = ? AND due_at <= ?
                    ORDER BY due_at ASC LIMIT ?
                    """,
                    (profile_id, now, limit),
                ).fetchall()
            return [dict(r) for r in rows]

    def review_fsrs_card(self, card_id: str, rating: int) -> dict[str, Any]:
        now = datetime.now(timezone.utc)
        with self.connect() as conn:
            row = conn.execute("SELECT * FROM fsrs_cards WHERE id = ?", (card_id,)).fetchone()
            if not row:
                raise KeyError(f"Card not found: {card_id}")
            elapsed = 0.0
            if row["last_reviewed_at"]:
                prev = datetime.fromisoformat(row["last_reviewed_at"])
                elapsed = max(0.0, (now - prev).total_seconds() / 86400.0)
            res = schedule_fsrs(
                stability=row["stability"],
                difficulty=row["difficulty"],
                reps=row["reps"],
                rating=rating,
                elapsed_days=elapsed,
            )
            new_lapses = row["lapses"] + (1 if rating == 1 else 0)
            conn.execute(
                """
                UPDATE fsrs_cards
                SET stability = ?, difficulty = ?, reps = ?, lapses = ?,
                    last_reviewed_at = ?, due_at = ?
                WHERE id = ?
                """,
                (
                    res.stability,
                    res.difficulty,
                    row["reps"] + 1,
                    new_lapses,
                    now.isoformat(),
                    res.due_at,
                    card_id,
                ),
            )
            return {
                "card_id": card_id,
                "stability": res.stability,
                "difficulty": res.difficulty,
                "interval_days": res.interval_days,
                "due_at": res.due_at,
            }

    # --- Storage & Backup Utilities ---
    def get_clips_storage_stats(self) -> dict[str, Any]:
        files = list(CLIPS_DIR.glob("*")) if CLIPS_DIR.exists() else []
        total_bytes = sum(f.stat().st_size for f in files if f.is_file())
        return {
            "clip_count": len(files),
            "total_mb": round(total_bytes / (1024 * 1024), 2),
        }

    def clear_saved_clips(self) -> dict[str, Any]:
        removed = 0
        if CLIPS_DIR.exists():
            for f in CLIPS_DIR.iterdir():
                if f.is_file():
                    f.unlink(missing_ok=True)
                    removed += 1
        with self.connect() as conn:
            conn.execute("UPDATE conversation_turns SET audio_clip_path = NULL")
        return {"removed_clips": removed}

    def create_backup_zip(self) -> Path:
        stamp = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
        zip_path = BACKUPS_DIR / f"ispeak_backup_{stamp}.zip"
        with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
            if self.db_path.exists():
                zf.write(self.db_path, arcname="ispeak.db")
            if CLIPS_DIR.exists():
                for clip in CLIPS_DIR.iterdir():
                    if clip.is_file():
                        zf.write(clip, arcname=f"clips/{clip.name}")
        return zip_path
