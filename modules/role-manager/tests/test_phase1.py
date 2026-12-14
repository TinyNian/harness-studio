"""Phase 1 integration tests. All configuration and writes live in a temporary HOME."""
import json
import os
import shutil
import sys
import tempfile
import threading
import unittest
from http.client import HTTPConnection
from pathlib import Path
from unittest.mock import patch
from urllib.parse import quote

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "modules" / "role-manager" / "core"))

import role_api
import role_store
import team_sync


class RoleTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.home = Path(temp.name).resolve()
        env = patch.dict(os.environ, {"HOME": str(self.home), "USERPROFILE": str(self.home)}, clear=True)
        env.start()
        self.addCleanup(env.stop)
        self.ws = self.home / "work"
        self.ws.mkdir()
        self.repo = self.home / "suite"
        (self.repo / "config").mkdir(parents=True)
        shutil.copy(ROOT / "config/catalog.json", self.repo / "config")
        for src in (ROOT / "modules").glob("*/PERSONA.md"):
            folder = self.repo / "modules" / src.parent.name
            folder.mkdir(parents=True)
            shutil.copy(src, folder)
        self.studio = self.home / ".harness-studio/config.json"
        self.studio.parent.mkdir()
        self.cfg = dict(workspaceDir=str(self.ws), repoRoot=str(self.repo), assistantName="测试搭档",
                        enabledModules={"tiny-inbox": True, "daily-session-hub": False})
        self.studio.write_text(json.dumps(self.cfg))
        self.local = self.home / ".role-manager/config.json"
        self.agents = self.ws / "06_Agents"

    def plugin(self, pid):
        return next(r for r in role_store.list_roles()["roles"] if r.get("plugin_id") == pid)

    def test_auto_config_is_live_and_manual_paths_win(self):
        for raw in (None, {}, {"agents_dir": " "}):
            if raw is not None:
                self.local.write_text(json.dumps(raw))
            cfg = role_store.load_config()
            self.assertEqual(cfg["agents_dir"], str(self.agents))
            for key, value in self.cfg.items():
                self.assertEqual(cfg[key], value)
        role_store.init_config()
        role_store.save_config({"skin": "her"})
        self.studio.write_text(json.dumps({**self.cfg, "workspaceDir": "~/second"}))
        self.assertEqual(role_store.load_config()["agents_dir"], str(self.home / "second/06_Agents"))
        role_store.save_config({"agents_dir": str(self.agents)})
        self.assertEqual(role_store.load_config()["agents_dir"], str(self.agents))

    def test_partner_only_root_rules_and_memory_health(self):
        for filename in ("AGENTS.md", "SOUL.md", "USER.md", "MEMORY.md", "private.md"):
            (self.ws / filename).write_text("x" * 16000 if filename == "MEMORY.md" else filename)
        data = role_store.list_roles()
        self.assertTrue(data["configured"])
        partner = data["roles"][0]
        self.assertEqual((partner["org_tier"], partner["name"]), ("partner", "测试搭档"))
        self.assertGreater(partner["memory_pct"], 100)
        self.assertEqual(partner["health"], "warn")
        rid = partner["id"]
        detail = role_store.get_role_detail(rid)
        self.assertEqual([f["path"] for f in detail["files"]], ["AGENTS.md", "SOUL.md", "USER.md", "MEMORY.md"])
        self.assertTrue(all(f["readonly"] for f in detail["files"]))
        self.assertFalse(role_store.read_role_file(rid, "private.md")["ok"])
        self.assertEqual(role_store.read_role_file(rid, "SOUL.md")["content"], "SOUL.md")
        self.assertFalse(role_store.write_role_file(rid, "AGENTS.md", "change", force=True)["ok"])
        self.assertFalse(role_store.init_role_module(rid, "wish")["ok"])
        self.assertFalse(role_store.append_wish(rid, "wish")["ok"])
        self.assertFalse(role_store.rename_role(rid, "other")["ok"])
        self.assertFalse(team_sync.preview_team_publish(rid)["ok"])
        role_store.save_config({"archive_dir": str(self.home / "archive")})
        self.assertFalse(role_store.archive_role(rid)["ok"])
        self.assertTrue(self.ws.is_dir())

    def test_partner_label_and_plugin_preview(self):
        (self.ws / "AGENTS.md").write_text("工作区规则")
        self.studio.write_text(json.dumps({**self.cfg, "assistantName": ""}))
        partner = role_store.list_roles()["roles"][0]
        self.assertEqual((partner["name"], partner["kind_label"], partner["org_tier"]), ("搭档", "搭档", "partner"))
        result = role_store.write_role_file(partner["id"], "AGENTS.md", "change", force=True)
        self.assertEqual(result["error"], "搭档的工作区文件只读")
        role = self.plugin("role-manager")
        detail = role_store.get_role_detail(role["id"])
        self.assertIn("搭档 / 插件 / 专家 / 项目 / 全部 / 归档", detail["default_preview"])
        self.assertEqual(detail["default_content"], Path(role["persona_file"]).read_text())

    def test_catalog_and_uncatalogued_and_legacy(self):
        expected = {"daily-session-hub", "role-manager", "mind-pack", "tiny-inbox", "praise-me", "system-control"}
        old = self.home / ".gemini/config/plugins/system-control"
        old.mkdir(parents=True)
        (old / "PERSONA.md").write_text("old")
        data = role_store.list_roles()
        self.assertEqual({r["plugin_id"] for r in data["roles"]}, expected)
        self.assertEqual(data["counts"]["plugin"], 6)
        system = self.plugin("system-control")
        self.assertEqual(system["name"], "系统中控")
        self.assertIn("@@系统中控", system["triggers"])
        self.assertTrue(system["has_panel"] and system["plugin_enabled"])
        self.assertFalse(self.plugin("daily-session-hub")["plugin_enabled"])
        self.assertFalse(self.plugin("mind-pack")["has_panel"])
        self.assertIn("@@团队通讯", self.plugin("tiny-inbox")["triggers"])
        extra = self.repo / "modules/extra"
        extra.mkdir()
        (extra / "PERSONA.md").write_text("唤醒词：@@演示")
        self.assertEqual(self.plugin("extra")["name"], "演示")
        self.assertTrue(all(k in system for k in ("kind", "storage_type", "category", "readonly_files", "override_file")))

    def test_merged_role_keeps_id_and_local_documents(self):
        user = self.agents / "自建角色"
        user.mkdir(parents=True)
        (user / "identity.md").write_text("> 唤醒词：@@测试 / @@系统中控 | 定位：长期\n交给 `@@团队通讯` 处理")
        merged = self.plugin("system-control")
        self.assertEqual(merged["id"], "自建角色")
        self.assertEqual((merged["kind"], merged["org_tier"]), ("native", "plugin"))
        self.assertIn("@@测试", merged["triggers"])
        self.assertEqual(role_store.list_roles()["counts"]["active"], 6)
        self.assertIn("系统中控", role_store.read_role_file(merged["id"], "PERSONA.md")["content"])
        self.assertFalse(role_store.write_role_file(merged["id"], "PERSONA.md", "x", force=True)["ok"])
        self.assertTrue(role_store.write_role_file(merged["id"], "identity.md", "local")["ok"])
        self.assertEqual((user / "identity.md").read_text(), "local")
        reg = self.agents / "_机制/_agent.md"
        reg.parent.mkdir()
        reg.write_text("| `@@系统主管` | [入口](../自建角色/identity.md) |")
        self.assertEqual(self.plugin("system-control")["id"], "自建角色")

    def test_overlay_paths_and_links(self):
        for pid in ("tiny-inbox", "system-control"):
            plugin = self.plugin(pid)
            expected = self.home / (".agent-inbox/persona.md" if pid == "tiny-inbox"
                                    else ".role-manager/overrides/system-control.md")
            self.assertEqual(Path(plugin["override_file"]), expected)
            rid = plugin["id"]
            factory = Path(plugin["persona_file"])
            original = factory.read_bytes()
            self.assertEqual(role_store.read_role_file(rid, "@override")["content"], "")
            self.assertFalse(expected.exists())
            for path in ("PERSONA.md", "./PERSONA.md", "../other", "plugin/plugin.json"):
                self.assertFalse(role_store.write_role_file(rid, path, "x", force=True)["ok"])
            self.assertTrue(role_store.write_role_file(rid, str(expected), "定制规则")["ok"])
            self.assertEqual(role_store.read_role_file(rid, "@override")["content"], "定制规则")
            self.assertIn("定制规则", role_store.build_role_context_prompt(rid)["prompt"])
            expected.unlink()
            expected.symlink_to(factory)
            self.assertFalse(role_store.write_role_file(rid, "@override", "x", force=True)["ok"])
            self.assertFalse(role_store.read_role_file(rid, "@override")["ok"])
            self.assertEqual(factory.read_bytes(), original)

    def test_real_starter_roles_project_and_archive(self):
        shutil.copytree(ROOT / "templates/starter-workspace", self.ws, dirs_exist_ok=True)
        project = self.ws / "01_Projects" / "样例" / "_项目经理"
        project.mkdir(parents=True)
        archive = self.ws / "archive"
        (archive / "旧角色").mkdir(parents=True)
        role_store.save_config({"project_roots": [str(project.parent.parent)], "archive_dir": str(archive)})
        data = role_store.list_roles()
        expert = next(r for r in data["roles"] if r["org_tier"] == "expert")
        self.assertIn("@@研究助手", expert["triggers"])
        self.assertTrue(expert["components"]["memory"])
        self.assertEqual(expert["health"], "ok")
        counts = data["counts"]
        self.assertEqual([counts[t] for t in ("partner", "plugin", "expert", "project", "archived")], [1, 6, 1, 1, 1])
        self.assertFalse(role_store.write_role_file("旧角色", "identity.md", "x")["ok"])

    def test_links_cannot_bypass_protection(self):
        self.agents.mkdir()
        (self.ws / "SOUL.md").write_text("original")
        (self.agents / "工作区别名").symlink_to(self.ws, target_is_directory=True)
        self.assertFalse(role_store.write_role_file("工作区别名", "SOUL.md", "x", force=True)["ok"])
        factory = self.repo / "modules/system-control/PERSONA.md"
        (self.agents / "目录别名").symlink_to(factory.parent, target_is_directory=True)
        plugin = self.plugin("system-control")
        self.assertFalse(role_store.write_role_file(plugin["id"], "./PERSONA.md", "x", force=True)["ok"])
        self.assertFalse(role_store.write_role_file(plugin["id"], "README.md", "x", force=True)["ok"])
        (self.home / ".role-manager/overrides").symlink_to(factory.parent, target_is_directory=True)
        self.assertFalse(role_store.write_role_file(plugin["id"], "@override", "x", force=True)["ok"])
        self.assertFalse((factory.parent / "system-control.md").exists())
        self.assertEqual((self.ws / "SOUL.md").read_text(), "original")

    def test_legacy_and_local_persona_are_not_lost(self):
        legacy = self.home / ".gemini/config/plugins/demo"
        legacy.mkdir(parents=True)
        (legacy / "PERSONA.md").write_text("唤醒词：@@旧插件")
        self.assertIn("@@旧插件", self.plugin("demo")["triggers"])
        old = self.agents / "旧入口"
        old.mkdir(parents=True)
        (old / "PERSONA.md").write_text("唤醒词：@@系统中控")
        detail = role_store.get_role_detail("旧入口")
        self.assertEqual(detail["role"]["org_tier"], "plugin")
        self.assertIn("@local/PERSONA.md", [f["path"] for f in detail["files"]])
        self.assertEqual(role_store.read_role_file("旧入口", "@local/PERSONA.md")["content"], "唤醒词：@@系统中控")
        self.assertNotEqual(detail["default_content"], "唤醒词：@@系统中控")

    def test_http_permissions_and_revision_conflict(self):
        server = role_api.QuietThreadingHTTPServer(("127.0.0.1", 0), role_api.RoleHandler)
        self.addCleanup(server.server_close)
        thread = threading.Thread(target=server.serve_forever, args=(0.02,), daemon=True)
        thread.start()
        self.addCleanup(server.shutdown)
        conn = HTTPConnection(*server.server_address, timeout=5)
        self.addCleanup(conn.close)

        def request(method, path, body=None):
            conn.request(method, path, json.dumps(body) if body else None)
            res = conn.getresponse()
            return res.status, json.loads(res.read())

        status, data = request("GET", "/api/roles")
        self.assertEqual(status, 200)
        plugin = next(r for r in data["roles"] if r["plugin_id"] == "system-control")
        url = "/api/roles/" + quote(plugin["id"]) + "/file"
        self.assertEqual(request("PUT", url, dict(path="PERSONA.md", content="x", force=True))[0], 403)
        body = dict(path="@override", content="a", expected_mtime_ns="0")
        status, saved = request("PUT", url, body)
        self.assertEqual(status, 200)
        self.assertEqual(request("PUT", url, body)[0], 409)
        body.update(content="b", expected_mtime_ns=saved["revision"])
        self.assertEqual(request("PUT", url, body)[0], 200)
        self.assertEqual(request("GET", url + "?path=%40override")[1]["content"], "b")


if __name__ == "__main__":
    unittest.main()
