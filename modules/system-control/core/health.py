"""4 维度 12 项通用 Harness 健康度检验模型与历史走势记录。"""
from __future__ import annotations

import json
import os
import plistlib
import re
import shutil
import subprocess
import time
from datetime import datetime
from pathlib import Path
from typing import Any

from board_store import load_board_data
from paths import (
    AGENTS_DIR,
    BACKUP_DIR,
    CSV_FILES,
    DATA_DIR,
    HEALTH_HISTORY_PATH,
    HOME,
    WORKSPACE,
)

STATUS_SCORE = {"PASS": 100, "WARN": 60, "FAIL": 20}
_ICLOUD_CACHE: dict[str, Any] = {"ts": 0.0, "found": []}
_ICLOUD_CACHE_TTL = 60.0


def _file_kb(p: Path) -> float:
    return round(p.stat().st_size / 1024, 1) if p.exists() else 0.0


def _check_entry_size() -> dict[str, Any]:
    agents_kb = _file_kb(WORKSPACE / "AGENTS.md")
    gemini_kb = _file_kb(HOME / ".gemini" / "config" / "GEMINI.md")
    mx = max(agents_kb, gemini_kb)
    if mx > 25:
        st = "FAIL"
    elif mx > 15:
        st = "WARN"
    else:
        st = "PASS"
    return {
        "id": "entry-size",
        "num": 1,
        "dim": "上下文负载",
        "name": "常驻入口体积",
        "status": st,
        "reading": f"AGENTS {agents_kb} KB / GEMINI {gemini_kb} KB",
        "detail": "单文件 15 KB 内为健康，超过 25 KB 易触发截断或规则忽略。",
        "target": "当前工作区/AGENTS.md & ~/.gemini/config/GEMINI.md",
    }


def _check_memory_freshness() -> dict[str, Any]:
    mem_path = WORKSPACE / "09_主助手" / "MEMORY.md"
    if not mem_path.exists():
        return {
            "id": "memory-fresh",
            "num": 2,
            "dim": "上下文负载",
            "name": "记忆新鲜度与容量",
            "status": "WARN",
            "reading": "未找到 MEMORY.md",
            "detail": "检查 09_主助手/MEMORY.md 路径。",
            "target": str(mem_path),
        }
    text = mem_path.read_text(encoding="utf-8", errors="ignore")
    kb = _file_kb(mem_path)
    dates = re.findall(r"last_activated\*{0,2}\s*[:：]\s*(\d{4}-\d{2}-\d{2})", text)
    total = len(dates)
    now = datetime.now()
    stale = 0
    recent7 = 0
    for d in dates:
        try:
            delta = (now - datetime.strptime(d, "%Y-%m-%d")).days
            if delta > 28:
                stale += 1
            if delta <= 7:
                recent7 += 1
        except ValueError:
            pass
    stale_pct = round(stale * 100 / total) if total else 0
    if stale_pct >= 50 or kb > 50:
        st = "WARN" if kb <= 60 else "FAIL"
    else:
        st = "PASS"
    return {
        "id": "memory-fresh",
        "num": 2,
        "dim": "上下文负载",
        "name": "记忆新鲜度与容量",
        "status": st,
        "reading": f"{kb} KB · {total} 条（{stale} 条超 28 天，近 7 天激活 {recent7} 条）",
        "detail": "超 28 天未激活记忆占比偏高时，需检查激活追踪或做一次记忆归档瘦身。",
        "target": str(mem_path),
    }


