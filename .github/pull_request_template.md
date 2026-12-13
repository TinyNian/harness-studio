## 变更说明
<!-- 简要说明这个 PR 解决了什么问题或新增了什么能力 -->

## 涉及模块
- [ ] 引导中心 / 统一调度器 (`plugin/`)
- [ ] 角色管理 (`modules/role-manager`)
- [ ] 任务管理 (`modules/daily-session-hub`)
- [ ] 系统中控 (`modules/system-control`)
- [ ] 团队通讯 (`modules/tiny-inbox`)
- [ ] 思维行囊 (`modules/mind-pack`)
- [ ] 超级小熊 (`modules/praise-me`)
- [ ] 主题外观 (`modules/harness-theme`)
- [ ] 文档 / 安装脚本

## 自检清单
- [ ] 无硬编码个人路径、隐私信息或密钥
- [ ] `node --check plugin/sidecars/daemon/main.mjs` 与 `node --check plugin/src/client.js` 通过
- [ ] 已在隔离目录通过 `HARNESS_STUDIO_HOME=/tmp/hs-test node tools/cli.mjs doctor` 验证
