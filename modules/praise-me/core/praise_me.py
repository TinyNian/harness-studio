#!/usr/bin/env python3
"""CLI entrypoint for Praise Me (我厉害吧)."""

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

import praise_api
import praise_store
import session_harvester

PLIST_LABEL = "com.praiseme.daemon"
HARVESTER_LABEL = "com.praiseme.harvester"


def _call_live_api(method: str, path: str, body: dict[str, Any] | None = None) -> dict[str, Any] | None:
    api_p = praise_store.api_info_path()
    if not api_p.exists():
        return None
    try:
        info = json.loads(api_p.read_text(encoding="utf-8"))
        opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
        data = json.dumps(body, ensure_ascii=False).encode("utf-8") if body is not None else None
        headers = {"X-Praise-Token": str(info["token"])}
        if data is not None:
            headers["Content-Type"] = "application/json"
        req = urllib.request.Request(
            f"http://127.0.0.1:{info['port']}{path}",
            data=data,
            headers=headers,
            method=method,
        )
        with opener.open(req, timeout=8) as r:
            return json.loads(r.read().decode("utf-8"))
    except Exception:
        return None


def cmd_init_config(_args: argparse.Namespace) -> None:
    p = praise_store.init_config()
    praise_store.init_db()
    print(f"配置已就绪：{p}")


def cmd_daemon(args: argparse.Namespace) -> None:
    cfg = praise_store.load_config()
    port = int(args.port or cfg.get("server", {}).get("port") or praise_store.DEFAULT_PORT)
    praise_api.serve(port=port, fixed_token=args.token or "")


def cmd_install_launchd(_args: argparse.Namespace) -> None:
    praise_store.init_config()
    praise_store.init_db()
    plist_dir = Path.home() / "Library/LaunchAgents"
    plist_dir.mkdir(parents=True, exist_ok=True)
    plist_path = plist_dir / f"{PLIST_LABEL}.plist"
    log_out = praise_store.data_dir() / "daemon.log"
    log_err = praise_store.data_dir() / "daemon.err.log"
    py = sys.executable
    script = str(CORE_DIR / "praise_me.py")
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

    harv_plist_path = plist_dir / f"{HARVESTER_LABEL}.plist"
    harv_out = praise_store.data_dir() / "harvester.log"
    harv_err = praise_store.data_dir() / "harvester.err.log"
    harv_xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>{HARVESTER_LABEL}</string>
  <key>ProgramArguments</key>
  <array>
    <string>{py}</string>
    <string>{script}</string>
    <string>harvest-job</string>
  </array>
  <key>RunAtLoad</key>
  <true/>
  <key>StartInterval</key>
  <integer>60</integer>
  <key>StandardOutPath</key>
  <string>{harv_out}</string>
  <key>StandardErrorPath</key>
  <string>{harv_err}</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key>
    <string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:{Path.home()}/.local/bin</string>
  </dict>
