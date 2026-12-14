# Harness 主题外观 · 统一主题框架 for Antigravity

基于 Harness Studio 公共设计基座（`shared/design/`）与 Theme Pack 注册表（`shared/themes/`）打造的 Antigravity 桌面端统一主题引擎。

## 核心特性

- **一期三大家族，全局联动**：
  - **套件系列 (`suite`)**：素白 (`her`) / 春带彩 (`spring`) / 暗夜 (`night`) / 自动 (`auto`)。
  - **档案系列 (`archive`)**：收编原 Harness OS 工业档案风（浅色 / 深色 / 自动 + 自定义强调色 + 四角定位标 + 季节特效 + Pulse 桥接）。
  - **麻薯系列 (`mochi`)**：收编原 Tiny Mochi（晴空云朵 / 白桃奶冻 / 黑白芝麻 / 液态糖果 × 浅/深/自动 + 三档毛玻璃 + 自定义强调色 + 主页小麻薯伴侣 + 季节特效 + Pulse 桥接）。
- **二期预留**：`shared/themes/_special/` 已预留糖果 (`candy-block`) 与小票 (`receipt`) 等特殊高审美全局主题扩展接口。
- **全局联动 + 单模块覆盖**：
  - 在「Antigravity 设置 → Harness Studio → 外观与侧栏」或运行 `harness-studio theme set` 切换全局主题时，Antigravity 主界面、全部 6 个业务模块与独立网页端同步切换并清空单模块临时覆盖。
  - 在任意业务模块内可通过纯 DOM 下拉菜单单独修改该模块皮肤，并随时切回「跟随全局」。
- **零残留引擎互斥**：三套宿主引擎共享统一生命周期，切换家族时彻底卸载前一套的样式、画布、监听与数据属性。

## 公共设计基座真源

公共设计令牌与基础组件样式统一维护在仓库根目录 `shared/design/`，不再在各模块内重复拷贝。
