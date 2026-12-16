---
name: system-control
description: 系统中控（Harness 系统治理与健康体检）：读取工作区六层结构、12 项系统健康评分、迭代看板、后台脚本状态与上下文透视（Context X-Ray）。当用户唤醒 @@系统中控 / @@system-control / @@系统主管 或询问系统健康度、上下文占用与脚本状态时使用。
---

# 系统中控（System Control）

在 DeepSeek Harness 中通过左侧栏「系统中控」弹窗或 `@@系统中控` 唤醒词，执行工作区健康治理与上下文透视。

## 唤醒与数据路径

- **唤醒词**：`@@系统中控`、`@@system-control`、`@@系统主管`
- **工作区来源**：`~/.harness-studio/config.json` 的 `workspaceDir`
- **本地引擎**：`~/.system-control/api.json`（默认端口 `18769`，禁止输出 token）

## 常用操作

1. 读取 `~/.system-control/api.json` 中的端口与凭据（仅本地调用，不打印），调用 `/api/health`、`/api/snapshot`、`/api/xray/sessions` 获取实时健康分与上下文占用，禁止凭记忆报数。
2. 如需排查上下文膨胀，引导用户打开弹窗内「Context X-Ray」或同源透视看板 `/plugins/dsh-harness-studio/xray`。
3. 如需调整工作区路径或开启模块，引导用户在 DSH 设置页的「Harness Studio」面板完成配置。