</dict>
</plist>
"""
    harv_plist_path.write_text(harv_xml, encoding="utf-8")

    uid = os.getuid()
    import time
    for lbl in (PLIST_LABEL, HARVESTER_LABEL):
        subprocess.run(["launchctl", "bootout", f"gui/{uid}/{lbl}"], stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    subprocess.run(["launchctl", "bootstrap", f"gui/{uid}", str(plist_path)], check=True)
    subprocess.run(["launchctl", "bootstrap", f"gui/{uid}", str(harv_plist_path)], check=True)
    print(f"已安装并启动后台服务：{PLIST_LABEL} + {HARVESTER_LABEL}")


def cmd_brief(_args: argparse.Namespace) -> None:
    from datetime import datetime

    res = _call_live_api("GET", "/api/health")
    if res and res.get("ok"):
        counts = res.get("counts") or praise_store.get_counts()
        q = res.get("queue") or praise_store.get_queue_health()
        info = json.loads(praise_store.api_info_path().read_text(encoding="utf-8"))
        gw_text = f"正常 ({info['port']})"
    else:
        counts = praise_store.get_counts()
        q = praise_store.get_queue_health()
        gw_text = "未响应（直读本地库）" if praise_store.api_info_path().exists() else "未启动（直读本地库）"

    ov_week = praise_store.get_super_overview(range_key="week")
    ov_all = praise_store.get_super_overview(range_key="all")
    entries = praise_store.list_entries(plugin_id="all", range_key="all", limit=1)

    tot = counts["total"]
    print(
        f"[超级小熊简报] 共 {tot['all']} 条战绩"
        f"（今日 {tot['today']} · 近 7 天 {tot['week']} · 未读 {tot['unread']} · 累计获夸 {ov_all['total_pats']} 次）"
    )
    print(
        f"- 队列与网关：P0 优先 {q['pending_p0']} 条 · P1 历史 {q['pending_p1']} 条 · 失败熔断 {q['failed']} 条｜本地网关 {gw_text}"
    )

    active_b = sorted(
        [b for b in ov_week.get("branches", []) if b.get("entry_count", 0) > 0],
        key=lambda x: (-x["entry_count"], x["name"]),
    )
    if active_b:
        top_txt = " · ".join(f"{b['name']} {b['entry_count']}" for b in active_b[:4])
        extra = f"（共 {len(active_b)} 个活跃）" if len(active_b) > 4 else ""
        print(f"- 近 7 天分布：{top_txt}{extra}")
    else:
        print("- 近 7 天分布：暂无入库战绩")

    reports = ov_all.get("reports") or []
    if reports:
        rep = reports[0]
        ts_str = datetime.fromtimestamp(rep["created_at"]).strftime("%m-%d %H:%M")
        print(f"- 周期复盘：已有 {len(reports)} 份，最新「{rep['title']}」（{ts_str}）")
    else:
        print("- 周期复盘：暂无生成记录（可运行 praise-me loop-report 生成）")

    if entries:
        e = entries[0]
        feat = e.get("feature_name") or e.get("plugin_name")
        tail = e.get("impact_note") or " ".join(str(e.get("fact_summary") or "").split())[:34]
        print(f"- 最新战绩：[{e['plugin_name']} · {feat}] {tail}")
    else:
        print("- 最新战绩：当前暂无记录")


def cmd_status(_args: argparse.Namespace) -> None:
    counts = praise_store.get_counts()
    q = praise_store.get_queue_health()
    tot = counts["total"]
    print(f"数据库：{praise_store.db_path()}")
    print(
        f"超级小熊（我厉害吧）：共 {tot['all']} 条战绩（今日 {tot['today']} / 近 7 天 {tot['week']} / 未读 {tot['unread']}）"
    )
    print(
        f"中央队列：P0 优先 {q['pending_p0']} 条 / P1 历史 {q['pending_p1']} 条 / 已提炼 {q['harvested']} / 失败熔断 {q['failed']}"
    )
    res = _call_live_api("GET", "/api/health")
    if res and res.get("ok"):
        info = json.loads(praise_store.api_info_path().read_text(encoding="utf-8"))
        print(f"本地网关：正常 (http://127.0.0.1:{info['port']}, pid={info.get('pid')})")
    else:
        print("本地网关：未启动（请运行 praise-me install-launchd）")
    ag_plug = Path.home() / ".gemini/config/plugins/praise-me"
    print(f"Antigravity 插件：{'已挂载' if ag_plug.exists() else '未挂载'}")


def cmd_track(args: argparse.Namespace) -> None:
    payload = {
        "conversation_id": args.conversation_id,
        "plugin_id": args.plugin_id,
        "feature_name": args.feature or "",
        "intent": args.intent or "",
        "is_existing": bool(args.existing),
    }
    res = _call_live_api("POST", "/api/track-session", payload)
    if not res:
        rec = praise_store.register_tracked_session(
            conversation_id=args.conversation_id,
            plugin_id=args.plugin_id,
            feature_name=args.feature or "",
            intent=args.intent or "",
        )
        res = {"ok": True, "tracked": rec}
    print(json.dumps(res, ensure_ascii=False, indent=2))


def cmd_add(args: argparse.Namespace) -> None:
    payload = {
        "plugin_id": args.plugin_id,
        "feature_name": args.feature or "",
        "opening_line": args.opening or "",
        "fact_summary": args.fact,
        "impact_note": args.impact or "",
        "conversation_id": args.conversation_id or "",
        "source": "cli",
    }
    res = _call_live_api("POST", "/api/entries", payload)
    if not res:
        entry = praise_store.add_or_update_entry(
            plugin_id=args.plugin_id,
            feature_name=args.feature or "",
            opening_line=session_harvester.clean_plain_chinese(
                args.opening or f"刚才在「{args.feature or args.plugin_id}」里，用户又顺手推进了一件正事！"
            ),
            fact_summary=session_harvester.clean_plain_chinese(args.fact),
            impact_note=session_harvester.clean_plain_chinese(args.impact or ""),
            conversation_id=args.conversation_id or "",
            source="cli",
        )
        res = {"ok": True, "entry": entry}
    print(json.dumps(res, ensure_ascii=False, indent=2))


def cmd_harvest_job(_args: argparse.Namespace) -> None:
    """Isolated out-of-process harvester job run by launchd every 60s."""
    import fcntl
    lock_path = praise_store.data_dir() / "harvester.lock"
    with lock_path.open("w") as lf:
        try:
            fcntl.flock(lf.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            return
        res = session_harvester.harvest_once(force=False, discover=True, max_per_pass=3)
        if res.get("harvested", 0) > 0 or res.get("updated", 0) > 0:
            _call_live_api(
                "POST",
                "/api/notify",
                {"type": "harvested", "harvested": res["harvested"], "updated": res["updated"]},
            )


def cmd_loop_report(args: argparse.Namespace) -> None:
    """Generate a Super Panda global loop report in an isolated process and notify UI via SSE."""
    report = session_harvester.generate_loop_report(range_key=args.range or "week")
    _call_live_api("POST", "/api/notify", {"type": "report_ready", "report_id": report["id"]})
    print(json.dumps({"ok": True, "report": report}, ensure_ascii=False, indent=2))


def cmd_harvest(args: argparse.Namespace) -> None:
    res = _call_live_api("POST", "/api/harvest", {"force": bool(args.force), "discover": bool(args.discover)})
    if not res:
        res = session_harvester.harvest_once(force=bool(args.force), discover=bool(args.discover))
    print(json.dumps(res, ensure_ascii=False, indent=2))


def cmd_list(args: argparse.Namespace) -> None:
    entries = praise_store.list_entries(plugin_id=args.plugin_id or "all", range_key=args.range or "all", limit=args.limit)
    print(json.dumps({"ok": True, "count": len(entries), "entries": entries}, ensure_ascii=False, indent=2))


def main() -> None:
    parser = argparse.ArgumentParser(prog="praise-me", description="我厉害吧 — 插件成果夸夸时间线 CLI")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_init = sub.add_parser("init-config", help="初始化配置与数据库")
    p_init.set_defaults(func=cmd_init_config)

    p_d = sub.add_parser("daemon", help="前台运行本地 HTTP/SSE 服务")
    p_d.add_argument("--port", type=int, default=0)
    p_d.add_argument("--token", default="")
    p_d.set_defaults(func=cmd_daemon)

    p_l = sub.add_parser("install-launchd", help="安装并启动 macOS LaunchAgent 后台服务")
    p_l.set_defaults(func=cmd_install_launchd)

    p_s = sub.add_parser("status", help="查看服务与战绩状态")
    p_s.set_defaults(func=cmd_status)

    p_b = sub.add_parser("brief", help="输出 5 行与面板同源的极简开场简报")
    p_b.set_defaults(func=cmd_brief)

    p_t = sub.add_parser("track", help="登记一个由插件发起的会话，待完成后自动回抓提炼")
    p_t.add_argument("--plugin-id", required=True)
    p_t.add_argument("--conversation-id", required=True)
    p_t.add_argument("--feature", default="")
    p_t.add_argument("--intent", default="")
    p_t.add_argument("--existing", action="store_true", help="跳转到已有会话时标记，只抓后续新增轮次")
    p_t.set_defaults(func=cmd_track)

    p_a = sub.add_parser("add", help="直接写入一条夸夸成果记录")
    p_a.add_argument("--plugin-id", required=True)
    p_a.add_argument("--fact", required=True, help="准确直白的事实正文（第三人称写用户）")
    p_a.add_argument("--opening", default="", help="俏皮开场句（第一人称我 + 第三人称用户）")
    p_a.add_argument("--feature", default="")
    p_a.add_argument("--impact", default="")
    p_a.add_argument("--conversation-id", default="")
    p_a.set_defaults(func=cmd_add)

    p_h = sub.add_parser("harvest", help="立即执行一次会话回抓与轻量模型提炼")
    p_h.add_argument("--force", action="store_true", default=True)
    p_h.add_argument("--discover", action="store_true", default=False)
    p_h.set_defaults(func=cmd_harvest)

    p_hj = sub.add_parser("harvest-job", help="独立后台定时提炼任务（供 launchd 调用）")
    p_hj.set_defaults(func=cmd_harvest_job)

    p_lr = sub.add_parser("loop-report", help="生成超级小熊全局复盘与弯路洞察报告")
    p_lr.add_argument("--range", choices=["today", "week", "all"], default="week")
    p_lr.set_defaults(func=cmd_loop_report)

    p_ls = sub.add_parser("list", help="列出成果记录")
    p_ls.add_argument("--plugin-id", default="all")
    p_ls.add_argument("--range", choices=["today", "week", "all"], default="all")
    p_ls.add_argument("--limit", type=int, default=30)
    p_ls.set_defaults(func=cmd_list)

    args = parser.parse_args()
    args.func(args)


if __name__ == "__main__":
    main()
