"""Shared local inventory, cross-client log scanner, and workflow discovery engine.

Used jointly by Role Manager and System Control to ensure a single source of truth
for plugin personas, multi-source skill inventory, cross-client invocation stats,
and workflow-to-role clustering (pure Python stdlib, Python 3.10+ compatible).
"""

from __future__ import annotations

import json
import math
import os
import re
import sqlite3
import time
import warnings
from collections import Counter, defaultdict
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterator

CACHE_VERSION = 3
BULK_ROLE_THRESHOLD = 4

# Extract explicit wake words.
RE_DOUBLE_AT = re.compile(r"@@([\w\-\u4e00-\u9fff]{1,24})")
RE_AGENTS_DIR_PATH = re.compile(
    r"(?:06_Agents|06_外置现役角色|05_归档角色)/([^/\s\"'`<>|,:;]+)/(?:identity\.md|SOUL\.md|MEMORY\.md|WISH\.md|MILESTONES\.md|TIMELINE\.md|repo-plug\.json|harness-coupling\.md|capabilities\.md|user-profile\.md|slots/|eval/|runtime/|space/)",
    re.IGNORECASE,
)
RE_PROJECT_PM_PATH = re.compile(
    r"/([^/\s\"'`<>|,:;]+)/_项目经理(?:/|\.md\b)",
    re.IGNORECASE,
)
RE_ROLE_CORE_FILE = re.compile(
    r"/([^/\s\"'`<>|,:;]+)/(?:identity\.md|SOUL\.md|repo-plug\.json|harness-coupling\.md)\b"
)
RE_EXIT_NONZERO = re.compile(r"Command exited with code ([1-9]\d*)")
RE_SKILL_PATH = re.compile(
    r"(?:^|[\s\"'`(:=])(?:[^\s\"'`<>|;]*?(?:\.agents|\.claude|\.codex|\.gemini/config(?:/plugins/[^/\s\"'`<>|;]+)?|plugins/cache/[^/\s\"'`<>|;]+/[^/\s\"'`<>|;]+/[^/\s\"'`<>|;]+))/skills/([^/\s\"'`<>|;]+)(?:/[^\s\"'`<>|;]+)*/SKILL\.md",
    re.IGNORECASE,
)
RE_SKILL_PATH_FALLBACK = re.compile(
    r"/skills/([^/\s\"'`<>|;]+)/SKILL\.md\b",
    re.IGNORECASE,
)
RE_MCP_CLAUDE = re.compile(r"^mcp__([a-zA-Z0-9_\-]+)__")
RE_MCP_AGY = re.compile(r"^mcp_([a-zA-Z0-9_\-]+?)_")
RE_TOKEN_EN = re.compile(r"[a-z][a-z0-9]{1,24}")
RE_TOKEN_ZH = re.compile(r"[\u4e00-\u9fff]{2,8}")
RE_HOME_PATH = re.compile(r"/(?:Users|home)/[^/\s\"'`]+")

# Cross-domain utility skills that commonly co-occur across unrelated workflows.
# Used alongside dynamic local-clustering-coefficient hub detection to prevent hub chaining.
CROSS_DOMAIN_HUB_KEYWORDS = {
    "lark", "lark-im", "lark-cli", "lark-shared", "lark-doc", "lark-drive",
    "lark-base", "lark-sheets", "lark-calendar", "lark-task", "lark-contact",
    "lark-mail", "lark-wiki", "lark-meeting", "lark-approval", "lark-event",
    "feishu", "conversations", "agent-log", "handoff", "paseo-handoff",
    "task-log", "day-close", "daily-update", "weekly-archive", "deep-search",
    "web-access", "defuddle", "mind-pack", "daily-session-hub", "tiny-inbox",
    "praise-me", "system-control", "role-manager", "harness-studio",
    "her-team-notify", "her-topic", "herwiki", "agently-mail", "gmail",
    "getnote", "quarkclouddrive", "antigravity-guide", "agy-customizations",
    "plugin", "automation", "migrate-workflows", "migrate-agent-settings",
    "ui-plugin-navigation", "run-workflow", "swarm_monitor", "swarm_pane",
    "paseo", "paseo-help", "paseo-advisor", "paseo-committee", "kill-ai-slop",
    "plain-writing", "whatis", "search", "computer-use", "orca-computer-use",
}

CROSS_DOMAIN_HUB_PREFIXES = ("lark-", "feishu-", "paseo-")

NOISE_MCP_SERVERS = {
    "ccd_turn", "default_api", "builtin", "clock", "filesystem",
}

STOPWORDS_EN = {
    "the", "and", "for", "with", "from", "that", "this", "use", "when", "user",
    "users", "asks", "about", "into", "your", "more", "tool", "tools", "skill",
    "skills", "file", "files", "code", "work", "make", "need", "help", "task",
    "tasks", "can", "will", "not", "all", "any", "one", "two", "new", "via",
    "using", "used", "also", "only", "must", "should", "before", "after",
    "create", "edit", "read", "write", "run", "check", "build", "get", "set",
    "list", "open", "start", "update", "manage", "agent", "agents", "cli",
    "api", "mcp", "server", "plugin", "mode", "data", "based", "default",
    "local", "full", "auto", "best", "guide", "support", "system", "current",
}

STOPWORDS_ZH = {
    "使用", "用于", "用户", "需要", "支持", "管理", "系统", "工具", "技能",
    "自动", "统一", "默认", "当前", "相关", "进行", "通过", "提供", "处理",
    "查看", "创建", "修改", "更新", "生成", "文件", "目录", "内容", "信息",
    "任务", "对话", "工作", "模式", "方式", "功能", "入口", "流程", "操作",
    "可以", "不要", "包括", "以及", "或者", "如果", "时候", "问题", "一下",
    "帮我", "这个", "那个", "我们", "你们", "什么", "怎么", "为什么", "看看",
    "继续", "开始", "完成", "已经", "现在", "今天", "昨天", "明天", "一个",
    "两个", "多个", "所有", "全部", "其他", "直接", "优先", "按需", "读取",
}

# Domain hint labels purely for readable Chinese naming of dynamically discovered clusters
# (never used as inclusion whitelists — clusters are always formed from real data first).
_CLUSTER_NAME_HINTS: list[tuple[set[str], str, str, str]] = [
    (
        {"print3d", "3d", "slice", "cad", "mesh", "stl", "sculpt", "teapot", "zisha"},
        "3D 造型与打印顾问",
        "负责 3D 造型设计、结构检查与切片打印参数把关",
        "当需要做 3D 建模构思、打印结构优化或切片参数复核时唤醒我。",
    ),
    (
        {"ui", "frontend", "figma", "canva", "mobbin", "prototype", "polish", "ux", "gsap", "css", "a11y", "lcp", "disney", "redesign", "typography", "layout"},
        "界面与交互设计师",
        "负责界面设计、交互原型、视觉打磨与前端体验把关",
        "当需要设计页面、打磨交互细节、做设计稿还原或做 UI/UX 审查时唤醒我。",
    ),
    (
        {"video", "remotion", "ffmpeg", "chladni", "motion", "caption", "captions", "sound", "audio", "speech", "tts", "asr", "podcast", "omni", "multimedia", "storyboard"},
        "视频与动效导演",
        "负责脚本分镜、动效渲染、配音混音与视频剪辑交付",
        "当需要策划视频脚本、制作 Remotion/动效短片、配音剪辑或做视频质检时唤醒我。",
    ),
    (
        {"her", "issue", "implement", "bugfix", "tdd", "qa", "review", "cicd", "spec", "think", "spike", "simplify", "understand", "devtools", "debugging", "memory", "cookie", "ops"},
        "研发交付工程师",
        "负责需求拆解、编码实现、测试验证与代码评审交付",
        "当需要排查缺陷、落地方案、写测试、做代码评审或推进版本交付时唤醒我。",
    ),
    (
        {"gemini", "arkcli", "live", "genai", "sdk", "model", "llm"},
        "模型能力与应用架构师",
        "负责大模型 API 选型、多模态调用与 SDK 工程集成",
        "当需要接入 Gemini/方舟等多模态接口、选型模型或调优 SDK 调用时唤醒我。",
    ),
    (
        {"slide", "slides", "ppt", "pptx", "presentation", "presentations", "deck", "thumbnail", "poster"},
        "演示与视觉内容设计师",
        "负责演示文稿结构策划、页面排版与视觉物料制作",
        "当需要制作 PPT、海报、封面图或统一样式排版时唤醒我。",
    ),
    (
        {"doc", "docx", "pdf", "xlsx", "reimbursement", "finance", "invoice"},
        "文档与行政事务专员",
        "负责结构化文档处理、表格整理与固定行政报销流程",
        "当需要批量处理文档格式、核对票据或整理归档资料时唤醒我。",
    ),
]


# ---------------------------------------------------------------------------
# Phase 1 shared API (preserved with full backward compatibility)
# ---------------------------------------------------------------------------

def _read_object(path: Path) -> dict[str, Any]:
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
        if isinstance(value, dict):
            return value
        warnings.warn(f"{path.name} 应为 JSON 对象")
    except FileNotFoundError:
        pass
    except (OSError, ValueError) as exc:
        warnings.warn(f"无法读取 {path.name}（{type(exc).__name__}）")
    return {}


def studio_config() -> dict[str, Any]:
    home = Path(os.environ.get("HARNESS_STUDIO_HOME") or "~/.harness-studio").expanduser()
    raw = _read_object(home / "config.json")
    result: dict[str, Any] = {}
    for key, fallback in (
        ("workspaceDir", os.environ.get("ROLE_MANAGER_WORKSPACE") or os.environ.get("HARNESS_WORKSPACE_DIR")),
        ("repoRoot", os.environ.get("HARNESS_STUDIO_ROOT")),
        ("assistantName", os.environ.get("HARNESS_ASSISTANT_NAME")),
    ):
        value = raw.get(key)
        result[key] = (value.strip() if isinstance(value, str) else "") or fallback or ""
    enabled = raw.get("enabledModules")
    result["enabledModules"] = enabled if isinstance(enabled, dict) else {}
    return result


def scan_plugin_personas(config: dict[str, Any]) -> Iterator[dict[str, Any]]:
    """Prefer suite modules over duplicate standalone installations. Keep uncatalogued modules."""
    seen_ids, seen_paths = set(), set()
    if config.get("repoRoot"):
        repo = Path(config["repoRoot"]).expanduser()
        catalog_file = repo / "config" / "catalog.json"
        if not catalog_file.is_file():
            catalog_file = Path(__file__).resolve().parents[1] / "config" / "catalog.json"
        modules = _read_object(catalog_file).get("modules", [])
        by_id = {}
        if isinstance(modules, list):
            for item in modules:
                if isinstance(item, dict) and isinstance(item.get("id"), str):
                    by_id[item["id"]] = item
        for persona in sorted((repo / "modules").glob("*/PERSONA.md")):
            folder = persona.parent
            pid = folder.name
            if not persona.is_file() or persona.is_symlink() or pid.startswith("."):
                continue
            meta = by_id.get(pid, {})
            enabled = config["enabledModules"].get(pid, meta.get("defaultEnabled"))
            triggers = meta.get("triggers", [])
            if not isinstance(triggers, list):
                triggers = []
            seen_ids.add(pid)
            seen_paths.add(folder.resolve())
            yield {
                "id": pid, "path": folder, "name": str(meta.get("name") or ""),
                "triggers": [t for t in triggers if isinstance(t, str) and t.startswith("@@")],
                "enabled": enabled if isinstance(enabled, bool) else None,
                "sidebar": meta.get("mountType") == "sidebar",
            }

    plugins = Path.home() / ".gemini" / "config" / "plugins"
    for entry in sorted(plugins.iterdir()) if plugins.is_dir() else ():
        if entry.name.startswith(".") or entry.name in seen_ids or not entry.is_dir():
            continue
        resolved = entry.resolve()
        folder = resolved.parent if resolved.name == "plugin" else resolved
        if folder in seen_paths or not (folder / "PERSONA.md").is_file():
            continue
        seen_paths.add(folder)
        meta = _read_object(entry / "plugin.json")
        yield {
            "id": entry.name, "path": folder, "name": "超级小熊" if entry.name == "praise-me" else str(meta.get("displayName") or entry.name),
            "triggers": [], "enabled": None, "sidebar": False,
        }


