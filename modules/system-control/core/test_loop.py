"""测试沉淀与经验闭环引擎（SQLite 结构化存储 + 自动提纯压缩 + 同类建议归并）。

设计目标：
1. 提纯与压缩：每次测试只留核心量化指标、一句话核心发现、最多 3 个抢戏源和原子化建议，杜绝长文堆砌。
2. 同类自动归并：多次测试命中相同优化方向时，自动合并并累加印证次数（单次观察 → 重复出现 → 高频共性），避免凭单次测试偏颇改动。
3. 清晰易调用：SQLite 支撑插件界面与精准筛选，同时自动维护一份极简 Markdown 摘要（digest.md），供人或 Agent 低 token 读取。
"""
from __future__ import annotations

import json
import re
import sqlite3
import time
from difflib import SequenceMatcher
from pathlib import Path
from typing import Any

from board_store import CATEGORIES, create_issue
from context_xray import analyze_session as xray_analyze_session
from paths import LOOP_DB_PATH, LOOP_DIGEST_PATH, LOOP_DIR

TARGET_LAYERS = [
    "入口规则",
    "技能索引",
    "中段历史",
    "工具观测",
    "插件交互",
    "脚本调度",
    "工作流协同",
]

TEST_TYPES = [
    "context-xray",
    "prompt-ab",
    "skill-eval",
    "workflow",
    "other",
]

VALID_SUGGESTION_STATUS = {"observing", "ready", "promoted", "dismissed"}


def _now_str() -> str:
    return time.strftime("%Y-%m-%d %H:%M:%S")


def _clean_text(text: str, max_len: int = 160) -> str:
    """去除 Markdown 装饰、多余换行和空白，并做长度硬截断。"""
    s = str(text or "")
    s = re.sub(r"```[\s\S]*?```", " ", s)
    s = re.sub(r"[`*_#>]+", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    if len(s) > max_len:
        s = s[: max_len - 1].rstrip("，,、；;：: ") + "…"
    return s


def _normalize_category(raw: str) -> str:
    s = (raw or "").strip()
    if s in CATEGORIES:
        return s
    if any(k in s for k in ("规则", "表达", "上下文", "提示词", "篇幅")):
        return "规则与表达边界"
    if any(k in s for k in ("记忆", "知识", "索引", "路由", "目录", "历史", "折叠")):
        return "记忆与知识路由"
    if any(k in s for k in ("观测", "体检", "透视", "xray", "监控", "日志")):
        return "可观测与体检"
    if any(k in s for k in ("插件", "界面", "UI", "看板", "按钮", "交互")):
        return "插件与交互界面"
    if any(k in s for k in ("角色", "协作", "交接", "多智能体")):
        return "多角色协作机制"
    return "自动化与脚本链路"


def _normalize_layer(raw: str, hint: str = "") -> str:
    s = (raw or "").strip()
    if s in TARGET_LAYERS:
        return s
    text = f"{s} {hint}".lower()
    if any(k in text for k in ("历史", "折叠", "压缩", "中段", "稀释", "轮次")):
        return "中段历史"
    if any(k in text for k in ("技能", "skill", "索引", "按需加载", "裁剪")):
        return "技能索引"
    if any(k in text for k in ("xray", "透视", "观测", "体检", "拐点", "埋点")):
        return "工具观测"
    if any(k in text for k in ("插件", "看板", "界面", "ui", "弹窗", "按钮")):
        return "插件交互"
    if any(k in text for k in ("规则", "gemini.md", "agents.md", "口吻", "黑话", "首段")):
        return "入口规则"
    if any(k in text for k in ("脚本", "定时", "launchd", "daemon", "服务")):
        return "脚本调度"
    return "工作流协同"


def _normalize_topic(text: str) -> str:
    s = re.sub(r"[^0-9a-zA-Z\u4e00-\u9fff]+", "", (text or "").lower())
    return s


def _compute_confidence(count: int) -> str:
    if count >= 3:
        return "高频共性"
    if count == 2:
        return "重复出现"
    return "单次观察"


def _connect() -> sqlite3.Connection:
    LOOP_DIR.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(LOOP_DB_PATH), timeout=10)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    _init_schema(conn)
    return conn


