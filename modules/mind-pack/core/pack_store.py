#!/usr/bin/env python3
"""SQLite storage and migration helper for Mind Pack (思维行囊)."""

from __future__ import annotations

import json
import os
import sqlite3
import time
import uuid
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

BEIJING_TZ = timezone(timedelta(hours=8))

DEFAULT_CONFIG: dict[str, Any] = {
    "server": {
        "port": 18770,
    },
    "auto_archive_on_process": True,
    "protect_pinned_from_auto_archive": True,
}


def data_dir() -> Path:
    env = os.environ.get("MIND_PACK_DATA_DIR", "").strip()
    p = Path(env).expanduser() if env else (Path.home() / ".mind-pack")
    p.mkdir(parents=True, exist_ok=True)
    try:
        p.chmod(0o700)
    except OSError:
        pass
    return p


def config_path() -> Path:
    return data_dir() / "config.json"


def db_path() -> Path:
    return data_dir() / "pack.db"


def api_info_path() -> Path:
    return data_dir() / "api.json"


def load_config() -> dict[str, Any]:
    p = config_path()
    cfg = json.loads(json.dumps(DEFAULT_CONFIG))
    if p.exists():
        try:
            raw = json.loads(p.read_text(encoding="utf-8"))
            if isinstance(raw, dict):
                for k, v in raw.items():
                    if isinstance(v, dict) and isinstance(cfg.get(k), dict):
                        cfg[k].update(v)
                    else:
                        cfg[k] = v
        except Exception:
            pass
    return cfg


