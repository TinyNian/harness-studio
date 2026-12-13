"""Skill 资产盘点、多端部署识别、真实调用统计与健康洞察引擎。

设计借鉴 cross-agent-skill-manager 的核心原则：
1. 正文优先：解析每个 SKILL.md 的 frontmatter（name / description），让人先看懂技能做什么。
2. 物理目标去重：通过 realpath 区分「跨端软链共享」与「多份实体拷贝」，不误报冲突。
3. 诚实调用统计：仅统计 Antigravity 原生日志中真实读取 SKILL.md 的调用记录，无记录显示「暂无调用记录」。
"""
from __future__ import annotations

import datetime
import json
import re
import shutil
import time
from pathlib import Path
from typing import Any

from paths import AGENTS_DIR, DATA_DIR, HOME, WORKSPACE

BRAIN_DIR = HOME / ".gemini" / "antigravity" / "brain"
TRASH_SKILLS_DIR = DATA_DIR / "trash" / "skills"
SKILL_ROOTS: list[tuple[str, Path]] = [
    ("全局 ~/.agents", HOME / ".agents" / "skills"),
    ("Gemini 全局", HOME / ".gemini" / "config" / "skills"),
    ("工作间 .agents", WORKSPACE / ".agents" / "skills"),
    ("工作间 .claude", WORKSPACE / ".claude" / "skills"),
]

# 现役角色与常见全局技能的归属建议规则（仅在 06_Agents/<角色名> 实际存在时生效）
ROLE_SKILL_HINTS: list[tuple[str, list[str]]] = [
    ("教育家", ["teaching-excavator", "whiteboard-render", "college-kejian", "qijie-monochrome-slides"]),
    ("演讲师", ["talkline", "slide-engineer", "frontend-slides", "guizang-ppt-skill", "用户PPT", "pptx"]),
    ("表达专家", ["style-writer", "录音清洗"]),
    ("视频内容专家", []),
    ("资讯官", ["morning-brief"]),
    ("玄学家-玄源", ["xuanyuan", "taihua"]),
    ("数学家-欧拉", ["euler-atlas-style"]),
    ("Harness产品经理", ["doctor", "hook-check", "module-map"]),
    ("项目经理", ["board", "day-close", "daily-review", "handoff", "task-log", "teamcontext", "to-issues", "to-spec"]),
]

# 场景高度重叠、适合合并或聚成同一角色的主题群
SCENE_MERGE_GROUPS: list[dict[str, Any]] = [
    {
        "id": "doc-convert",
        "title": "文档格式互转与读写（多技能重叠）",
        "advice": "多个文档转换与 Office 读写技能功能高度重叠，建议合并成一个统一文档处理技能，减少触发歧义。",
        "names": ["doc-converter", "document-converter", "docx", "pdf", "html-to-pdf", "xlsx", "pptx"],
    },
    {
        "id": "web-fetch",
        "title": "联网搜索与网页正文抓取（入口分散）",
        "advice": "搜网页、抓正文和读公众号拆成了 6 个入口，容易重复占索引，建议保留 1–2 个主力技能并归并其余。",
        "names": ["web-access", "web-content-fetcher", "wechat-article-extractor", "defuddle", "deep-search", "network-search"],
    },
    {
        "id": "note-sync",
        "title": "笔记与消息同步（同类碎片化）",
        "advice": "多个碎片笔记与同步工具功能相近，可按实际使用频次收口，或统一归入日常收件箱/信息流角色。",
        "names": ["flomo", "get-biji", "notehelper-sync", "nutstore-push", "feishu-assistant", "lark-fast-send"],
    },
    {
        "id": "dev-flow",
        "title": "研发排障、测试与审码链路（数量偏多）",
        "advice": "开发管线技能颗粒度很细、且普遍体积较大，建议按团队常用阶段合并或移入独立研发角色包。",
        "names": ["bugfix", "diagnose", "tdd", "code-review", "code-simplify", "qa", "e2e-verify", "implement", "triage"],
    },
    {
        "id": "slide-visual",
        "title": "PPT、卡片与页面视觉（风格多套并行）",
        "advice": "多套幻灯片与视觉卡片技能同时常驻，建议按主力风格保留 1–2 套，其余下沉到演讲师角色内按需调用。",
        "names": ["frontend-slides", "guizang-ppt-skill", "用户PPT", "slide-engineer", "card-designer", "text-to-visual", "frontend-design"],
    },
]

