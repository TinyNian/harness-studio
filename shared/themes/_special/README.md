# 二期高审美特型全局主题扩展规范（`_special/`）

本目录为二期特型全局主题预留，当前规划包含：
- `candy-block`（糖果 / 糖块风，参考 `feat/dsh-custom-themes` 分支 commit `18deafe` 中的 `candy`，命名与麻薯子配色 `mochi:candy` 液态玻璃糖隔离）
- `receipt`（小票风，参考 commit `18deafe` 中的 `receipt`）

## 1. 目录组织约定

每个特型主题在 `shared/themes/_special/<theme-id>/` 下提供：
- `pack.json`：声明 `phase: 2`、`layoutOverrides` 与 `structuralRenderer: "<theme-id>"`。
- `tokens.css`：基础颜色、字体、圆角、边框与布局参数覆盖，确保未实现特型视图的模块也能通过纯 Token 降级保持风格统一。
- `host.css`（可选）：Antigravity 宿主工作台覆盖样式。
- `renderer.js`（可选）：调用 `window.HarnessThemes.registerSpecialRenderer('<theme-id>', { mount(ctx), sync(data), destroy() })` 接管模块内部结构排版。

## 2. 结构重排与「功能不减」硬约束

特型渲染器可以调整卡片排布、导航样式、信息密度和动效，但必须遵守：
1. **数据与 RPC 零重复**：所有读写操作直接复用模块传入的 `ctx.api` / `ctx.rpc`，不自建后端请求。
2. **核心功能区域零删减**：所有标记为 `data-hs-region` 的功能区以及全部业务动作入口必须完整保留、可点击、可键盘操作。
3. **公共位置参数复用**：外层浮窗位置、缩放、视口夹紧统一走 `window.HarnessLayout`，主题只需通过 `pack.json` 的 `layoutOverrides` 覆盖边距和比例。
4. **零原生 `<select>`**：所有下拉选择一律使用 `window.HarnessUI` / `.h-dd`。