def declared_triggers(path: Path) -> list[str]:
    """Only declarations count. Mentions in examples and routing instructions do not."""
    if not path.is_file():
        return []
    try:
        with path.open(encoding="utf-8", errors="replace") as stream:
            header = stream.read(8192)
    except OSError as exc:
        warnings.warn(f"唤醒词读取失败（{type(exc).__name__}）")
        return []
    triggers = []
    for line in header.splitlines():
        if re.fullmatch(r"`?@@[\w.\-]+`?", line.strip()) or re.match(r"^[\s>*#-]*(?:全局)?(?:唤醒(?:词|别名|方式)?|触发词|triggers?)\**\s*[：:]", line, re.I):
            for quoted, bare in re.findall(r"`(@@[^`\n]+)`|(@@[\w.\-]+)", line):
                triggers.append(quoted or bare)
    return list(dict.fromkeys(triggers))


# ---------------------------------------------------------------------------
# Phase 2: Multi-source skill inventory (7 sources, realpath deduplication)
# ---------------------------------------------------------------------------

def _fmt_mtime(ts: float) -> str:
    if not ts:
        return ""
    try:
        return time.strftime("%m-%d %H:%M", time.localtime(ts))
    except Exception:
        return ""


def _fmt_ts(ts: float) -> str:
    if not ts:
        return ""
    try:
        return datetime.fromtimestamp(ts).strftime("%Y-%m-%d %H:%M")
    except Exception:
        return ""


def _parse_iso_ts(val: Any) -> float:
    if not val:
        return 0.0
    if isinstance(val, (int, float)):
        return float(val)
    s = str(val).strip()
    if not s:
        return 0.0
    try:
        if s.endswith("Z"):
            s = s[:-1] + "+00:00"
        dt = datetime.fromisoformat(s)
        if dt.tzinfo is None:
            return dt.timestamp()
        return dt.astimezone(timezone.utc).timestamp()
    except Exception:
        return 0.0


def parse_skill_frontmatter(raw: str) -> tuple[str, str]:
    """Lightweight YAML frontmatter parser for SKILL.md (extracts name and description)."""
    name = ""
    desc = ""
    text = raw.lstrip("\ufeff")
    if text.startswith("---"):
        parts = text.split("---", 2)
        if len(parts) >= 3:
            fm = parts[1]
            m_name = re.search(r"(?m)^name\s*:\s*(.+)$", fm)
            if m_name:
                name = m_name.group(1).strip().strip('"').strip("'")
            lines = fm.splitlines()
            for idx, ln in enumerate(lines):
                m_d = re.match(r"^description\s*:\s*(.*)$", ln)
                if m_d:
                    val = m_d.group(1).strip()
                    if val in (">", "|", ">-", "|-", ""):
                        buf = []
                        for sub in lines[idx + 1 :]:
                            if sub.startswith(" ") or sub.startswith("\t"):
                                buf.append(sub.strip())
                            elif not sub.strip():
                                continue
                            else:
                                break
                        desc = " ".join(buf)
                    else:
                        desc = val.strip('"').strip("'")
                    break
    if not desc:
        body = text.split("---", 2)[-1] if text.startswith("---") and len(text.split("---", 2)) >= 3 else text
        for ln in body.splitlines():
            s = ln.strip()
            if s and not s.startswith("#") and not s.startswith(">") and not s.startswith("```"):
                desc = re.sub(r"[`*_]+", "", s)
                break
    desc = re.sub(r"\s+", " ", desc).strip()
    if len(desc) > 140:
        desc = desc[:139].rstrip("，,、；;：: ") + "…"
    return name, desc


def skill_roots(
    config: dict[str, Any] | None = None,
    workspace: Path | None = None,
    include_plugins: bool = True,
) -> list[dict[str, Any]]:
    """Return all skill discovery roots across global clients, workspace, and plugins."""
    home = Path.home()
    cfg = config if config is not None else studio_config()
    ws = workspace
    if ws is None:
        ws_raw = str(cfg.get("workspaceDir") or "").strip()
        if ws_raw:
            ws = Path(ws_raw).expanduser()

    roots: list[dict[str, Any]] = [
        {"label": "全局 ~/.agents", "path": home / ".agents" / "skills", "writable": True, "plugin_id": ""},
        {"label": "Gemini 全局", "path": home / ".gemini" / "config" / "skills", "writable": True, "plugin_id": ""},
        {"label": "Claude 全局", "path": home / ".claude" / "skills", "writable": True, "plugin_id": ""},
        {"label": "Codex 全局", "path": home / ".codex" / "skills", "writable": True, "plugin_id": ""},
    ]
    if ws is not None:
        roots.append({"label": "工作区 .agents", "path": ws / ".agents" / "skills", "writable": True, "plugin_id": ""})
        roots.append({"label": "工作区 .claude", "path": ws / ".claude" / "skills", "writable": True, "plugin_id": ""})

    if include_plugins:
        plugins_dir = home / ".gemini" / "config" / "plugins"
        seen_plugin_skill_dirs: set[Path] = set()
        if plugins_dir.is_dir():
            for entry in sorted(plugins_dir.iterdir()):
                if entry.name.startswith(".") or not entry.is_dir():
                    continue
                sk_dir = entry / "skills"
                if not sk_dir.is_dir():
                    continue
                try:
                    resolved = sk_dir.resolve()
                except OSError:
                    resolved = sk_dir
                if resolved in seen_plugin_skill_dirs:
                    continue
                seen_plugin_skill_dirs.add(resolved)
                roots.append({
                    "label": f"插件 {entry.name}",
                    "path": sk_dir,
                    "writable": False,
                    "plugin_id": entry.name,
                })
    return roots


def _skill_namespace(name: str, plugin_ids: list[str] | None = None) -> str:
    low = name.strip().lower()
    if plugin_ids:
        pid = plugin_ids[0].lower()
        if pid and pid not in ("harness-studio", "chrome-devtools-plugin"):
            return pid.split("-")[0]
    for sep in ("-", "_"):
        if sep in low:
            head = low.split(sep, 1)[0]
            if len(head) >= 2 and head not in ("my", "the", "use", "get", "run", "test", "code", "dev"):
                return head
    for prefix in ("seed", "print3d", "remotion", "figma", "canva", "lark", "gemini", "paseo", "her"):
        if low.startswith(prefix) and len(low) > len(prefix):
            return prefix
    return ""


def scan_installed_skills(
    config: dict[str, Any] | None = None,
    workspace: Path | None = None,
    include_plugins: bool = True,
) -> dict[str, Any]:
    """Scan all skill roots, deduplicating via realpath and preserving source provenance."""
    roots = skill_roots(config=config, workspace=workspace, include_plugins=include_plugins)
    grouped: dict[str, dict[str, Any]] = {}
    broken_links: list[dict[str, Any]] = []

    for rinfo in roots:
        root: Path = rinfo["path"]
        label: str = rinfo["label"]
        writable: bool = bool(rinfo["writable"])
        plugin_id: str = str(rinfo.get("plugin_id") or "")
        if not root.exists() or not root.is_dir():
            continue
        try:
            children = sorted(root.iterdir())
        except OSError:
            continue
        for item in children:
            if item.name.startswith("."):
                continue
            if item.is_symlink() and not item.exists():
                if writable:
                    broken_links.append({
                        "name": item.name,
                        "source": label,
                        "path": str(item),
                    })
                continue
            sm = item / "SKILL.md"
            if not sm.exists() or not sm.is_file():
                continue
            try:
                real_dir = str(item.resolve())
                st_stat = sm.stat()
            except OSError:
                continue
            size_kb = round(st_stat.st_size / 1024, 1)
            mtime = st_stat.st_mtime

            rec = grouped.get(item.name)
            if rec is None:
                try:
                    raw = sm.read_text(encoding="utf-8", errors="ignore")[:8000]
                except OSError:
                    raw = ""
                fm_name, desc = parse_skill_frontmatter(raw)
                rec = {
                    "name": item.name,
                    "display_name": fm_name or item.name,
                    "description": desc or "未填写技能说明",
                    "primary_path": str(sm),
                    "primary_dir": str(item),
                    "size_kb": size_kb,
                    "est_tokens": max(1, int(round(st_stat.st_size / 2.6))),
                    "updated_ts": mtime,
                    "updated_at": _fmt_mtime(mtime),
                    "entries": [],
                    "real_targets": set(),
                    "plugin_ids": [],
                    "writable": writable,
                }
                grouped[item.name] = rec
            else:
                if mtime > rec["updated_ts"]:
                    rec["updated_ts"] = mtime
                    rec["updated_at"] = _fmt_mtime(mtime)
                if size_kb > rec["size_kb"]:
                    rec["size_kb"] = size_kb
                    rec["est_tokens"] = max(1, int(round(st_stat.st_size / 2.6)))
                if writable and not rec["writable"]:
                    rec["writable"] = True
                    rec["primary_path"] = str(sm)
                    rec["primary_dir"] = str(item)

            if plugin_id and plugin_id not in rec["plugin_ids"]:
                rec["plugin_ids"].append(plugin_id)
            rec["real_targets"].add(real_dir)
            rec["entries"].append({
                "source": label,
                "path": str(sm),
                "dir_path": str(item),
                "is_symlink": item.is_symlink(),
                "real_dir": real_dir,
                "size_kb": size_kb,
                "updated_at": _fmt_mtime(mtime),
                "writable": writable,
                "plugin_id": plugin_id,
            })

    skills: list[dict[str, Any]] = []
    for name, rec in sorted(grouped.items(), key=lambda kv: kv[0].lower()):
        targets = rec.pop("real_targets")
        writable_targets = {e["real_dir"] for e in rec["entries"] if e.get("writable")}
        entry_cnt = len(rec["entries"])
        if len(writable_targets) > 1 or (not writable_targets and len(targets) > 1):
            deploy_status = "duplicated"
            deploy_label = f"重复安装 ({len(writable_targets or targets)} 份)"
        elif entry_cnt > 1:
            deploy_status = "shared"
            deploy_label = f"跨端共用 ({entry_cnt} 端)"
        elif rec["plugin_ids"] and not rec["writable"]:
            deploy_status = "plugin"
            deploy_label = rec["entries"][0]["source"]
        else:
            deploy_status = "single"
            deploy_label = rec["entries"][0]["source"]

        rec["deploy_status"] = deploy_status
        rec["deploy_label"] = deploy_label
        rec["sources"] = [e["source"] for e in rec["entries"]]
        rec["namespace"] = _skill_namespace(name, rec["plugin_ids"])
        skills.append(rec)

    return {
        "skills": skills,
        "broken_links": broken_links,
        "roots": [
            {"label": r["label"], "path": str(r["path"]), "writable": r["writable"], "plugin_id": r["plugin_id"]}
            for r in roots
        ],
    }


# ---------------------------------------------------------------------------
# Phase 2: Cross-client incremental session scanner (CACHE_VERSION = 3)
# ---------------------------------------------------------------------------

def default_cache_path() -> Path:
    data_dir = Path(os.environ.get("ROLE_MANAGER_DATA_DIR") or "~/.role-manager").expanduser()
    data_dir.mkdir(parents=True, exist_ok=True)
    return data_dir / "insights_cache.json"


def _load_cache(cache_path: Path) -> dict[str, Any]:
    if not cache_path.exists():
        return {"version": CACHE_VERSION, "files": {}}
    try:
        raw = json.loads(cache_path.read_text(encoding="utf-8"))
        if isinstance(raw, dict) and raw.get("version") == CACHE_VERSION and isinstance(raw.get("files"), dict):
            return raw
    except Exception:
        pass
    return {"version": CACHE_VERSION, "files": {}}


def _save_cache(cache_path: Path, cache: dict[str, Any]) -> None:
    try:
        cache_path.parent.mkdir(parents=True, exist_ok=True)
        tmp = cache_path.with_suffix(".tmp")
        tmp.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
        tmp.replace(cache_path)
    except OSError:
        pass


def _clean_title(text: str, limit: int = 60) -> str:
    s = re.sub(r"<USER_REQUEST>|</USER_REQUEST>|<[^>]+>", " ", str(text or ""))
    s = RE_HOME_PATH.sub("~", s)
    s = re.sub(r"\s+", " ", s).strip()
    if len(s) > limit:
        return s[: limit - 1] + "…"
    return s


