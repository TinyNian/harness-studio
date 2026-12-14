"""Local inventory shared by Role Manager and System Control. No model or session access."""

from __future__ import annotations

import json
import os
import re
import warnings
from pathlib import Path
from typing import Any, Iterator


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
    result = {}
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