_CACHE: dict[str, Any] = {}
_CACHE_TTL = 30.0


def _clear_cache() -> None:
    _CACHE.clear()


def _fmt_mtime(ts: float) -> str:
    if not ts:
        return ""
    return time.strftime("%m-%d %H:%M", time.localtime(ts))


def _fmt_date(ts: float) -> str:
    if not ts:
        return ""
    return time.strftime("%Y-%m-%d", time.localtime(ts))


def _parse_frontmatter(raw: str) -> tuple[str, str]:
    """轻量解析 SKILL.md 顶部的 YAML frontmatter，提取 name 与 description。"""
    name = ""
    desc = ""
    text = raw.lstrip("\ufeff")
    if text.startswith("---"):
        parts = text.split("---", 2)
        if len(parts) >= 3:
            fm = parts[1]
            # 提取 name
            m_name = re.search(r"(?m)^name\s*:\s*(.+)$", fm)
            if m_name:
                name = m_name.group(1).strip().strip('"').strip("'")
            # 提取 description（支持单行、引号或 YAML 折叠块 > / |）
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
        # 兜底：取正文第一段非标题文字
        body = text.split("---", 2)[-1] if text.startswith("---") and len(text.split("---", 2)) >= 3 else text
        for ln in body.splitlines():
            s = ln.strip()
            if s and not s.startswith("#") and not s.startswith(">") and not s.startswith("```"):
                desc = re.sub(r"[`*_]+", "", s)
                break
    desc = re.sub(r"\s+", " ", desc).strip()
    if len(desc) > 130:
        desc = desc[:129].rstrip("，,、；;：: ") + "…"
    return name, desc


def _scan_skill_invocations(days: int = 30) -> dict[str, Any]:
    """扫描 Antigravity 会话日志，统计真实读取 SKILL.md 的加载记录。"""
    cutoff = (time.time() - days * 86400) if days > 0 else 0.0
    stats: dict[str, dict[str, Any]] = {}
    scanned_sessions = 0
    total_calls = 0

    if not BRAIN_DIR.exists():
        return {"stats": stats, "scanned_sessions": 0, "total_calls": 0}

    for d in BRAIN_DIR.iterdir():
        if not d.is_dir() or d.name == "tempmediaStorage":
            continue
        t_path = d / ".system_generated" / "logs" / "transcript.jsonl"
        if not t_path.exists():
            continue
        mtime = t_path.stat().st_mtime
        if cutoff and mtime < cutoff:
            continue
        scanned_sessions += 1
        sid = d.name
        session_hit_skills: set[str] = set()
        try:
            with t_path.open("r", encoding="utf-8", errors="ignore") as f:
                for line in f:
                    if "SKILL.md" not in line and "/skills/" not in line:
                        continue
                    try:
                        obj = json.loads(line)
                    except Exception:
                        continue
                    if obj.get("type") != "PLANNER_RESPONSE":
                        continue
                    for tc in obj.get("tool_calls") or []:
                        if not isinstance(tc, dict) or tc.get("name") != "read_file":
                            continue
                        raw_p = str((tc.get("args") or {}).get("Path") or "").strip().strip('"')
                        if not raw_p or "SKILL.md" not in raw_p:
                            continue
                        p_obj = Path(raw_p)
                        skill_key = p_obj.parent.name if p_obj.name == "SKILL.md" else ""
                        if not skill_key:
                            continue
                        total_calls += 1
                        st = stats.setdefault(
                            skill_key,
                            {
                                "calls": 0,
                                "sessions": set(),
                                "last_ts": 0.0,
                                "recent_sessions": [],
                            },
                        )
                        st["calls"] += 1
                        if sid not in session_hit_skills:
                            session_hit_skills.add(sid)
                            st["sessions"].add(sid)
                        if mtime > st["last_ts"]:
                            st["last_ts"] = mtime
                        if sid not in st["recent_sessions"] and len(st["recent_sessions"]) < 4:
                            st["recent_sessions"].append(sid)
        except Exception:
            continue

    out_stats: dict[str, dict[str, Any]] = {}
    for k, v in stats.items():
        out_stats[k] = {
            "calls": v["calls"],
            "session_count": len(v["sessions"]),
            "last_called_ts": v["last_ts"],
            "last_called_at": _fmt_mtime(v["last_ts"]),
            "recent_sessions": v["recent_sessions"],
        }
    return {
        "stats": out_stats,
        "scanned_sessions": scanned_sessions,
        "total_calls": total_calls,
    }


