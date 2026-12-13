"""系统中控统一路径与常量配置（支持 Harness Studio 动态工作区适配）。"""
from __future__ import annotations

import json
import os
from pathlib import Path

HOME = Path.home()


def _resolve_workspace() -> Path:
    for key in ("SYSTEM_CONTROL_WORKSPACE", "HARNESS_WORKSPACE_DIR"):
        raw = os.environ.get(key, "").strip()
        if raw:
            return Path(raw).expanduser()
    studio_home = Path(os.environ.get("HARNESS_STUDIO_HOME", str(HOME / ".harness-studio"))).expanduser()
    cfg_file = studio_home / "config.json"
    if cfg_file.exists():
        try:
            data = json.loads(cfg_file.read_text(encoding="utf-8"))
            ws = str(data.get("workspaceDir") or "").strip()
            if ws:
                return Path(ws).expanduser()
        except Exception:
            pass
    return studio_home / "workspace"


WORKSPACE = _resolve_workspace()
AGENTS_DIR = WORKSPACE / "06_Agents"
HARNESS_PM_DIR = AGENTS_DIR / "Harness产品经理"
BOARD_DIR = AGENTS_DIR / "_机制" / "双轨看板"
SYNC_BITABLE = BOARD_DIR / "sync_bitable.py"
BACKUP_DIR = AGENTS_DIR / "_机制" / "配置备份"

DATA_DIR = HOME / ".system-control"
API_INFO_PATH = DATA_DIR / "api.json"
HEALTH_HISTORY_PATH = DATA_DIR / "health_history.jsonl"
LOOP_DIR = DATA_DIR / "lab"
LOOP_DB_PATH = LOOP_DIR / "test_loop.db"
LOOP_DIGEST_PATH = LOOP_DIR / "digest.md"

DEFAULT_PORT = 18769
LAUNCHD_LABEL = "com.harness-studio.system-control"
LAUNCHD_PLIST = HOME / "Library" / "LaunchAgents" / f"{LAUNCHD_LABEL}.plist"

REPO_ROOT = Path(__file__).resolve().parent.parent
UI_DIR = REPO_ROOT / "plugin" / "ui"

CSV_FILES = {
    "projects": BOARD_DIR / "01_项目总表.csv",
    "issues": BOARD_DIR / "02_Harness改进看板.csv",
    "releases": BOARD_DIR / "03_体检与改动记录.csv",
    "ideas": BOARD_DIR / "04_外部研究与灵感池.csv",
}