def _init_schema(conn: sqlite3.Connection) -> None:
    conn.executescript(
        """
        CREATE TABLE IF NOT EXISTS test_runs (
            id TEXT PRIMARY KEY,
            created_at TEXT NOT NULL,
            test_type TEXT NOT NULL DEFAULT 'context-xray',
            session_id TEXT NOT NULL DEFAULT '',
            sample_name TEXT NOT NULL,
            scenario_tag TEXT NOT NULL DEFAULT '',
            metrics_json TEXT NOT NULL DEFAULT '{}',
            core_finding TEXT NOT NULL,
            distractors_json TEXT NOT NULL DEFAULT '[]',
            raw_note TEXT NOT NULL DEFAULT ''
        );

        CREATE TABLE IF NOT EXISTS suggestions (
            id TEXT PRIMARY KEY,
            fingerprint TEXT NOT NULL,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            target_layer TEXT NOT NULL,
            action_brief TEXT NOT NULL,
            evidence_count INTEGER NOT NULL DEFAULT 1,
            confidence TEXT NOT NULL DEFAULT '单次观察',
            status TEXT NOT NULL DEFAULT 'observing',
            promoted_issue_code TEXT NOT NULL DEFAULT '',
            first_seen_at TEXT NOT NULL,
            last_seen_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS run_suggestion_links (
            run_id TEXT NOT NULL,
            suggestion_id TEXT NOT NULL,
            evidence_note TEXT NOT NULL DEFAULT '',
            created_at TEXT NOT NULL,
            PRIMARY KEY (run_id, suggestion_id),
            FOREIGN KEY (run_id) REFERENCES test_runs(id) ON DELETE CASCADE,
            FOREIGN KEY (suggestion_id) REFERENCES suggestions(id) ON DELETE CASCADE
        );
        """
    )


def _next_code(conn: sqlite3.Connection, table: str, prefix: str) -> str:
    rows = conn.execute(f"SELECT id FROM {table}").fetchall()
    max_num = 0
    for r in rows:
        m = re.search(rf"^{re.escape(prefix)}-(\d+)$", str(r["id"] or ""))
        if m:
            max_num = max(max_num, int(m.group(1)))
    return f"{prefix}-{max_num + 1:03d}"


def _extract_xray_metrics(session_id: str) -> tuple[dict[str, Any], str]:
    """当提供 session_id 时，从真实日志抽取轻量量化指标。"""
    if not session_id:
        return {}, ""
    try:
        res = xray_analyze_session(session_id, hide_engineering=True)
        if not res.get("ok"):
            return {}, ""
        summary = res.get("summary") or {}
        turns = res.get("turns") or []
        first_rule_share = None
        last_rule_share = None
        last_hist_share = None
        if turns:
            for seg in turns[0].get("context_segments") or []:
                if "全局规则" in str(seg.get("label") or ""):
                    first_rule_share = seg.get("share")
            for seg in turns[-1].get("context_segments") or []:
                lbl = str(seg.get("label") or "")
                if "全局规则" in lbl:
                    last_rule_share = seg.get("share")
                elif "历史" in lbl:
                    last_hist_share = seg.get("share")
        metrics = {
            "turns": summary.get("total_turns") or len(turns),
            "peak_tokens": summary.get("peak_window_tokens") or 0,
            "friction_turns": len(summary.get("friction_turns") or []),
            "rule_share_start": first_rule_share,
            "rule_share_end": last_rule_share,
            "history_share_end": last_hist_share,
        }
        return metrics, str(res.get("title") or "")
    except Exception:
        return {}, ""


def _find_matching_suggestion(
    conn: sqlite3.Connection,
    category: str,
    target_layer: str,
    title: str,
    merge_into: str = "",
) -> sqlite3.Row | None:
    if merge_into:
        row = conn.execute("SELECT * FROM suggestions WHERE id = ?", (merge_into.strip(),)).fetchone()
        if row:
            return row

    norm_new = _normalize_topic(title)
    if not norm_new:
        return None
    fp = f"{category}|{target_layer}|{norm_new}"
    exact = conn.execute("SELECT * FROM suggestions WHERE fingerprint = ?", (fp,)).fetchone()
    if exact:
        return exact

    # 同分类 + 同改动层下做语义/字符相似度归并，防止换个说法就多出一条重复建议
    candidates = conn.execute(
        "SELECT * FROM suggestions WHERE category = ? AND target_layer = ? AND status != 'dismissed'",
        (category, target_layer),
    ).fetchall()
    best_row = None
    best_ratio = 0.0
    for c in candidates:
        old_norm = _normalize_topic(str(c["title"] or ""))
        if not old_norm:
            continue
        if norm_new in old_norm or old_norm in norm_new:
            ratio = 0.92
        else:
            ratio = SequenceMatcher(None, norm_new, old_norm).ratio()
        if ratio > best_ratio:
            best_ratio = ratio
            best_row = c
    if best_row is not None and best_ratio >= 0.62:
        return best_row
    return None