def init_config() -> Path:
    p = config_path()
    if not p.exists():
        p.write_text(json.dumps(DEFAULT_CONFIG, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        try:
            p.chmod(0o600)
        except OSError:
            pass
    return p


def now_ts() -> int:
    return int(time.time())


def today_start_ts() -> int:
    """Logical day boundary at 06:00 Beijing time."""
    now = datetime.now(BEIJING_TZ)
    logical = now - timedelta(hours=6)
    start = logical.replace(hour=6, minute=0, second=0, microsecond=0)
    return int(start.timestamp())


_DB_READY_PATH = ""


@contextmanager
def connect():
    conn = sqlite3.connect(str(db_path()), timeout=10)
    conn.row_factory = sqlite3.Row
    try:
        conn.execute("PRAGMA journal_mode=WAL")
        conn.execute("PRAGMA foreign_keys=ON")
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def _migrate_from_session_hub(conn: sqlite3.Connection) -> int:
    """One-time non-destructive import from ~/.session-hub/hub.db if pack.db is empty."""
    existing = conn.execute("SELECT COUNT(*) FROM notes").fetchone()[0]
    if existing > 0:
        return 0
    legacy_db = Path.home() / ".session-hub" / "hub.db"
    if not legacy_db.exists():
        return 0
    try:
        src = sqlite3.connect(str(legacy_db), timeout=5)
        src.row_factory = sqlite3.Row
        rows = src.execute(
            "SELECT id, content, tag, pinned, status, linked_conversation_id, source, created_at, updated_at FROM notes"
        ).fetchall()
        src.close()
    except Exception:
        return 0
    imported = 0
    for r in rows:
        conn.execute(
            """
            INSERT OR IGNORE INTO notes
                (id, content, tag, pinned, status, linked_conversation_id, source, client, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'antigravity', ?, ?)
            """,
            (
                r["id"],
                r["content"],
                r["tag"],
                r["pinned"],
                r["status"],
                r["linked_conversation_id"],
                r["source"] or "migrated",
                r["created_at"],
                r["updated_at"],
            ),
        )
        imported += 1
    return imported


def init_db() -> None:
    global _DB_READY_PATH
    cur = str(db_path())
    if _DB_READY_PATH == cur and Path(cur).exists():
        return
    with connect() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS notes (
                id TEXT PRIMARY KEY,
                content TEXT NOT NULL,
                tag TEXT NOT NULL DEFAULT '',
                pinned INTEGER NOT NULL DEFAULT 0,
                status TEXT NOT NULL DEFAULT 'active',
                linked_conversation_id TEXT NOT NULL DEFAULT '',
                source TEXT NOT NULL DEFAULT 'ui',
                client TEXT NOT NULL DEFAULT 'antigravity',
                created_at INTEGER NOT NULL,
                updated_at INTEGER NOT NULL
            );
            """
        )
        _migrate_from_session_hub(conn)
    _DB_READY_PATH = cur


def _row_to_dict(row: sqlite3.Row) -> dict[str, Any]:
    return {k: row[k] for k in row.keys()}


def list_notes(
    status: str = "active",
    q: str = "",
    tag: str = "",
    today_only: bool = False,
) -> list[dict[str, Any]]:
    init_db()
    clauses: list[str] = []
    params: list[Any] = []
    if status and status != "all":
        clauses.append("status = ?")
        params.append(status)
    if tag:
        clauses.append("tag = ?")
        params.append(tag)
    if q:
        clauses.append("(content LIKE ? OR tag LIKE ?)")
        like = f"%{q}%"
        params.extend([like, like])
    if today_only:
        clauses.append("created_at >= ?")
        params.append(today_start_ts())
    where = f"WHERE {' AND '.join(clauses)}" if clauses else ""
    sql = f"SELECT * FROM notes {where} ORDER BY pinned DESC, updated_at DESC, created_at DESC"
    with connect() as conn:
        rows = conn.execute(sql, params).fetchall()
    return [_row_to_dict(r) for r in rows]


def add_note(
    content: str,
    tag: str = "",
    pinned: bool = False,
    source: str = "ui",
    linked_conversation_id: str = "",
    client: str = "antigravity",
) -> dict[str, Any]:
    init_db()
    text = (content or "").strip()
    if not text:
        raise ValueError("便签内容不能为空")
    nid = f"n_{uuid.uuid4().hex[:10]}"
    ts = now_ts()
    with connect() as conn:
        conn.execute(
            """
            INSERT INTO notes (id, content, tag, pinned, status, linked_conversation_id, source, client, created_at, updated_at)
            VALUES (?, ?, ?, ?, 'active', ?, ?, ?, ?, ?)
            """,
            (
                nid,
                text,
                (tag or "").strip()[:24],
                1 if pinned else 0,
                (linked_conversation_id or "").strip(),
                (source or "ui").strip()[:40],
                (client or "antigravity").strip()[:24],
                ts,
                ts,
            ),
        )
        row = conn.execute("SELECT * FROM notes WHERE id = ?", (nid,)).fetchone()
    return _row_to_dict(row)


def update_note(nid: str, patch: dict[str, Any]) -> dict[str, Any] | None:
    init_db()
    allowed = {"content", "tag", "pinned", "status", "linked_conversation_id"}
    sets: list[str] = []
    params: list[Any] = []
    for k, v in patch.items():
        if k not in allowed:
            continue
        if k == "pinned":
            sets.append("pinned = ?")
            params.append(1 if v else 0)
        elif k == "status":
            if v in ("active", "archived"):
                sets.append("status = ?")
                params.append(v)
        elif k == "content":
            val = str(v).strip()
            if val:
                sets.append("content = ?")
                params.append(val)
        elif k == "tag":
            sets.append("tag = ?")
            params.append(str(v).strip()[:24])
        elif k == "linked_conversation_id":
            sets.append("linked_conversation_id = ?")
            params.append(str(v).strip())
    if not sets:
        with connect() as conn:
            row = conn.execute("SELECT * FROM notes WHERE id = ?", (nid,)).fetchone()
            return _row_to_dict(row) if row else None
    sets.append("updated_at = ?")
    params.append(now_ts())
    params.append(nid)
    with connect() as conn:
        conn.execute(f"UPDATE notes SET {', '.join(sets)} WHERE id = ?", params)
        row = conn.execute("SELECT * FROM notes WHERE id = ?", (nid,)).fetchone()
    return _row_to_dict(row) if row else None


def delete_note(nid: str) -> bool:
    init_db()
    with connect() as conn:
        cur = conn.execute("DELETE FROM notes WHERE id = ?", (nid,))
        return cur.rowcount > 0


def get_counts() -> dict[str, int]:
    init_db()
    with connect() as conn:
        active_notes = conn.execute("SELECT COUNT(*) FROM notes WHERE status = 'active'").fetchone()[0]
        pinned_notes = conn.execute("SELECT COUNT(*) FROM notes WHERE status = 'active' AND pinned = 1").fetchone()[0]
        today_notes = conn.execute(
            "SELECT COUNT(*) FROM notes WHERE status = 'active' AND created_at >= ?",
            (today_start_ts(),),
        ).fetchone()[0]
        archived_notes = conn.execute("SELECT COUNT(*) FROM notes WHERE status = 'archived'").fetchone()[0]
    return {
        "active_notes": int(active_notes),
        "pinned_notes": int(pinned_notes),
        "today_notes": int(today_notes),
        "archived_notes": int(archived_notes),
    }
