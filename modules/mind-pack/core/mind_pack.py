#!/usr/bin/env python3
"""CLI entrypoint for Mind Pack (思维行囊) — shared across Antigravity and Codex."""

from __future__ import annotations

import argparse
import json
import os
import subprocess
import sys
import urllib.request
from pathlib import Path
from typing import Any

CORE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(CORE_DIR))

import pack_api
import pack_store

PLIST_LABEL = "com.mindpack.daemon"


def _call_live_api(method: str, path: str, body: dict[str, Any] | None = None) -> dict[str, Any] | None:
    """Prefer calling the live HTTP API so SSE notifies open UI widgets immediately."""
    api_p = pack_store.api_info_path()
    if not api_p.exists():
        return None
    try:
        info = json.loads(api_p.read_text(encoding="utf-8"))
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        data = json.dumps(body, ensure_ascii=False).encode("utf-8") if body is not None else None
        headers = {"X-Pack-Token": str(info["token"])}
        if data is not None:
            headers["Content-Type"] = "application/json"
        req = urllib.request.Request(
            f"http://127.0.0.1:{info['port']}{path}",
            data=data,
            headers=headers,
            method=method,
        )
        with opener.open(req, timeout=4) as r:
            return json.loads(r.read().decode("utf-8"))
    except Exception:
        return None


def cmd_init_config(_args: argparse.Namespace) -> None:
    p = pack_store.init_config()
    pack_store.init_db()
    print(f"配置已就绪：{p}")


def cmd_daemon(args: argparse.Namespace) -> None:
    cfg = pack_store.load_config()
    port = int(args.port or cfg.get("server", {}).get("port") or 18770)
    pack_api.serve(port=port, fixed_token=args.token or "")


def cmd_install_launchd(_args: argparse.Namespace) -> None:
    pack_store.init_config()
    pack_store.init_db()
    plist_dir = Path.home() / "Library/LaunchAgents"
    plist_dir.mkdir(parents=True, exist_ok=True)
    plist_path = plist_dir / f"{PLIST_LABEL}.plist"
    log_out = pack_store.data_dir() / "daemon.log"
    log_err = pack_store.data_dir() / "daemon.err.log"
    py = sys.executable
    script = str(CORE_DIR / "mind_pack.py")
    plist_xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>{PLIST_LABEL}</string>
  <key>ProgramArguments</key>
  <array>
    <string>{py}</string>
    <string>{script}</string>
    <string>daemon</string>
  </array>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>StandardOutPath</key>
  <string>{log_out}</string>
  <key>StandardErrorPath</key>
  <string>{log_err}</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key>
    <string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:{Path.home()}/.local/bin</string>
  </dict>