def _sanitize_project_slug(raw_cwd: str) -> str:
    if not raw_cwd:
        return ""
    cleaned = str(raw_cwd).strip().strip('"').strip("'").rstrip("/")
    if not cleaned:
        return ""
    # Handle Claude encoded project directory names like -Users-tiny-Projects-harness-studio
    if cleaned.startswith("-") and "/" not in cleaned:
        parts = [p for p in cleaned.split("-") if p]
        if len(parts) >= 2 and parts[0].lower() in ("users", "home"):
            tail = parts[2:]
            if tail and tail[0].lower() in ("projects", "documents", "desktop", "work", "workspace", "code"):
                tail = tail[1:]
            slug = "-".join(tail[-2:]) if len(tail) > 1 else (tail[0] if tail else "")
        else:
            slug = cleaned.lstrip("-")
    else:
        p = Path(cleaned)
        name = p.name
        if name in ("", "Users", "home", "tiny", "Documents", "Desktop", "Projects"):
            return ""
        slug = name
    if len(slug) > 42:
        slug = slug[:42]
    return slug


def _extract_triggers_from_text(text: str) -> list[str]:
    if not text or "@@" not in text:
        return []
    hits = [f"@@{m.group(1)}" for m in RE_DOUBLE_AT.finditer(text)]
    seen: set[str] = set()
    out: list[str] = []
    for h in hits:
        low = h.lower()
        if low not in seen:
            seen.add(low)
            out.append(h)
    if len(out) >= 5:
        return []
    return out


def _extract_role_folders_from_text(text: str) -> list[str]:
    if not text:
        return []
    out: list[str] = []
    seen: set[str] = set()
    for rx in (RE_AGENTS_DIR_PATH, RE_PROJECT_PM_PATH, RE_ROLE_CORE_FILE):
        for m in rx.finditer(text):
            folder = m.group(1).strip()
            if not folder or folder.startswith(".") or folder.startswith("_"):
                continue
            if folder in ("templates", "core", "plugin", "docs", "tools", "skills", "role-manager"):
                continue
            if folder not in seen:
                seen.add(folder)
                out.append(folder)
    return out


def _extract_skills_from_path_blob(blob: str) -> list[str]:
    """Extract skill directory names ONLY from explicit tool-call arguments."""
    if not blob or "SKILL.md" not in blob:
        return []
    found: list[str] = []
    for m in RE_SKILL_PATH.finditer(blob):
        nm = m.group(1).strip().strip('"').strip("'")
        if nm and not nm.startswith(".") and nm not in ("modules", "references", "scripts"):
            found.append(nm)
    if not found:
        for m in RE_SKILL_PATH_FALLBACK.finditer(blob):
            nm = m.group(1).strip().strip('"').strip("'")
            if nm and not nm.startswith(".") and nm not in ("modules", "references", "scripts"):
                found.append(nm)
    return found


def _extract_mcp_server(tool_name: str, args: Any = None) -> str:
    if not tool_name:
        return ""
    if tool_name == "call_mcp_tool" and isinstance(args, dict):
        srv = str(args.get("ServerName") or "").strip()
        return srv if srv and srv not in NOISE_MCP_SERVERS else ""
    m = RE_MCP_CLAUDE.match(tool_name)
    if m:
        srv = m.group(1).strip()
        return srv if srv and srv not in NOISE_MCP_SERVERS else ""
    m = RE_MCP_AGY.match(tool_name)
    if m:
        srv = m.group(1).strip()
        return srv if srv and srv not in NOISE_MCP_SERVERS else ""
    return ""


def _read_ag_titles() -> dict[str, dict[str, Any]]:
    db_path = Path.home() / ".gemini/antigravity/conversation_summaries.db"
    if not db_path.exists():
        return {}
    meta: dict[str, dict[str, Any]] = {}
    conn = None
    try:
        conn = sqlite3.connect(f"file:{db_path}?mode=ro", uri=True, timeout=2.0)
        cur = conn.cursor()
        rows = cur.execute(
            "SELECT conversation_id, title, step_count, last_modified_time FROM conversation_summaries"
        ).fetchall()
        for cid, title, steps, lmt in rows:
            meta[str(cid)] = {
                "title": str(title or ""),
                "step_count": int(steps or 0),
                "ts": _parse_iso_ts(lmt),
            }
    except Exception:
        pass
    finally:
        if conn:
            try:
                conn.close()
            except Exception:
                pass
    return meta


def _parse_antigravity_transcript(fp: Path, conv_id: str, db_meta: dict[str, Any]) -> dict[str, Any]:
    turns = 0
    input_tokens = 0
    cache_read_tokens = 0
    output_tokens = 0
    tool_calls = 0
    tool_errors = 0
    first_ts = 0.0
    last_ts = 0.0
    first_user = ""
    models: dict[str, int] = {}
    triggers: set[str] = set()
    folders: set[str] = set()
    skills_used: Counter[str] = Counter()
    mcp_servers: set[str] = set()
    project_slug = ""

    try:
        with fp.open("r", encoding="utf-8", errors="replace") as f:
            for line in f:
                if not line.strip():
                    continue
                try:
                    obj = json.loads(line)
                except Exception:
                    continue
                ts = _parse_iso_ts(obj.get("created_at"))
                if ts:
                    if not first_ts or ts < first_ts:
                        first_ts = ts
                    if ts > last_ts:
                        last_ts = ts

                etype = obj.get("type")
                if etype == "USER_INPUT":
                    turns += 1
                    content = str(obj.get("content") or "")
                    if not first_user and content:
                        first_user = _clean_title(content)
                    for t in _extract_triggers_from_text(content):
                        triggers.add(t)
                    for fld in _extract_role_folders_from_text(content):
                        folders.add(fld)
                elif etype == "PLANNER_RESPONSE":
                    input_tokens += int(obj.get("input_tokens") or 0)
                    cache_read_tokens += int(obj.get("cache_read_tokens") or 0)
                    output_tokens += int(obj.get("output_tokens") or 0)
                    m = str(obj.get("model") or "").strip()
                    if m:
                        models[m] = models.get(m, 0) + 1
                    tcs = obj.get("tool_calls")
                    if isinstance(tcs, list):
                        tool_calls += len(tcs)
                        for tc in tcs:
                            if not isinstance(tc, dict):
                                continue
                            tname = str(tc.get("name") or "")
                            targs = tc.get("args")
                            srv = _extract_mcp_server(tname, targs)
                            if srv:
                                mcp_servers.add(srv)
                            raw_tc = json.dumps(tc, ensure_ascii=False)
                            for fld in _extract_role_folders_from_text(raw_tc):
                                folders.add(fld)
                            if tname in ("read_file", "view_file") and isinstance(targs, dict):
                                raw_p = str(targs.get("Path") or targs.get("AbsolutePath") or "").strip().strip('"').strip("'")
                                for sk in _extract_skills_from_path_blob(raw_p):
                                    skills_used[sk] += 1
                                if not project_slug and raw_p and "/Projects/" in raw_p:
                                    after = raw_p.split("/Projects/", 1)[1]
                                    seg = after.split("/", 1)[0]
                                    if seg:
                                        project_slug = seg
                elif etype == "GENERIC":
                    content = str(obj.get("content") or "")
                    if RE_EXIT_NONZERO.search(content):
                        tool_errors += 1
                    elif '"ok": false' in content or '"error":' in content[:200]:
                        tool_errors += 1
    except OSError:
        pass

    top_model = max(models.items(), key=lambda x: x[1])[0] if models else ""
    try:
        stat_mtime = fp.stat().st_mtime
    except OSError:
        stat_mtime = 0.0
    final_ts = last_ts or db_meta.get("ts") or stat_mtime
    title = db_meta.get("title") or first_user or conv_id[:8]
    return {
        "source": "antigravity",
        "session_id": conv_id,
        "ts": final_ts,
        "first_ts": first_ts or final_ts,
        "title": _clean_title(title),
        "turns": max(turns, 1) if (turns or input_tokens or output_tokens) else 0,
        "input_tokens": input_tokens,
        "cache_read_tokens": cache_read_tokens,
        "output_tokens": output_tokens,
        "tool_calls": tool_calls,
        "tool_errors": tool_errors,
        "model": top_model,
        "triggers": sorted(triggers),
        "folders": sorted(folders),
        "skills_used": dict(skills_used),
        "mcp_servers": sorted(mcp_servers),
        "project_slug": project_slug,
    }


def _extract_claude_blocks(content: Any) -> tuple[str, list[dict[str, Any]], int, int]:
    """Return (plain_text, tool_uses_list, tool_uses_count, tool_errors)."""
    if isinstance(content, str):
        return content, [], 0, 0
    if not isinstance(content, list):
        return "", [], 0, 0
    texts: list[str] = []
    tool_blocks: list[dict[str, Any]] = []
    t_uses = 0
    t_errs = 0
    for block in content:
        if not isinstance(block, dict):
            continue
        btype = block.get("type")
        if btype == "text":
            texts.append(str(block.get("text") or ""))
        elif btype == "tool_use":
            t_uses += 1
            tool_blocks.append(block)
        elif btype == "tool_result":
            if block.get("is_error") is True:
                t_errs += 1
    return "\n".join(texts), tool_blocks, t_uses, t_errs


def _parse_claude_jsonl(fp: Path) -> dict[str, Any]:
    turns = 0
    input_tokens = 0
    cache_read_tokens = 0
    output_tokens = 0
    tool_calls = 0
    tool_errors = 0
    first_ts = 0.0
    last_ts = 0.0
    first_user = ""
    models: dict[str, int] = {}
    triggers: set[str] = set()
    folders: set[str] = set()
    skills_used: Counter[str] = Counter()
    mcp_servers: set[str] = set()
    cwd_val = ""

    try:
        with fp.open("r", encoding="utf-8", errors="replace") as f:
            for line in f:
                if not line.strip():
                    continue
                try:
                    obj = json.loads(line)
                except Exception:
                    continue
                ts = _parse_iso_ts(obj.get("timestamp"))
                if ts:
                    if not first_ts or ts < first_ts:
                        first_ts = ts
                    if ts > last_ts:
                        last_ts = ts
                if not cwd_val and isinstance(obj.get("cwd"), str) and obj.get("cwd"):
                    cwd_val = obj["cwd"]

                etype = obj.get("type")
                msg = obj.get("message") if isinstance(obj.get("message"), dict) else {}
                if etype == "user":
                    text, _, _, errs = _extract_claude_blocks(msg.get("content"))
                    tool_errors += errs
                    if text.strip():
                        turns += 1
                        if not first_user:
                            first_user = _clean_title(text)
                        for t in _extract_triggers_from_text(text):
                            triggers.add(t)
                        for fld in _extract_role_folders_from_text(text):
                            folders.add(fld)
                elif etype == "assistant":
                    _, tblocks, uses, _ = _extract_claude_blocks(msg.get("content"))
                    tool_calls += uses
                    for blk in tblocks:
                        bname = str(blk.get("name") or "")
                        binp = blk.get("input")
                        srv = _extract_mcp_server(bname, binp)
                        if srv:
                            mcp_servers.add(srv)
                        if bname == "Skill" and isinstance(binp, dict):
                            sk = str(binp.get("skill") or "").strip()
                            if sk:
                                sk = sk.split(":")[-1].strip()
                                if sk:
                                    skills_used[sk] += 1
                        elif bname == "Read" and isinstance(binp, dict):
                            fpath = str(binp.get("file_path") or "").strip()
                            for sk in _extract_skills_from_path_blob(fpath):
                                skills_used[sk] += 1
                        if binp is not None:
                            blob = json.dumps(binp, ensure_ascii=False)
                            for fld in _extract_role_folders_from_text(blob):
                                folders.add(fld)
                    usage = msg.get("usage")
                    if isinstance(usage, dict):
                        input_tokens += int(usage.get("input_tokens") or 0) + int(
                            usage.get("cache_creation_input_tokens") or 0
                        )
                        cache_read_tokens += int(usage.get("cache_read_input_tokens") or 0)
                        output_tokens += int(usage.get("output_tokens") or 0)
                    m = str(msg.get("model") or "").strip()
                    if m:
                        models[m] = models.get(m, 0) + 1
    except OSError:
        pass

    top_model = max(models.items(), key=lambda x: x[1])[0] if models else ""
    try:
        stat_mtime = fp.stat().st_mtime
    except OSError:
        stat_mtime = 0.0
    final_ts = last_ts or stat_mtime
    project_slug = _sanitize_project_slug(cwd_val) or _sanitize_project_slug(fp.parent.name)
    return {
        "source": "claude",
        "session_id": fp.stem,
        "ts": final_ts,
        "first_ts": first_ts or final_ts,
        "title": first_user or fp.stem[:12],
        "turns": turns,
        "input_tokens": input_tokens,
        "cache_read_tokens": cache_read_tokens,
        "output_tokens": output_tokens,
        "tool_calls": tool_calls,
        "tool_errors": tool_errors,
        "model": top_model,
        "triggers": sorted(triggers),
        "folders": sorted(folders),
        "skills_used": dict(skills_used),
        "mcp_servers": sorted(mcp_servers),
        "project_slug": project_slug,
    }


