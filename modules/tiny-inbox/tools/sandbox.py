#!/usr/bin/env python3
"""演示和开发用的沙盒后台。

在临时目录里起一份全新的收件箱（不碰 ~/.agent-inbox），灌进一批虚构的消息，接口和真的一样。
回复、拉起外部助手换成假实现，只在终端打印一行，不会真的发出任何东西。
改界面、写新来源、想先看看长什么样，都用它。

用法：python3 tools/sandbox.py [端口，默认 18799] [--empty 不灌演示数据]
  独立网页端        http://127.0.0.1:18799/?token=sandbox
  模拟侧边栏宿主    http://127.0.0.1:18799/_host.html
"""

from __future__ import annotations

import json
import os
import struct
import sys
import tempfile
import time
import zlib
from datetime import datetime
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
PORT = int(ARGS[0]) if ARGS else 18799
TOKEN = "sandbox"

box = Path(tempfile.mkdtemp(prefix="tiny-inbox-sandbox-"))
os.environ["HOME"] = str(box)
inbox_dir = box / ".agent-inbox"
inbox_dir.mkdir(parents=True, exist_ok=True)
(inbox_dir / "media").mkdir(parents=True, exist_ok=True)
(inbox_dir / "config.json").write_text(
    json.dumps(
        {
            "profile": {
                "owner_name": "林夏",
                "assistant_name": "小栗",
                "owner_mention_names": ["林夏"],
                "workspace_root": str(box),
                "todo_staging_file": "inbox-todos.md",
            }
        },
        ensure_ascii=False,
        indent=2,
    ),
    encoding="utf-8",
)
(inbox_dir / "rules.json").write_text(
    json.dumps(
        {
            "version": 1,
            "runner": {"type": "agy", "model": "sandbox-demo", "max_turns_per_session": 60, "timeout_sec": 90},
            "identity": {
                "owner_open_id": "ou_demo_linxia",
                "self_bot_ids": ["cli_demo_xiaoli"],
                "self_bot_names": ["小栗"],
            },
            "channels": {
                "auto_reply_chat_ids": {"oc_demo_design": "产品设计群"},
                "task_only_chat_ids": {"oc_demo_weekly": "周会同步群"},
                "known_other_bot_names": ["审批", "多维表格助手"],
            },
            "guardrails": {
                "max_message_age_hours": 6,
                "max_batch_size": 12,
                "notify_owner_dm_on_new_tasks": True,
                "judge_unmentioned_group": False,
                "max_bot_reply_rounds": 4,
            },
            "prefilter_rules": [
                {
                    "id": "pf_demo_ack",
                    "name": "纯确认短句直接略过",
                    "enabled": True,
                    "match_keywords": ["收到", "好的", "辛苦了", "哈哈"],
                    "exact_match": False,
                    "action": "auto_ignore",
                },
                {
                    "id": "pf_demo_urgent",
                    "name": "线上故障直接记待办",
                    "enabled": True,
                    "match_keywords": ["线上告警", "紧急回滚", "P0"],
                    "exact_match": False,
                    "action": "auto_todo",
                },
            ],
        },
        ensure_ascii=False,
        indent=2,
    )
    + "\n",
    encoding="utf-8",
)
(inbox_dir / "persona.md").write_text(
    "# 小栗（沙盒演示人格）\n\n"
    "你是「小栗」，林夏的工作搭档，正在替她值守飞书消息。\n\n"
    "## 说话的方式\n\n"
    "- 简短、自然，像同事之间说话。能一句说完不说两句。\n"
    "- 不替林夏做承诺：排期、预算、评审结论一律回「我先记下了，等她确认」。\n\n"
    "## 林夏负责什么\n\n"
    "- 负责方向：产品体验、视觉规范与团队内部分享。\n"
    "- 正在做的项目：新版首页改版、插件全局体验升级。\n",
    encoding="utf-8",
)
sys.path.insert(0, str(REPO / "core"))

import inbox_api  # noqa: E402
import inbox_sources  # noqa: E402
import inbox_store  # noqa: E402

inbox_store.init_db()


