# system-control（系统中控）

本机运行的 Harness 综合中控台插件（端口 `18769`，数据目录 `~/.system-control/`）。

## 目录结构

- `core/`：零依赖 Python 本地常驻后台与解析引擎
  - `server.py` / `system_control.py`：本地 HTTP API 与 CLI 入口
  - `board_store.py`：双轨看板与飞书多维表同步
  - `inspector.py` / `health.py`：六层模块拆解与 12 项健康度体检
  - `scripts_mgr.py`：后台定时任务与服务安全管理
  - `context_xray.py`：上下文透视引擎（9 类标准注入来源 Tag、注意力偏移、规则章节在线编辑与复盘沉淀）
  - `test_loop.py`：测试观察池（`~/.system-control/lab/test_loop.db` 与 `digest.md`）
- `plugin/`：Antigravity 左侧栏插件壳、Sidecar 与独立宽屏页面（`plugin/ui/xray.html`）

## 本地运行与鉴权

- 端口与 Token：`~/.system-control/api.json`
- 独立网页版：`http://127.0.0.1:18769/?token=<token>`
- 上下文透视大窗口：`http://127.0.0.1:18769/xray?token=<token>`