def _parse_codex_jsonl(fp: Path) -> dict[str, Any]:
    turns = 0
    input_tokens = 0
    cache_read_tokens = 0
    output_tokens = 0
    tool_calls = 0
    tool_errors = 0
    first_ts = 0.0
    last_ts = 0.0
    first_user = ""
    model = ""
    cwd_val = ""
    triggers: set[str] = set()
    folders: set[str] = set()
    skills_used: Counter[str] = Counter()
    mcp_servers: set[str] = set()

    try:
        with fp.open("r", encoding="utf-8", errors="replace") as f:
            for line in f:
                if not line.strip():
                    continue
                try:
                    obj = json.loads(line)
                except Exception:
                    continue
                ts = _parse_iso_ts(obj.get("timestamp"))
                if ts:
                    if not first_ts or ts < first_ts:
                        first_ts = ts
                    if ts > last_ts:
                        last_ts = ts

                etype = obj.get("type")
                pl = obj.get("payload") if isinstance(obj.get("payload"), dict) else {}
                pt = pl.get("type")

                if etype == "turn_context":
                    if not model:
                        model = str(pl.get("model") or "").strip()
                    if not cwd_val and isinstance(pl.get("cwd"), str) and pl.get("cwd"):
                        cwd_val = pl["cwd"]
                elif etype == "session_meta":
                    if not cwd_val and isinstance(pl.get("cwd"), str) and pl.get("cwd"):
                        cwd_val = pl["cwd"]
                elif etype == "event_msg" and pt == "token_count":
                    info = pl.get("info") if isinstance(pl.get("info"), dict) else {}
                    tot = info.get("total_token_usage") if isinstance(info.get("total_token_usage"), dict) else {}
                    if tot:
                        raw_in = int(tot.get("input_tokens") or 0)
                        cached = int(tot.get("cached_input_tokens") or 0)
                        input_tokens = max(0, raw_in - cached)
                        cache_read_tokens = cached
                        output_tokens = int(tot.get("output_tokens") or 0)
                elif etype == "response_item":
                    if pt == "message" and pl.get("role") == "user":
                        parts = pl.get("content") if isinstance(pl.get("content"), list) else []
                        txts = [
                            str(c.get("text") or "")
                            for c in parts
                            if isinstance(c, dict) and c.get("type") in ("input_text", "text")
                        ]
                        text = "\n".join(txts).strip()
                        if text and not text.startswith("<environment_context>") and not text.startswith("# AGENTS.md"):
                            turns += 1
                            if not first_user:
                                first_user = _clean_title(text)
                            for t in _extract_triggers_from_text(text):
                                triggers.add(t)
                            for fld in _extract_role_folders_from_text(text):
                                folders.add(fld)
                    elif pt in ("custom_tool_call", "function_call"):
                        tool_calls += 1
                        cname = str(pl.get("name") or "")
                        srv = _extract_mcp_server(cname)
                        if srv:
                            mcp_servers.add(srv)
                        arg_blob = str(pl.get("input") or pl.get("arguments") or "")
                        for fld in _extract_role_folders_from_text(arg_blob):
                            folders.add(fld)
                        # Strictly scan explicit tool call arguments (never system prompts)
                        # Guard against bulk ls/find scripts mentioning dozens of skills at once
                        if "SKILL.md" in arg_blob:
                            sk_hits = _extract_skills_from_path_blob(arg_blob)
                            if 0 < len(sk_hits) <= 6:
                                for sk in sk_hits:
                                    skills_used[sk] += 1
                    elif pt in ("custom_tool_call_output", "function_call_output"):
                        out_blob = str(pl.get("output") or "")
                        if '"exit_code":' in out_blob and '"exit_code":0' not in out_blob and '"exit_code": 0' not in out_blob:
                            tool_errors += 1
                        elif "Process exited with code " in out_blob and "code 0" not in out_blob:
                            tool_errors += 1
    except OSError:
        pass

    try:
        stat_mtime = fp.stat().st_mtime
    except OSError:
        stat_mtime = 0.0
    final_ts = last_ts or stat_mtime
    return {
        "source": "codex",
        "session_id": fp.stem,
        "ts": final_ts,
        "first_ts": first_ts or final_ts,
        "title": first_user or fp.stem[:18],
        "turns": turns,
        "input_tokens": input_tokens,
        "cache_read_tokens": cache_read_tokens,
        "output_tokens": output_tokens,
        "tool_calls": tool_calls,
        "tool_errors": tool_errors,
        "model": model,
        "triggers": sorted(triggers),
        "folders": sorted(folders),
        "skills_used": dict(skills_used),
        "mcp_servers": sorted(mcp_servers),
        "project_slug": _sanitize_project_slug(cwd_val),
    }


def scan_all_sessions(
    force_refresh: bool = False,
    cache_path: Path | None = None,
) -> tuple[list[dict[str, Any]], dict[str, int]]:
    """Incrementally scan Antigravity, Claude Code, and Codex session logs (v3 cache)."""
    cpath = cache_path or default_cache_path()
    cache = {"version": CACHE_VERSION, "files": {}} if force_refresh else _load_cache(cpath)
    files_cache: dict[str, Any] = cache.setdefault("files", {})
    dirty = False
    scanned_counts = {"antigravity": 0, "claude": 0, "codex": 0}
    sessions: list[dict[str, Any]] = []
    live_keys: set[str] = set()

    # 1. Antigravity
    ag_titles = _read_ag_titles()
    ag_root = Path.home() / ".gemini/antigravity/brain"
    if ag_root.is_dir():
        for fp in ag_root.glob("*/.system_generated/logs/transcript.jsonl"):
            if not fp.is_file():
                continue
            scanned_counts["antigravity"] += 1
            key = str(fp)
            live_keys.add(key)
            try:
                st = fp.stat()
            except OSError:
                continue
            conv_id = fp.parents[2].name
            cached = files_cache.get(key)
            if cached and cached.get("mtime") == st.st_mtime and cached.get("size") == st.st_size:
                rec = cached["data"]
                if conv_id in ag_titles and ag_titles[conv_id].get("title"):
                    rec = dict(rec)
                    rec["title"] = _clean_title(ag_titles[conv_id]["title"])
                sessions.append(rec)
            else:
                rec = _parse_antigravity_transcript(fp, conv_id, ag_titles.get(conv_id, {}))
                files_cache[key] = {"mtime": st.st_mtime, "size": st.st_size, "data": rec}
                dirty = True
                sessions.append(rec)

    # 2. Claude Code
    claude_root = Path.home() / ".claude/projects"
    if claude_root.is_dir():
        for fp in claude_root.glob("*/*.jsonl"):
            if not fp.is_file():
                continue
            scanned_counts["claude"] += 1
            key = str(fp)
            live_keys.add(key)
            try:
                st = fp.stat()
            except OSError:
                continue
            cached = files_cache.get(key)
            if cached and cached.get("mtime") == st.st_mtime and cached.get("size") == st.st_size:
                sessions.append(cached["data"])
            else:
                rec = _parse_claude_jsonl(fp)
                files_cache[key] = {"mtime": st.st_mtime, "size": st.st_size, "data": rec}
                dirty = True
                sessions.append(rec)

    # 3. Codex (active + archived)
    for sub in (".codex/sessions", ".codex/archived_sessions"):
        codex_root = Path.home() / sub
        if not codex_root.is_dir():
            continue
        for fp in codex_root.rglob("*.jsonl"):
            if not fp.is_file():
                continue
            scanned_counts["codex"] += 1
            key = str(fp)
            live_keys.add(key)
            try:
                st = fp.stat()
            except OSError:
                continue
            cached = files_cache.get(key)
            if cached and cached.get("mtime") == st.st_mtime and cached.get("size") == st.st_size:
                sessions.append(cached["data"])
            else:
                rec = _parse_codex_jsonl(fp)
                files_cache[key] = {"mtime": st.st_mtime, "size": st.st_size, "data": rec}
                dirty = True
                sessions.append(rec)

    stale_keys = [k for k in files_cache if k not in live_keys]
    for k in stale_keys:
        files_cache.pop(k, None)
        dirty = True

    if dirty:
        _save_cache(cpath, cache)

    return sessions, scanned_counts


def aggregate_skill_invocations(
    sessions: list[dict[str, Any]],
    days: int = 30,
) -> dict[str, Any]:
    """Aggregate real skill calls across Antigravity, Claude Code, and Codex."""
    cutoff = (time.time() - days * 86400) if days and days > 0 else 0.0
    stats: dict[str, dict[str, Any]] = {}
    scanned_sessions = 0
    skill_sessions = 0
    total_calls = 0
    by_source_sessions = {"antigravity": 0, "claude": 0, "codex": 0}
    by_source_skill_sessions = {"antigravity": 0, "claude": 0, "codex": 0}

    for sess in sessions:
        ts = float(sess.get("ts") or 0.0)
        if cutoff and ts < cutoff:
            continue
        scanned_sessions += 1
        src = str(sess.get("source") or "antigravity")
        if src in by_source_sessions:
            by_source_sessions[src] += 1

        sk_map = sess.get("skills_used") or {}
        if not isinstance(sk_map, dict) or not sk_map:
            continue
        skill_sessions += 1
        if src in by_source_skill_sessions:
            by_source_skill_sessions[src] += 1
        sid = str(sess.get("session_id") or "")

        for sk_name, cnt in sk_map.items():
            c = int(cnt or 0)
            if c <= 0:
                continue
            total_calls += c
            st = stats.setdefault(
                sk_name,
                {
                    "calls": 0,
                    "session_count": 0,
                    "by_source": {"antigravity": 0, "claude": 0, "codex": 0},
                    "last_called_ts": 0.0,
                    "recent_sessions": [],
                },
            )
            st["calls"] += c
            st["session_count"] += 1
            if src in st["by_source"]:
                st["by_source"][src] += 1
            if ts > st["last_called_ts"]:
                st["last_called_ts"] = ts
            if sid and sid not in st["recent_sessions"] and len(st["recent_sessions"]) < 4:
                st["recent_sessions"].append(sid)

    out_stats: dict[str, dict[str, Any]] = {}
    for k, v in stats.items():
        out_stats[k] = {
            "calls": v["calls"],
            "session_count": v["session_count"],
            "by_source": v["by_source"],
            "last_called_ts": v["last_called_ts"],
            "last_called_at": _fmt_mtime(v["last_called_ts"]),
            "recent_sessions": v["recent_sessions"],
        }

    return {
        "stats": out_stats,
        "scanned_sessions": scanned_sessions,
        "skill_sessions": skill_sessions,
        "total_calls": total_calls,
        "by_source_sessions": by_source_sessions,
        "by_source_skill_sessions": by_source_skill_sessions,
    }


# ---------------------------------------------------------------------------
# Phase 2: Three-path workflow clustering & role coverage gap analysis
# ---------------------------------------------------------------------------

def _extract_semantic_tokens(text: str) -> Counter[str]:
    low = str(text or "").lower()
    counts: Counter[str] = Counter()
    for w in RE_TOKEN_EN.findall(low):
        if len(w) >= 2 and w not in STOPWORDS_EN:
            counts[w] += 1
    for seg in RE_TOKEN_ZH.findall(low):
        if len(seg) <= 4 and seg not in STOPWORDS_ZH:
            counts[seg] += 1
        # Add overlapping 2-char shingles for Chinese semantic matching
        for i in range(max(0, len(seg) - 1)):
            bi = seg[i : i + 2]
            if bi not in STOPWORDS_ZH:
                counts[bi] += 1
    return counts


