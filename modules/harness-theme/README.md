# Harness 主题外观 · for Antigravity

基于 Harness UI 官方视觉规范（`06_Agents/_机制/插件视觉规范/`）打造的 Antigravity 桌面端主题皮肤插件。

## 核心特性

- **三套官方皮肤 + 自动跟随（4 态）**：
  - **素白 (`her`)**：清爽简洁，近白冷灰底，墨色强调，彩色仅留给状态。
  - **春带彩 (`spring`)**：紫、黄、翡翠淡翠绿三色朦胧底光，淡雅紫高亮、流光边线、四层精修聊天气泡。
  - **暗夜 (`night`)**：深炭纸面、浅银墨色、提亮状态色。
  - **自动 (`auto`)**：跟随 Antigravity 宿主明暗自动解析为 `her` 或 `night`。
- **全插件实时联动**：统一读写 `localStorage['harness_ui_palette_v1']` 并双向同步 `harness:palette-change` 自定义事件，切换主界面皮肤时，全部 Harness 浮窗插件同步变色。
- **双入口快捷切换**：支持在 Antigravity「设置 → 外观」底部控制分节或侧栏底部快捷胶囊一键切换。
- **互斥清场**：启用时自动清理 `tiny-mochi` 等互斥皮肤的 DOM 注入，互不打架。

## 同步官方规范

```bash
python3 "${HARNESS_WORKSPACE_DIR}/06_Agents/_机制/插件视觉规范/sync.py" ${HARNESS_STUDIO_ROOT}/modules/harness-theme/plugin/design
```
