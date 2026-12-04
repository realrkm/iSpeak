"""Multi-profile SQLite store, mastery ledger, FSRS cards, voice clips, and ZIP backup."""
from __future__ import annotations

import json
import base64
import hashlib
import hmac
import secrets
import shutil
import sqlite3
import tempfile
import uuid
import zipfile
from contextlib import closing, contextmanager
from datetime import date, datetime, timedelta, timezone
from pathlib import Path, PurePosixPath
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
    avatar_data_url TEXT,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS local_auth_accounts (
    id TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    recovery_key_hash TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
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

CREATE TABLE IF NOT EXISTS exam_attempts (
    id TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    language_code TEXT NOT NULL,
    cefr_level TEXT NOT NULL,
    unit_id TEXT,
    exam_badge TEXT NOT NULL,
    passed INTEGER NOT NULL,
    overall_score REAL NOT NULL,
    skill_scores_json TEXT NOT NULL,
    completed_at TEXT NOT NULL,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_exam_attempts_profile
    ON exam_attempts(profile_id, language_code, cefr_level);

CREATE TABLE IF NOT EXISTS mistake_items (
    id TEXT PRIMARY KEY,
    profile_id TEXT NOT NULL,
    language_code TEXT NOT NULL,
    cefr_level TEXT NOT NULL,
    lesson_id TEXT,
    prompt TEXT NOT NULL,
    target TEXT NOT NULL,
    phonetic TEXT NOT NULL DEFAULT '',
    english TEXT NOT NULL DEFAULT '',
    notes TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL,
    resolved_at TEXT,
    FOREIGN KEY (profile_id) REFERENCES profiles(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_mistakes_profile_status
    ON mistake_items(profile_id, language_code, status, created_at);
"""

_PASSWORD_HASH_ITERATIONS = 600_000


def _hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, _PASSWORD_HASH_ITERATIONS
    )
    return "$".join(
        (
            "pbkdf2_sha256",
            str(_PASSWORD_HASH_ITERATIONS),
            base64.urlsafe_b64encode(salt).decode("ascii"),
            base64.urlsafe_b64encode(digest).decode("ascii"),
        )
    )


def _verify_password(password: str, password_hash: str) -> bool:
    try:
        algorithm, iterations, salt_text, expected_text = password_hash.split("$", 3)
        if algorithm != "pbkdf2_sha256":
            return False
        salt = base64.urlsafe_b64decode(salt_text.encode("ascii"))
        expected = base64.urlsafe_b64decode(expected_text.encode("ascii"))
        actual = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, int(iterations))
        return hmac.compare_digest(actual, expected)
    except (ValueError, TypeError):
        return False


def _new_recovery_key() -> str:
    return "-".join((secrets.token_urlsafe(6), secrets.token_urlsafe(6), secrets.token_urlsafe(6)))


def _hash_recovery_key(recovery_key: str) -> str:
    return hashlib.sha256(recovery_key.strip().encode("utf-8")).hexdigest()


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
            profile_columns = {
                row["name"] for row in conn.execute("PRAGMA table_info(profiles)").fetchall()
            }
            if "avatar_data_url" not in profile_columns:
                conn.execute("ALTER TABLE profiles ADD COLUMN avatar_data_url TEXT")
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
        account = conn.execute(
            "SELECT email FROM local_auth_accounts WHERE profile_id = ?",
            (profile_id,),
        ).fetchone()
        return {
            **dict(row),
            "email": account["email"] if account else None,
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

    def register_local_account(
        self, display_name: str, email: str, password: str
    ) -> tuple[dict[str, Any], str]:
        normalized_email = email.strip().casefold()
        recovery_key = _new_recovery_key()
        with self.connect() as conn:
            profile = self._create_profile_in_conn(conn, display_name, "#4338ca", 100)
            conn.execute(
                """
                INSERT INTO local_auth_accounts
                    (id, profile_id, email, password_hash, recovery_key_hash, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (
                    f"auth_{uuid.uuid4().hex}",
                    profile["id"],
                    normalized_email,
                    _hash_password(password),
                    _hash_recovery_key(recovery_key),
                    datetime.now(timezone.utc).isoformat(),
                ),
            )
            return self._row_to_profile(conn, profile["id"]), recovery_key

    def authenticate_local_account(
        self, email: str, password: str
    ) -> dict[str, Any] | None:
        with self.connect() as conn:
            account = conn.execute(
                "SELECT profile_id, password_hash FROM local_auth_accounts WHERE email = ? COLLATE NOCASE",
                (email.strip(),),
            ).fetchone()
            if not account or not _verify_password(password, account["password_hash"]):
                return None
            return self._row_to_profile(conn, account["profile_id"])

    def recover_local_account(
        self, email: str, recovery_key: str, new_password: str
    ) -> tuple[dict[str, Any], str] | None:
        normalized_email = email.strip()
        replacement_key = _new_recovery_key()
        with self.connect() as conn:
            account = conn.execute(
                """
                SELECT profile_id, recovery_key_hash
                FROM local_auth_accounts WHERE email = ? COLLATE NOCASE
                """,
                (normalized_email,),
            ).fetchone()
            if not account or not hmac.compare_digest(
                _hash_recovery_key(recovery_key), account["recovery_key_hash"]
            ):
                return None
            conn.execute(
                """
                UPDATE local_auth_accounts
                SET password_hash = ?, recovery_key_hash = ?
                WHERE profile_id = ?
                """,
                (_hash_password(new_password), _hash_recovery_key(replacement_key), account["profile_id"]),
            )
            return self._row_to_profile(conn, account["profile_id"]), replacement_key

    def change_local_password(
        self, profile_id: str, current_password: str, new_password: str
    ) -> bool:
        with self.connect() as conn:
            account = conn.execute(
                "SELECT password_hash FROM local_auth_accounts WHERE profile_id = ?",
                (profile_id,),
            ).fetchone()
            if not account or not _verify_password(current_password, account["password_hash"]):
                return False
            conn.execute(
                "UPDATE local_auth_accounts SET password_hash = ? WHERE profile_id = ?",
                (_hash_password(new_password), profile_id),
            )
            return True

    def update_profile(
        self,
        profile_id: str,
        display_name: str | None = None,
        avatar_color: str | None = None,
        daily_xp_goal: int | None = None,
        avatar_data_url: str | None = None,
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
            if avatar_data_url is not None:
                updates.append("avatar_data_url = ?")
                values.append(avatar_data_url)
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

    def reset_language_progress(self, profile_id: str, language_code: str) -> dict[str, Any]:
        """Remove one language's learning progress while preserving the learner profile."""
        with self.connect() as conn:
            profile = conn.execute(
                "SELECT id FROM profiles WHERE id = ?", (profile_id,)
            ).fetchone()
            if not profile:
                raise KeyError(f"Profile not found: {profile_id}")

            state = conn.execute(
                """
                SELECT profile_id FROM language_states
                WHERE profile_id = ? AND language_code = ?
                """,
                (profile_id, language_code),
            ).fetchone()
            if not state:
                raise KeyError(f"Language state not found: {profile_id}/{language_code}")

            clip_paths = conn.execute(
                """
                SELECT DISTINCT ct.audio_clip_path
                FROM conversation_turns ct
                JOIN conversation_sessions cs ON cs.id = ct.session_id
                WHERE cs.profile_id = ? AND cs.language_code = ? AND ct.audio_clip_path IS NOT NULL
                """,
                (profile_id, language_code),
            ).fetchall()

            conn.execute(
                "DELETE FROM lesson_completions WHERE profile_id = ? AND language_code = ?",
                (profile_id, language_code),
            )
            conn.execute(
                "DELETE FROM fsrs_cards WHERE profile_id = ? AND language_code = ?",
                (profile_id, language_code),
            )
            conn.execute(
                "DELETE FROM exam_attempts WHERE profile_id = ? AND language_code = ?",
                (profile_id, language_code),
            )
            conn.execute(
                "DELETE FROM mistake_items WHERE profile_id = ? AND language_code = ?",
                (profile_id, language_code),
            )
            conn.execute(
                "DELETE FROM conversation_sessions WHERE profile_id = ? AND language_code = ?",
                (profile_id, language_code),
            )
            conn.execute(
                """
                UPDATE language_states
                SET selected_cefr_level = 'A1', total_xp = 0
                WHERE profile_id = ? AND language_code = ?
                """,
                (profile_id, language_code),
            )

        for clip_row in clip_paths:
            clip_path = clip_row["audio_clip_path"]
            if not clip_path:
                continue
            try:
                candidate = Path(clip_path)
                if not candidate.is_absolute():
                    candidate = CLIPS_DIR / candidate.name
                candidate.resolve().relative_to(CLIPS_DIR.resolve())
                if candidate.exists():
                    candidate.unlink()
            except (OSError, ValueError):
                continue

        return self._row_to_profile_for_reset(profile_id)

    def _row_to_profile_for_reset(self, profile_id: str) -> dict[str, Any]:
        with self.connect() as conn:
            return self._row_to_profile(conn, profile_id)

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

    def list_fsrs_lexicon_cards(
        self, profile_id: str, language_code: str
    ) -> list[dict[str, Any]]:
        with self.connect() as conn:
            rows = conn.execute(
                """
                SELECT target_script, reps, stability
                FROM fsrs_cards
                WHERE profile_id = ? AND language_code = ? AND card_type = 'vocab'
                """,
                (profile_id, language_code),
            ).fetchall()
            return [dict(row) for row in rows]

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

    def record_exam_attempt(
        self,
        profile_id: str,
        language_code: str,
        cefr_level: str,
        unit_id: str | None,
        exam_badge: str,
        passed: bool,
        overall_score: float,
        skill_scores: dict[str, float],
    ) -> dict[str, Any]:
        attempt_id = f"exam_{uuid.uuid4().hex[:12]}"
        completed_at = datetime.now(timezone.utc).isoformat()
        with self.connect() as conn:
            conn.execute(
                """
                INSERT INTO exam_attempts (
                    id, profile_id, language_code, cefr_level, unit_id, exam_badge,
                    passed, overall_score, skill_scores_json, completed_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    attempt_id,
                    profile_id,
                    language_code,
                    cefr_level,
                    unit_id,
                    exam_badge,
                    int(passed),
                    overall_score,
                    json.dumps(skill_scores),
                    completed_at,
                ),
            )
        return {
            "id": attempt_id,
            "profile_id": profile_id,
            "language_code": language_code,
            "cefr_level": cefr_level,
            "unit_id": unit_id,
            "exam_badge": exam_badge,
            "passed": passed,
            "overall_score": overall_score,
            "skill_scores": skill_scores,
            "completed_at": completed_at,
        }

    def list_exam_attempts(
        self, profile_id: str, language_code: str, cefr_level: str
    ) -> list[dict[str, Any]]:
        with self.connect() as conn:
            rows = conn.execute(
                """
                SELECT * FROM exam_attempts
                WHERE profile_id = ? AND language_code = ? AND cefr_level = ?
                ORDER BY completed_at DESC
                """,
                (profile_id, language_code, cefr_level),
            ).fetchall()
            return [
                {
                    **{
                        key: value
                        for key, value in dict(row).items()
                        if key != "skill_scores_json"
                    },
                    "passed": bool(row["passed"]),
                    "skill_scores": json.loads(row["skill_scores_json"]),
                }
                for row in rows
            ]

    def record_mistake(
        self,
        profile_id: str,
        language_code: str,
        cefr_level: str,
        lesson_id: str | None,
        prompt: str,
        target: str,
        phonetic: str = "",
        english: str = "",
        notes: str = "",
    ) -> dict[str, Any]:
        mistake_id = f"mistake_{uuid.uuid4().hex[:12]}"
        created_at = datetime.now(timezone.utc).isoformat()
        with self.connect() as conn:
            conn.execute(
                """
                INSERT INTO mistake_items (
                    id, profile_id, language_code, cefr_level, lesson_id,
                    prompt, target, phonetic, english, notes, created_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    mistake_id, profile_id, language_code, cefr_level,
                    lesson_id, prompt, target, phonetic, english, notes, created_at,
                ),
            )
        return {
            "id": mistake_id,
            "profile_id": profile_id,
            "language_code": language_code,
            "cefr_level": cefr_level,
            "lesson_id": lesson_id,
            "prompt": prompt,
            "target": target,
            "phonetic": phonetic,
            "english": english,
            "notes": notes,
            "status": "open",
            "created_at": created_at,
            "resolved_at": None,
        }

    def list_mistakes(
        self, profile_id: str, language_code: str, status: str = "open"
    ) -> list[dict[str, Any]]:
        with self.connect() as conn:
            rows = conn.execute(
                """
                SELECT * FROM mistake_items
                WHERE profile_id = ? AND language_code = ? AND status = ?
                ORDER BY created_at DESC LIMIT 100
                """,
                (profile_id, language_code, status),
            ).fetchall()
            return [dict(row) for row in rows]

    def resolve_mistake(self, profile_id: str, mistake_id: str) -> dict[str, Any]:
        resolved_at = datetime.now(timezone.utc).isoformat()
        with self.connect() as conn:
            cursor = conn.execute(
                """
                UPDATE mistake_items SET status = 'resolved', resolved_at = ?
                WHERE id = ? AND profile_id = ? AND status = 'open'
                """,
                (resolved_at, mistake_id, profile_id),
            )
            if cursor.rowcount == 0:
                raise KeyError("Open mistake not found")
            return {
                "id": mistake_id,
                "status": "resolved",
                "resolved_at": resolved_at,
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
        with tempfile.TemporaryDirectory(prefix="ispeak-backup-", dir=BACKUPS_DIR) as temp:
            snapshot = Path(temp) / "ispeak.db"
            with closing(sqlite3.connect(str(self.db_path))) as source, closing(
                sqlite3.connect(str(snapshot))
            ) as target:
                source.backup(target)
            with zipfile.ZipFile(zip_path, "w", zipfile.ZIP_DEFLATED) as zf:
                zf.write(snapshot, arcname="ispeak.db")
                if CLIPS_DIR.exists():
                    for clip in CLIPS_DIR.iterdir():
                        if clip.is_file() and clip.suffix.lower() == ".wav":
                            zf.write(clip, arcname=f"clips/{clip.name}")
        return zip_path

    def restore_backup_zip(self, archive_path: Path) -> dict[str, Any]:
        max_uncompressed_bytes = 1024 * 1024 * 1024
        max_database_bytes = 256 * 1024 * 1024
        with tempfile.TemporaryDirectory(prefix="ispeak-restore-", dir=BACKUPS_DIR) as temp:
            stage = Path(temp)
            staged_db = stage / "ispeak.db"
            staged_clips = stage / "clips"
            staged_clips.mkdir()
            allowed_paths: set[str] = set()

            try:
                with zipfile.ZipFile(archive_path) as bundle:
                    members = bundle.infolist()
                    if not members or len(members) > 10_001:
                        raise ValueError("Backup archive is empty or contains too many files.")
                    expanded_bytes = 0
                    for member in members:
                        normalized = member.filename.replace("\\", "/")
                        parts = PurePosixPath(normalized).parts
                        if (
                            not normalized
                            or normalized.startswith("/")
                            or ".." in parts
                            or (parts and ":" in parts[0])
                            or (member.external_attr >> 16) & 0o170000 == 0o120000
                        ):
                            raise ValueError("Backup archive contains an unsafe path.")
                        if member.is_dir():
                            if normalized.rstrip("/") != "clips":
                                raise ValueError("Backup archive contains an unexpected directory.")
                            continue
                        if normalized != "ispeak.db" and not (
                            len(parts) == 2 and parts[0] == "clips" and parts[1].lower().endswith(".wav")
                        ):
                            raise ValueError("Backup may contain only ispeak.db and clips/*.wav.")
                        if normalized in allowed_paths:
                            raise ValueError("Backup archive contains duplicate file paths.")
                        allowed_paths.add(normalized)
                        expanded_bytes += member.file_size
                        if expanded_bytes > max_uncompressed_bytes:
                            raise ValueError("Backup expands beyond the 1 GiB restore limit.")
                        if normalized == "ispeak.db" and member.file_size > max_database_bytes:
                            raise ValueError("Backup database exceeds the 256 MiB restore limit.")
                    if "ispeak.db" not in allowed_paths:
                        raise ValueError("Backup archive does not contain ispeak.db.")
                    if bundle.testzip() is not None:
                        raise ValueError("Backup archive failed its CRC integrity check.")
                    for member in members:
                        normalized = member.filename.replace("\\", "/")
                        if member.is_dir():
                            continue
                        destination = staged_db if normalized == "ispeak.db" else staged_clips / PurePosixPath(normalized).name
                        with bundle.open(member) as source, destination.open("wb") as target:
                            shutil.copyfileobj(source, target, length=1024 * 1024)
            except (zipfile.BadZipFile, OSError) as exc:
                raise ValueError(f"Unable to read backup archive: {exc}") from exc

            try:
                with closing(
                    sqlite3.connect(f"file:{staged_db.as_posix()}?mode=ro", uri=True)
                ) as restored:
                    check = restored.execute("PRAGMA quick_check").fetchone()
                    if not check or check[0] != "ok":
                        raise ValueError("Backup database failed SQLite integrity checks.")
                    tables = {
                        row[0]
                        for row in restored.execute(
                            "SELECT name FROM sqlite_master WHERE type = 'table'"
                        ).fetchall()
                    }
                    required = {"profiles", "language_states", "lesson_completions", "fsrs_cards"}
                    if not required.issubset(tables):
                        raise ValueError("Backup database does not have the required iSpeak tables.")
                    if restored.execute("PRAGMA foreign_key_check").fetchone():
                        raise ValueError("Backup database contains invalid foreign-key references.")
                Database(staged_db)
                with closing(sqlite3.connect(str(staged_db))) as restored:
                    if "conversation_turns" in {
                        row[0]
                        for row in restored.execute(
                            "SELECT name FROM sqlite_master WHERE type = 'table'"
                        ).fetchall()
                    }:
                        included_clips = {
                            path.name for path in staged_clips.iterdir() if path.is_file()
                        }
                        rows = restored.execute(
                            "SELECT id, audio_clip_path FROM conversation_turns WHERE audio_clip_path IS NOT NULL"
                        ).fetchall()
                        missing = [
                            (row[0],) for row in rows
                            if Path(row[1]).name not in included_clips
                        ]
                        restored.executemany(
                            "UPDATE conversation_turns SET audio_clip_path = NULL WHERE id = ?",
                            missing,
                        )
                        restored.commit()
            except sqlite3.DatabaseError as exc:
                raise ValueError(f"Backup database is invalid: {exc}") from exc

            rollback = stage / "previous"
            rollback.mkdir()
            previous_db = rollback / "ispeak.db"
            previous_clips = rollback / "clips"
            with closing(sqlite3.connect(str(self.db_path))) as current, closing(
                sqlite3.connect(str(previous_db))
            ) as snapshot:
                current.backup(snapshot)
            clips_swapped = False
            try:
                if CLIPS_DIR.exists():
                    shutil.move(str(CLIPS_DIR), str(previous_clips))
                shutil.move(str(staged_clips), str(CLIPS_DIR))
                clips_swapped = True
                staged_db.replace(self.db_path)
            except OSError as exc:
                if clips_swapped and CLIPS_DIR.exists():
                    shutil.rmtree(CLIPS_DIR)
                if previous_clips.exists():
                    shutil.move(str(previous_clips), str(CLIPS_DIR))
                shutil.copy2(previous_db, self.db_path)
                raise RuntimeError(f"Could not safely install backup: {exc}") from exc

            return {
                "restored": True,
                "profile_count": self._count_profiles(),
                "clip_count": sum(1 for path in CLIPS_DIR.iterdir() if path.is_file()),
            }

    def _count_profiles(self) -> int:
        with self.connect() as conn:
            return int(conn.execute("SELECT COUNT(*) FROM profiles").fetchone()[0])