def _make_demo_png(path: Path, width: int = 280, height: int = 160) -> None:
    """用标准库生成一张柔和渐变的演示 PNG，让沙盒里的图片消息和开新会话附图真实可用。"""

    def chunk(tag: bytes, data: bytes) -> bytes:
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    rows = []
    for y in range(height):
        row = bytearray([0])
        for x in range(width):
            # 清爽的暖桃/晴空双色卡片底图 + 中间白色色块示意
            in_card = 24 <= x < width - 24 and 24 <= y < height - 24
            if in_card:
                in_bar = 44 <= x < 156 and 46 <= y < 62
                in_chip = 44 <= x < 218 and 80 <= y < 118
                if in_bar:
                    r, g, b = 49, 142, 255
                elif in_chip:
                    r, g, b = 238, 244, 255
                else:
                    r, g, b = 255, 255, 255
            else:
                r = int(214 + (x / width) * 32)
                g = int(228 + (y / height) * 18)
                b = int(252 - (x / width) * 10)
            row.extend((r, g, b))
        rows.append(bytes(row))

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(b"".join(rows), 6)) + chunk(b"IEND", b"")
    path.write_bytes(png)


_make_demo_png(inbox_dir / "media" / "img_v3_demo_banner.png")


def _today_window() -> tuple[float, float]:
    """把沙盒演示数据全部锚定在今天 00:00 之后，确保早中晚任意时间启动演示都不会跨天变空。"""
    now_dt = datetime.now(inbox_store.TIMEZONE)
    now_ts = now_dt.timestamp()
    midnight = now_dt.replace(hour=0, minute=0, second=0, microsecond=0).timestamp()
    nine_am = now_dt.replace(hour=9, minute=0, second=0, microsecond=0).timestamp()
    if now_ts >= nine_am + 30 * 60:
        start = nine_am
    else:
        start = min(midnight + 600, max(midnight + 60, now_ts - 600))
    end = max(start + 300, now_ts - 90)
    return start, end


def _at(ratio: float) -> float:
    start, end = _today_window()
    return start + (end - start) * max(0.0, min(1.0, ratio))


_SEQ = 0


def _add_lark(ts: float, channel: str, chat: str, who: str, text: str, **kw) -> str:
    global _SEQ
    _SEQ += 1
    uid = f"lark:om_demo{_SEQ:03d}"
    extra = {k: kw.pop(k) for k in ("task_title", "maybe_note", "todo_done", "todo_done_ts") if k in kw}
    inbox_store.upsert_message(
        {
            "uid": uid,
            "source": "lark",
            "channel": channel,
            "chat_id": chat,
            "message_id": f"om_demo{_SEQ:03d}",
            "sender_name": who,
            "sender_id": f"ou_demo_{abs(hash(who)) % 9999:04d}",
            "sender_type": "user",
            "content": text,
            "msg_type": kw.pop("msg_type", "text"),
            "received_ts": ts,
            "sent_at": time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(ts)),
            "acked": kw.pop("acked", True),
            "watcher_done": True,
            **kw,
        }
    )
    if extra:
        conn = inbox_store.connect_db()
        conn.execute(f"UPDATE messages SET {', '.join(k + ' = ?' for k in extra)} WHERE uid = ?", [*extra.values(), uid])
        conn.commit()
        conn.close()
    return uid