def _cosine_sim(a: dict[str, float], b: dict[str, float]) -> float:
    if not a or not b:
        return 0.0
    if len(a) > len(b):
        a, b = b, a
    dot = sum(val * b.get(k, 0.0) for k, val in a.items())
    if dot <= 0:
        return 0.0
    na = math.sqrt(sum(v * v for v in a.values()))
    nb = math.sqrt(sum(v * v for v in b.values()))
    if na <= 0 or nb <= 0:
        return 0.0
    return dot / (na * nb)


def _week_bucket(ts: float) -> str:
    if not ts:
        return ""
    try:
        dt = datetime.fromtimestamp(ts)
        iso = dt.isocalendar()
        return f"{iso[0]}-W{iso[1]:02d}"
    except Exception:
        return ""


def _build_role_matchers_light(
    roles: list[dict[str, Any]],
    aliases: dict[str, str] | None = None,
) -> tuple[dict[str, str], dict[str, str]]:
    active_ids = {str(r.get("id") or "") for r in roles if r.get("id")}
    trig_map: dict[str, str] = {}
    folder_map: dict[str, str] = {}
    for r in roles:
        rid = str(r.get("id") or "")
        if not rid:
            continue
        folder_map[rid.lower()] = rid
        rp = str(r.get("real_path") or "")
        if rp:
            p = Path(rp)
            if p.name and p.name != "_项目经理":
                folder_map[p.name.lower()] = rid
        trig_map[f"@@{rid}".lower()] = rid
        for t in r.get("triggers") or []:
            tl = str(t).strip().lower()
            if tl:
                trig_map[tl] = rid
                if tl.startswith("@@") and len(tl) >= 4:
                    bare = tl[2:]
                    if bare not in folder_map:
                        folder_map[bare] = rid
    for old_name, new_name in (aliases or {}).items():
        if new_name in active_ids:
            folder_map[old_name.lower()] = new_name
            trig_map[f"@@{old_name}".lower()] = new_name
    return trig_map, folder_map


def _guess_cluster_identity(
    skill_names: list[str],
    skills_by_name: dict[str, dict[str, Any]],
    projects: list[str],
    sample_titles: list[str],
    cluster_kind: str = "skill_cluster",
) -> tuple[str, str, str, list[str]]:
    """Derive a clean, deterministic Chinese draft name, summary, scenarios, and triggers."""
    token_bag: Counter[str] = Counter()
    for sn in skill_names:
        low = sn.lower()
        for part in re.split(r"[\-_]+", low):
            if part:
                token_bag[part] += 3
        sk = skills_by_name.get(sn) or {}
        for tok, cnt in _extract_semantic_tokens(sk.get("description") or "").items():
            token_bag[tok] += cnt
    for pj in projects:
        for part in re.split(r"[\-_\s]+", pj.lower()):
            if part:
                token_bag[part] += 2
    for t in sample_titles[:6]:
        for tok, cnt in _extract_semantic_tokens(t).items():
            token_bag[tok] += cnt

    best_score = 0
    best_hint = None
    for keys, title, summary, scenarios in _CLUSTER_NAME_HINTS:
        sc = sum(token_bag.get(k, 0) for k in keys)
        if sc > best_score:
            best_score = sc
            best_hint = (title, summary, scenarios)

    if best_hint and best_score >= 3:
        name, summary, scenarios = best_hint
        return name, summary, scenarios, [f"@@{name}"]

    # Generic fallback from namespace / top skill / project
    if skill_names:
        top_ns = Counter(
            (skills_by_name.get(sn) or {}).get("namespace") or sn.split("-")[0]
            for sn in skill_names
        ).most_common(1)[0][0]
        clean_ns = top_ns.strip("-_ ") or skill_names[0]
        name = f"{clean_ns} 领域专家"
        summary = f"统筹使用 {'、'.join(skill_names[:4])} 等技能处理 {clean_ns} 专项工作"
        scenarios = f"当需要围绕 {clean_ns} 工作流连续调用多个技能并保持稳定标准时唤醒我。"
        return name, summary, scenarios, [f"@@{clean_ns}专家"]

    if projects:
        pj = projects[0]
        name = f"{pj} 工作流专员"
        summary = f"承接 {pj} 高频重复工作流与交付把关"
        scenarios = f"当在 {pj} 场景下重复推进类似任务时唤醒我。"
        return name, summary, scenarios, [f"@@{pj}专员"]

    name = "高频工作流专家"
    summary = "承接历史会话中高频重复出现的专项任务"
    scenarios = "当需要按固定标准推进该类高频工作时唤醒我。"
    return name, summary, scenarios, [f"@@{name}"]


def _classify_existing_role_owner(
    skill_name: str,
    skill_meta: dict[str, Any],
    roles: list[dict[str, Any]],
    role_vectors: dict[str, dict[str, float]],
    skill_vec: dict[str, float],
) -> tuple[str, str, str] | None:
    """Return (role_id, role_name, reason) if a skill clearly belongs to an existing role."""
    low = skill_name.lower()
    desc_low = str(skill_meta.get("description") or "").lower()
    plugin_ids = set(skill_meta.get("plugin_ids") or [])

    # 1. Exact plugin module match (e.g. plugin skill belonging to a known suite module)
    by_plugin = {str(r.get("plugin_id") or ""): r for r in roles if r.get("plugin_id")}
    partner = next((r for r in roles if r.get("org_tier") == "partner"), None)

    if low in ("tiny-inbox", "agently-mail", "gmail", "her-team-notify", "her-topic", "lark-im"):
        target = by_plugin.get("tiny-inbox") or partner
        if target:
            return target["id"], target["name"], "消息收发与团队协同类技能，适合由该角色统一承接。"
    if low in ("daily-session-hub", "day-close", "task-log"):
        target = by_plugin.get("daily-session-hub") or partner
        if target:
            return target["id"], target["name"], "日结、会话归档与待办沉淀技能，适合归口到该角色。"
    if low in ("system-control", "agy-dashboard-help", "harness-studio"):
        target = by_plugin.get("system-control") or partner
        if target:
            return target["id"], target["name"], "系统健康体检与套件配置技能，归口给系统中控。"
    if low in ("role-manager",):
        target = by_plugin.get("role-manager") or partner
        if target:
            return target["id"], target["name"], "角色配置管理技能，归口给角色管理。"
    if low in ("mind-pack",):
        target = by_plugin.get("mind-pack") or partner
        if target:
            return target["id"], target["name"], "临时灵感与便签技能，归口给思维行囊。"
    if low in ("praise-me",):
        target = by_plugin.get("praise-me") or partner
        if target:
            return target["id"], target["name"], "成果记录与正向反馈技能，归口给超级小熊。"

    # 2. Match against user's existing expert / project roles via semantic similarity or folder ownership
    best_match: tuple[float, dict[str, Any]] | None = None
    for r in roles:
        tier = str(r.get("org_tier") or "")
        if tier not in ("expert", "project"):
            continue
        rid = str(r.get("id") or "")
        rname_low = str(r.get("name") or rid).lower()
        # Exclude skills whose physical file already lives inside that role's own folder
        rp = str(r.get("real_path") or "")
        if rp:
            entries = skill_meta.get("entries") or []
            if entries and all(str(e.get("real_dir") or "").startswith(rp + "/") for e in entries):
                return None
        # Direct name / trigger mention
        if len(low) >= 3 and (low in rname_low or rname_low in low or rname_low in desc_low):
            return rid, str(r.get("name") or rid), f"技能说明与现役角色「{r.get('name') or rid}」职责直接重合。"
        sim = _cosine_sim(skill_vec, role_vectors.get(rid, {}))
        if sim >= 0.34 and (best_match is None or sim > best_match[0]):
            best_match = (sim, r)

    if best_match is not None:
        r = best_match[1]
        return str(r["id"]), str(r.get("name") or r["id"]), f"语义与现役角色「{r.get('name') or r['id']}」高度重合，可收归至该角色按需加载。"
    return None


