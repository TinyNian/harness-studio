---
name: harness-theme
description: Harness Studio 统一主题外观控制（三大家族：套件 素白/春带彩/暗夜/自动、档案 Harness OS、麻薯 Tiny Mochi 四色毛玻璃），支持 DSH 宿主界面与全部模块弹窗实时联动、自定义强调色与单模块独立覆写。当用户要求切换主题、更换配色、开关毛玻璃或调整界面外观时使用。
---

# 统一主题外观（Harness Theme）

管理 DeepSeek Harness 主界面与 Harness Studio 全部弹窗的统一皮肤状态，持久化文件为 `~/.harness-studio/theme.json`。

## 支持的三大家族

- **套件家族（`suite`）**：`paper`（素白磨砂）、`spring`（春带彩）、`night`（暗夜）、`auto`（跟随宿主明暗）
- **档案家族（`archive`）**：Harness OS 技术档案风（暖白 / 暗色自适应）
- **麻薯家族（`mochi`）**：Tiny Mochi 四色毛玻璃（`peach` / `matcha` / `taro` / `milk` 等）

## 常用操作

- 引导用户在 DSH 设置页「Harness Studio → 外观主题」或任意模块弹窗右上角主题菜单实时切换。
- 如本机同时装有独立版 `dsh-harness-os`，插件会自动识别并启用软避让，避免皮肤样式冲突。