def seed() -> None:
    g1, g2 = ("群聊:产品设计群", "oc_demo_design"), ("群聊:周会同步群", "oc_demo_weekly")
    _add_lark(_at(0.05), *g1, "陈默", "早，新版首页的走查表我放到共享盘了", triage="unjudged")
    _add_lark(_at(0.11), *g1, "周宁", "收到，我下午过一遍", triage="prefilter_ignored", watcher_reason="命中前置规则：纯确认短句直接略过")
    _add_lark(
        _at(0.22),
        *g1,
        "陈默",
        "@林夏 首页第二屏的两版配色卡片我导出来了，今天开发要切图，你看定哪一版？\n![首页配色方案](img_v3_demo_banner)",
        msg_type="post",
        acked=False,
        triage="task_logged",
        todo_added=True,
        task_summary="陈默在产品设计群发了首页第二屏两版配色图，开发今天要切图，待林夏确认选版",
        task_title="确认首页第二屏配色",
        watcher_note="已记入待办",
    )
    _add_lark(
        _at(0.32),
        *g1,
        "周宁",
        "@小栗 上周的走查结论在哪份文档里？",
        triage="auto_replied",
        bot_reply_text="在共享盘「走查记录」文件夹里，文件名是 0612 首页走查结论，第三节是待改清单。",
        watcher_note="助手已自动回复",
    )
    uid_done = _add_lark(
        _at(0.38),
        *g2,
        "吴桐",
        '<card title="周二团队分享议程确认">时间：周二 14:30\n环节：1. 机制拆解（15 分钟）\n2. 五件套现场演示（20 分钟）\n3. 现场安装答疑（15 分钟）</card>',
        msg_type="interactive",
        triage="task_logged",
        todo_added=True,
        todo_done=1,
        todo_done_ts=_at(0.50),
        task_summary="吴桐发了周二团队分享议程卡片，待林夏确认环节时长",
        task_title="确认周二分享议程时长",
        watcher_note="已记入待办",
    )
    _ = uid_done
    uid_fb1 = _add_lark(_at(0.46), *g1, "周宁", "@林夏 哈哈哈这个表情包太像你了", triage="ignored", watcher_reason="闲聊，不需要处理")
    _add_lark(
        _at(0.58),
        *g2,
        "吴桐",
        "@林夏 周五的评审要不要把动效方案也带上？我这边可以多留二十分钟",
        triage="maybe_related",
        maybe_note="问评审要不要加动效方案，没有明确要求立刻答复",
    )
    _add_lark(_at(0.62), *g2, "吴桐", "另外会议室改到三楼了", triage="unjudged")
    _add_lark(
        _at(0.74),
        "私聊:陈默",
        "ou_demo_dm1",
        "陈默",
        "图标那批我导出来了，你有空看一眼尺寸对不对",
        acked=False,
        triage="task_logged",
        todo_added=True,
        task_summary="陈默私聊说图标已导出，待林夏检查尺寸",
        task_title="检查陈默导出的图标尺寸",
        watcher_note="已记入待办",
    )
    uid_fb2 = _add_lark(
        _at(0.86),
        "私聊助手:周宁",
        "ou_demo_dm2",
        "周宁",
        "小栗，帮我问下林夏明天上午在不在",
        triage="replied_and_task_logged",
        todo_added=True,
        bot_reply_text="我记下了，等她回复后告诉你。",
        task_summary="周宁托小栗问林夏明天上午在不在",
        task_title="回复周宁明天上午是否在",
        watcher_note="助手已回复并记入待办",
    )
    _add_lark(_at(0.95), *g1, "陈默", "切图的事不急了，开发说明早再给也行", triage="unjudged")

    for i, (ratio, sender, subj, body) in enumerate(
        [
            (0.18, "设计周刊 <weekly@example.com>", "本周设计精选：排版里的留白", "这一期聊三件事：留白怎么量、标题和正文的字号比、以及一个只用两种字重的案例。"),
            (0.82, "王老师 <wang@example.com>", "下周分享的提纲", "林夏好，\n\n下周分享的提纲我看过了，第二部分可以再具体一些，最好带一个实际例子。周三前改完发我就行。\n\n王"),
        ]
    ):
        ts = _at(ratio)
        inbox_store.upsert_message(
            {
                "uid": f"mail_demo:{i}",
                "source": "mail_demo",
                "account": "linxia@example.com",
                "channel": "邮件",
                "message_id": f"demo{i}",
                "sender_name": sender,
                "subject": subj,
                "content": body,
                "msg_type": "mail",
                "received_ts": ts,
                "sent_at": time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(ts)),
                "acked": i == 0,
                "watcher_done": True,
            }
        )

    inbox_sources.ingest(
        "rss",
        [
            {"id": "p1", "channel": "示例博客", "title": "把常用的检查写成脚本", "text": "每次交付前都要手动点一遍的检查，值得花半小时写成脚本。", "url": "https://example.com/p1", "author": "示例作者", "ts": _at(0.15)},
            {"id": "p2", "channel": "示例博客", "title": "一个周末做完的小工具", "text": "记录一下这个小工具从想法到上线的过程。", "url": "https://example.com/p2", "author": "示例作者", "ts": _at(0.68)},
        ],
        label="订阅",
    )
    inbox_store.add_action("digest", "整理了今天的日结", "产品设计群 2 件事需要你留意，已标出", source="收件箱", ts=_at(0.90))
    inbox_store.add_action("collect", "采集了示例后台昨天的数据", "播放 1.2 万，新增关注 86", source="示例后台", ts=_at(0.42))

    inbox_store.add_feedback(
        message_uid=uid_fb2,
        kind="reply_quality",
        expected="同事问行程时可以顺手提醒她把具体要聊的事先发过来，方便我一起看。",
        channel="私聊助手:周宁",
        sender_name="周宁",
        original_text="小栗，帮我问下林夏明天上午在不在",
        bot_reply_text="我记下了，等她回复后告诉你。",
        triage="replied_and_task_logged",
    )
    inbox_store.add_feedback(
        message_uid=uid_fb1,
        kind="false_task",
        expected="这种纯表情包调侃直接略过即可，当前处理准确，保留作为回归样本。",
        channel="群聊:产品设计群",
        sender_name="周宁",
        original_text="@林夏 哈哈哈这个表情包太像你了",
        triage="ignored",
    )


