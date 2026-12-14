#!/usr/bin/env python3
"""Unified L0 shared blackboard (~/.harness/blackboard.json) with TTL cache and atomic writes."""

from __future__ import annotations

import concurrent.futures
import copy
import json
import os
import re
import threading
import time
import uuid
from datetime import datetime
from pathlib import Path
from typing import Any, Callable

DEFAULT_BLACKBOARD_PATH = Path.home() / ".harness" / "blackboard.json"
DEFAULT_TTL_SEC = 30
MAX_BLACKBOARD_BYTES = 2048

_BOARD_LOCK = threading.Lock()
_MEM_CACHE: dict[str, dict[str, Any]] = {}


def blackboard_path(override: Path | str | None = None) -> Path:
    if override is not None:
        return Path(override).expanduser()
    env_p = os.environ.get("HARNESS_BLACKBOARD_PATH", "").strip()
    if env_p:
        return Path(env_p).expanduser()
    return DEFAULT_BLACKBOARD_PATH


def _truncate(text: str, limit: int) -> str:
    clean = re.sub(r"\s+", " ", str(text or "")).strip()
    if len(clean) <= limit:
        return clean
    return clean[: max(1, limit - 1)].rstrip("，。、；： ") + "…"


def _extract_alerts(plugin_id: str, online: bool, lines: list[str]) -> list[str]:
    alerts: list[str] = []

    def add(item: str) -> None:
        t = _truncate(item, 28)
        if t and t not in alerts and len(alerts) < 2:
            alerts.append(t)

    if not online:
        add("服务离线")

    full = "\n".join(lines)

    if plugin_id == "system-control":
        m_fail = re.search(r"FAIL\s+([1-9]\d*)", full)
        if m_fail:
            add(f"健康检查FAIL {m_fail.group(1)}项")
        m_warn = re.search(r"WARN\s+([1-9]\d*)", full)
        if m_warn:
            add(f"健康检查WARN {m_warn.group(1)}项")
        m_proc = re.search(r"([1-9]\d*)\s*项异常", full)
        if m_proc:
            add(f"守护进程{m_proc.group(1)}项异常")
    elif plugin_id == "ceo-console":
        m_unread = re.search(r"未读通讯\s*([1-9]\d*)", full)
        if m_unread:
            add(f"未读通讯{m_unread.group(1)}条")
        m_dec = re.search(r"待拍板\s*([1-9]\d*)", full)
        if m_dec:
            add(f"待拍板{m_dec.group(1)}项")
    elif plugin_id == "tiny-inbox":
        m_unread = re.search(r"未读\s*([1-9]\d*)\s*条", full)
        if m_unread:
            add(f"未读消息{m_unread.group(1)}条")
        m_todo = re.search(r"待办\s*([1-9]\d*)\s*件", full)
        if m_todo:
            add(f"待办{m_todo.group(1)}件")
        m_fix = re.search(r"待纠偏\s*([1-9]\d*)\s*条", full)
        if m_fix:
            add(f"待纠偏{m_fix.group(1)}条")
    elif plugin_id == "daily-session-hub":
        m_todo = re.search(r"未完成待办\s*([1-9]\d*)\s*项", full)
        if m_todo:
            add(f"未完成待办{m_todo.group(1)}项")
    elif plugin_id == "mind-pack":
        m_pin = re.search(r"置顶\s*([1-9]\d*)", full)
        if m_pin:
            add(f"置顶便签{m_pin.group(1)}条")
    elif plugin_id == "role-manager":
        if "记忆超限" in full and "无超限" not in full:
            add("存在角色记忆超限")
        m_wish = re.search(r"意见本未闭\s*([1-9]\d*)\s*条", full)
        if m_wish:
            add(f"意见本未闭{m_wish.group(1)}条")
        m_health = re.search(r"健康告警：\s*([1-9]\d*)", full)
        if m_health:
            add(f"结构告警{m_health.group(1)}项")
    elif plugin_id == "praise-me":
        m_fail = re.search(r"失败熔断\s*([1-9]\d*)", full)
        if m_fail:
            add(f"队列熔断{m_fail.group(1)}条")
        m_p0 = re.search(r"P0\s*优先\s*([1-9]\d*)", full)
        if m_p0:
            add(f"P0战绩{m_p0.group(1)}条")

    if not alerts:
        for ln in lines:
            if any(k in ln for k in ("超时", "失败", "报错", "异常")) and not re.search(r"0\s*(?:项|条|个)", ln):
                add(ln.lstrip("- ").strip())
                break

    return alerts


