# tain-work

AI 辅助软件开发 agent 治理框架 — 结构化的角色、技能和工作流，在 Claude Code 和 Cursor 中编排多 agent 协作。

## 概述

tain-work 是一个**元框架**，位于你的代码库之上，管理 AI agent 如何与人类开发者协作。它定义了五个基于角色的 agent，每个拥有专门技能，并强制执行带门禁的五个阶段功能开发工作流。会话启动 hook 在每个会话开始时自动注入项目上下文（角色、工作区状态、知识、记忆、近期提交）。

## 架构

```
project-root/
├── agents/              # 5 个角色 agent，各含 agent.md + skills/
│   ├── product-manager/ # PRD、验收清单、原型
│   ├── tech-lead/       # 技术规格、实现计划、编码
│   ├── reviewer/        # 独立代码审查（上下文隔离）
│   ├── qa-engineer/     # 测试计划、测试报告、缺陷跟踪
│   └── knowledge-manager/ # 知识库维护、记忆提炼
├── workflows/           # 五阶段功能开发状态机
├── knowledge/           # 分层知识库
│   ├── stable/          # 架构、编码规范、设计系统
│   ├── dynamic/         # 业务规则、技术决策
│   └── temporary/       # 当前上下文（临时）
├── memory/              # 跨会话持久记忆
│   ├── sessions/        # L0 — 原始会话日志
│   └── facts/           # L1 — 提炼后的事实
├── workspace/           # 按主题的工作区，含 workflow-state.json
├── scripts/             # 会话启动 hook（Node.js）
├── docs/                # 设计规格和实现计划
├── repos/               # 子服务仓库（跨服务项目）
│   └── .gitkeep
├── skills/              # 跨 agent 共享技能
│   └── .gitkeep
├── AGENTS.md            # Agent 治理框架索引
├── CLAUDE.md            # 会话启动协议（引用 AGENTS.md）
├── members.json         # 团队成员 → 角色映射
└── .claude/settings.json # Claude Code hook 配置
```

## Agents 与 Skills

| Agent | 角色 | Skills |
|-------|------|--------|
| 产品经理 | 需求、PRD、验收 | `write-prd`、`generate-checklist`、`draw-prototype`、`write-acceptance-report` |
| 技术负责人 | 规格、计划、实现 | `write-spec`、`write-plan`、`write-code` |
| 审查者 | 独立审查 | `write-review-report` |
| 测试工程师 | 测试、缺陷 | `write-test-plan`、`write-test-report` |
| 知识管理员 | 知识库维护 | `update-knowledge` |

## 工作流

功能开发遵循**五阶段门禁状态机**：

```
design → review → implementation → acceptance → summary
```

| 阶段 | 参与者 | 必需产物 | 门禁 |
|-------|-------------|-------------------|------|
| **design** | 产品、技术、测试 | PRD、acceptance-checklist、SPEC、PLAN、test-plan | 所有产物审查通过 |
| **review** | 审查者 | review-report | 无未解决的 P0 问题 |
| **implementation** | 技术负责人 | implementation-report | Code review 通过、无严重漏洞 |
| **acceptance** | 测试、产品 | test-report、acceptance-report | 测试通过 + 验收签字 |
| **summary** | 知识管理员 | knowledge-update | 知识库已更新 |

每个工作区主题通过 `workspace/<theme>/workflow-state.json` 跟踪其阶段。

## 快速开始

```bash
# 克隆
git clone https://github.com/forthends/tain-work.git
cd tain-work

# 安装（仅 session-start hook 依赖 Node.js）
pnpm install

# 运行测试
pnpm test --run --no-color

# 配置团队
# 编辑 members.json 添加团队成员及其默认角色：
# {
#   "members": [
#     { "git_user": "Your Name", "default_role": "tech-lead", "name": "Your Name" }
#   ]
# }
```

## 工作原理

1. **会话启动**：当你启动 Claude Code 或 Cursor 会话时，`SessionStart` hook 运行 `scripts/session-start.js`
2. **上下文注入**：收集 git 用户、匹配 `members.json`、扫描工作区主题、记忆统计、知识摘要和近期提交
3. **简报展示**：格式化的 **Project Context Briefing** 作为 `<system-reminder>` 块注入
4. **角色激活**：如果角色匹配，CLAUDE.md 指示 agent 加载 `agents/<role>/agent.md` 并宣告其角色和可用 skills
5. **工作流执行**：Agent 参考 `workspace/<theme>/workflow-state.json` 并遵循门禁阶段推进

## 协作协议

所有 agent 遵循两条铁律：

### 阶段一：澄清（CLARIFY）
产出任何 artifact 之前：总结输入、交叉引用知识库、每次只问一个问题、整合结论、等待明确批准。

### 阶段二：增量输出（INCREMENTAL OUTPUT）
产出 artifact 时：逐章输出、每章暂停等待确认、在 artifact 的 quality checklist 中跟踪进度。

## 平台支持

| 平台 | 配置 | Hook 机制 |
|----------|--------|---------------|
| Claude Code | `.claude/settings.json` | `SessionStart` hook → `node scripts/session-start.js` |
| Cursor | `.cursor/hooks.json` | Hook 触发相同脚本，输出 JSON 格式 |

## Git 规范

- 分支：`feature/<slug>` 或 `bugfix/<slug>`
- 提交：[Conventional Commits](https://www.conventionalcommits.org/)（`feat:`、`fix:`、`chore:`）
- 绝不提交 `.env` 文件

## License

MIT