def _check_roles_and_skills() -> dict[str, Any]:
    skill_roots = [
        HOME / ".agents" / "skills",
        HOME / ".gemini" / "config" / "skills",
        WORKSPACE / ".agents" / "skills",
        WORKSPACE / ".claude" / "skills",
    ]
    seen_targets: dict[str, set[str]] = {}
    broken_links: list[str] = []
    for root in skill_roots:
        if not root.exists():
            continue
        for item in root.iterdir():
            if item.name.startswith("."):
                continue
            if item.is_symlink() and not item.exists():
                broken_links.append(item.name)
                continue
            if (item / "SKILL.md").exists():
                try:
                    real_target = str(item.resolve())
                except Exception:
                    real_target = str(item)
                seen_targets.setdefault(item.name, set()).add(real_target)
    # 指向不同物理目录才算真正同名重复；指向同一源目录的软链属于跨端共享
    real_dups = [k for k, targets in seen_targets.items() if len(targets) > 1]
    role_over = []
    if AGENTS_DIR.exists():
        for d in AGENTS_DIR.iterdir():
            if d.is_dir() and not d.name.startswith("_"):
                m = d / "MEMORY.md"
                if m.exists() and m.stat().st_size > 15 * 1024:
                    role_over.append(d.name)
    st = "FAIL" if len(broken_links) > 2 else ("WARN" if (broken_links or len(real_dups) > 5 or role_over) else "PASS")
    detail_parts = []
    if real_dups:
        detail_parts.append(f"多份实体拷贝：{', '.join(real_dups[:5])}")
    if broken_links:
        detail_parts.append(f"失效软链：{', '.join(broken_links[:5])}")
    if role_over:
        detail_parts.append(f"角色记忆超 15KB：{', '.join(role_over)}")
    return {
        "id": "roles-skills",
        "num": 3,
        "dim": "上下文负载",
        "name": "角色与技能冗余度",
        "status": st,
        "reading": f"{len(seen_targets)} 个技能 · {len(real_dups)} 处重复拷贝 · {len(broken_links)} 处失效软链 · {len(role_over)} 角色记忆超限",
        "detail": "；".join(detail_parts) + "。" if detail_parts else "技能目录整洁，跨端软链共享正常，无角色记忆超限。",
        "target": "~/.agents/skills & 06_Agents/",
    }


def _check_hooks_effective() -> dict[str, Any]:
    claude_cfg = WORKSPACE / ".claude" / "settings.json"
    gemini_cfg = HOME / ".gemini" / "config" / "hooks.json"
    plugins_dir = HOME / ".gemini" / "config" / "plugins"
    claude_ok = claude_cfg.exists() and len(claude_cfg.read_text(encoding="utf-8", errors="ignore")) > 20
    gemini_has = False
    if gemini_cfg.exists():
        try:
            gemini_has = bool(json.loads(gemini_cfg.read_text(encoding="utf-8")))
        except Exception:
            gemini_has = False
    plugin_cnt = 0
    if plugins_dir.exists():
        plugin_cnt = sum(1 for d in plugins_dir.iterdir() if d.is_dir() and not d.name.startswith("."))
    agy_ok = gemini_has or plugin_cnt > 0
    st = "PASS" if (claude_ok and agy_ok) else "WARN"
    agy_txt = "已挂 Hook" if gemini_has else (f"已挂 {plugin_cnt} 个插件" if plugin_cnt > 0 else "未配置")
    return {
        "id": "hooks-effective",
        "num": 4,
        "dim": "运行与自动化",
        "name": "多端扩展与 Hook",
        "status": st,
        "reading": f"Claude {'已挂' if claude_ok else '未挂'} / Antigravity {agy_txt}",
        "detail": "Claude 端通过 settings.json 触发钩子，Antigravity 端优先通过已挂载插件与全局规则协同。",
        "target": "~/.gemini/config/plugins & hooks.json",
    }