def analyze_workflows(
    days: int = 60,
    roles: list[dict[str, Any]] | None = None,
    aliases: dict[str, str] | None = None,
    force_refresh: bool = False,
    config: dict[str, Any] | None = None,
    workspace: Path | None = None,
    cache_path: Path | None = None,
) -> dict[str, Any]:
    """Run local deterministic multi-source skill + cross-client workflow discovery.

    Zero LLM calls, pure Python stdlib. Designed to return in < 1-2s (and < 200ms warm).
    """
    t0 = time.monotonic()
    cfg = config if config is not None else studio_config()
    role_list = list(roles or [])
    installed = scan_installed_skills(config=cfg, workspace=workspace, include_plugins=True)
    all_skills: list[dict[str, Any]] = installed["skills"]
    skills_by_name: dict[str, dict[str, Any]] = {s["name"]: s for s in all_skills}

    sessions, scanned_counts = scan_all_sessions(force_refresh=force_refresh, cache_path=cache_path)
    now_ts = time.time()
    cutoff = (now_ts - days * 86400) if days and days > 0 else 0.0
    win_sessions = [s for s in sessions if (not cutoff or float(s.get("ts") or 0.0) >= cutoff)]

    inv = aggregate_skill_invocations(win_sessions, days=0)
    skill_stats: dict[str, dict[str, Any]] = inv["stats"]

    # Map existing roles to sessions to identify unassigned sessions
    trig_map, folder_map = _build_role_matchers_light(role_list, aliases)
    unassigned_sessions: list[dict[str, Any]] = []
    skill_to_sessions: dict[str, list[dict[str, Any]]] = defaultdict(list)
    skill_to_projects: dict[str, Counter[str]] = defaultdict(Counter)
    skill_to_weeks: dict[str, set[str]] = defaultdict(set)
    cooccur: Counter[tuple[str, str]] = Counter()
    skill_neighbors: dict[str, set[str]] = defaultdict(set)

    for sess in win_sessions:
        matched_ids: set[str] = set()
        for t in sess.get("triggers") or []:
            rid = trig_map.get(str(t).lower())
            if rid:
                matched_ids.add(rid)
        for fld in sess.get("folders") or []:
            rid = folder_map.get(str(fld).lower())
            if rid:
                matched_ids.add(rid)
        if len(matched_ids) >= BULK_ROLE_THRESHOLD:
            continue

        sk_map = sess.get("skills_used") or {}
        # Filter to recognizable skill names (installed or called >= 2 sessions later)
        sess_skills = sorted({str(k) for k, v in sk_map.items() if int(v or 0) > 0})
        if not matched_ids:
            unassigned_sessions.append(sess)

        wk = _week_bucket(float(sess.get("ts") or 0.0))
        pj = str(sess.get("project_slug") or "")
        for sn in sess_skills:
            skill_to_sessions[sn].append(sess)
            if wk:
                skill_to_weeks[sn].add(wk)
            if pj:
                skill_to_projects[sn][pj] += 1
        # Avoid bulk admin sessions touching > 8 skills polluting co-occurrence
        if 2 <= len(sess_skills) <= 8:
            for i in range(len(sess_skills)):
                for j in range(i + 1, len(sess_skills)):
                    a, b = sess_skills[i], sess_skills[j]
                    cooccur[(a, b)] += 1
                    skill_neighbors[a].add(b)
                    skill_neighbors[b].add(a)

    # Build TF-IDF vectors for installed skills and existing roles
    skill_docs: dict[str, Counter[str]] = {}
    df_counter: Counter[str] = Counter()
    for sk in all_skills:
        text = f"{sk['name']} {sk['name'].replace('-', ' ')} {sk.get('display_name', '')} {sk.get('description', '')}"
        toks = _extract_semantic_tokens(text)
        skill_docs[sk["name"]] = toks
        for tok in toks:
            df_counter[tok] += 1

    total_docs = max(1, len(skill_docs))
    idf: dict[str, float] = {
        tok: math.log((total_docs + 1) / (df + 1)) + 1.0 for tok, df in df_counter.items()
    }
    skill_vecs: dict[str, dict[str, float]] = {
        sn: {tok: cnt * idf.get(tok, 1.0) for tok, cnt in toks.items()}
        for sn, toks in skill_docs.items()
    }

    role_vecs: dict[str, dict[str, float]] = {}
    for r in role_list:
        rid = str(r.get("id") or "")
        if not rid:
            continue
        rtext = " ".join(
            [
                str(r.get("name") or ""),
                str(r.get("summary") or ""),
                " ".join(str(x) for x in (r.get("triggers") or [])),
            ]
        )
        rtoks = _extract_semantic_tokens(rtext)
        role_vecs[rid] = {tok: cnt * idf.get(tok, 1.0) for tok, cnt in rtoks.items()}

    # Precompute per-skill domain hint once to keep community merge O(1) per lookup
    _single_hint_cache: dict[str, int | None] = {}

    def _cluster_domain_hint_idx(names: list[str]) -> int | None:
        if len(names) == 1:
            nm = names[0]
            if nm in _single_hint_cache:
                return _single_hint_cache[nm]
        bag: Counter[str] = Counter()
        for nm in names:
            for p in re.split(r"[\-_]+", nm.lower()):
                if p:
                    bag[p] += 3
            sk = skills_by_name.get(nm) or {}
            for tok, cnt in _extract_semantic_tokens(sk.get("description") or "").items():
                bag[tok] += cnt
        best_i = None
        best_s = 0
        for idx, (keys, *_rest) in enumerate(_CLUSTER_NAME_HINTS):
            sc = sum(bag.get(k, 0) for k in keys)
            if sc > best_s:
                best_s = sc
                best_i = idx
        res_i = best_i if best_s >= 3 else None
        if len(names) == 1:
            _single_hint_cache[names[0]] = res_i
        return res_i

    # 1. Separate existing-role assignments & cross-domain shared hub skills
    assign_buckets: dict[str, dict[str, Any]] = {}
    assigned_skill_names: set[str] = set()
    shared_skill_items: list[dict[str, Any]] = []
    shared_skill_names: set[str] = set()

    total_skill_sessions = max(1, inv["skill_sessions"])

    # Candidate universe: installed skills + actively invoked skills (>= 2 sessions)
    active_skill_names = {
        sn for sn, sess_list in skill_to_sessions.items()
        if sn in skills_by_name or len(sess_list) >= 2
    }
    universe_names = sorted(set(skills_by_name.keys()) | active_skill_names)

    for sn in universe_names:
        sk_meta = skills_by_name.get(sn) or {
            "name": sn,
            "display_name": sn,
            "description": "日志中检测到调用的技能",
            "primary_path": "",
            "primary_dir": "",
            "size_kb": 0.0,
            "namespace": _skill_namespace(sn),
            "plugin_ids": [],
            "entries": [],
        }
        st = skill_stats.get(sn) or {}
        s_cnt = int(st.get("session_count") or 0)
        calls = int(st.get("calls") or 0)

        owner = _classify_existing_role_owner(sn, sk_meta, role_list, role_vecs, skill_vecs.get(sn, {}))
        if owner is not None:
            rid, rname, reason = owner
            assigned_skill_names.add(sn)
            bkt = assign_buckets.setdefault(
                rid,
                {
                    "role_id": rid,
                    "role": rname,
                    "org_tier": next((str(r.get("org_tier") or "") for r in role_list if r.get("id") == rid), ""),
                    "advice": reason,
                    "skills": [],
                },
            )
            bkt["skills"].append({
                "name": sn,
                "size_kb": sk_meta.get("size_kb", 0.0),
                "calls": calls,
                "session_count": s_cnt,
                "primary_path": sk_meta.get("primary_path", ""),
                "primary_dir": sk_meta.get("primary_dir", ""),
                "description": sk_meta.get("description", ""),
            })
            continue

        # Hub skill detection: known cross-domain utilities or true cross-domain bridges
        # (A high-frequency vertical domain anchor like frontend-design / video-studio / her-issue
        # must NOT be mistaken for a cross-domain hub just because it is used often.)
        n_projects = len(skill_to_projects.get(sn) or {})
        nbrs = skill_neighbors.get(sn) or set()
        n_neighbors = len(nbrs)
        local_cc = 1.0
        strong_domain_partners = 0
        if n_neighbors >= 6:
            nbr_list = list(nbrs)
            possible = n_neighbors * (n_neighbors - 1) / 2
            linked = 0
            for i in range(n_neighbors):
                for j in range(i + 1, n_neighbors):
                    a, b = (nbr_list[i], nbr_list[j]) if nbr_list[i] < nbr_list[j] else (nbr_list[j], nbr_list[i])
                    if cooccur.get((a, b), 0) >= 2:
                        linked += 1
            local_cc = linked / max(1.0, possible)
            for nb in nbr_list:
                if nb.lower() in CROSS_DOMAIN_HUB_KEYWORDS or nb.lower().startswith(CROSS_DOMAIN_HUB_PREFIXES):
                    continue
                a, b = (sn, nb) if sn < nb else (nb, sn)
                co_val = cooccur.get((a, b), 0)
                if co_val >= 4:
                    ca = max(1, len(skill_to_sessions.get(sn) or []))
                    cb = max(1, len(skill_to_sessions.get(nb) or []))
                    pmi_val = math.log2((co_val * total_skill_sessions) / max(1e-9, ca * cb))
                    if pmi_val >= 1.0:
                        strong_domain_partners += 1

        low_sn = sn.lower()
        is_known_hub = low_sn in CROSS_DOMAIN_HUB_KEYWORDS or low_sn.startswith(CROSS_DOMAIN_HUB_PREFIXES)
        has_domain_focus = _cluster_domain_hint_idx([sn]) is not None
        is_dynamic_hub = (
            not has_domain_focus
            and strong_domain_partners == 0
            and s_cnt >= 12
            and n_neighbors >= 10
            and local_cc < 0.10
            and (s_cnt / total_skill_sessions) >= 0.08
        )
        if is_known_hub or is_dynamic_hub:
            shared_skill_names.add(sn)
            if s_cnt > 0 or is_dynamic_hub:
                reason = (
                    f"与 {n_neighbors} 个分散领域技能共现（邻域内聚度 {int(round(local_cc * 100))}%），属于跨场景通用工具，保留在全局共享层更合适。"
                    if is_dynamic_hub
                    else "属于跨场景基础协作/操控工具，建议保留在全局共享层供所有角色按需调用。"
                )
                shared_skill_items.append({
                    "name": sn,
                    "calls": calls,
                    "session_count": s_cnt,
                    "projects_count": n_projects,
                    "description": sk_meta.get("description", ""),
                    "reason": reason,
                })

    shared_skill_items.sort(key=lambda x: (-x["session_count"], -x["calls"], x["name"]))

    # 2. Path A: High-precision PMI + Jaccard behavioral community clustering (bridge-resistant)
    domain_active = sorted(
        sn for sn in active_skill_names
        if sn not in assigned_skill_names and sn not in shared_skill_names
    )
    edge_weights: dict[tuple[str, str], float] = {}
    adj: dict[str, dict[str, float]] = defaultdict(dict)

    for (a, b), co in cooccur.items():
        if a not in domain_active or b not in domain_active:
            continue
        if co < 2:
            continue
        ca = len(skill_to_sessions.get(a) or [])
        cb = len(skill_to_sessions.get(b) or [])
        if ca <= 0 or cb <= 0:
            continue
        jaccard = co / max(1, ca + cb - co)
        overlap = co / max(1, min(ca, cb))
        pmi = math.log2((co * total_skill_sessions) / max(1e-9, ca * cb))
        # Strict affinity threshold prevents accidental 2-session cross-domain bridge edges
        if (pmi >= 1.1 and (jaccard >= 0.12 or overlap >= 0.35)) or (co >= 4 and pmi >= 0.7 and overlap >= 0.28):
            w = round(pmi * 0.6 + jaccard * 3.0 + overlap * 1.5, 3)
            adj[a][b] = w
            adj[b][a] = w
            edge_weights[(a, b)] = w

    # Agglomerative community merge: merge two clusters only if average cross-edge affinity is strong
    # (prevents single-edge chaining across distinct domains)
    communities: list[list[str]] = [[sn] for sn in domain_active]
    node_to_comm: dict[str, int] = {sn: i for i, sn in enumerate(domain_active)}

    def _pair_weight(u: str, v: str) -> float:
        return adj.get(u, {}).get(v, 0.0)

    def _comm_affinity(c1: list[str], c2: list[str]) -> float:
        h1 = _cluster_domain_hint_idx(c1)
        h2 = _cluster_domain_hint_idx(c2)
        if h1 is not None and h2 is not None and h1 != h2:
            return 0.0
        links = 0
        w_sum = 0.0
        for u in c1:
            for v in c2:
                w = _pair_weight(u, v)
                if w > 0:
                    links += 1
                    w_sum += w
        if links == 0:
            return 0.0
        min_sz = min(len(c1), len(c2))
        max_sz = max(len(c1), len(c2))
        if min_sz >= 2 and links < max(2, int(math.ceil(min_sz * 0.5))):
            return 0.0
        return w_sum / max(1.0, math.sqrt(min_sz * max_sz))

    while True:
        best_pair = None
        best_aff = 0.0
        active_indices = [i for i, c in enumerate(communities) if c]
        for ii in range(len(active_indices)):
            i = active_indices[ii]
            for jj in range(ii + 1, len(active_indices)):
                j = active_indices[jj]
                aff = _comm_affinity(communities[i], communities[j])
                if aff > best_aff:
                    best_aff = aff
                    best_pair = (i, j)
        if best_pair is None or best_aff < 1.15:
            break
        i, j = best_pair
        communities[i].extend(communities[j])
        for nm in communities[j]:
            node_to_comm[nm] = i
        communities[j] = []

    seed_clusters: list[dict[str, Any]] = []
    for comp in communities:
        if not comp:
            continue
        comp_sorted = sorted(comp, key=lambda x: (-len(skill_to_sessions.get(x) or []), x))
        comp_sessions = {
            (s["source"], s["session_id"])
            for k in comp_sorted
            for s in skill_to_sessions.get(k, [])
        }
        if (len(comp_sorted) >= 2 and len(comp_sessions) >= 3) or (len(comp_sorted) == 1 and len(comp_sessions) >= 5):
            seed_clusters.append({
                "kind": "skill_cluster",
                "core_skills": comp_sorted,
                "static_skills": [],
            })

    # 3. Path B: Static asset & namespace semantic clustering / absorption
    claimed_skills = set(assigned_skill_names) | set(shared_skill_names)
    for cl in seed_clusters:
        claimed_skills.update(cl["core_skills"])

    unclaimed_installed = [
        sk["name"] for sk in all_skills
        if sk["name"] not in claimed_skills
    ]

    # Precompute seed cluster centroid vectors and namespace sets
    def _cluster_vec(names: list[str]) -> dict[str, float]:
        acc_v: dict[str, float] = defaultdict(float)
        for nm in names:
            for k, v in skill_vecs.get(nm, {}).items():
                acc_v[k] += v
        return dict(acc_v)

    def _cluster_namespaces(names: list[str]) -> set[str]:
        nss: set[str] = set()
        for nm in names:
            ns = (skills_by_name.get(nm) or {}).get("namespace") or _skill_namespace(nm)
            if ns:
                nss.add(ns)
        return nss

    # Merge seed clusters that belong to the same namespace or strong domain affinity
    merged_seeds: list[dict[str, Any]] = []
    for cl in seed_clusters:
        c_names = cl["core_skills"]
        c_vec = _cluster_vec(c_names)
        c_ns = _cluster_namespaces(c_names)
        c_hint = _cluster_domain_hint_idx(c_names)
        merged_into = None
        for existing in merged_seeds:
            e_names = existing["core_skills"]
            e_ns = _cluster_namespaces(e_names)
            e_hint = _cluster_domain_hint_idx(e_names)
            sim = _cosine_sim(c_vec, _cluster_vec(e_names))
            if (c_ns & e_ns) or (c_hint is not None and c_hint == e_hint) or sim >= 0.28:
                merged_into = existing
                break
        if merged_into is not None:
            for nm in c_names:
                if nm not in merged_into["core_skills"]:
                    merged_into["core_skills"].append(nm)
        else:
            merged_seeds.append(cl)
    seed_clusters = merged_seeds

    # Absorb related unclaimed installed skills into seed clusters (lower threshold when domain matches)
    still_unclaimed: list[str] = []
    for sn in unclaimed_installed:
        sk = skills_by_name[sn]
        sn_ns = sk.get("namespace") or ""
        sn_vec = skill_vecs.get(sn, {})
        sn_hint = _cluster_domain_hint_idx([sn])
        best_cl = None
        best_score = 0.0
        for cl in seed_clusters:
            cl_all = cl["core_skills"] + cl["static_skills"]
            cl_ns = _cluster_namespaces(cl_all)
            cl_hint = _cluster_domain_hint_idx(cl["core_skills"])
            sim = _cosine_sim(sn_vec, _cluster_vec(cl["core_skills"]))
            bonus = 0.0
            if sn_ns and sn_ns in cl_ns:
                bonus += 0.45
            if sn_hint is not None and sn_hint == cl_hint:
                bonus += 0.36
            total_s = sim + bonus
            if total_s >= 0.30 and total_s > best_score:
                best_score = total_s
                best_cl = cl
        if best_cl is not None:
            best_cl["static_skills"].append(sn)
            claimed_skills.add(sn)
        else:
            still_unclaimed.append(sn)

    # Group remaining unclaimed skills by namespace or domain hint into static bundles (>= 3 skills)
    ns_groups: dict[str, list[str]] = defaultdict(list)
    for sn in still_unclaimed:
        sk = skills_by_name[sn]
        h_idx = _cluster_domain_hint_idx([sn])
        ns = sk.get("namespace") or ""
        if h_idx is not None:
            ns_groups[f"dom:{h_idx}"].append(sn)
        elif ns:
            ns_groups[f"ns:{ns}"].append(sn)

    static_clusters: list[dict[str, Any]] = []
    for _gk, names in sorted(ns_groups.items(), key=lambda kv: (-len(kv[1]), kv[0])):
        if len(names) >= 3:
            # If this static bundle shares domain hint with an existing seed cluster, absorb it instead of duplicating
            b_hint = _cluster_domain_hint_idx(names)
            absorbed = False
            if b_hint is not None:
                for cl in seed_clusters:
                    if _cluster_domain_hint_idx(cl["core_skills"]) == b_hint:
                        for nm in names:
                            if nm not in cl["static_skills"] and nm not in cl["core_skills"]:
                                cl["static_skills"].append(nm)
                        absorbed = True
                        break
            if not absorbed:
                static_clusters.append({
                    "kind": "static_bundle",
                    "core_skills": sorted(names, key=lambda x: (-int((skill_stats.get(x) or {}).get("calls") or 0), x)),
                    "static_skills": [],
                })

    # 4. Path C: Skill-less repeated workflow discovery from unassigned sessions
    skillless_sessions = [
        s for s in unassigned_sessions
        if not (s.get("skills_used") or {}) and int(s.get("turns") or 0) >= 2
    ]
    proj_groups: dict[str, list[dict[str, Any]]] = defaultdict(list)
    for sess in skillless_sessions:
        pj = str(sess.get("project_slug") or "").strip()
        if pj and pj.lower() not in ("focuszone", "harness-studio", "scratch", "tmp", "desktop", "downloads"):
            proj_groups[pj].append(sess)

    process_clusters: list[dict[str, Any]] = []
    existing_role_names_low = {str(r.get("name") or "").lower() for r in role_list}
    for pj, plist in sorted(proj_groups.items(), key=lambda kv: (-len(kv[1]), kv[0])):
        wks = {_week_bucket(float(s.get("ts") or 0.0)) for s in plist}
        wks.discard("")
        if len(plist) < 5 or (len(wks) < 2 and len(plist) < 8):
            continue
        if any(pj.lower() in rnm for rnm in existing_role_names_low):
            continue
        process_clusters.append({
            "kind": "process_flow",
            "project": pj,
            "sessions": sorted(plist, key=lambda s: float(s.get("ts") or 0.0), reverse=True),
        })

    # 5. Materialize workflow clusters with scores, evidence, and de-duplication against existing experts
    workflow_clusters: list[dict[str, Any]] = []
    seen_cluster_titles: set[str] = set()

    def _build_skill_cluster_item(cl: dict[str, Any], idx: int) -> dict[str, Any] | None:
        all_names = list(dict.fromkeys(cl["core_skills"] + cl["static_skills"]))
        # Must satisfy anti-over-role threshold:
        # Either (>= 5 sessions across >= 2 weeks and >= 2 skills) OR (>= 3 related skills)
        sess_map: dict[tuple[str, str], dict[str, Any]] = {}
        weeks: set[str] = set()
        proj_cnt: Counter[str] = Counter()
        mcp_cnt: Counter[str] = Counter()
        total_calls = 0

        for sn in all_names:
            st = skill_stats.get(sn) or {}
            total_calls += int(st.get("calls") or 0)
            for s in skill_to_sessions.get(sn, []):
                sess_map[(s["source"], s["session_id"])] = s
                wk = _week_bucket(float(s.get("ts") or 0.0))
                if wk:
                    weeks.add(wk)
                pj = str(s.get("project_slug") or "")
                if pj:
                    proj_cnt[pj] += 1
                for srv in s.get("mcp_servers") or []:
                    mcp_cnt[srv] += 1

        cl_sessions = sorted(sess_map.values(), key=lambda s: float(s.get("ts") or 0.0), reverse=True)
        n_sess = len(cl_sessions)
        n_weeks = len(weeks)
        n_skills = len(all_names)

        # Single-skill without static siblings shouldn't become a role
        if n_skills < 2 and n_sess < 10:
            return None
        if n_sess < 5 and n_skills < 3:
            return None

        top_projects = [p for p, _ in proj_cnt.most_common(4)]
        top_mcps = [m for m, _ in mcp_cnt.most_common(4)]
        sample_titles = [
            s.get("title", "") for s in cl_sessions[:6]
            if s.get("title") and len(s.get("title", "")) >= 4
        ]
        sample_session_ids = [
            f"{s['source']}:{s['session_id']}" for s in cl_sessions[:5]
        ]

        # Top co-occurrence pairs inside this cluster for evidence display
        pairs: list[dict[str, Any]] = []
        name_set = set(all_names)
        for (a, b), co in cooccur.most_common(40):
            if a in name_set and b in name_set and co >= 2:
                pairs.append({"a": a, "b": b, "sessions": co})
                if len(pairs) >= 4:
                    break

        role_name, summary, scenarios, triggers = _guess_cluster_identity(
            all_names, skills_by_name, top_projects, sample_titles, cl["kind"]
        )
        if role_name in seen_cluster_titles:
            role_name = f"{role_name}（{idx}）"
        seen_cluster_titles.add(role_name)

        # Score 0-100: sessions(35) + cohesion/scale(25) + multi-week stability(20) + multi-skill complexity(20)
        sc_sess = min(35, int(round(math.log1p(n_sess) / math.log1p(50) * 35))) if n_sess > 0 else 0
        sc_scale = min(25, int(round(min(n_skills, 10) * 2.0 + min(len(pairs), 3) * 2.0)))
        sc_weeks = min(20, n_weeks * 5) if n_weeks > 0 else (6 if n_skills >= 4 else 2)
        sc_complex = min(20, (12 if n_skills >= 3 else 7) + (4 if top_mcps else 0) + (4 if total_calls >= 15 else 0))
        score = max(25, min(98, sc_sess + sc_scale + sc_weeks + sc_complex))

        skills_detail = []
        for sn in sorted(
            all_names,
            key=lambda x: (-int((skill_stats.get(x) or {}).get("session_count") or 0), -int((skill_stats.get(x) or {}).get("calls") or 0), x),
        ):
            sk = skills_by_name.get(sn) or {}
            st = skill_stats.get(sn) or {}
            skills_detail.append({
                "name": sn,
                "display_name": sk.get("display_name") or sn,
                "description": sk.get("description") or "",
                "calls": int(st.get("calls") or 0),
                "session_count": int(st.get("session_count") or 0),
                "size_kb": float(sk.get("size_kb") or 0.0),
                "primary_path": sk.get("primary_path") or "",
                "primary_dir": sk.get("primary_dir") or "",
                "is_core": sn in cl["core_skills"],
            })

        total_kb = round(sum(x["size_kb"] for x in skills_detail), 1)
        active_in_cl = [x for x in skills_detail if x["session_count"] > 0]
        if cl["kind"] == "static_bundle":
            ev_text = f"已安装 {n_skills} 个同族技能（共 {total_kb} KB），近期尚未高频启用，可聚合成专属角色按需唤醒。"
        else:
            top_ev = "、".join(f"{x['name']}({x['session_count']}场)" for x in active_in_cl[:4])
            ev_text = f"近 {days} 天覆盖 {n_sess} 场会话（跨 {max(1, n_weeks)} 周、累计 {total_calls} 次调用），主力技能：{top_ev}"
            if len(skills_detail) > len(active_in_cl):
                ev_text += f"，另关联 {len(skills_detail) - len(active_in_cl)} 个已装同族技能"
            ev_text += "。"

        return {
            "id": f"wf_{idx}",
            "kind": cl["kind"],
            "title": role_name,
            "suggested_role_name": role_name,
            "suggested_summary": summary,
            "suggested_scenarios": scenarios,
            "suggested_triggers": triggers,
            "score": score,
            "sessions_count": n_sess,
            "active_weeks": n_weeks,
            "total_calls": total_calls,
            "total_kb": total_kb,
            "skill_count": n_skills,
            "skills": skills_detail,
            "cooccurrences": pairs,
            "mcp_servers": top_mcps,
            "projects": top_projects,
            "sample_titles": sample_titles,
            "sample_session_ids": sample_session_ids,
            "evidence": ev_text,
        }

    idx_seq = 1
    for cl in seed_clusters + static_clusters:
        item = _build_skill_cluster_item(cl, idx_seq)
        if item is not None:
            workflow_clusters.append(item)
            idx_seq += 1

    # Filter out Path C process flows whose project is already covered by a strong Path A/B skill cluster
    covered_projects: set[str] = set()
    for cl in workflow_clusters:
        if cl["kind"] == "skill_cluster" and cl["sessions_count"] >= 5:
            for p in cl.get("projects") or []:
                covered_projects.add(p.lower())

    for pcl in process_clusters:
        pj = pcl["project"]
        if pj.lower() in covered_projects or len(pj) <= 2:
            continue
        plist = pcl["sessions"]
        wks = {_week_bucket(float(s.get("ts") or 0.0)) for s in plist}
        wks.discard("")
        mcp_cnt = Counter(srv for s in plist for srv in (s.get("mcp_servers") or []))
        top_mcps = [m for m, _ in mcp_cnt.most_common(4)]
        sample_titles = [s.get("title", "") for s in plist[:6] if s.get("title")]
        sample_session_ids = [f"{s['source']}:{s['session_id']}" for s in plist[:5]]
        role_name, summary, scenarios, triggers = _guess_cluster_identity(
            [], skills_by_name, [pj], sample_titles, "process_flow"
        )
        if role_name in seen_cluster_titles:
            role_name = f"{pj} 工作流专家"
        seen_cluster_titles.add(role_name)
        score = min(85, 35 + min(30, len(plist) * 2) + min(20, len(wks) * 5))
        workflow_clusters.append({
            "id": f"wf_{idx_seq}",
            "kind": "process_flow",
            "title": role_name,
            "suggested_role_name": role_name,
            "suggested_summary": summary,
            "suggested_scenarios": scenarios,
            "suggested_triggers": triggers,
            "score": score,
            "sessions_count": len(plist),
            "active_weeks": len(wks),
            "total_calls": 0,
            "total_kb": 0.0,
            "skill_count": 0,
            "skills": [],
            "cooccurrences": [],
            "mcp_servers": top_mcps,
            "projects": [pj],
            "sample_titles": sample_titles,
            "sample_session_ids": sample_session_ids,
            "evidence": f"在目录「{pj}」下发现 {len(plist)} 场未绑定技能/角色的重复会话（跨 {max(1, len(wks))} 周），适合沉淀为独立工作流角色。",
        })
        idx_seq += 1

    workflow_clusters.sort(key=lambda x: (-x["score"], -x["sessions_count"], -x["skill_count"], x["title"]))
    workflow_clusters = workflow_clusters[:12]

    assign_to_existing = sorted(
        [
            {
                "role_id": b["role_id"],
                "role": b["role"],
                "org_tier": b["org_tier"],
                "count": len(b["skills"]),
                "advice": b["advice"],
                "skills": sorted(b["skills"], key=lambda x: (-x["session_count"], -x["calls"], x["name"])),
            }
            for b in assign_buckets.values()
            if b["skills"]
        ],
        key=lambda x: (-x["count"], x["role"]),
    )

    expert_count = sum(1 for r in role_list if r.get("org_tier") == "expert")
    cold_start_mode = inv["scanned_sessions"] < 10

    # Build compact privacy-safe evidence pack (~4-6 KB) for on-demand Agent 基座 synthesis
    evidence_pack = {
        "window_days": days,
        "cold_start": cold_start_mode,
        "stats": {
            "installed_skills": len(all_skills),
            "active_skills": len([s for s in all_skills if int((skill_stats.get(s["name"]) or {}).get("calls") or 0) > 0]),
            "sessions_total": inv["scanned_sessions"],
            "sessions_with_skills": inv["skill_sessions"],
            "unassigned_sessions": len(unassigned_sessions),
            "by_source": inv["by_source_sessions"],
        },
        "existing_roles": [
            {
                "id": r.get("id", ""),
                "name": r.get("name", ""),
                "org_tier": r.get("org_tier", ""),
            }
            for r in role_list[:15]
        ],
        "candidate_clusters": [
            {
                "id": cl["id"],
                "kind": cl["kind"],
                "draft_name": cl["suggested_role_name"],
                "score": cl["score"],
                "sessions": cl["sessions_count"],
                "weeks": cl["active_weeks"],
                "calls": cl["total_calls"],
                "skill_count": cl["skill_count"],
                "skills": [
                    {
                        "name": x["name"],
                        "s": x["session_count"],
                        "c": x["calls"],
                        "d": str(x["description"] or "")[:28],
                    }
                    for x in cl["skills"][:6]
                ],
                "pairs": [f"{p['a']}+{p['b']}({p['sessions']})" for p in cl["cooccurrences"][:3]],
                "mcps": cl["mcp_servers"][:3],
                "projects": cl["projects"][:3],
                "titles": [t[:34] for t in cl["sample_titles"][:3]],
            }
            for cl in workflow_clusters[:7]
        ],
        "preliminary_assign": [
            {
                "role": g["role"],
                "skills": [x["name"] for x in g["skills"][:8]],
            }
            for g in assign_to_existing[:6]
        ],
        "preliminary_shared": [
            f"{x['name']}({x['session_count']})"
            for x in shared_skill_items[:10]
        ],
    }

    scan_ms = int((time.monotonic() - t0) * 1000)
    return {
        "ok": True,
        "window_days": days,
        "cold_start": cold_start_mode,
        "scan_ms": scan_ms,
        "generated_at": _fmt_ts(now_ts),
        "summary": {
            "installed_skills": len(all_skills),
            "active_skills": evidence_pack["stats"]["active_skills"],
            "scanned_sessions": inv["scanned_sessions"],
            "skill_sessions": inv["skill_sessions"],
            "total_skill_calls": inv["total_calls"],
            "unassigned_sessions": len(unassigned_sessions),
            "workflow_clusters": len(workflow_clusters),
            "assign_groups": len(assign_to_existing),
            "shared_skills": len(shared_skill_items),
            "existing_experts": expert_count,
            "by_source": inv["by_source_sessions"],
            "by_source_all_time": scanned_counts,
        },
        "workflow_clusters": workflow_clusters,
        "assign_to_existing": assign_to_existing,
        "keep_as_shared": shared_skill_items[:20],
        "skill_stats": skill_stats,
        "installed_skills": all_skills,
        "broken_links": installed["broken_links"],
        "evidence_pack": evidence_pack,
    }


