---
name: harness-studio
description: Harness Studio（DeepSeek Harness 版）套件总控、本地 DSH 环境与适配度体检、7 大模块卡片热启停管理、初始化工作区角色基座，以及导出脱敏诊断包。当用户要求「环境体检」「检查插件适配度」「开启/关闭某个 Harness 模块」「初始化角色工作区」「打开 Harness Studio 引导中心」「导出诊断信息报 bug」时使用。
---

# Harness Studio 套件总控与引导安装技能（DSH 版）

## 核心职责

帮助用户在 DeepSeek Harness（DSH）中管理与定制 Harness Studio 全套工作台：

1. **DSH 环境与适配度体检**：检测 OS、Node.js（>=20）、Python（>=3.10）、DSH 运行时通道（`webServer`、`sessionPersistence`、`sessionQuery`）、工作区结构、6 个本地模块引擎端口与已有独立 DSH 插件（如 `dsh-session-hub`、`dsh-harness-os`）共存情况，输出 0–100 适配度评分与逐项修复建议。
2. **模块热启停管理**：按需开启或关闭 7 大模块（`role-manager`、`daily-session-hub`、`system-control`、`tiny-inbox`、`mind-pack`、`praise-me`、`harness-theme`），配置统一持久化在 `~/.harness-studio/config.json`，与桌面/网页端实时同步。
3. **工作区基座初始化**：一键生成 `06_Agents/` 角色目录骨架与示例角色，让 `@@角色名` 协议在 DSH 对话中开箱即用。
4. **脱敏诊断与反馈导出**：生成不含本地私密路径与凭据的诊断 Markdown，支持直接反馈问题。

## DSH 入口与本地配置

- **界面入口**：DSH 左侧栏「Harness Studio」或设置页中的「Harness Studio」菜单（含模块选装、外观主题、工作区、体检与反馈 4 个页签）。
- **配置文件**：`~/.harness-studio/config.json`（模块开关、工作区路径、用户与助手称呼）与 `~/.harness-studio/theme.json`（三大家族统一主题）。
- **CLI 命令**（如已安装 `harness-studio` CLI）：
  - `harness-studio status`：查看配置与模块运行状态
  - `harness-studio enable <module>` / `harness-studio disable <module>`：启停模块
  - `harness-studio init-workspace --dir <path>`：初始化角色工作区

## 行为准则

- 不硬编码任何固定绝对路径或特定人名，始终读取 `~/.harness-studio/config.json`。
- 检测到独立旧插件（如 `dsh-session-hub`、`dsh-harness-os`）时，先如实告知共存情况并由用户决定是否移除，绝不擅自改动用户 DSH profile。
- 读取任何模块 `api.json` 时绝不打印或泄露其中的 token。