def _check_launchagents() -> dict[str, Any]:
    la_dir = HOME / "Library" / "LaunchAgents"
    plists = sorted(
        p for p in la_dir.glob("*.plist")
        if any(k in p.name for k in ("se77en", "tiemei", "tiny", "tokenic", "harness", "role", "daily", "ceo"))
    ) if la_dir.exists() else []
    res = subprocess.run(["launchctl", "list"], capture_output=True, text=True)
    status_map: dict[str, tuple[str, int]] = {}
    for line in res.stdout.splitlines()[1:]:
        parts = line.split("\t")
        if len(parts) >= 3:
            pid, code, label = parts[0], parts[1], parts[2]
            try:
                exit_code = int(code)
            except ValueError:
                exit_code = 0
            status_map[label] = (pid, exit_code)
    failed = []
    running = 0
    for p in plists:
        label = p.stem
        try:
            with p.open("rb") as f:
                pl = plistlib.load(f)
                if pl.get("Label"):
                    label = str(pl["Label"])
        except Exception:
            pass
        pid, code = status_map.get(label, ("-", -1))
        if pid != "-":
            running += 1
        elif code not in (0, -1):
            failed.append(f"{label}(退出码 {code})")
    st = "FAIL" if len(failed) >= 2 else ("WARN" if failed else "PASS")
    return {
        "id": "launchagents",
        "num": 5,
        "dim": "运行与自动化",
        "name": "守护进程与定时任务",
        "status": st,
        "reading": f"共 {len(plists)} 项 · {running} 项运行中 · {len(failed)} 项异常",
        "detail": ("离线异常项：" + "、".join(failed)) if failed else "全部自定义后台服务与定时任务运行正常。",
        "target": "~/Library/LaunchAgents/",
    }


def _check_cli_smoke() -> dict[str, Any]:
    checks = ["lark-cli", "python3", "node", "gh"]
    missing = [c for c in checks if not shutil.which(c)]
    lark_ver = ""
    if "lark-cli" not in missing:
        r = subprocess.run(["lark-cli", "--version"], capture_output=True, text=True, timeout=5)
        lark_ver = (r.stdout or r.stderr).strip().splitlines()[0] if (r.stdout or r.stderr).strip() else ""
    st = "FAIL" if "lark-cli" in missing or "python3" in missing else ("WARN" if missing else "PASS")
    return {
        "id": "cli-smoke",
        "num": 6,
        "dim": "运行与自动化",
        "name": "外部 CLI 契约冒烟",
        "status": st,
        "reading": f"核心 CLI {len(checks)-len(missing)}/{len(checks)} 可用" + (f" · {lark_ver}" if lark_ver else ""),
        "detail": ("缺失：" + ", ".join(missing)) if missing else "常用外部命令行均可正常调用。",
        "target": "lark-cli / python3 / node / gh",
    }


def _check_icloud_conflicts(force_refresh: bool = False) -> dict[str, Any]:
    now_ts = time.time()
    if not force_refresh and (now_ts - float(_ICLOUD_CACHE.get("ts") or 0.0)) < _ICLOUD_CACHE_TTL:
        found = list(_ICLOUD_CACHE.get("found") or [])
    else:
        found = []
        if WORKSPACE.exists():
            for root, dirs, files in os.walk(WORKSPACE):
                dirs[:] = [d for d in dirs if d not in (".git", "node_modules", "__pycache__", ".venv")]
                for fn in files:
                    if re.search(r" 2(\.[^.]+)?$", fn):
                        found.append(str(Path(root) / fn))
                        if len(found) >= 10:
                            break
                if len(found) >= 10:
                    break
        _ICLOUD_CACHE["ts"] = now_ts
        _ICLOUD_CACHE["found"] = list(found)
    st = "FAIL" if len(found) >= 5 else ("WARN" if found else "PASS")
    return {
        "id": "icloud-conflicts",
        "num": 7,
        "dim": "数据与同步",
        "name": "iCloud 冲突副本",
        "status": st,
        "reading": f"发现 {len(found)} 处冲突副本",
        "detail": (Path(found[0]).name + (" 等" if len(found) > 1 else "")) if found else "工作区未发现 iCloud 冲突副本。",
        "target": "当前工作区/",
    }


