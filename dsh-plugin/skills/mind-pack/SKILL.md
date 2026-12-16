---
name: mind-pack
description: 操作随身「思维行囊」（顶栏挂件 + 悬浮 Pin 球，跨端共享同步）：随手记灵感、读取今日或全部活跃便签、把便签一键转成 DSH 新会话草稿、处理完成后自动归档。触发场景：@@思维行囊、@@mind-pack、记一条灵感、看看行囊里存了什么。
---

# 思维行囊（Mind Pack）

在 DeepSeek Harness 顶栏以轻量圆形背包入口常驻（支持拖出悬浮 Pin 球），通过本机引擎 `~/.mind-pack/`（默认端口 `18770`）实现跨端便签实时同步。

## 唤醒词

`@@思维行囊`、`@@mind-pack`

## 常用命令

```bash
# 存一条灵感（支持 --tag / --pin / --client）
mind-pack add "内容" --tag "灵感" --client dsh

# 查看活跃便签（支持 --today / --tag / --q / --json）
mind-pack list --status active

# 处理完立即归档（防止堆积）
mind-pack archive <note_id>

# 误归档时恢复
mind-pack restore <note_id>

# 查看服务状态
mind-pack status
```

## 行为约定

- 从思维行囊拉取灵感并完成处理或日结沉淀后，主动归档已处理条目（标注 `pinned=1` 的常用模板默认保留，不擅自归档）。
