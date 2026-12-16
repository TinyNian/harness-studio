---
name: daily-session-hub
description: 操作「任务管理」（DSH 会话聚拢、昨日遗留接续、周期洞察与便签行囊）：查看今日动过的 DSH 会话、梳理未完遗留、存取便签或把今日推进整理成日结。触发场景：@@任务管理、查看今日会话、梳理遗留、接续上下文、做日结沉淀。
---

# 任务管理（Daily Session Hub）

在 DeepSeek Harness 中通过左侧栏「任务管理」弹窗、`@@任务管理` 唤醒词或本机命令 `session-hub`，聚拢每日 DSH 会话、遗留待办与便签。

## 唤醒与数据路径

- **唤醒词**：`@@任务管理`、`@@daily-session-hub`
- **逻辑切日口径**：默认每日 06:00 切日，自动聚拢今日活跃 DSH 会话与昨日未完遗留
- **本地服务**：`~/.session-hub/api.json`（端口默认 `18766`，禁止输出 token）

## 常用命令

```bash
# 存一条便签
session-hub note-add "内容" --tag "灵感" --pin

# 查看今日或全部活跃便签
session-hub note-list --today
session-hub note-list --status active

# 归档已沉淀的便签
session-hub note-archive <note_id>

# 同步工作区待接续遗留项
session-hub sync-carryovers

# 查看服务状态
session-hub status
```

## 边界与约定

- 便签内容属于用户临时想法，日结沉淀时按「方法论/规则候选」「项目行动项」「可归档灵感」三类整理给用户确认，确认后再归档对应便签。
- 不在后台静默覆盖用户已手动命名的 DSH 会话标题。
