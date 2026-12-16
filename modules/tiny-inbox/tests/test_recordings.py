#!/usr/bin/env python3
"""录音通道单元测试（完全隔离临时目录，不触碰真实 ~/.agent-inbox）。"""

from __future__ import annotations

import json
import sys
import tempfile
import time
import unittest
from pathlib import Path
from unittest import mock

CORE_DIR = Path(__file__).resolve().parents[1] / "core"
if str(CORE_DIR) not in sys.path:
    sys.path.insert(0, str(CORE_DIR))

import inbox_profile  # noqa: E402
import inbox_recordings  # noqa: E402
import inbox_store  # noqa: E402
import inbox_threads  # noqa: E402


class RecordingChannelTests(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory(prefix="tiny_inbox_rec_test_")
        root = Path(self._tmp.name)
        self.db_path = root / "inbox.db"
        self.state_path = root / "recordings_state.json"
        self.todo_path = root / "todos.md"

        self._patches = [
            mock.patch.object(inbox_store, "INBOX_DIR", root),
            mock.patch.object(inbox_store, "DB_PATH", self.db_path),
            mock.patch.object(inbox_store, "LEGACY_JSONL_PATH", root / "inbox.jsonl"),
            mock.patch.object(inbox_recordings, "RECORDINGS_STATE_PATH", self.state_path),
            mock.patch.object(
                inbox_profile,
                "profile",
                return_value={
                    "owner_name": "Tiny",
                    "assistant_name": "小念",
                    "owner_mention_names": ["Tiny", "TinyZh", "庄阳谦"],
                    "workspace_root": str(root),
                    "todo_staging_file": str(self.todo_path),
                    "cli": str(CORE_DIR / "agent_inbox.py"),
                },
            ),
            mock.patch.object(inbox_profile, "todo_file", return_value=self.todo_path),
        ]
        for p in self._patches:
            p.start()
        inbox_store.init_db()

    def tearDown(self) -> None:
        for p in reversed(self._patches):
            p.stop()
        self._tmp.cleanup()

    def test_ingest_cleans_summary_identifies_owner_tasks_and_exports_markdown(self) -> None:
        sample = {
            "id": "gn_001",
            "provider": "getnote",
            "provider_label": "得到大脑",
            "note_type": "meeting",
            "title": "产品评审周会",
            "recorded_at": "2026-12-15 10:00:00",
            "duration_sec": 2400,
            "participants": ["Tiny", "小七姐", "铁梅"],
            "summary": (
                "### 会议摘要\n"
                "- 确认团队通讯先上录音通道，再考虑笔记通道。\n"
                "- 录音支持结构化清洗与 Markdown 分享。\n\n"
                "### 行动项\n"
                "- Tiny 负责本周五前完成录音通用接口和扫码绑定界面\n"
                "- 小七姐跟进设计稿走查\n"
                "- 同步整理一份使用说明发到讨论组\n"
            ),
            "platform_todos": [
                {"title": "Tiny 负责本周五前完成录音通用接口和扫码绑定界面", "assignee": "Tiny"},
            ],
            "transcript": "Tiny：我们把录音先做扎实……小七姐：同意，设计稿我来走查。",
            "url": "https://www.biji.com/note/gn_001",
        }

        res = inbox_recordings.ingest_recordings([sample])
        self.assertTrue(res["ok"])
        self.assertEqual(res["added"], 1)
        self.assertEqual(res["auto_todos"], 1)

        # 幂等重投不会重复新建
        res2 = inbox_recordings.ingest_recordings([sample])
        self.assertEqual(res2["added"], 0)

        # 会话列表归到 recording 类型，不串进邮件
        threads_res = inbox_threads.query_threads()
        kinds = [k["id"] for k in threads_res["kinds"]]
        self.assertIn("recording", kinds)
        rec_threads = [t for t in threads_res["threads"] if t["kind"] == "recording"]
        self.assertEqual(len(rec_threads), 1)
        self.assertEqual(rec_threads[0]["title"], "产品评审周会")
        self.assertEqual(rec_threads[0]["tasks"], 1)

        # 读取线程详情校验三类任务识别
        td = inbox_threads.get_thread(rec_threads[0]["id"])
        self.assertIsNotNone(td)
        assert td is not None
        rec = td["messages"][0]["recording"]
        by_rel = {t["relevance"]: t for t in rec["tasks"]}
        self.assertIn("direct", by_rel)
        self.assertIn("other", by_rel)
        self.assertIn("review", by_rel)
        self.assertTrue(by_rel["direct"]["added_to_todo"])
        self.assertFalse(by_rel["review"]["added_to_todo"])

        # 自动写入待办暂存文件
        self.assertTrue(self.todo_path.is_file())
        self.assertIn("录音通用接口", self.todo_path.read_text(encoding="utf-8"))

        # 一键把待确认任务加入待办
        uid = res["uids"][0]
        promo = inbox_recordings.promote_recording_task_to_todo(uid, by_rel["review"]["id"])
        self.assertTrue(promo["ok"])
        self.assertTrue(promo["task"]["added_to_todo"])

        # 导出分享用 Markdown（不含原文 / 含原文）
        md_short = inbox_recordings.get_recording_markdown(uid, include_transcript=False)
        self.assertTrue(md_short["ok"])
        self.assertIn("# 产品评审周会", md_short["markdown"])
        self.assertNotIn("## 转写原文", md_short["markdown"])
        self.assertTrue(md_short["filename"].endswith(".md"))

        md_full = inbox_recordings.get_recording_markdown(uid, include_transcript=True)
        self.assertIn("## 转写原文", md_full["markdown"])
        self.assertIn("小七姐：同意", md_full["markdown"])

    def test_group_feishu_minute_link_extract_and_upgrade_after_auth(self) -> None:
        lark_msg = {
            "uid": "lark:om_test_001",
            "source": "lark",
            "channel": "群聊:小七Tiny讨论组",
            "sender_name": "铁梅",
            "content": "刚开的评审会录音整理好了：https://myteam.feishu.cn/minutes/obcn1234567890abcd?from=chat",
        }
        # 未补妙记权限时先收录占位记录，不丢群录音链接
        with mock.patch.object(inbox_recordings, "probe_feishu_minutes", return_value={"status": "need_scope"}):
            ex = inbox_recordings.extract_recordings_from_lark_messages([lark_msg])
        self.assertEqual(ex["extracted"], 1)

        td1 = inbox_threads.get_thread("rec:rec:feishu_minutes:obcn1234567890abcd")
        self.assertIsNotNone(td1)
        assert td1 is not None
        self.assertTrue(td1["messages"][0]["recording"]["pending_auth"])
        self.assertEqual(td1["messages"][0]["recording"]["origin_channel"], "群聊:小七Tiny讨论组")

        # 补授权后重新拉取同一 token，原地补全摘要和原文不重复产生两条
        upgraded_detail = {
            "id": "obcn1234567890abcd",
            "provider": "feishu_minutes",
            "provider_label": "飞书妙记",
            "title": "评审会正式录音",
            "ts": time.time(),
            "summary": "### 总结\n- 完成评审。\n### 待办\n- Tiny 明天发布 PR",
            "transcript": "完整逐字稿内容",
            "url": "https://myteam.feishu.cn/minutes/obcn1234567890abcd",
            "origin_channel": "群聊:小七Tiny讨论组",
            "origin_sender": "铁梅",
        }
        res = inbox_recordings.ingest_recordings([upgraded_detail])
        self.assertEqual(res["added"], 0)
        self.assertEqual(res["updated"], 1)
        td2 = inbox_threads.get_thread("rec:rec:feishu_minutes:obcn1234567890abcd")
        assert td2 is not None
        self.assertFalse(td2["messages"][0]["recording"]["pending_auth"])
        self.assertEqual(td2["title"], "评审会正式录音")

    def test_since_now_watermark_skips_old_getnote_recordings(self) -> None:
        now = int(time.time())
        inbox_recordings.update_recordings_config({"providers": {"getnote": {"enabled": True, "since_ts": now}}})

        fake_notes = {
            "success": True,
            "data": {
                "notes": [
                    {"id": "new_1", "note_type": "meeting", "title": "新录音", "created_at": inbox_recordings._fmt_ts(now + 60)},
                    {"id": "old_1", "note_type": "meeting", "title": "历史老录音", "created_at": inbox_recordings._fmt_ts(now - 3600)},
                    {"id": "txt_1", "note_type": "plain_text", "title": "普通文字笔记", "created_at": inbox_recordings._fmt_ts(now + 120)},
                ]
            },
        }

        def fake_detail(_bin: str, nid: str, _env: dict) -> dict:
            return {
                "id": nid,
                "provider": "getnote",
                "provider_label": "得到大脑",
                "note_type": "meeting",
                "title": f"标题-{nid}",
                "ts": now + 60 if nid == "new_1" else now - 3600,
                "summary": "测试总结",
                "transcript": "原文",
                "url": f"https://www.biji.com/note/{nid}",
            }

        fake_proc = mock.Mock(returncode=0, stdout=json.dumps(fake_notes), stderr="")
        with (
            mock.patch.object(inbox_recordings, "_find_bin", return_value="/usr/local/bin/getnote"),
            mock.patch.object(inbox_recordings.subprocess, "run", return_value=fake_proc),
            mock.patch.object(inbox_recordings, "_fetch_getnote_detail", side_effect=fake_detail),
        ):
            res = inbox_recordings.sync_getnote()
        self.assertTrue(res["ok"])
        self.assertEqual(res["added"], 1)
        self.assertEqual(res["uids"], ["rec:getnote:new_1"])


if __name__ == "__main__":
    unittest.main()