def _recalc_suggestion(conn: sqlite3.Connection, suggestion_id: str) -> None:
    row = conn.execute("SELECT * FROM suggestions WHERE id = ?", (suggestion_id,)).fetchone()
    if not row:
        return
    cnt = int(
        conn.execute(
            "SELECT COUNT(*) AS c FROM run_suggestion_links WHERE suggestion_id = ?",
            (suggestion_id,),
        ).fetchone()["c"]
    )
    if cnt <= 0:
        conn.execute("DELETE FROM suggestions WHERE id = ?", (suggestion_id,))
        return
    conf = _compute_confidence(cnt)
    status = str(row["status"] or "observing")
    if status == "observing" and cnt >= 3:
        status = "ready"
    last_row = conn.execute(
        "SELECT MAX(created_at) AS t FROM run_suggestion_links WHERE suggestion_id = ?",
        (suggestion_id,),
    ).fetchone()
    last_seen = str(last_row["t"] or row["last_seen_at"])
    conn.execute(
        """
        UPDATE suggestions
        SET evidence_count = ?, confidence = ?, status = ?, last_seen_at = ?
        WHERE id = ?
        """,
        (cnt, conf, status, last_seen, suggestion_id),
    )


def _format_tokens(val: Any) -> str:
    try:
        n = float(val)
    except Exception:
        return ""
    if n <= 0:
        return ""
    if n >= 1000:
        return f"{n / 1000:.1f}K"
    return f"{int(n)}"


def _build_digest_markdown(data: dict[str, Any]) -> str:
    counts = data["counts"]
    lines = [
        "# 系统中控 · 测试沉淀与经验浓缩摘要",
        "",
        f"> 更新时间：{_now_str()} | 累计测试：{counts['runs']} 次 | 沉淀优化方向：{counts['suggestions']} 项（高频共性 {counts['high_confidence']} / 重复出现 {counts['medium_confidence']} / 待集中优化 {counts['ready']} / 已转看板 {counts['promoted']}）",
        "",
        "## 一、聚合优化方向（按印证次数降序）",
        "",
    ]
    suggestions = [s for s in data["suggestions"] if s["status"] != "dismissed"]
    if not suggestions:
        lines.append("- 暂无沉淀记录。")
    else:
        for s in suggestions:
            tag = f"[{s['id']}] [{s['confidence']} ×{s['evidence_count']}] [{s['target_layer']} / {s['category']}]"
            status_map = {
                "observing": "观察中",
                "ready": "可集中优化",
                "promoted": f"已转看板 {s['promoted_issue_code']}",
                "dismissed": "已搁置",
            }
            st = status_map.get(s["status"], s["status"])
            lines.append(f"- **{tag} {s['title']}**（{st}）")
            lines.append(f"  - 改法：{s['action_brief']}")
            if s["evidences"]:
                ev_str = "；".join(
                    f"{ev['run_id']}({ev['sample_name']}): {ev['evidence_note']}"
                    for ev in s["evidences"][:4]
                )
                lines.append(f"  - 印证：{ev_str}")
    lines.extend(["", "## 二、最近测试提纯卡片（最多展示 12 条）", ""])
    runs = data["runs"][:12]
    if not runs:
        lines.append("- 暂无测试记录。")
    else:
        for r in runs:
            m = r.get("metrics") or {}
            m_parts = []
            if m.get("turns"):
                m_parts.append(f"{m['turns']}轮")
            if m.get("peak_tokens"):
                m_parts.append(f"峰值{_format_tokens(m['peak_tokens'])}")
            if m.get("rule_share_end") is not None:
                m_parts.append(f"尾段规则{m['rule_share_end']}%")
            m_txt = f"（{' · '.join(m_parts)}）" if m_parts else ""
            lines.append(f"- **{r['id']}** `{r['test_type']}` {r['sample_name']}{m_txt} — {r['core_finding']}")
            if r["distractors"]:
                lines.append(f"  - 抢戏源：{' / '.join(r['distractors'])}")
    lines.append("")
    return "\n".join(lines)


def _write_digest_file(data: dict[str, Any]) -> str:
    md = _build_digest_markdown(data)
    LOOP_DIR.mkdir(parents=True, exist_ok=True)
    LOOP_DIGEST_PATH.write_text(md, encoding="utf-8")
    return md


