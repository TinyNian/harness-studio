#!/usr/bin/env python3
"""
dsh-harness-studio 隔离 profile 实机端到端功能 + 1:1 视觉截图验收脚本。

安全红线：
- 严禁修改 ~/.dsh/profiles/desktop 或 ~/.dsh/profiles/web！
- 仅使用独立隔离 profile `harness-verify`（测试完毕自动销毁）。
- 测试前自动备份 ~/.harness-studio/{config.json,theme.json}，结束后原样恢复。
- finally 保证杀掉临时 dsh web 进程，不留僵尸进程。
"""
import json
import os
import re
import shutil
import signal
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

PLUGIN_ROOT = Path(__file__).resolve().parent.parent
INSTALL_SCRIPT = PLUGIN_ROOT / "install-dsh.sh"
DSH_CLI = os.environ.get(
    "DSH_BIN",
    "/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh",
)
CHROME_BIN = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PROFILE = "harness-verify"
DSH_HOME = Path(os.environ.get("DSH_HOME", str(Path.home() / ".dsh")))
PROFILE_DIR = DSH_HOME / "profiles" / PROFILE

OUT_DIR = Path(
    os.environ.get(
        "E2E_SCREENSHOT_DIR",
        "/Users/tiny/.gemini/antigravity/brain/11fe0a28-0bb1-4a2f-82e2-b4a47afe7a5a",
    )
)
OUT_DIR.mkdir(parents=True, exist_ok=True)

STUDIO_HOME = Path.home() / ".harness-studio"
CONFIG_FILE = STUDIO_HOME / "config.json"
THEME_FILE = STUDIO_HOME / "theme.json"


def backup_file(p: Path):
    return p.read_bytes() if p.exists() else None


def restore_file(p: Path, data):
    if data is None:
        if p.exists():
            p.unlink()
    else:
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(data)