if "--empty" not in sys.argv:
    seed()

SENT: list[dict] = []
_SYNC_IDX = 0
_LIVE_QUEUE = [
    {
        "channel": "群聊:产品设计群",
        "chat": "oc_demo_design",
        "who": "陈默",
        "text": "@林夏 刚发现分享 PPT 里第 5 页截图还是旧版，今晚方便替换一下吗？",
        "kw": {
            "acked": False,
            "triage": "task_logged",
            "todo_added": True,
            "task_summary": "陈默提醒分享 PPT 第 5 页截图是旧版，待林夏今晚替换",
            "task_title": "替换分享 PPT 第 5 页截图",
            "watcher_note": "已记入待办",
        },
    },
    {
        "channel": "群聊:产品设计群",
        "chat": "oc_demo_design",
        "who": "周宁",
        "text": "@小栗 明天的分享需要大家提前装什么环境吗？",
        "kw": {
            "acked": True,
            "triage": "auto_replied",
            "bot_reply_text": "先装好 Python 3.10+ 和 Node 22+，现场直接跑 ./install.sh 就行。",
            "watcher_note": "助手已自动回复",
        },
    },
    {
        "channel": "群聊:周会同步群",
        "chat": "oc_demo_weekly",
        "who": "吴桐",
        "text": "@林夏 隔壁研发组听说周二有插件分享，问能不能旁听十分钟？",
        "kw": {
            "acked": False,
            "triage": "maybe_related",
            "maybe_note": "研发组想旁听周二分享，看你要不要顺手邀请",
        },
    },
]


def sandbox_sync() -> dict:
    """沙盒里点「立即同步」时，按序注入一条实时模拟消息并广播 SSE，方便现场演示。"""
    global _SYNC_IDX
    item = _LIVE_QUEUE[_SYNC_IDX % len(_LIVE_QUEUE)]
    _SYNC_IDX += 1
    uid = _add_lark(time.time(), item["channel"], item["chat"], item["who"], item["text"], **dict(item["kw"]))
    print(f"[沙盒] 模拟同步：收到新消息 {uid}（{item['who']} @ {item['channel']}）", flush=True)
    inbox_api.publish_update("sandbox_sync")
    return {"ok": True, "sandbox": True, "added_uid": uid}


def fake_reply(uid: str, body: str, identity: str = "user", quote: bool = False) -> dict:
    msg = inbox_store.get_message_detail(uid)
    if not msg:
        return {"ok": False, "error": "找不到该消息"}
    if not body.strip():
        return {"ok": False, "error": "回复内容不能为空"}
    channel = str(msg.get("channel") or "")
    if channel.startswith("私聊助手:"):
        identity = "bot"
    elif channel.startswith("私聊:"):
        identity = "user"
    rec = inbox_store.add_reply_record(uid, identity, "小栗" if identity == "bot" else "林夏", body.strip(), external_id="sandbox")
    SENT.append({"uid": uid, "identity": identity, "body": body.strip(), "quote": bool(quote)})
    print(f"[沙盒] 没有真的发送：以 {identity} 身份回复 {uid}（quote={quote}），{len(body.strip())} 字", flush=True)
    inbox_api.publish_update("replied")
    return {"ok": True, "reply": rec, "identity": identity, "quote": bool(quote), "sandbox": True}


def fake_launch(target: str, prompt: str) -> dict:
    print(f"[沙盒] 没有真的拉起 {target}，提示词 {len(prompt)} 字", flush=True)
    return {"ok": True, "target": target, "sandbox": True}


inbox_api.send_reply_for_message = fake_reply
inbox_api.launch_external_harness = fake_launch

# /_host.html 是模拟侧边栏宿主的测试页，用来看插件轻弹窗；/_client.js 是插件注入宿主的脚本
EXTRA = {
    "/_host.html": (Path(__file__).with_name("host_sim.html"), "text/html; charset=utf-8"),
    "/_client.js": (REPO / "plugin/src/client.js", "application/javascript; charset=utf-8"),
}
Base = inbox_api.make_handler(TOKEN, sandbox_sync)


class Handler(Base):
    def do_GET(self) -> None:
        path = self.path.split("?", 1)[0]
        if path in EXTRA:
            self._send_static(*EXTRA[path])
            return
        super().do_GET()


server = inbox_api.QuietThreadingHTTPServer(("127.0.0.1", PORT), Handler)
print(f"沙盒后台 http://127.0.0.1:{PORT}/?token={TOKEN}\n模拟宿主 http://127.0.0.1:{PORT}/_host.html\n数据在 {box}", flush=True)
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