def scan_skills_inventory(days: int = 30, force_refresh: bool = False) -> dict[str, Any]:
    cache_key = f"days:{days}"
    now_ts = time.time()
    cached = _CACHE.get(cache_key)
    if not force_refresh and cached and (now_ts - cached["ts"]) < _CACHE_TTL:
        return cached["data"]

    grouped: dict[str, dict[str, Any]] = {}
    broken_links: list[dict[str, str]] = []

    for label, root in SKILL_ROOTS:
        if not root.exists():
            continue
        for item in sorted(root.iterdir()):
            if item.name.startswith("."):
                continue
            if item.is_symlink() and not item.exists():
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
            except Exception:
                real_dir = str(item)
            st_stat = sm.stat()
            size_kb = round(st_stat.st_size / 1024, 1)
            mtime = st_stat.st_mtime

            rec = grouped.get(item.name)
            if rec is None:
                raw = sm.read_text(encoding="utf-8", errors="ignore")[:8000]
                fm_name, desc = _parse_frontmatter(raw)
                rec = {
                    "name": item.name,
                    "display_name": fm_name or item.name,
                    "description": desc or "未填写技能说明",
                    "primary_path": str(sm),
                    "size_kb": size_kb,
                    "est_tokens": max(1, int(round(st_stat.st_size / 2.6))),
                    "updated_ts": mtime,
                    "updated_at": _fmt_mtime(mtime),
                    "entries": [],
                    "real_targets": set(),
                }
                grouped[item.name] = rec
            else:
                if mtime > rec["updated_ts"]:
                    rec["updated_ts"] = mtime
                    rec["updated_at"] = _fmt_mtime(mtime)
                if size_kb > rec["size_kb"]:
                    rec["size_kb"] = size_kb
                    rec["est_tokens"] = max(1, int(round(st_stat.st_size / 2.6)))

            rec["real_targets"].add(real_dir)
            rec["entries"].append({
                "source": label,
                "path": str(sm),
                "dir_path": str(item),
                "is_symlink": item.is_symlink(),
                "real_dir": real_dir,
                "size_kb": size_kb,
                "updated_at": _fmt_mtime(mtime),
            })

    inv = _scan_skill_invocations(days=days)
    inv_stats = inv["stats"]
    now_ts_for_age = time.time()

    skills: list[dict[str, Any]] = []
    for name, rec in grouped.items():
        targets = rec.pop("real_targets")
        entry_cnt = len(rec["entries"])
        if len(targets) > 1:
            deploy_status = "duplicated"
            deploy_label = f"重复安装 ({len(targets)} 份)"
        elif entry_cnt > 1:
            deploy_status = "shared"
            deploy_label = f"跨端共用 ({entry_cnt} 端)"
        else:
            deploy_status = "single"
            deploy_label = rec["entries"][0]["source"]

        st = inv_stats.get(name) or inv_stats.get(rec["display_name"]) or {}
        calls = int(st.get("calls") or 0)
        is_heavy = rec["size_kb"] >= 12.0
        age_days = int((now_ts_for_age - rec["updated_ts"]) / 86400) if rec["updated_ts"] else 0
        is_stale_old = age_days >= 90 and calls == 0
        is_heavy_low = is_heavy and calls <= 1

        advices: list[str] = []
        if deploy_status == "duplicated":
            srcs = "、".join(e["source"] for e in rec["entries"])
            advices.append(f"在 {srcs} 各存了一份独立文件，容易改一处漏另一处，建议保留一份源文件、其余改为快捷方式指向同一份。")
        if is_heavy_low:
            advices.append(f"正文体积 {rec['size_kb']} KB（约 {round(rec['est_tokens']/1000, 1)}K tokens）但近期仅调用 {calls} 次，占上下文高、使用少，建议精简或移出。")
        elif is_heavy:
            advices.append(f"正文体积 {rec['size_kb']} KB（约 {round(rec['est_tokens']/1000, 1)}K tokens），触发时占上下文较多，建议把长案例拆进子文件按需读取。")
        if is_stale_old:
            advices.append(f"最后更新于 {_fmt_date(rec['updated_ts'])}（距今 {age_days} 天）且近期无调用记录，若已不再使用可直接移出当前系统。")

        skills.append({
            **rec,
            "primary_dir": rec["entries"][0]["dir_path"],
            "updated_date": _fmt_date(rec["updated_ts"]),
            "age_days": age_days,
            "deploy_status": deploy_status,
            "deploy_label": deploy_label,
            "sources": [e["source"] for e in rec["entries"]],
            "calls": calls,
            "session_count": int(st.get("session_count") or 0),
            "last_called_at": str(st.get("last_called_at") or ""),
            "last_called_ts": float(st.get("last_called_ts") or 0.0),
            "recent_sessions": list(st.get("recent_sessions") or []),
            "is_heavy": is_heavy,
            "is_heavy_low": is_heavy_low,
            "is_stale_old": is_stale_old,
            "needs_optimize": bool(advices),
            "advice": " ".join(advices),
        })

    # 默认按调用次数降序，再按名称排序
    skills.sort(key=lambda x: (-x["calls"], -x["last_called_ts"], x["name"].lower()))
    skills_by_name = {s["name"]: s for s in skills}

    active_skills = [s for s in skills if s["calls"] > 0]
    duplicated_skills = [s for s in skills if s["deploy_status"] == "duplicated"]
    shared_skills = [s for s in skills if s["deploy_status"] == "shared"]
    heavy_skills = [s for s in skills if s["is_heavy"]]
    heavy_low_skills = sorted([s for s in skills if s["is_heavy_low"]], key=lambda x: (-x["size_kb"], x["calls"]))
    stale_old_skills = sorted([s for s in skills if s["is_stale_old"]], key=lambda x: (-x["age_days"], -x["size_kb"]))
    optimize_skills = [s for s in skills if s["needs_optimize"]]
    top_called = active_skills[:6]

    # 5 大智能优化聚类
    # 聚类 1：可直接清理（失效快捷方式 + 重复安装中较旧的冗余副本）
    cleanable_items: list[dict[str, Any]] = []
    for b in broken_links:
        cleanable_items.append({
            "kind": "broken",
            "name": b["name"],
            "source": b["source"],
            "dir_path": b["path"],
            "reason": "失效快捷方式（指向的目标目录已不存在），可直接一键清理。",
            "safe_auto": True,
        })
    for s in duplicated_skills:
        # 保留最新修改或全局的那一份，标出其余冗余拷贝供一键清理
        entries = sorted(s["entries"], key=lambda e: (0 if "全局" in e["source"] else 1, e["dir_path"]))
        keep = entries[0]
        for dup in entries[1:]:
            cleanable_items.append({
                "kind": "duplicate_copy",
                "name": s["name"],
                "source": dup["source"],
                "dir_path": dup["dir_path"],
                "keep_source": keep["source"],
                "reason": f"与「{keep['source']}」重复安装，建议移出此冗余副本（会安全移入回收站）。",
                "safe_auto": False,
            })

    # 聚类 2：可收归到已有角色（动态核对 06_Agents/ 下真实存在的角色，排除本体已在该角色目录下的软链入口）
    existing_roles = {
        d.name for d in AGENTS_DIR.iterdir()
        if d.is_dir() and not d.name.startswith("_") and not d.name.startswith(".")
    } if AGENTS_DIR.exists() else set()
    role_assign_groups: list[dict[str, Any]] = []
    for role_name, cand_names in ROLE_SKILL_HINTS:
        if role_name not in existing_roles:
            continue
        role_skills_root = str((AGENTS_DIR / role_name / "skills").resolve())
        matched = []
        for n in cand_names:
            sk = skills_by_name.get(n)
            if not sk:
                continue
            entries = sk.get("entries") or []
            if entries and all(
                str(e.get("real_dir") or "").startswith(role_skills_root + "/")
                or str(e.get("real_dir") or "") == role_skills_root
                for e in entries
            ):
                continue
            matched.append(sk)
        if matched:
            role_assign_groups.append({
                "role": role_name,
                "count": len(matched),
                "skills": [
                    {"name": x["name"], "size_kb": x["size_kb"], "calls": x["calls"], "primary_path": x["primary_path"], "primary_dir": x["primary_dir"]}
                    for x in matched
                ],
                "advice": f"这 {len(matched)} 个散落在全局的技能与「{role_name}」职责高度重合，可收归到该角色专属目录下按需加载。",
            })

    # 聚类 3：场景重复可合并 / 聚成同一角色
    scene_merge_groups: list[dict[str, Any]] = []
    for g in SCENE_MERGE_GROUPS:
        matched = [skills_by_name[n] for n in g["names"] if n in skills_by_name]
        if len(matched) >= 2:
            scene_merge_groups.append({
                "id": g["id"],
                "title": g["title"],
                "advice": g["advice"],
                "count": len(matched),
                "total_kb": round(sum(x["size_kb"] for x in matched), 1),
                "skills": [
                    {"name": x["name"], "size_kb": x["size_kb"], "calls": x["calls"], "primary_path": x["primary_path"], "primary_dir": x["primary_dir"]}
                    for x in matched
                ],
            })

    optimize_clusters = {
        "cleanable": cleanable_items,
        "role_assign": role_assign_groups,
        "scene_merge": scene_merge_groups,
        "heavy_low": [
            {
                "name": x["name"], "size_kb": x["size_kb"], "calls": x["calls"],
                "description": x["description"], "deploy_label": x["deploy_label"],
                "primary_path": x["primary_path"], "primary_dir": x["primary_dir"],
            }
            for x in heavy_low_skills
        ],
        "stale_old": [
            {
                "name": x["name"], "size_kb": x["size_kb"], "calls": x["calls"],
                "updated_date": x["updated_date"], "age_days": x["age_days"],
                "description": x["description"], "deploy_label": x["deploy_label"],
                "primary_path": x["primary_path"], "primary_dir": x["primary_dir"],
            }
            for x in stale_old_skills
        ],
    }

    # 生成简洁直白的 Skill 洞察
    insights: list[dict[str, Any]] = []
    range_txt = f"近 {days} 天" if days > 0 else "全部历史"
    if active_skills:
        top3 = "、".join(f"{s['name']}({s['calls']}次)" for s in active_skills[:3])
        active_pct = round(len(active_skills) * 100 / max(1, len(skills)))
        insights.append({
            "id": "active-top",
            "tone": "ok",
            "filter": "called",
            "title": f"{range_txt}共 {len(active_skills)} 个技能留下真实调用记录（占 {active_pct}%）",
            "detail": f"最常触发：{top3}；其余 {len(skills) - len(active_skills)} 个在当前日志窗口内暂无调用记录。",
        })
    else:
        insights.append({
            "id": "active-none",
            "tone": "muted",
            "filter": "all",
            "title": f"{range_txt}内未检测到 SKILL.md 读取记录",
            "detail": "可切换为「近 30 天」或「全部」查看更长周期的调用证据。",
        })

    if duplicated_skills:
        names = "、".join(s["name"] for s in duplicated_skills[:5])
        insights.append({
            "id": "duplicated",
            "tone": "warn",
            "filter": "duplicated",
            "title": f"发现 {len(duplicated_skills)} 个技能重复安装了多份",
            "detail": f"涉及 {names}。各目录互不同步、改一处易漏另一处，建议合并为同一份源文件。",
        })

    if heavy_skills:
        names = "、".join(f"{s['name']}({s['size_kb']}KB)" for s in heavy_skills[:4])
        insights.append({
            "id": "heavy",
            "tone": "blue",
            "filter": "heavy",
            "title": f"{len(heavy_skills)} 个技能正文偏大（≥12 KB）",
            "detail": f"如 {names}，触发加载时会占较多上下文，可将长案例下沉到独立参考文件。",
        })

    if broken_links:
        names = "、".join(b["name"] for b in broken_links[:4])
        insights.append({
            "id": "broken",
            "tone": "fail",
            "filter": "optimize",
            "title": f"存在 {len(broken_links)} 处失效技能快捷方式",
            "detail": f"失效项：{names}（原目标目录已不存在，点开「优化建议」可直接清理）。",
        })

    result = {
        "ok": True,
        "days": days,
        "scanned_at": datetime.datetime.now().strftime("%H:%M:%S"),
        "summary": {
            "total": len(skills),
            "active": len(active_skills),
            "total_calls": inv["total_calls"],
            "scanned_sessions": inv["scanned_sessions"],
            "duplicated": len(duplicated_skills),
            "shared": len(shared_skills),
            "heavy": len(heavy_skills),
            "heavy_low": len(heavy_low_skills),
            "stale_old": len(stale_old_skills),
            "broken": len(broken_links),
            "cleanable": len(cleanable_items),
            "optimize": len(optimize_skills) + len(broken_links),
        },
        "top_called": [
            {"name": s["name"], "calls": s["calls"], "session_count": s["session_count"], "last_called_at": s["last_called_at"]}
            for s in top_called
        ],
        "insights": insights,
        "broken_links": broken_links,
        "optimize_clusters": optimize_clusters,
        "skills": skills,
    }
    _CACHE[cache_key] = {"ts": now_ts, "data": result}
    return result