def extract_l0_entry(
    plugin_id: str,
    name: str,
    online: bool,
    brief_text: str,
) -> dict[str, Any]:
    lines = [ln.strip() for ln in str(brief_text or "").splitlines() if ln.strip()]
    first_line = lines[0] if lines else ""
    first_line = re.sub(r"^\[[^\]]+简报\]\s*", "", first_line).strip()
    if not first_line:
        first_line = "在线（暂无摘要）" if online else "服务离线"

    return {
        "name": str(name or plugin_id),
        "online": bool(online),
        "updated_at": datetime.now().strftime("%H:%M:%S"),
        "summary": _truncate(first_line, 58),
        "alerts": _extract_alerts(plugin_id, bool(online), lines),
    }


def _empty_board(ttl_sec: int = DEFAULT_TTL_SEC) -> dict[str, Any]:
    return {
        "version": 1,
        "updated_at": "",
        "updated_ts": 0,
        "ttl_sec": int(ttl_sec),
        "plugins": {},
    }


def _fit_within_budget(board: dict[str, Any], max_bytes: int = MAX_BLACKBOARD_BYTES) -> bytes:
    """Serialize blackboard JSON and guarantee total size <= max_bytes."""
    data = copy.deepcopy(board)

    def _dump(obj: dict[str, Any], compact: bool = False) -> bytes:
        if compact:
            txt = json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n"
        else:
            txt = json.dumps(obj, ensure_ascii=False, indent=2) + "\n"
        return txt.encode("utf-8")

    raw = _dump(data, compact=False)
    if len(raw) <= max_bytes:
        return raw

    # Pass 1: tighten summary & alert lengths while keeping readable indent=2
    for entry in (data.get("plugins") or {}).values():
        if isinstance(entry, dict):
            entry["summary"] = _truncate(str(entry.get("summary") or ""), 40)
            entry["alerts"] = [_truncate(str(a), 20) for a in (entry.get("alerts") or [])[:1]]
    raw = _dump(data, compact=False)
    if len(raw) <= max_bytes:
        return raw

    # Pass 2: compact JSON without indentation
    raw = _dump(data, compact=True)
    if len(raw) <= max_bytes:
        return raw

    # Pass 3: aggressive truncation for extreme plugin counts
    for entry in (data.get("plugins") or {}).values():
        if isinstance(entry, dict):
            entry["summary"] = _truncate(str(entry.get("summary") or ""), 24)
            entry["alerts"] = []
    return _dump(data, compact=True)


def write_blackboard(board: dict[str, Any], *, path: Path | str | None = None) -> int:
    """Atomically write blackboard JSON via temp file + os.replace. Returns byte size."""
    fp = blackboard_path(path)
    fp.parent.mkdir(parents=True, exist_ok=True)
    raw = _fit_within_budget(board, MAX_BLACKBOARD_BYTES)
    tmp = fp.parent / f".blackboard.{os.getpid()}.{uuid.uuid4().hex[:8]}.tmp"
    try:
        with open(tmp, "wb") as f:
            f.write(raw)
            f.flush()
            os.fsync(f.fileno())
        os.replace(tmp, fp)
    finally:
        if tmp.exists():
            try:
                tmp.unlink()
            except OSError:
                pass
    _MEM_CACHE[str(fp)] = copy.deepcopy(board)
    return len(raw)


def read_blackboard(*, path: Path | str | None = None) -> dict[str, Any]:
    fp = blackboard_path(path)
    if not fp.is_file():
        return _empty_board()
    try:
        data = json.loads(fp.read_text(encoding="utf-8"))
        if isinstance(data, dict) and isinstance(data.get("plugins"), dict):
            return data
    except Exception:
        pass
    return _empty_board()


def is_fresh(board: dict[str, Any], ttl_sec: int = DEFAULT_TTL_SEC) -> bool:
    if not isinstance(board, dict):
        return False
    plugins = board.get("plugins")
    if not isinstance(plugins, dict) or not plugins:
        return False
    updated_ts = float(board.get("updated_ts") or 0)
    if updated_ts <= 0:
        return False
    eff_ttl = max(1, int(ttl_sec or board.get("ttl_sec") or DEFAULT_TTL_SEC))
    return (time.time() - updated_ts) <= eff_ttl


