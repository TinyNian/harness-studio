---
name: system-control
description: 系统中控（Harness 系统治理与健康体检）：读取工作区六层结构、12 项系统健康评分、迭代看板、后台脚本状态与上下文透视（Context X-Ray）。当用户唤醒 @@系统中控 / @@system-control 或询问系统健康度、上下文占用与脚本状态时使用。
---

# 系统中控（System Control）

- **唤醒词**：`@@系统中控`、`@@system-control`、`@@系统主管`
- **人格入口**：`${HARNESS_STUDIO_ROOT}/modules/system-control/PERSONA.md`
- **本地引擎端口**：`18769`（数据目录 `~/.system-control/`，工作区路径由 `~/.harness-studio/config.json` 提供）

## 常用操作

1. 读取 `~/.system-control/api.json` 获取本地端口与 token，调用 `/api/health`、`/api/overview`、`/api/xray` 获取实时健康分与上下文占用，禁止凭记忆报数。
2. 如需修改工作区路径或开启模块，引导用户通过 `harness-studio` 引导中心或 `harness-studio enable system-control` 完成。