def load_loop_summary(
    status: str = "",
    category: str = "",
    min_count: int = 0,
    write_digest: bool = False,
) -> dict[str, Any]:
    with _connect() as conn:
        run_rows = conn.execute(
            "SELECT * FROM test_runs ORDER BY created_at DESC, id DESC"
        ).fetchall()
        sug_rows = conn.execute(
            """
            SELECT * FROM suggestions
            ORDER BY
                CASE status
                    WHEN 'ready' THEN 0
                    WHEN 'observing' THEN 1
                    WHEN 'promoted' THEN 2
                    ELSE 3
                END,
                evidence_count DESC,
                last_seen_at DESC
            """
        ).fetchall()
        link_rows = conn.execute(
            """
            SELECT l.run_id, l.suggestion_id, l.evidence_note, l.created_at,
                   r.sample_name, r.session_id, r.scenario_tag
            FROM run_suggestion_links l
            JOIN test_runs r ON r.id = l.run_id
            ORDER BY l.created_at DESC
            """
        ).fetchall()

    ev_by_sug: dict[str, list[dict[str, Any]]] = {}
    sug_by_run: dict[str, list[str]] = {}
    for lr in link_rows:
        sid = str(lr["suggestion_id"])
        rid = str(lr["run_id"])
        ev_by_sug.setdefault(sid, []).append(
            {
                "run_id": rid,
                "sample_name": str(lr["sample_name"]),
                "session_id": str(lr["session_id"]),
                "scenario_tag": str(lr["scenario_tag"]),
                "evidence_note": str(lr["evidence_note"]),
                "created_at": str(lr["created_at"]),
            }
        )
        sug_by_run.setdefault(rid, []).append(sid)

    runs: list[dict[str, Any]] = []
    for r in run_rows:
        try:
            metrics = json.loads(r["metrics_json"] or "{}")
        except Exception:
            metrics = {}
        try:
            distractors = json.loads(r["distractors_json"] or "[]")
        except Exception:
            distractors = []
        rid = str(r["id"])
        runs.append(
            {
                "id": rid,
                "created_at": str(r["created_at"]),
                "test_type": str(r["test_type"]),
                "session_id": str(r["session_id"]),
                "sample_name": str(r["sample_name"]),
                "scenario_tag": str(r["scenario_tag"]),
                "metrics": metrics,
                "core_finding": str(r["core_finding"]),
                "distractors": distractors,
                "raw_note": str(r["raw_note"]),
                "suggestion_ids": sug_by_run.get(rid, []),
            }
        )

    all_suggestions: list[dict[str, Any]] = []
    for s in sug_rows:
        sid = str(s["id"])
        all_suggestions.append(
            {
                "id": sid,
                "title": str(s["title"]),
                "category": str(s["category"]),
                "target_layer": str(s["target_layer"]),
                "action_brief": str(s["action_brief"]),
                "evidence_count": int(s["evidence_count"]),
                "confidence": str(s["confidence"]),
                "status": str(s["status"]),
                "promoted_issue_code": str(s["promoted_issue_code"]),
                "first_seen_at": str(s["first_seen_at"]),
                "last_seen_at": str(s["last_seen_at"]),
                "evidences": ev_by_sug.get(sid, []),
            }
        )

    counts = {
        "runs": len(runs),
        "suggestions": len([s for s in all_suggestions if s["status"] != "dismissed"]),
        "high_confidence": len([s for s in all_suggestions if s["evidence_count"] >= 3 and s["status"] != "dismissed"]),
        "medium_confidence": len([s for s in all_suggestions if s["evidence_count"] == 2 and s["status"] != "dismissed"]),
        "ready": len([s for s in all_suggestions if s["status"] == "ready"]),
        "promoted": len([s for s in all_suggestions if s["status"] == "promoted"]),
    }

    filtered = all_suggestions
    if status and status != "全部":
        filtered = [s for s in filtered if s["status"] == status]
    if category and category != "全部":
        filtered = [s for s in filtered if s["category"] == category]
    if min_count > 0:
        filtered = [s for s in filtered if s["evidence_count"] >= min_count]

    full_payload = {
        "ok": True,
        "db_path": str(LOOP_DB_PATH),
        "digest_path": str(LOOP_DIGEST_PATH),
        "categories": CATEGORIES,
        "target_layers": TARGET_LAYERS,
        "test_types": TEST_TYPES,
        "counts": counts,
        "runs": runs,
        "suggestions": all_suggestions,
    }
    digest_md = _write_digest_file(full_payload) if write_digest or not LOOP_DIGEST_PATH.exists() else _build_digest_markdown(full_payload)

    return {
        **full_payload,
        "suggestions": filtered,
        "digest": digest_md,
    }