def _check_bitable_sync(board: dict[str, Any]) -> dict[str, Any]:
    csv_p = CSV_FILES["issues"]
    age_hours = round((time.time() - csv_p.stat().st_mtime) / 3600, 1) if csv_p.exists() else 999
    bad_data = [c for c in board["conflicts"] if c["type"] in ("编号重复", "空壳记录")]
    if bad_data:
        st = "FAIL"
    elif age_hours > 48:
        st = "WARN"
    else:
        st = "PASS"
    return {
        "id": "bitable-sync",
        "num": 8,
        "dim": "数据与同步",
        "name": "飞书与本地同步新鲜度",
        "status": st,
        "reading": f"{age_hours} 小时前同步 · {len(bad_data)} 处脏数据",
        "detail": "检查本地双轨看板 CSV 是否新鲜、是否存在编号撞车或空壳行。",
        "target": str(csv_p),
    }


def _check_backup_coverage() -> dict[str, Any]:
    cnt = len(list(BACKUP_DIR.iterdir())) if BACKUP_DIR.exists() else 0
    st = "PASS" if cnt > 0 else "WARN"
    return {
        "id": "backup-coverage",
        "num": 9,
        "dim": "数据与同步",
        "name": "关键备份覆盖度",
        "status": st,
        "reading": f"已有 {cnt} 份规则配置备份",
        "detail": "每次正式修改系统规则前保留可回滚备份。",
        "target": str(BACKUP_DIR),
    }


def _check_weekly_rhythm() -> dict[str, Any]:
    wk = WORKSPACE / "00_专注区" / "_本周.md"
    if not wk.exists():
        return {
            "id": "weekly-rhythm",
            "num": 10,
            "dim": "节奏与迭代",
            "name": "周节奏新鲜度",
            "status": "WARN",
            "reading": "未找到 _本周.md",
            "detail": "检查 00_专注区/_本周.md。",
            "target": str(wk),
        }
    days = round((time.time() - wk.stat().st_mtime) / 86400, 1)
    st = "PASS" if days <= 3 else ("WARN" if days <= 7 else "FAIL")
    return {
        "id": "weekly-rhythm",
        "num": 10,
        "dim": "节奏与迭代",
        "name": "周节奏新鲜度",
        "status": st,
        "reading": f"{days} 天前更新",
        "detail": "3 天内有更新视为节奏同步。",
        "target": str(wk),
    }


def _check_stalled_projects() -> dict[str, Any]:
    proj_csv = CSV_FILES["projects"]
    stalled = []
    if proj_csv.exists():
        import csv
        now = datetime.now()
        with proj_csv.open("r", encoding="utf-8-sig") as f:
            for row in csv.DictReader(f):
                if (row.get("状态") or "").strip() != "推进中":
                    continue
                dt_str = (row.get("最后活跃日期") or "").strip()
                try:
                    if (now - datetime.strptime(dt_str, "%Y-%m-%d")).days > 5:
                        stalled.append(row.get("项目名称") or row.get("项目编号"))
                except ValueError:
                    pass
    st = "WARN" if stalled else "PASS"
    return {
        "id": "stalled-projects",
        "num": 11,
        "dim": "节奏与迭代",
        "name": "停滞项目检查",
        "status": st,
        "reading": f"{len(stalled)} 个推进中项目超 5 天未更新",
        "detail": ("停滞项目：" + "、".join(stalled[:4])) if stalled else "全部推进中项目均有近期更新。",
        "target": str(proj_csv),
    }


def _check_backlog(board: dict[str, Any]) -> dict[str, Any]:
    pending = board["counts"]["pending"]
    testing = board["counts"]["testing"]
    total_open = pending + testing
    st = "FAIL" if total_open >= 20 else ("WARN" if total_open >= 12 else "PASS")
    return {
        "id": "backlog",
        "num": 12,
        "dim": "节奏与迭代",
        "name": "改进看板积压",
        "status": st,
        "reading": f"待处理 {pending} 条 · 待实测 {testing} 条",
        "detail": "建议每批实测项及时验收闭环，控制未闭环总数在 12 条以内。",
        "target": str(CSV_FILES["issues"]),
    }


