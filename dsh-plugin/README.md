<h1 align="center">dsh-harness-studio</h1>

<p align="center">将 Harness Studio 全部 7 大角色工程化模块与统一主题三大家族 1:1 复刻到 DeepSeek Harness（官方 bundle 插件）。</p>

<p align="center">
  <b>4 大侧栏弹窗</b> · <b>2 大顶栏挂件</b> · <b>3 大家族换肤</b> · <b>7+1 角色技能</b>
</p>

## 能力面

### 模块与界面

| 模块 | 挂载位 | 显性唤醒词 | 核心能力 |
| --- | --- | --- | --- |
| **角色管理** (`role-manager`) | 左侧栏弹窗 | `@@角色管理` | 角色花名册分组、详情编辑、4 步向导新建角色、头像生成、记忆健康体检与一键唤起对话 |
| **任务管理** (`daily-session-hub`) | 左侧栏弹窗 | `@@任务管理` | 06:00 切日聚拢 DSH 今日与昨日遗留会话、周期洞察、一键打开或开新会话接续上下文 |
| **系统中控** (`system-control`) | 左侧栏弹窗 | `@@系统中控` | 工作区六层概览、12 项健康体检、Context X-Ray 上下文透视、迭代看板与后台脚本管理 |
| **团队通讯** (`tiny-inbox`) | 左侧栏弹窗 | `@@团队通讯` / `@@收件箱` | 本机/飞书/邮箱多源收件箱、录音记录、助手值守草稿、回复归档、一键转待办与复制日报 |
| **思维行囊** (`mind-pack`) | 顶栏挂件 + 悬浮 Pin 球 | `@@思维行囊` | 随身背包快捷记灵感、可拖拽贴边 Pin 球、Codex 跨端同步与一键填入 DSH 新会话草稿 |
| **超级小熊** (`praise-me`) | 顶栏挂件 | `@@超级小熊` / `@@我厉害吧` | 每日战绩夸夸时间线、手动记一笔与一键收割 DSH 会话战绩 |
| **主题外观** (`harness-theme`) | 全局换肤 + 弹窗联动 | — | 套件（素白/春带彩/暗夜/自动）、档案（Harness OS）、麻薯（Tiny Mochi）三大家族全局实时换肤与单模块覆写 |
| **总控中心** (`harness-studio`) | DSH 设置页 + 独立弹窗 | `@@harness-studio` | 模块卡片按需选装热启停、外观切换、工作区初始化、Environment Doctor 体检与脱敏反馈导出 |

### Skills

| Skill | 作用 |
| --- | --- |
| `harness-studio` | 总控路由、模块编排与环境体检指引 |
| `role-manager` | `@@角色管理` 角色花名册维护、新建与记忆体检 |
| `daily-session-hub` | `@@任务管理` 今日与昨日会话聚拢、交接与接续 |
| `system-control` | `@@系统中控` 工作区六层架构体检与 Context X-Ray 分析 |
| `tiny-inbox` | `@@团队通讯` 多源消息处理、草稿代回与录音记录整理 |
| `mind-pack` | `@@思维行囊` 随时记录灵感便签、复盘与归档 |
| `praise-me` | `@@超级小熊` 会话战绩收割与每日正向反馈时间线 |
| `harness-theme` | 三大家族主题配置与单模块皮肤覆写 |

### Host 同源路由

| 路由 | 说明 |
| --- | --- |
| `POST /plugins/dsh-harness-studio/rpc` | 总控中心 RPC（配置、模块热启停、工作区初始化、DSH 体检、更新与主题读写） |
| `POST /plugins/dsh-harness-studio/module/:moduleId/rpc` | 统一代理 6 个业务模块的本地后端与 DSH 会话融合能力（凭据仅留存 Host 侧） |
| `GET /plugins/dsh-harness-studio/assets/*` | 只读静态资源服务（`shared/` 与各模块 `plugin/ui/`、`plugin/assets/`，带路径穿越防护） |

## 安装

### 方式一：GitHub 一行直装（免 clone，最推荐）

桌面端先完全退出 DeepSeek Harness，然后运行：

```bash
dsh plugin --profile desktop add "github:TinyNian/harness-studio#dsh"
```

想先在网页版预览、不动桌面端配置，把 `--profile desktop` 换成 `--profile web`：

```bash
dsh plugin --profile web add "github:TinyNian/harness-studio#dsh"
```

> macOS 桌面端内置命令行在 `/Applications/DeepSeek Harness.app/Contents/Resources/runtime/cli/bin/dsh`。

### 方式二：克隆源码后用脚本安装（适合本地开发联调）

```bash
git clone -b dsh https://github.com/TinyNian/harness-studio.git
cd harness-studio/dsh-plugin

# 先预演检查环境与旧插件共存状态（不修改本机文件）
./install-dsh.sh --profile web --dry-run

# 安装到 web profile 或 desktop profile
./install-dsh.sh --profile web
./install-dsh.sh --profile desktop
```

> 装完 bundle 插件后请重启对应 DSH 实例（bundle 层栈在启动时合成）。

### 状态检查与卸载

```bash
# 查看安装状态与冲突检查
./install-dsh.sh --profile web --status

# 干净卸载
./install-dsh.sh --profile web --uninstall
# 或直接使用 dsh CLI：
dsh plugin --profile web remove dsh-harness-studio
```

## 验证与开发

```bash
# 静态契约 + 语法 + 模块完整度 + 自动化单元测试门禁
node scripts/verify.mjs

# 含隔离 profile 实机启动与 Playwright 端到端视觉验收
node scripts/verify.mjs --e2e
```

## 依赖与已知边界

- **运行环境**：DeepSeek Harness `0.3.0-rc.2`、Node.js `>= 22`、Python `>= 3.10`（驱动 6 个模块的本地 SQLite/HTTP 引擎）。
- **配置互通**：共享 `~/.harness-studio/config.json` 与 `~/.harness-studio/theme.json`，与原版 Antigravity 套件无缝共存，不会破坏仓库原有 `plugin/` 目录。
- **凭据隔离**：各模块本地 API token、飞书/邮箱凭据仅由 Host 进程在本地读取与消费，绝不下发浏览器端。
- **旧插件共存**：若 `desktop` profile 已安装独立版 `dsh-harness-os`，主题引擎会自动检测并避免冲突；若已装独立版 `dsh-session-hub`，安装脚本会提示可选卸载以防侧栏入口重复。
- **后端按需启停**：在总控中心关闭的模块不会拉起对应 Python 后台进程；DSH 退出或插件卸载时统一优雅清理子进程。

## 插件管理

已装插件用 plugin-registry 的**薄控制台**管理（浏览器面板）：管理 profile 插件安装态（bundle 层栈 + insert 行 + 启停），无需手改配置。安装：

```bash
dsh plugin --profile web add <plugin-registry>/packages/plugin/console
```

## License

MIT