def get_l0_snapshot(
    members: list[dict[str, Any]],
    *,
    force: bool = False,
    ttl_sec: int = DEFAULT_TTL_SEC,
    brief_fetcher: Callable[[dict[str, Any]], tuple[dict[str, Any], str]] | None = None,
    path: Path | str | None = None,
) -> tuple[dict[str, Any], bool]:
    """Return (l0_board, cache_hit). Reads TTL-cached ~/.harness/blackboard.json before refreshing."""
    fp = blackboard_path(path)
    key = str(fp)

    with _BOARD_LOCK:
        if not force:
            cached = _MEM_CACHE.get(key)
            if cached and is_fresh(cached, ttl_sec=ttl_sec):
                return copy.deepcopy(cached), True
            disk = read_blackboard(path=fp)
            if is_fresh(disk, ttl_sec=ttl_sec):
                _MEM_CACHE[key] = copy.deepcopy(disk)
                return disk, True

    # Refresh outside lock or under lock? Refresh in parallel then commit under lock
    plugin_members = [m for m in members if m.get("plugin_id") and m.get("plugin_id") != "main-assistant"]
    plugins_map: dict[str, dict[str, Any]] = {}

    if brief_fetcher and plugin_members:
        with concurrent.futures.ThreadPoolExecutor(max_workers=min(7, max(1, len(plugin_members)))) as ex:
            futs = [ex.submit(brief_fetcher, m) for m in plugin_members]
            for fut in concurrent.futures.as_completed(futs):
                try:
                    m, out = fut.result()
                except Exception:
                    continue
                pid = str(m.get("plugin_id") or "")
                if not pid:
                    continue
                plugins_map[pid] = extract_l0_entry(
                    pid,
                    str(m.get("name") or pid),
                    bool(m.get("online", False)),
                    out,
                )
    else:
        for m in plugin_members:
            pid = str(m.get("plugin_id") or "")
            if pid:
                plugins_map[pid] = extract_l0_entry(
                    pid,
                    str(m.get("name") or pid),
                    bool(m.get("online", False)),
                    "",
                )

    now_ts = int(time.time())
    board = {
        "version": 1,
        "updated_at": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "updated_ts": now_ts,
        "ttl_sec": int(ttl_sec),
        "plugins": dict(sorted(plugins_map.items())),
    }

    with _BOARD_LOCK:
        write_blackboard(board, path=fp)
        return copy.deepcopy(board), False


def update_plugin_entry(
    plugin_id: str,
    name: str,
    online: bool,
    brief_text: str,
    *,
    path: Path | str | None = None,
) -> dict[str, Any]:
    """Incrementally update a single plugin's L0 entry after an on-demand L1 fetch."""
    if not plugin_id or plugin_id == "main-assistant":
        return {}
    fp = blackboard_path(path)
    with _BOARD_LOCK:
        board = read_blackboard(path=fp)
        plugins = board.get("plugins") if isinstance(board.get("plugins"), dict) else {}
        plugins[plugin_id] = extract_l0_entry(plugin_id, name, online, brief_text)
        board["version"] = 1
        board["plugins"] = dict(sorted(plugins.items()))
        board["updated_at"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        board["updated_ts"] = int(time.time())
        board.setdefault("ttl_sec", DEFAULT_TTL_SEC)
        write_blackboard(board, path=fp)
        return copy.deepcopy(board)


def format_l0_context(
    board: dict[str, Any],
    *,
    exclude_plugin_ids: set[str] | None = None,
) -> str:
    """Format non-target plugins as concise 1-line L0 background items."""
    plugins = board.get("plugins") if isinstance(board, dict) else None
    if not isinstance(plugins, dict) or not plugins:
        return ""
    skip = exclude_plugin_ids or set()
    lines: list[str] = []
    for pid, info in plugins.items():
        if pid in skip or not isinstance(info, dict):
            continue
        name = str(info.get("name") or pid)
        status = "在线" if info.get("online") else "离线"
        summary = str(info.get("summary") or "").strip()
        alerts = [str(a) for a in (info.get("alerts") or []) if str(a).strip()]
        alert_str = f" [告警: {'；'.join(alerts)}]" if alerts else ""
        lines.append(f"- {name}（{status}）：{summary}{alert_str}")
    return "\n".join(lines)