def clean_proxy_env():
    env = os.environ.copy()
    for k in ("http_proxy", "https_proxy", "HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "all_proxy"):
        env.pop(k, None)
    return env


def wait_for_dsh_url(log_path: Path, proc: subprocess.Popen, timeout_s: float = 25.0):
    deadline = time.time() + timeout_s
    pat = re.compile(r"http://127\.0\.0\.1:\d+/\?token=[^\s]+")
    while time.time() < deadline:
        if proc.poll() is not None:
            raise RuntimeError(f"dsh web 提前退出 (code={proc.returncode})，日志：\n{log_path.read_text(errors='replace')}")
        if log_path.exists():
            text = log_path.read_text(errors="replace")
            m = pat.search(text)
            if m:
                return m.group(0)
        time.sleep(0.3)
    raise TimeoutError(f"等待 dsh web 启动 URL 超时，日志：\n{log_path.read_text(errors='replace') if log_path.exists() else ''}")


def shot(page, filename: str, label: str, shots: list):
    target = OUT_DIR / filename
    page.screenshot(path=str(target), full_page=False)
    shots.append({"path": str(target), "label": label})
    print(f"Screenshot: {target} | {label}", flush=True)


def run():
    cfg_bak = backup_file(CONFIG_FILE)
    theme_bak = backup_file(THEME_FILE)
    log_path = Path(f"/tmp/dsh-hs-e2e-{os.getpid()}.log")
    dsh_proc = None

    report = {
        "ok": True,
        "checks": [],
        "consoleErrors": [],
        "pageErrors": [],
        "failedRequests": [],
        "screenshots": [],
    }

    def check(name: str, ok: bool, detail: str = ""):
        report["checks"].append({"name": name, "ok": bool(ok), "detail": detail})
        if not ok:
            report["ok"] = False
        tag = "[PASS]" if ok else "[FAIL]"
        print(f"{tag} {name}" + (f" — {detail}" if detail else ""), flush=True)

    try:
        # 1. 重建纯净隔离 profile 并通过 install-dsh.sh 安装
        if PROFILE_DIR.exists():
            shutil.rmtree(PROFILE_DIR)

        install_res = subprocess.run(
            ["bash", str(INSTALL_SCRIPT), "--profile", PROFILE, "--init-from-web"],
            env=clean_proxy_env(),
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=60,
        )
        check(
            "install-dsh.sh 隔离 profile 安装",
            install_res.returncode == 0,
            (install_res.stderr or install_res.stdout).strip().splitlines()[-1] if (install_res.stderr or install_res.stdout) else "",
        )
        if install_res.returncode != 0:
            print(install_res.stdout)
            print(install_res.stderr)
            return report

        # 2. 启动隔离 dsh web 实例（随机空闲端口）
        log_file = open(log_path, "w", encoding="utf-8")
        dsh_proc = subprocess.Popen(
            [DSH_CLI, "--profile", PROFILE, "--no-open", "--port", "0"],
            stdout=log_file,
            stderr=subprocess.STDOUT,
            env=clean_proxy_env(),
            start_new_session=True,
        )
        url = wait_for_dsh_url(log_path, dsh_proc)
        check("隔离 dsh web 启动成功", True, url.split("?")[0])

        # 3. 启动本机 Google Chrome Playwright 无头验收（1440x900 统一视口）
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=CHROME_BIN, headless=True)
            context = browser.new_context(viewport={"width": 1440, "height": 900}, device_scale_factor=2)
            page = context.new_page()

            page.on("console", lambda msg: report["consoleErrors"].append(msg.text) if msg.type == "error" else None)
            page.on("pageerror", lambda exc: report["pageErrors"].append(str(exc)))
            page.on(
                "response",
                lambda res: report["failedRequests"].append(f"{res.status} {res.url}")
                if res.status >= 400 and "/plugins/dsh-harness-studio/" in res.url
                else None,
            )

            page.goto(url, wait_until="domcontentloaded", timeout=30000)

            # 等待 __DSH_HARNESS_STUDIO__、侧栏分组与顶栏挂件挂载完成
            page.wait_for_function(
                """() => Boolean(
                    window.__DSH_HARNESS_STUDIO__ &&
                    document.querySelector('#dsh-hs-sidebar-group') &&
                    document.querySelector('#hs-topbar-mind-pack-btn') &&
                    document.querySelector('#hs-topbar-praise-me-btn')
                )""",
                timeout=20000,
            )
            page.wait_for_timeout(1000)

            # 若隔离 profile 首次启动弹出「预览版说明」，自动点击「继续」关掉遮罩
            try:
                continue_btn = page.locator("button:has-text('继续')")
                if continue_btn.count() > 0 and continue_btn.first.is_visible():
                    continue_btn.first.click()
                    page.wait_for_timeout(450)
            except Exception:
                pass

            # 3.1 验证 __DSH_BOOT__、侧栏入口、顶栏挂件
            boot_check = page.evaluate(
                """() => {
                    const boot = window.__DSH_BOOT__ || {};
                    const entries = Array.isArray(boot.entries) ? boot.entries : [];
                    const hasPlugin = entries.some((e) => e && e.id === 'dsh-harness-studio');
                    const navIds = ['role-manager', 'daily-session-hub', 'system-control', 'tiny-inbox'];
                    const navRects = {};
                    for (const id of navIds) {
                        const el = document.querySelector(`[data-testid="sidebar-nav-item-${id}"]`);
                        const r = el ? el.getBoundingClientRect() : null;
                        navRects[id] = r ? { w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.left), y: Math.round(r.top), visible: r.width > 0 && r.height > 0 } : null;
                    }
                    const studioBtn = document.querySelector('#dsh-hs-sidebar-group .hs-sb-btn--studio');
                    const mpBtn = document.querySelector('#hs-topbar-mind-pack-btn');
                    const pmBtn = document.querySelector('#hs-topbar-praise-me-btn');
                    const rStudio = studioBtn ? studioBtn.getBoundingClientRect() : null;
                    const rMp = mpBtn ? mpBtn.getBoundingClientRect() : null;
                    const rPm = pmBtn ? pmBtn.getBoundingClientRect() : null;
                    const overlapTopbar = Boolean(
                        rMp && rPm &&
                        !(rMp.right <= rPm.left || rPm.right <= rMp.left || rMp.bottom <= rPm.top || rPm.bottom <= rMp.top)
                    );
                    return {
                        hasPlugin,
                        registeredModules: window.__DSH_HARNESS_STUDIO__.listRegisteredModules(),
                        navRects,
                        studioVisible: Boolean(rStudio && rStudio.width > 0 && rStudio.height > 0),
                        mpRect: rMp ? { x: Math.round(rMp.left), y: Math.round(rMp.top), w: Math.round(rMp.width), h: Math.round(rMp.height), bottom: Math.round(rMp.bottom) } : null,
                        pmRect: rPm ? { x: Math.round(rPm.left), y: Math.round(rPm.top), w: Math.round(rPm.width), h: Math.round(rPm.height), bottom: Math.round(rPm.bottom) } : null,
                        overlapTopbar,
                    };
                }"""
            )
            check("__DSH_BOOT__ 含 dsh-harness-studio", boot_check["hasPlugin"], f"注册模块: {boot_check['registeredModules']}")
            all_nav_ok = all(
                boot_check["navRects"].get(m, {}).get("visible") and boot_check["navRects"].get(m, {}).get("w", 0) >= 160
                for m in ("role-manager", "daily-session-hub", "system-control", "tiny-inbox")
            )
            check("左侧栏 4 模块入口 + 总控入口均可见且宽度正常", all_nav_ok and boot_check["studioVisible"], json.dumps(boot_check["navRects"], ensure_ascii=False))
            check(
                "顶栏 2 挂件（思维行囊 & 超级小熊）可见且无重叠",
                bool(boot_check["mpRect"] and boot_check["pmRect"] and not boot_check["overlapTopbar"]),
                f"mp={boot_check['mpRect']} pm={boot_check['pmRect']}",
            )
            topbar_bottom = max(boot_check["mpRect"]["bottom"], boot_check["pmRect"]["bottom"])
            shot(page, "01-dsh-main.png", "DSH主界面入口", report["screenshots"])

            # 辅助函数：检查 Shadow DOM 弹窗状态 + 拖拽 + 缩放测试
            def verify_shadow_modal(mod_id: str, host_selector: str, shell_selector: str, drag_handle_selector: str, expected_text_hints: list, shot_name: str, shot_label: str, extra_fn=None, wait_ms: int = 1400):
                btn = page.locator(f'[data-testid="sidebar-nav-item-{mod_id}"]')
                btn.click()
                page.wait_for_timeout(wait_ms)

                info = page.evaluate(
                    """([hostSel, shellSel, dragSel]) => {
                        const host = document.querySelector(hostSel);
                        if (!host || !host.shadowRoot) return { found: false };
                        const sr = host.shadowRoot;
                        const shell = sr.querySelector(shellSel) || sr.querySelector('[class*="shell"], .pop');
                        if (!shell) return { found: true, shellFound: false };
                        const r = shell.getBoundingClientRect();
                        const drag = sr.querySelector(dragSel);
                        const dr = drag ? drag.getBoundingClientRect() : null;
                        // 在标题栏内自动探测不在 button/input/a 上的安全空白拖拽点
                        let dragPoint = null;
                        if (drag && dr && dr.width > 20) {
                            const py = dr.top + dr.height * 0.5;
                            const candidates = [0.22, 0.3, 0.4, 0.5, 0.6, 0.15, 0.7];
                            for (const ratio of candidates) {
                                const px = dr.left + dr.width * ratio;
                                const hit = sr.elementFromPoint(px, py);
                                if (hit && !hit.closest('button, input, textarea, a, [role="tab"]')) {
                                    dragPoint = { x: Math.round(px), y: Math.round(py) };
                                    break;
                                }
                            }
                            if (!dragPoint) {
                                dragPoint = { x: Math.round(dr.left + dr.width * 0.5), y: Math.round(py) };
                            }
                        }
                        // 过滤 <style> 内容，只取真正可见的 UI 文本
                        const clone = shell.cloneNode(true);
                        clone.querySelectorAll('style, script').forEach((n) => n.remove());
                        const text = (clone.textContent || '').replace(/\\s+/g, ' ').trim();
                        return {
                            found: true,
                            shellFound: true,
                            rect: { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) },
                            dragRect: dr ? { x: Math.round(dr.left), y: Math.round(dr.top), w: Math.round(dr.width), h: Math.round(dr.height) } : null,
                            dragPoint,
                            textSample: text.slice(0, 400),
                            textLen: text.length,
                        };
                    }""",
                    [host_selector, shell_selector, drag_handle_selector],
                )
                rendered = bool(info.get("found") and info.get("shellFound") and info.get("rect", {}).get("w", 0) > 250 and info.get("rect", {}).get("h", 0) > 250)
                hint_hit = any(h in info.get("textSample", "") for h in expected_text_hints) if expected_text_hints else True
                check(
                    f"[{mod_id}] Shadow DOM 弹窗打开并加载真实数据",
                    rendered and hint_hit,
                    f"rect={info.get('rect')} textLen={info.get('textLen')} sample={info.get('textSample', '')[:90]}",
                )

                shot(page, shot_name, shot_label, report["screenshots"])

                # 拖动标题栏验证（点击标题栏内自动探测出的非按钮空白点）
                if info.get("dragPoint"):
                    sx = info["dragPoint"]["x"]
                    sy = info["dragPoint"]["y"]
                    before_x = info["rect"]["x"]
                    before_y = info["rect"]["y"]
                    page.mouse.move(sx, sy)
                    page.mouse.down()
                    page.mouse.move(sx + 70, sy + 28, steps=6)
                    page.mouse.up()
                    page.wait_for_timeout(220)
                    after_rect = page.evaluate(
                        """([hostSel, shellSel]) => {
                            const host = document.querySelector(hostSel);
                            const shell = host?.shadowRoot?.querySelector(shellSel);
                            if (!shell) return null;
                            const r = shell.getBoundingClientRect();
                            return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) };
                        }""",
                        [host_selector, shell_selector],
                    )
                    moved = bool(after_rect and (abs(after_rect["x"] - before_x) >= 15 or abs(after_rect["y"] - before_y) >= 10))
                    check(f"[{mod_id}] 弹窗标题栏拖拽有效", moved, f"before=({before_x},{before_y}) after={after_rect}")

                if extra_fn:
                    extra_fn(info)

                page.evaluate(f"() => window.__DSH_HARNESS_STUDIO__.getModule('{mod_id}')?.close?.()")
                page.wait_for_timeout(280)

            # 3.2 依次验证 4 大核心弹窗
            def verify_role_tabs(_info):
                # 切到「角色档案」Tab 验证花名册展示
                switched = page.evaluate(
                    """() => {
                        const sr = document.querySelector('#role-manager-popover-host')?.shadowRoot;
                        if (!sr) return false;
                        const btn = Array.from(sr.querySelectorAll('button')).find((b) => /角色档案/.test(b.textContent || ''));
                        if (btn) { btn.click(); return true; }
                        return false;
                    }"""
                )
                page.wait_for_timeout(500)
                check("[role-manager] 内部 Tab 切换（角色档案）", bool(switched))

            verify_shadow_modal(
                "role-manager",
                "#role-manager-popover-host",
                ".rm-shell",
                ".rm-hd, .h-hd",
                ["角色管理", "现役角色", "插件中控室", "角色档案"],
                "02-role-manager.png",
                "角色管理弹窗",
                extra_fn=verify_role_tabs,
            )

            def verify_dsh_extra(info):
                # 检查会话列表绝不泄露 <system-reminder> 或 Background subagent
                sample = info.get("textSample", "")
                clean = ("<system-reminder>" not in sample) and ("Background subagent" not in sample)
                check("[daily-session-hub] DSH 会话摘要已清洗系统注入文本", clean, sample[:120] if not clean else "无系统标签泄露")
                # 验证一键新建 DSH 会话草稿能力（不发送）
                draft_ok = page.evaluate(
                    """async () => {
                        const res = await window.__DSH_HARNESS_STUDIO__.startSession('【E2E测试草稿】验证任务管理接续桥接', { whenDraftExists: 'replace' });
                        return Boolean(res && res.ok !== false);
                    }"""
                )
                check("[daily-session-hub] startSession 桥接创建 DSH 会话草稿", draft_ok)

            verify_shadow_modal(
                "daily-session-hub",
                "#daily-session-hub-popover-host",
                ".sh-shell, .dsh-shell, .shell",
                ".sh-hd, .h-hd, header",
                ["任务管理", "对话任务", "今日启动", "周期洞察"],
                "03-daily-session-hub.png",
                "任务管理弹窗",
                extra_fn=verify_dsh_extra,
            )

            def verify_sc_extra(_info):
                # 点击健康分卡片检查内部切换
                ok = page.evaluate(
                    """() => {
                        const sr = document.querySelector('#system-control-popover-host')?.shadowRoot;
                        const txt = sr?.querySelector('.hc-shell, .sc-shell, .shell')?.textContent || '';
                        return /\\d+\\s*\\/\\s*100|健康分|上下文透视/.test(txt);
                    }"""
                )
                check("[system-control] 六层概览与健康分渲染正常", bool(ok))

            verify_shadow_modal(
                "system-control",
                "#system-control-popover-host",
                ".hc-shell, .sc-shell, .shell",
                "[data-hc-drag], .hc-topbar, .hc-hd, .h-hd, header",
                ["系统中控", "健康", "上下文透视", "迭代需求"],
                "04-system-control.png",
                "系统中控弹窗",
                extra_fn=verify_sc_extra,
                wait_ms=2200,
            )

            def verify_inbox_recordings(_info):
                rec_info = page.evaluate(
                    """async () => {
                        const sr = document.querySelector('#tiny-inbox-popover-host')?.shadowRoot;
                        if (!sr) return { found: false };
                        // 1) 优先检查左侧筛选栏是否已有录音过滤芯片
                        const filterBtns = Array.from(sr.querySelectorAll('.filters button'));
                        const recTab = filterBtns.find((b) => /录音/.test(b.textContent || ''));
                        if (recTab) {
                            recTab.click();
                            return { found: true, mode: 'filter_tab', label: (recTab.textContent || '').trim() };
                        }
                        // 2) 若本机复用旧版 daemon 未返回 recording kind，则通过右上角设置面板进入「录音」配置页，并验 recordings_status RPC 通路
                        const setBtn = sr.querySelector('button[data-do="more:open"], button[title*="设置"], button[aria-label*="设置"]');
                        if (setBtn) setBtn.click();
                        await new Promise((r) => setTimeout(r, 350));
                        const recNav = Array.from(sr.querySelectorAll('button')).find((b) => /录音/.test(b.textContent || '') || b.getAttribute('data-do') === 'more:recordings');
                        if (recNav) recNav.click();
                        const rpcRes = await window.__DSH_HARNESS_STUDIO__.moduleRpc('tiny-inbox', 'recordings_status', {});
                        return {
                            found: Boolean(recNav || rpcRes),
                            mode: recNav ? 'settings_recordings' : 'rpc_bridge',
                            label: recNav ? (recNav.textContent || '').trim() : '',
                            rpcHandled: rpcRes !== null && typeof rpcRes === 'object',
                        };
                    }"""
                )
                page.wait_for_timeout(700)
                if rec_info.get("found"):
                    shot(page, "05b-tiny-inbox-recordings.png", "团队通讯录音功能", report["screenshots"])
                check("[tiny-inbox] 录音记录入口与 RPC 桥接可用", bool(rec_info.get("found")), json.dumps(rec_info, ensure_ascii=False))

            verify_shadow_modal(
                "tiny-inbox",
                "#tiny-inbox-popover-host",
                ".pop",
                ".head, .side-head, .h-hd, header",
                ["团队通讯", "今天", "全部", "未读"],
                "05-tiny-inbox.png",
                "团队通讯弹窗",
                extra_fn=verify_inbox_recordings,
            )

            # 3.3 验证顶栏双挂件：思维行囊（位置不遮挡顶栏按钮）+ 悬浮 Pin 球拖拽
            page.locator("#hs-topbar-mind-pack-btn").click()
            page.wait_for_timeout(1100)
            mp_info = page.evaluate(
                """() => {
                    const host = document.querySelector('#mind-pack-host');
                    const sr = host?.shadowRoot;
                    if (!sr) return { found: false };
                    const shell = sr.querySelector('.mp-shell');
                    const r = shell ? shell.getBoundingClientRect() : null;
                    return {
                        found: true,
                        rect: r ? { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null,
                    };
                }"""
            )
            mp_y_ok = bool(mp_info.get("rect") and mp_info["rect"]["w"] > 180 and mp_info["rect"]["y"] >= topbar_bottom + 2)
            check(
                "[mind-pack] 顶栏打开思维行囊弹窗且不遮挡顶栏按钮",
                mp_y_ok,
                f"topbarBottom={topbar_bottom} rect={mp_info.get('rect')}",
            )
            shot(page, "06-mind-pack.png", "思维行囊弹窗", report["screenshots"])

            # 触发悬浮 Pin 球：点击图钉按钮后，再点击收起/小背包图标收成圆形 Pin 球，再实测拖拽
            pin_res = page.evaluate(
                """() => {
                    const sr = document.querySelector('#mind-pack-host')?.shadowRoot;
                    if (!sr) return { ok: false };
                    const pinBtn = Array.from(sr.querySelectorAll('button')).find((b) => /pin|悬浮|钉/i.test((b.title || '') + (b.getAttribute('aria-label') || '')));
                    if (pinBtn) pinBtn.click();
                    return { clickedPin: Boolean(pinBtn), title: pinBtn?.title || '' };
                }"""
            )
            page.wait_for_timeout(450)
            # 若仍未出现 .mp-pin-orb，再点一次头部收起/背包图标或 pin 按钮收成圆形球
            orb_rect = page.evaluate(
                """() => {
                    const sr = document.querySelector('#mind-pack-host')?.shadowRoot;
                    if (!sr) return null;
                    let orb = sr.querySelector('.mp-pin-orb');
                    if (!orb || orb.getBoundingClientRect().width === 0) {
                        const collapseBtn = sr.querySelector('[data-mp-collapse], .mp-pin-collapse, .mp-hd-ico, [title*="收成"], [title*="收起"], [title*="圆形"]');
                        if (collapseBtn) collapseBtn.click();
                    }
                    orb = sr.querySelector('.mp-pin-orb');
                    if (!orb) return null;
                    const r = orb.getBoundingClientRect();
                    return r.width > 0 ? { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null;
                }"""
            )
            if not orb_rect:
                # 兼容点击顶栏背包按钮收成圆形球
                page.locator("#hs-topbar-mind-pack-btn").click()
                page.wait_for_timeout(450)
                orb_rect = page.evaluate(
                    """() => {
                        const orb = document.querySelector('#mind-pack-host')?.shadowRoot?.querySelector('.mp-pin-orb');
                        if (!orb) return null;
                        const r = orb.getBoundingClientRect();
                        return r.width > 0 ? { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null;
                    }"""
                )

            orb_moved = False
            if orb_rect:
                page.mouse.move(orb_rect["x"] + orb_rect["w"] / 2, orb_rect["y"] + orb_rect["h"] / 2)
                page.mouse.down()
                page.mouse.move(orb_rect["x"] - 140, orb_rect["y"] + 120, steps=8)
                page.mouse.up()
                page.wait_for_timeout(450)
                after_orb = page.evaluate(
                    """() => {
                        const orb = document.querySelector('#mind-pack-host')?.shadowRoot?.querySelector('.mp-pin-orb');
                        if (!orb) return null;
                        const r = orb.getBoundingClientRect();
                        return { x: Math.round(r.left), y: Math.round(r.top) };
                    }"""
                )
                orb_moved = bool(after_orb and (abs(after_orb["y"] - orb_rect["y"]) >= 20 or abs(after_orb["x"] - orb_rect["x"]) >= 20))
                shot(page, "06b-mind-pack-pin.png", "行囊悬浮Pin球", report["screenshots"])
            check("[mind-pack] 悬浮 Pin 球显示与拖拽贴边有效", bool(orb_rect and orb_moved), f"pin={pin_res} orb={orb_rect} moved={orb_moved}")

            # 清理 Pin 状态并关闭思维行囊
            page.evaluate(
                """() => {
                    try { localStorage.removeItem('mp-pin-widget-v1'); } catch {}
                    const sr = document.querySelector('#mind-pack-host')?.shadowRoot;
                    const orb = sr?.querySelector('.mp-pin-orb');
                    if (orb) orb.remove();
                    window.__DSH_HARNESS_STUDIO__.getModule('mind-pack')?.close?.();
                }"""
            )
            page.wait_for_timeout(300)

            # 3.4 验证超级小熊弹窗（位置不遮挡顶栏按钮）
            page.locator("#hs-topbar-praise-me-btn").click()
            page.wait_for_timeout(1100)
            pm_info = page.evaluate(
                """() => {
                    const host = document.querySelector('#praise-me-host');
                    const sr = host?.shadowRoot;
                    if (!sr) return { found: false };
                    const shell = sr.querySelector('.pm-shell');
                    const r = shell ? shell.getBoundingClientRect() : null;
                    return {
                        found: true,
                        rect: r ? { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null,
                    };
                }"""
            )
            pm_y_ok = bool(pm_info.get("rect") and pm_info["rect"]["w"] > 180 and pm_info["rect"]["y"] >= topbar_bottom + 2)
            check(
                "[praise-me] 顶栏打开超级小熊弹窗且不遮挡顶栏按钮",
                pm_y_ok,
                f"topbarBottom={topbar_bottom} rect={pm_info.get('rect')}",
            )
            shot(page, "07-praise-me.png", "超级小熊弹窗", report["screenshots"])
            page.evaluate("() => window.__DSH_HARNESS_STUDIO__.getModule('praise-me')?.close?.()")
            page.wait_for_timeout(280)

            # 3.5 验证总控中心独立弹窗与 4 个 Tab
            page.evaluate("() => window.__harnessStudio.open('modules')")
            page.wait_for_timeout(850)
            studio_tabs = page.evaluate(
                """() => {
                    const sr = document.querySelector('#harness-studio-popover-host')?.shadowRoot;
                    if (!sr) return { found: false };
                    const tabs = Array.from(sr.querySelectorAll('[data-tab]')).map((el) => ({
                        id: el.getAttribute('data-tab'),
                        label: (el.textContent || '').trim(),
                    }));
                    return { found: true, tabs };
                }"""
            )
            check("[studio-settings] 总控中心弹窗与 4 个 Tab 渲染", bool(studio_tabs.get("found") and len(studio_tabs.get("tabs", [])) >= 4), json.dumps(studio_tabs, ensure_ascii=False))
            shot(page, "08-studio-modules.png", "总控模块选装页", report["screenshots"])

            page.evaluate("() => document.querySelector('#harness-studio-popover-host')?.shadowRoot?.querySelector('[data-tab=\"doctor\"]')?.click()")
            page.wait_for_timeout(500)
            doctor_ok = page.evaluate(
                """() => {
                    const txt = document.querySelector('#harness-studio-popover-host')?.shadowRoot?.textContent || '';
                    return /\\d+\\s*\\/\\s*100|适配|DeepSeek Harness|体检/.test(txt);
                }"""
            )
            check("[studio-settings] 体检与反馈 Tab 渲染真实体检数据", doctor_ok)
            shot(page, "09-studio-doctor.png", "总控体检反馈页", report["screenshots"])
            page.evaluate("() => window.__harnessStudio.close()")
            page.wait_for_timeout(350)

            # 3.6 验证 DSH 原生设置页嵌入「Harness Studio」菜单
            settings_trigger = page.evaluate(
                """() => {
                    const slot = document.querySelector('[data-slot="sidebar.settings"]');
                    const btn = slot?.querySelector('button');
                    if (btn) {
                        btn.click();
                        return { clicked: true, text: (btn.textContent || '').trim() };
                    }
                    return { clicked: false };
                }"""
            )
            page.wait_for_timeout(700)
            # 如果左下角是账号菜单弹窗，再点其中的「设置⌥⌘,」项
            page.evaluate(
                """() => {
                    const menuItems = Array.from(document.querySelectorAll('[role="menuitem"], [role="dialog"] button, button'));
                    const settingsItem = menuItems.find((el) => /^(设置|Settings)(\\s|⌥|⌘|Ctrl|$)/i.test((el.textContent || '').trim()));
                    if (settingsItem) settingsItem.click();
                }"""
            )
            page.wait_for_timeout(900)
            embedded_res = page.evaluate(
                """() => {
                    const items = Array.from(document.querySelectorAll('button, [role="tab"], [role="menuitem"], nav a, nav div'));
                    const hsItem = items.find((el) => /^Harness Studio$/i.test((el.textContent || '').trim()) && !el.closest('#dsh-hs-sidebar-group'));
                    if (hsItem) {
                        hsItem.click();
                        return { found: true, label: (hsItem.textContent || '').trim() };
                    }
                    return { found: false };
                }"""
            )
            page.wait_for_timeout(800)
            embedded_rendered = False
            if embedded_res.get("found"):
                embedded_rendered = bool(page.evaluate("() => Boolean(document.querySelector('#harness-studio-settings-pane-host'))"))
                shot(page, "08b-dsh-settings-embedded.png", "DSH设置嵌入页", report["screenshots"])
            check("[studio-settings] DSH 原生设置页嵌入 Harness Studio 菜单并渲染", bool(embedded_res.get("found") and embedded_rendered), f"trigger={settings_trigger} embedded={embedded_res} rendered={embedded_rendered}")

            # 退回主对话视图
            page.evaluate(
                """() => {
                    const closeBtn = document.querySelector('[role="dialog"] button[aria-label*="Close" i], [role="dialog"] button[aria-label*="关闭"]');
                    if (closeBtn) closeBtn.click();
                }"""
            )
            page.keyboard.press("Escape")
            page.wait_for_timeout(400)
            page.evaluate("() => window.__DSH_HARNESS_STUDIO__._getDshCtx?.()?.layout?.selectPanel?.('conversation')")
            page.wait_for_timeout(400)

            # 3.7 三大家族主题实时切换 + 弹窗联动（同屏展示 DSH 主界面 + 角色管理弹窗）
            page.evaluate("() => window.__DSH_HARNESS_STUDIO__.getModule('role-manager')?.open?.()")
            page.wait_for_timeout(900)

            theme_cases = [
                ("suite-paper", {"family": "suite", "variant": "her", "appearance": "light"}, "10-theme-suite-paper.png", "主题套件素白"),
                ("suite-spring", {"family": "suite", "variant": "spring", "appearance": "light"}, "11-theme-suite-spring.png", "主题套件春带彩"),
                ("suite-night", {"family": "suite", "variant": "night", "appearance": "dark"}, "12-theme-suite-night.png", "主题套件暗夜"),
                ("archive", {"family": "archive", "variant": "default", "appearance": "light"}, "13-theme-archive.png", "主题档案风格"),
                ("mochi", {"family": "mochi", "variant": "peach", "appearance": "light"}, "14-theme-mochi.png", "主题麻薯风格"),
            ]
            for label, patch, fname, shot_lbl in theme_cases:
                applied = page.evaluate(
                    """async (patch) => {
                        const res = await window.__DSH_HARNESS_STUDIO__.studioRpc('themeUpdate', patch);
                        if (window.HarnessThemeBus) {
                            if (res?.theme && typeof window.HarnessThemeBus.ingestState === 'function') {
                                window.HarnessThemeBus.ingestState(res.theme, { reason: 'e2e', force: true });
                            } else if (typeof window.HarnessThemeBus.setGlobal === 'function') {
                                window.HarnessThemeBus.setGlobal(patch, { persist: false });
                            }
                        }
                        return { rpcOk: Boolean(res && res.ok) };
                    }""",
                    patch,
                )
                page.wait_for_timeout(450)
                dom_state = page.evaluate(
                    """() => ({
                        bodyFamily: document.body.getAttribute('data-theme-family'),
                        bodyVariant: document.body.getAttribute('data-theme-variant'),
                        bodyMode: document.body.getAttribute('data-theme-mode'),
                        hsActive: document.body.getAttribute('data-hs-theme'),
                        modalFamily: document.querySelector('#role-manager-popover-host')?.shadowRoot?.querySelector('.rm-shell')?.getAttribute('data-theme-family') || null,
                        modalMode: document.querySelector('#role-manager-popover-host')?.shadowRoot?.querySelector('.rm-shell')?.getAttribute('data-theme-mode') || null,
                    })"""
                )
                ok = (
                    applied["rpcOk"]
                    and dom_state["hsActive"] == "1"
                    and dom_state["bodyFamily"] == patch["family"]
                    and dom_state["modalFamily"] == patch["family"]
                )
                check(f"[theme:{label}] DSH 主界面与弹窗实时联动换肤", ok, json.dumps(dom_state, ensure_ascii=False))
                shot(page, fname, shot_lbl, report["screenshots"])

            # 3.8 控制台零报错与网络零失败汇总
            check("浏览器控制台零 console.error", len(report["consoleErrors"]) == 0, "; ".join(report["consoleErrors"][:3]))
            check("浏览器页面零未捕获异常 (pageerror)", len(report["pageErrors"]) == 0, "; ".join(report["pageErrors"][:3]))
            check("插件静态资源与 RPC 零 4xx/5xx 请求失败", len(report["failedRequests"]) == 0, "; ".join(report["failedRequests"][:5]))

            browser.close()
    finally:
        if dsh_proc is not None and dsh_proc.poll() is None:
            try:
                os.killpg(os.getpgid(dsh_proc.pid), signal.SIGTERM)
                dsh_proc.wait(timeout=5)
            except Exception:
                try:
                    os.killpg(os.getpgid(dsh_proc.pid), signal.SIGKILL)
                except Exception:
                    pass
        if log_path.exists():
            try:
                log_path.unlink()
            except Exception:
                pass
        if PROFILE_DIR.exists():
            shutil.rmtree(PROFILE_DIR, ignore_errors=True)
        restore_file(CONFIG_FILE, cfg_bak)
        restore_file(THEME_FILE, theme_bak)

    print("\n=== E2E REPORT SUMMARY ===", flush=True)
    passed = sum(1 for c in report["checks"] if c["ok"])
    total = len(report["checks"])
    print(f"通过: {passed}/{total} | 截图: {len(report['screenshots'])} 张", flush=True)
    return report


if __name__ == "__main__":
    res = run()
    sys.exit(0 if res["ok"] else 1)
