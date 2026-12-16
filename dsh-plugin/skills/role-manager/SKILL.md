---
name: role-manager
description: 管理本机 Harness 中的全部角色（支持 @@角色名 调度），内置通用角色生成器 v2（4 步访谈、双形态装配、记忆限容与意见本进化规则）。触发场景：查看全部角色、检查角色健康状态、新建或改造角色、把 GitHub 仓库封装为轻外壳角色、给角色意见本记反馈、唤醒 @@角色管理。
---

# 角色管理（Role Manager）

在 DeepSeek Harness 中通过左侧栏「角色管理」弹窗、`@@角色管理` 唤醒词或本机命令 `role-manager`，统一查看、编辑、归档与新建 Harness 角色。

## 唤醒与数据路径

- **唤醒词**：`@@角色管理`、`@@role-manager`，以及工作区 `06_Agents/` 下任意现役角色的 `@@角色名`
- **工作区定位**：先读取 `~/.harness-studio/config.json` 中的 `workspaceDir`，再访问 `<workspaceDir>/06_Agents/`
- **本地服务**：`~/.role-manager/api.json`（端口默认 `18767`，禁止输出 token）

## 常用命令

```bash
# 查看当前所有现役角色及健康提醒
role-manager list

# 查看单个角色详情（JSON）
role-manager inspect <角色名>

# 向指定角色的意见本 WISH.md 追加一条反馈（严重错误加 --severe）
role-manager wish <角色名> "反馈内容"

# 查看服务状态 / 头像同步与生成
role-manager status
role-manager avatar status
role-manager avatar sync
role-manager avatar gen <角色名> [--prompt "微调描述"] [--force]
```

## 内置角色生成器 v2 核心规范

新建角色时严格遵守 4 步：

1. **聊清需求与形态**：确认「原生自包含角色」或「外部 GitHub 仓库轻外壳」（轻外壳平铺 `identity.md`、`repo-plug.json`、`harness-coupling.md`、`user-profile.md`，不套 `slots/`）。
2. **挖灵魂、采真实示例、划常量与变量**：收集 2–3 段本人真实写过或改定的示例；在 `identity.md` 明确不可自改的常量与经主人确认后可演化的变量。
3. **报装配单确认再建文件**：原生默认建 `identity.md`、`SOUL.md`、`user-profile.md`、`version.json`，按需开启 `MEMORY.md`（限 15 KB 覆盖更新）、`WISH.md`、`slots/`、`runtime/`、`eval/`。
4. **登记与空白新窗验货**：建完自动登记到角色总表，在无历史记录的 DSH 新会话中用 1 道典型题 + 1 道越界题验证通过。
