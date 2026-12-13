---
name: mind-pack
description: 操作独立「思维行囊」（Antigravity 与 Codex 共享同步）：存灵感、读今日或全部活跃便签、处理完成后自动归档。
---

# 思维行囊（Mind Pack）

通过本机命令 `mind-pack` 读写与 Antigravity / Codex 实时同步的思维行囊。

## 常用命令

```bash
# 存一条灵感（支持 --tag / --pin / --client codex|antigravity）
mind-pack add "内容" --tag "灵感" --client codex

# 查看活跃便签（支持 --today / --tag / --q / --json）
mind-pack list --status active

# 处理完立即归档（防止堆积）
mind-pack archive <note_id>

# 误归档时恢复
mind-pack restore <note_id>

# 查看同步与服务状态
mind-pack status
```

## 行为约定

- 从行囊拉取灵感并完成处理或日结沉淀后，主动调用 `mind-pack archive <note_id>` 归档已处理条目（标注 `pinned=1` 的常用模板默认保留，不擅自归档）。