# ---------------------------------------------------------------------------
# Phase 2: On-demand Agent 基座 recommendation prompt & strict JSON parser
# ---------------------------------------------------------------------------

def build_recommendation_prompt(evidence_pack: dict[str, Any]) -> str:
    """Build a compact, privacy-safe prompt for on-demand Agent 基座 role synthesis."""
    compact_json = json.dumps(evidence_pack, ensure_ascii=False, indent=2)
    return (
        "你是 Harness Studio 的角色架构顾问。请根据下面这份本地脱敏统计证据包，为用户提供克制、高信噪比的角色化提案。\n\n"
        "## 硬性判断原则\n"
        "1. 严防过度角色化：能用单个 Skill 或一次性命令解决的，不要建议新建角色；只有需要多技能配合、持续判断标准或长期记忆的高频工作流才建领域专家角色。\n"
        "2. 严禁与现有角色重复：日常通讯、邮件、飞书、日结、待办等已由「搭档」或「插件」承接的技能，放入 `assign_to_existing`，不要另建重复角色。\n"
        "3. 跨场景公共技能（如通用搜索、日志读取、跨端消息发送）放入 `keep_as_shared_skills`，不要硬塞进某一个专家角色。\n"
        "4. 中文表达朴素直白，不用「宿主」一词（如提及运行环境请用「Agent 基座」），不堆空洞修饰词。\n"
        "5. 只输出一个合法 JSON 对象，不要输出任何额外说明或 Markdown 以外的文字。\n\n"
        "## 必须严格遵守的输出 JSON Schema\n"
        "```json\n"
        "{\n"
        '  "overall_note": "一两句话总结当前工作流格局与最值得先建的角色",\n'
        '  "recommended_roles": [\n'
        "    {\n"
        '      "cluster_id": "对应 candidate_clusters 中的 id（可为空）",\n'
        '      "name": "简洁直白的中文角色名（4-10字）",\n'
        '      "kind": "技能聚类角色化 或 流程角色化",\n'
        '      "triggers": ["@@角色名"],\n'
        '      "summary": "一句话职责定位",\n'
        '      "do_scope": ["明确负责的 2-3 件具体事"],\n'
        '      "dont_scope": ["明确不碰的 1-2 个边界"],\n'
        '      "recommended_skills": ["建议绑定的技能名列表"],\n'
        '      "reason": "结合真实会话数/调用数据的推荐理由",\n'
        '      "activation": "按需唤醒 或 高频主力"\n'
        "    }\n"
        "  ],\n"
        '  "assign_to_existing": [\n'
        "    {\n"
        '      "role": "已有角色名（须来自 existing_roles）",\n'
        '      "skills": ["技能名"],\n'
        '      "reason": "归口理由"\n'
        "    }\n"
        "  ],\n"
        '  "keep_as_shared_skills": [\n'
        "    {\n"
        '      "name": "技能名",\n'
        '      "reason": "保持全局共享的理由"\n'
        "    }\n"
        "  ]\n"
        "}\n"
        "```\n\n"
        "请给出 3 至 6 张最值得建立的 `recommended_roles`（如证据不足可少于 3 张，绝不硬凑）。\n\n"
        "## 本地脱敏统计证据包\n"
        f"```json\n{compact_json}\n```\n"
    )