</dict>
</plist>
"""
    plist_path.write_text(plist_xml, encoding="utf-8")
    uid = os.getuid()
    subprocess.run(["launchctl", "bootout", f"gui/{uid}/{PLIST_LABEL}"], stderr=subprocess.DEVNULL)
    subprocess.run(["launchctl", "bootstrap", f"gui/{uid}", str(plist_path)], check=True)
    print(f"已安装并启动后台服务：{PLIST_LABEL}")


def cmd_brief(_args: argparse.Namespace) -> None:
    live = _call_live_api("GET", "/api/notes?status=active")
    if live and live.get("ok"):
        notes = live.get("notes") or []
        counts = live.get("counts") or pack_store.get_counts()
        info = json.loads(pack_store.api_info_path().read_text(encoding="utf-8"))
        api_text = f"正常 ({info['port']})"
    else:
        notes = pack_store.list_notes(status="active")
        counts = pack_store.get_counts()
        api_text = "未响应（直读本地库）" if pack_store.api_info_path().exists() else "未启动（直读本地库）"

    ag_plug = Path.home() / ".gemini/config/plugins/mind-pack"
    cx_skill = Path.home() / ".codex/skills/mind-pack"

    tag_counts: dict[str, int] = {}
    untagged = 0
    non_agy = 0
    for n in notes:
        t = str(n.get("tag") or "").strip()
        if t:
            tag_counts[t] = tag_counts.get(t, 0) + 1
        else:
            untagged += 1
        if (n.get("client") or "antigravity") != "antigravity":
            non_agy += 1

    top_tags = sorted(tag_counts.items(), key=lambda kv: (-kv[1], kv[0]))[:4]
    tag_parts = [f"{k}({v})" for k, v in top_tags]
    if untagged:
        tag_parts.append(f"无标签({untagged})")
    tag_summary = " · ".join(tag_parts) if tag_parts else "暂无标签"

    print(
        f"[思维行囊简报] 活跃 {counts['active_notes']} 条"
        f"（置顶 {counts['pinned_notes']} · 今日新增 {counts['today_notes']} · 已归档 {counts['archived_notes']}）"
    )
    print(
        f"- 服务与双端：本地 API {api_text}｜Antigravity {'已挂载' if ag_plug.exists() else '未挂载'}"
        f"｜Codex 同步 {'已挂载' if cx_skill.exists() else '未挂载'}"
    )
    print(f"- 标签与来源：{tag_summary}；Codex/CLI 写入 {non_agy} 条")

    if not notes:
        print("- 最近便签：当前活跃行囊为空")
        return
    for idx, n in enumerate(notes[:2], 1):
        prefix = "置顶 " if n.get("pinned") else ""
        tag_s = f"[{n['tag']}] " if n.get("tag") else ""
        snippet = " ".join(str(n.get("content") or "").split())
        if len(snippet) > 36:
            snippet = snippet[:36] + "…"
        print(f"- 最近便签 {idx}：({n['id']}) {prefix}{tag_s}{snippet}")


def cmd_status(_args: argparse.Namespace) -> None:
    counts = pack_store.get_counts()
    print(f"数据库：{pack_store.db_path()}")
    print(f"思维行囊：活跃 {counts['active_notes']} 条（置顶 {counts['pinned_notes']} / 今日 {counts['today_notes']}），已归档 {counts['archived_notes']} 条")
    res = _call_live_api("GET", "/api/health")
    if res and res.get("ok"):
        info = json.loads(pack_store.api_info_path().read_text(encoding="utf-8"))
        print(f"本地 API：正常 (http://127.0.0.1:{info['port']}, pid={info.get('pid')})")
    else:
        print("本地 API：未启动（请运行 mind-pack install-launchd）")
    ag_plug = Path.home() / ".gemini/config/plugins/mind-pack"
    cx_skill = Path.home() / ".codex/skills/mind-pack"
    print(f"Antigravity 插件：{'已挂载' if ag_plug.exists() else '未挂载'}")
    print(f"Codex 同步 Skill：{'已挂载' if cx_skill.exists() else '未挂载'}")


def cmd_add(args: argparse.Namespace) -> None:
    payload = {
        "content": args.content,
        "tag": args.tag or "",
        "pinned": bool(args.pin),
        "source": args.source or "cli",
        "client": args.client or "cli",
    }
    res = _call_live_api("POST", "/api/notes", payload)
    note = res["note"] if (res and res.get("ok")) else pack_store.add_note(**payload)
    print(json.dumps(note, ensure_ascii=False, indent=2))


def cmd_list(args: argparse.Namespace) -> None:
    notes = pack_store.list_notes(
        status=args.status,
        q=args.q or "",
        tag=args.tag or "",
        today_only=bool(args.today),
    )
    if args.json:
        print(json.dumps(notes, ensure_ascii=False, indent=2))
        return
    if not notes:
        print("思维行囊里暂无便签。")
        return
    for n in notes:
        pin = "📌 " if n["pinned"] else ""
        tag = f"[{n['tag']}] " if n["tag"] else ""
        print(f"- {pin}{tag}{n['content']}  (id={n['id']})")


def cmd_archive(args: argparse.Namespace) -> None:
    res = _call_live_api("PATCH", f"/api/notes/{args.id}", {"status": "archived"})
    ok = bool(res and res.get("ok")) if res is not None else bool(pack_store.update_note(args.id, {"status": "archived"}))
    print("已归档" if ok else "未找到该便签")


def cmd_restore(args: argparse.Namespace) -> None:
    res = _call_live_api("PATCH", f"/api/notes/{args.id}", {"status": "active"})
    ok = bool(res and res.get("ok")) if res is not None else bool(pack_store.update_note(args.id, {"status": "active"}))
    print("已恢复" if ok else "未找到该便签")


def cmd_delete(args: argparse.Namespace) -> None:
    res = _call_live_api("DELETE", f"/api/notes/{args.id}")
    ok = bool(res and res.get("ok")) if res is not None else pack_store.delete_note(args.id)
    print("已删除" if ok else "未找到该便签")


def main() -> None:
    p = argparse.ArgumentParser(prog="mind-pack", description="Mind Pack (思维行囊) CLI")
    sub = p.add_subparsers(dest="cmd", required=True)

    sub.add_parser("init-config").set_defaults(func=cmd_init_config)
    d = sub.add_parser("daemon")
    d.add_argument("--port", type=int, default=0)
    d.add_argument("--token", default="")
    d.set_defaults(func=cmd_daemon)

    sub.add_parser("install-launchd").set_defaults(func=cmd_install_launchd)
    sub.add_parser("brief", help="输出 4-5 行与面板同源的极简开场简报").set_defaults(func=cmd_brief)
    sub.add_parser("status").set_defaults(func=cmd_status)

    na = sub.add_parser("add")
    na.add_argument("content")
    na.add_argument("--tag", default="")
    na.add_argument("--pin", action="store_true")
    na.add_argument("--source", default="cli")
    na.add_argument("--client", default="codex")
    na.set_defaults(func=cmd_add)

    nl = sub.add_parser("list")
    nl.add_argument("--status", default="active", choices=["active", "archived", "all"])
    nl.add_argument("--tag", default="")
    nl.add_argument("--q", default="")
    nl.add_argument("--today", action="store_true")
    nl.add_argument("--json", action="store_true")
    nl.set_defaults(func=cmd_list)

    ar = sub.add_parser("archive")
    ar.add_argument("id")
    ar.set_defaults(func=cmd_archive)

    rs = sub.add_parser("restore")
    rs.add_argument("id")
    rs.set_defaults(func=cmd_restore)

    dl = sub.add_parser("delete")
    dl.add_argument("id")
    dl.set_defaults(func=cmd_delete)

    args = p.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