def _is_direct_skill_child(target: Path) -> bool:
    """安全校验：只允许移除白名单技能根目录下的直接子目录或软链，禁止越界。"""
    for _lbl, root in SKILL_ROOTS:
        if not root.exists():
            continue
        try:
            if target.parent.resolve() == root.resolve() and not target.name.startswith("."):
                return True
        except Exception:
            continue
    return False


def remove_skill_entry(dir_path_str: str, remove_all_entries: bool = False, skill_name: str = "") -> dict[str, Any]:
    """将指定技能安全移出当前系统：软链直接解除，实体目录移入 ~/.system-control/trash/skills/ 可随时恢复。"""
    targets: list[Path] = []
    if remove_all_entries and skill_name:
        for _lbl, root in SKILL_ROOTS:
            cand = root / skill_name
            if cand.exists() or cand.is_symlink():
                targets.append(cand)
    elif dir_path_str:
        targets.append(Path(dir_path_str).expanduser())

    if not targets:
        return {"ok": False, "error": "未找到可移出的技能入口"}

    removed: list[dict[str, str]] = []
    errors: list[str] = []
    stamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")

    for target in targets:
        if not _is_direct_skill_child(target):
            errors.append(f"路径不在允许的技能目录内：{target}")
            continue
        if not target.exists() and not target.is_symlink():
            errors.append(f"入口已不存在：{target}")
            continue
        try:
            if target.is_symlink():
                target.unlink()
                removed.append({"path": str(target), "mode": "unlink", "backup": ""})
            else:
                TRASH_SKILLS_DIR.mkdir(parents=True, exist_ok=True)
                dest = TRASH_SKILLS_DIR / f"{stamp}_{target.name}"
                idx = 1
                while dest.exists():
                    dest = TRASH_SKILLS_DIR / f"{stamp}_{target.name}_{idx}"
                    idx += 1
                shutil.move(str(target), str(dest))
                (dest / ".removed_meta.json").write_text(
                    json.dumps({"original_path": str(target), "removed_at": stamp}, ensure_ascii=False, indent=2),
                    encoding="utf-8",
                )
                removed.append({"path": str(target), "mode": "trash", "backup": str(dest)})
        except Exception as exc:
            errors.append(f"移出 {target.name} 失败：{exc}")

    _clear_cache()
    if not removed and errors:
        return {"ok": False, "error": "；".join(errors)}
    return {
        "ok": True,
        "removed": removed,
        "errors": errors,
        "trash_dir": str(TRASH_SKILLS_DIR),
    }


def cleanup_skill_entries(paths: list[str]) -> dict[str, Any]:
    """批量安全移出多个指定技能入口（用于「可直接清理」聚类一键清理）。"""
    all_removed: list[dict[str, str]] = []
    all_errors: list[str] = []
    for p in paths or []:
        res = remove_skill_entry(str(p))
        if res.get("ok"):
            all_removed.extend(res.get("removed") or [])
            all_errors.extend(res.get("errors") or [])
        else:
            all_errors.append(str(res.get("error") or f"清理失败：{p}"))
    _clear_cache()
    return {
        "ok": bool(all_removed) or not all_errors,
        "removed": all_removed,
        "errors": all_errors,
        "trash_dir": str(TRASH_SKILLS_DIR),
    }