def record_test_run(payload: dict[str, Any]) -> dict[str, Any]:
    """写入一条测试提纯卡片，并自动归并关联的优化建议。"""
    test_type = str(payload.get("test_type") or "context-xray").strip()
    if test_type not in TEST_TYPES:
        test_type = "other"

    session_id = str(payload.get("session_id") or "").strip()
    auto_metrics, auto_title = _extract_xray_metrics(session_id) if session_id else ({}, "")

    sample_name = _clean_text(str(payload.get("sample_name") or auto_title or session_id or "未命名测试样本"), 80)
    scenario_tag = _clean_text(str(payload.get("scenario_tag") or ""), 40)
    core_finding = _clean_text(str(payload.get("core_finding") or ""), 180)
    if not core_finding:
        return {"ok": False, "error": "请填写提纯后的核心发现（core_finding）"}

    raw_distractors = payload.get("distractors") or []
    if isinstance(raw_distractors, str):
        raw_distractors = [x.strip() for x in re.split(r"[\n;；,，、|]+", raw_distractors) if x.strip()]
    distractors = [_clean_text(x, 60) for x in raw_distractors if str(x).strip()][:3]

    user_metrics = payload.get("metrics") if isinstance(payload.get("metrics"), dict) else {}
    metrics = {**auto_metrics, **{k: v for k, v in user_metrics.items() if v is not None and v != ""}}

    raw_note = _clean_text(str(payload.get("raw_note") or ""), 600)
    now = _now_str()

    raw_suggestions = payload.get("suggestions") or []
    if isinstance(raw_suggestions, str):
        # 兼容极简表单：多行文本，每行一条建议（可选用「|」分隔标题与改法）
        parsed: list[dict[str, Any]] = []
        for line in raw_suggestions.splitlines():
            t = line.strip().lstrip("-*•0123456789.、 ")
            if not t:
                continue
            if "|" in t:
                parts = [p.strip() for p in t.split("|", 1)]
                parsed.append({"title": parts[0], "action_brief": parts[1]})
            else:
                parsed.append({"title": t[:36], "action_brief": t})
        raw_suggestions = parsed

    created_suggestions: list[dict[str, Any]] = []
    merged_suggestions: list[dict[str, Any]] = []

    with _connect() as conn:
        run_id = _next_code(conn, "test_runs", "TR")
        conn.execute(
            """
            INSERT INTO test_runs
                (id, created_at, test_type, session_id, sample_name, scenario_tag,
                 metrics_json, core_finding, distractors_json, raw_note)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                run_id,
                now,
                test_type,
                session_id,
                sample_name,
                scenario_tag,
                json.dumps(metrics, ensure_ascii=False),
                core_finding,
                json.dumps(distractors, ensure_ascii=False),
                raw_note,
            ),
        )

        for item in raw_suggestions:
            if not isinstance(item, dict):
                continue
            title = _clean_text(str(item.get("title") or ""), 42)
            action_brief = _clean_text(str(item.get("action_brief") or title), 140)
            if not title:
                continue
            category = _normalize_category(str(item.get("category") or f"{title} {action_brief}"))
            target_layer = _normalize_layer(str(item.get("target_layer") or ""), f"{title} {action_brief}")
            evidence_note = _clean_text(str(item.get("evidence_note") or core_finding), 100)
            merge_into = str(item.get("merge_into") or "").strip()

            existing = _find_matching_suggestion(conn, category, target_layer, title, merge_into=merge_into)
            if existing is not None:
                sid = str(existing["id"])
                conn.execute(
                    """
                    INSERT OR REPLACE INTO run_suggestion_links
                        (run_id, suggestion_id, evidence_note, created_at)
                    VALUES (?, ?, ?, ?)
                    """,
                    (run_id, sid, evidence_note, now),
                )
                _recalc_suggestion(conn, sid)
                updated = conn.execute("SELECT evidence_count, confidence FROM suggestions WHERE id = ?", (sid,)).fetchone()
                merged_suggestions.append(
                    {
                        "id": sid,
                        "title": str(existing["title"]),
                        "evidence_count": int(updated["evidence_count"]),
                        "confidence": str(updated["confidence"]),
                    }
                )
            else:
                sid = _next_code(conn, "suggestions", "OPT")
                fp = f"{category}|{target_layer}|{_normalize_topic(title)}"
                conn.execute(
                    """
                    INSERT INTO suggestions
                        (id, fingerprint, title, category, target_layer, action_brief,
                         evidence_count, confidence, status, promoted_issue_code,
                         first_seen_at, last_seen_at)
                    VALUES (?, ?, ?, ?, ?, ?, 1, '单次观察', 'observing', '', ?, ?)
                    """,
                    (sid, fp, title, category, target_layer, action_brief, now, now),
                )
                conn.execute(
                    """
                    INSERT INTO run_suggestion_links
                        (run_id, suggestion_id, evidence_note, created_at)
                    VALUES (?, ?, ?, ?)
                    """,
                    (run_id, sid, evidence_note, now),
                )
                created_suggestions.append({"id": sid, "title": title})
        conn.commit()

    summary = load_loop_summary(write_digest=True)
    return {
        "ok": True,
        "run_id": run_id,
        "created_suggestions": created_suggestions,
        "merged_suggestions": merged_suggestions,
        "loop": summary,
    }


def update_suggestion_status(suggestion_id: str, status: str) -> dict[str, Any]:
    sid = (suggestion_id or "").strip()
    st = (status or "").strip()
    if st not in VALID_SUGGESTION_STATUS:
        return {"ok": False, "error": f"无效状态：{st}"}
    with _connect() as conn:
        row = conn.execute("SELECT id FROM suggestions WHERE id = ?", (sid,)).fetchone()
        if not row:
            return {"ok": False, "error": f"未找到优化建议：{sid}"}
        conn.execute("UPDATE suggestions SET status = ? WHERE id = ?", (st, sid))
        conn.commit()
    summary = load_loop_summary(write_digest=True)
    return {"ok": True, "id": sid, "status": st, "loop": summary}


def promote_suggestion_to_issue(suggestion_id: str, severity: str = "P1 反复摩擦") -> dict[str, Any]:
    """把沉淀成熟的高频建议一键转为飞书「Harness 改进看板」正式需求。"""
    sid = (suggestion_id or "").strip()
    with _connect() as conn:
        s = conn.execute("SELECT * FROM suggestions WHERE id = ?", (sid,)).fetchone()
        if not s:
            return {"ok": False, "error": f"未找到优化建议：{sid}"}
        evs = conn.execute(
            """
            SELECT l.run_id, l.evidence_note, r.sample_name
            FROM run_suggestion_links l
            JOIN test_runs r ON r.id = l.run_id
            WHERE l.suggestion_id = ?
            ORDER BY l.created_at DESC
            """,
            (sid,),
        ).fetchall()

    ev_lines = [f"- {e['run_id']}（{e['sample_name']}）：{e['evidence_note']}" for e in evs[:6]]
    detail = (
        f"来源：系统中控测试沉淀 {sid}（{s['confidence']}，累计 {s['evidence_count']} 次印证）\n"
        f"建议改法：{s['action_brief']}\n"
        + ("印证记录：\n" + "\n".join(ev_lines) if ev_lines else "")
    )
    created = create_issue(
        {
            "title": str(s["title"]),
            "category": str(s["category"]),
            "severity": severity,
            "detail": detail,
            "target": str(s["target_layer"]),
        }
    )
    if not created.get("ok"):
        return created

    issue_code = str(created.get("code") or "")
    with _connect() as conn:
        conn.execute(
            "UPDATE suggestions SET status = 'promoted', promoted_issue_code = ? WHERE id = ?",
            (issue_code, sid),
        )
        conn.commit()

    summary = load_loop_summary(write_digest=True)
    return {
        "ok": True,
        "suggestion_id": sid,
        "issue_code": issue_code,
        "board": created.get("board"),
        "loop": summary,
    }


def delete_test_run(run_id: str) -> dict[str, Any]:
    rid = (run_id or "").strip()
    with _connect() as conn:
        row = conn.execute("SELECT id FROM test_runs WHERE id = ?", (rid,)).fetchone()
        if not row:
            return {"ok": False, "error": f"未找到测试记录：{rid}"}
        linked = [
            str(r["suggestion_id"])
            for r in conn.execute(
                "SELECT suggestion_id FROM run_suggestion_links WHERE run_id = ?", (rid,)
            ).fetchall()
        ]
        conn.execute("DELETE FROM test_runs WHERE id = ?", (rid,))
        for sid in linked:
            _recalc_suggestion(conn, sid)
        conn.commit()
    summary = load_loop_summary(write_digest=True)
    return {"ok": True, "deleted": rid, "loop": summary}