def _load_recent_insights() -> list[dict[str, str]]:
    insights: list[dict[str, str]] = []
    # 读取后台日志末尾异常或提示
    log_sources = [
        ("飞书机器人", HOME / ".tiemei-feishu-bot" / "daemon.log"),
        ("记忆维护", WORKSPACE / ".claude" / "scripts" / "maintenance.log"),
        ("收件箱后台", HOME / ".agent-inbox" / "daemon.log"),
    ]
    for label, p in log_sources:
        if not p.exists():
            continue
        try:
            lines = p.read_text(encoding="utf-8", errors="ignore").splitlines()[-20:]
            err_lines = [ln for ln in lines if any(k in ln.lower() for k in ("error", "traceback", "fail", "exception"))]
            if err_lines:
                insights.append({
                    "source": label,
                    "level": "warn",
                    "text": err_lines[-1][:140],
                })
            elif lines:
                insights.append({
                    "source": label,
                    "level": "ok",
                    "text": f"近期运行平稳 · 最新记录：{lines[-1][:90]}",
                })
        except Exception:
            pass
    return insights


def load_health_history(limit: int = 14) -> list[dict[str, Any]]:
    if not HEALTH_HISTORY_PATH.exists():
        return []
    rows = []
    for line in HEALTH_HISTORY_PATH.read_text(encoding="utf-8", errors="ignore").splitlines():
        line = line.strip()
        if not line:
            continue
        try:
            rows.append(json.loads(line))
        except Exception:
            pass
    return rows[-limit:]


def run_health_check(save_snapshot: bool = False, force_refresh: bool = False) -> dict[str, Any]:
    board = load_board_data()
    items = [
        _check_entry_size(),
        _check_memory_freshness(),
        _check_roles_and_skills(),
        _check_hooks_effective(),
        _check_launchagents(),
        _check_cli_smoke(),
        _check_icloud_conflicts(force_refresh=force_refresh or save_snapshot),
        _check_bitable_sync(board),
        _check_backup_coverage(),
        _check_weekly_rhythm(),
        _check_stalled_projects(),
        _check_backlog(board),
    ]

    dim_names = ["上下文负载", "运行与自动化", "数据与同步", "节奏与迭代"]
    dims = []
    for dn in dim_names:
        sub = [x for x in items if x["dim"] == dn]
        score = round(sum(STATUS_SCORE[x["status"]] for x in sub) / len(sub)) if sub else 100
        dims.append({
            "name": dn,
            "score": score,
            "pass": sum(1 for x in sub if x["status"] == "PASS"),
            "warn": sum(1 for x in sub if x["status"] == "WARN"),
            "fail": sum(1 for x in sub if x["status"] == "FAIL"),
        })

    overall = round(sum(d["score"] for d in dims) / len(dims)) if dims else 100
    now_str = time.strftime("%Y-%m-%d %H:%M")

    if save_snapshot:
        DATA_DIR.mkdir(parents=True, exist_ok=True)
        snap = {
            "ts": now_str,
            "score": overall,
            "dims": {d["name"]: d["score"] for d in dims},
            "pass": sum(1 for x in items if x["status"] == "PASS"),
            "warn": sum(1 for x in items if x["status"] == "WARN"),
            "fail": sum(1 for x in items if x["status"] == "FAIL"),
        }
        with HEALTH_HISTORY_PATH.open("a", encoding="utf-8") as f:
            f.write(json.dumps(snap, ensure_ascii=False) + "\n")

    history = load_health_history()
    if not history:
        history = [{"ts": now_str, "score": overall}]

    return {
        "ok": True,
        "checked_at": now_str,
        "score": overall,
        "counts": {
            "pass": sum(1 for x in items if x["status"] == "PASS"),
            "warn": sum(1 for x in items if x["status"] == "WARN"),
            "fail": sum(1 for x in items if x["status"] == "FAIL"),
        },
        "dimensions": dims,
        "items": items,
        "history": history,
        "insights": _load_recent_insights(),
    }