def _extract_json_object(raw_text: str) -> dict[str, Any] | None:
    text = str(raw_text or "").strip()
    if not text:
        return None
    # Unwrap wrapper JSON from `agy --output-format json` if present
    try:
        outer = json.loads(text)
        if isinstance(outer, dict):
            if "recommended_roles" in outer:
                return outer
            for key in ("response", "text", "output", "content", "result"):
                val = outer.get(key)
                if isinstance(val, str) and val.strip():
                    text = val.strip()
                    break
                if isinstance(val, dict) and "recommended_roles" in val:
                    return val
    except Exception:
        pass

    # Look for fenced ```json ... ``` blocks first
    for m in re.finditer(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.S | re.I):
        try:
            obj = json.loads(m.group(1))
            if isinstance(obj, dict) and "recommended_roles" in obj:
                return obj
        except Exception:
            continue

    # Fallback: find outermost balanced braces
    start = text.find("{")
    while start >= 0:
        depth = 0
        in_str = False
        esc = False
        for i in range(start, len(text)):
            ch = text[i]
            if in_str:
                if esc:
                    esc = False
                elif ch == "\\":
                    esc = True
                elif ch == '"':
                    in_str = False
            else:
                if ch == '"':
                    in_str = True
                elif ch == "{":
                    depth += 1
                elif ch == "}":
                    depth -= 1
                    if depth == 0:
                        cand = text[start : i + 1]
                        try:
                            obj = json.loads(cand)
                            if isinstance(obj, dict) and ("recommended_roles" in obj or "assign_to_existing" in obj):
                                return obj
                        except Exception:
                            break
        start = text.find("{", start + 1)
    return None


def parse_recommendation_response(
    raw_text: str,
    analysis: dict[str, Any],
) -> dict[str, Any]:
    """Parse Agent 基座 synthesis output and enrich cards with verified local evidence."""
    parsed = _extract_json_object(raw_text)
    if not parsed:
        return {"ok": False, "error": "未能从 Agent 基座返回内容中解析出有效的推荐卡 JSON"}

    clusters_by_id = {
        str(c.get("id") or ""): c for c in (analysis.get("workflow_clusters") or [])
    }
    skills_by_name = {
        str(s.get("name") or ""): s for s in (analysis.get("installed_skills") or [])
    }
    skill_stats = analysis.get("skill_stats") or {}

    raw_roles = parsed.get("recommended_roles")
    if not isinstance(raw_roles, list):
        raw_roles = []

    cards: list[dict[str, Any]] = []
    for idx, item in enumerate(raw_roles[:6], start=1):
        if not isinstance(item, dict):
            continue
        name = str(item.get("name") or "").strip()
        if not name:
            continue
        cid = str(item.get("cluster_id") or "").strip()
        src_cl = clusters_by_id.get(cid)
        rec_skills = [
            str(x).strip()
            for x in (item.get("recommended_skills") or [])
            if isinstance(x, str) and x.strip()
        ]
        if not rec_skills and src_cl:
            rec_skills = [x["name"] for x in (src_cl.get("skills") or [])[:8]]

        # Attach verified local evidence for each skill
        skill_objs = []
        for sn in list(dict.fromkeys(rec_skills)):
            sk = skills_by_name.get(sn) or {}
            st = skill_stats.get(sn) or {}
            skill_objs.append({
                "name": sn,
                "description": sk.get("description") or "",
                "calls": int(st.get("calls") or 0),
                "session_count": int(st.get("session_count") or 0),
                "installed": sn in skills_by_name,
            })

        raw_triggers = item.get("triggers")
        triggers = [
            t if str(t).startswith("@@") else f"@@{t}"
            for t in (raw_triggers if isinstance(raw_triggers, list) else [])
            if str(t).strip()
        ]
        if not triggers:
            triggers = [f"@@{name}"]

        do_scope = [str(x).strip() for x in (item.get("do_scope") or []) if str(x).strip()][:5]
        dont_scope = [str(x).strip() for x in (item.get("dont_scope") or []) if str(x).strip()][:4]

        cards.append({
            "id": f"rec_{idx}",
            "cluster_id": cid,
            "name": name,
            "kind": str(item.get("kind") or "技能聚类角色化").strip(),
            "triggers": triggers,
            "summary": str(item.get("summary") or "").strip() or (src_cl.get("suggested_summary", "") if src_cl else ""),
            "do_scope": do_scope,
            "dont_scope": dont_scope,
            "recommended_skills": skill_objs,
            "reason": str(item.get("reason") or "").strip() or (src_cl.get("evidence", "") if src_cl else ""),
            "activation": str(item.get("activation") or "按需唤醒").strip(),
            "score": int(src_cl.get("score") or 75) if src_cl else 75,
            "sessions_count": int(src_cl.get("sessions_count") or 0) if src_cl else sum(x["session_count"] for x in skill_objs),
            "active_weeks": int(src_cl.get("active_weeks") or 0) if src_cl else 0,
            "sample_titles": list(src_cl.get("sample_titles") or []) if src_cl else [],
            "sample_session_ids": list(src_cl.get("sample_session_ids") or []) if src_cl else [],
        })

    assign_out = []
    for g in (parsed.get("assign_to_existing") or []):
        if isinstance(g, dict) and str(g.get("role") or "").strip():
            assign_out.append({
                "role": str(g.get("role") or "").strip(),
                "skills": [str(x).strip() for x in (g.get("skills") or []) if str(x).strip()],
                "reason": str(g.get("reason") or "").strip(),
            })

    shared_out = []
    for s in (parsed.get("keep_as_shared_skills") or []):
        if isinstance(s, dict) and str(s.get("name") or "").strip():
            shared_out.append({
                "name": str(s.get("name") or "").strip(),
                "reason": str(s.get("reason") or "").strip(),
            })

    return {
        "ok": True,
        "generated_at": _fmt_ts(time.time()),
        "window_days": analysis.get("window_days", 60),
        "overall_note": str(parsed.get("overall_note") or "").strip(),
        "recommended_roles": cards,
        "assign_to_existing": assign_out,
        "keep_as_shared_skills": shared_out,
    }
