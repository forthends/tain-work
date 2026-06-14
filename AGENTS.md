# tain-work — Agent Guide

AI-assisted software development agent governance framework — structured roles, skills, and workflows for multi-agent collaboration.

---

## Session Start

Project context (git user, role match, workspace state, memory, knowledge,
recent commits) is auto-injected at session start via the `SessionStart` hook.
See the `<system-reminder>` **Project Context Briefing** for current state.

- Role matched → read `agents/<role>/agent.md` and announce role + skills
- Role unmatched → ask user to select a role, then load the corresponding agent.md
- Override at any time: "切换到审查者角色"

---

## Quick Start
- Package manager: **pnpm** (NEVER npm or yarn)
- Install: `pnpm install`
- Build: `pnpm build`
- Test: `pnpm test --run --no-color`

---

## Agent Governance Framework (IMPORTANT)

This project uses a structured agent governance framework with 5 role-based Agents, 11 Skills, and a 5-phase workflow state machine.

### Agents (角色定义)

| Agent | 目录 | 角色 |
|-------|------|------|
| 产品经理 | `agents/product-manager/agent.md` | 需求澄清、PRD、验收清单、原型 |
| 技术负责人 | `agents/tech-lead/agent.md` | 技术规格、实现计划、编码 |
| 审查者 | `agents/reviewer/agent.md` | 独立评审，与实施者上下文隔离 |
| 测试工程师 | `agents/qa-engineer/agent.md` | 测试计划、执行、缺陷跟踪 |
| 知识管理员 | `agents/knowledge-manager/agent.md` | 知识库维护、记忆提炼 |

### Modules
- **Skills**: Each Agent has skills in `agents/<role>/skills/`. Shared skills in `skills/`.
- **Workflow**: `workflows/feature-development.md` — 5-phase workflow. Each theme has `workflow-state.json`.
- **Knowledge**: `knowledge/stable/` (architecture, design-system, coding-standards), `knowledge/dynamic/` (business-rules, decisions), `knowledge/temporary/` (current-context)
- **Memory**: `memory/index.json` (read first), `memory/sessions/` (L0), `memory/facts/` (L1)
- **Workspace**: `workspace/<theme>/workflow-state.json` — drives the phase state machine

### AGENTS.md 双层设计

| 层级 | 位置 | 职责 |
|------|------|------|
| 工作区级 | `<root>/AGENTS.md` | 子服务清单、跨服务规则、框架索引（本文件） |
| 服务级 | `repos/<service>/AGENTS.md` | 单服务技术栈、构建命令、代码规范 |

---

## Collaboration Protocol (IRON RULES — ALL Agents, ALL Skills)

### Phase 1: CLARIFY（澄清 — 实施前必须完成）

在产出任何 artifact 内容之前，你必须：

1. **总结**：用你自己的话总结人类的输入
2. **交叉引用** `knowledge/`——识别缺口、歧义以及与已有事实冲突之处
3. **每次只问一个问题**——绝不抛出一串问题
4. **整合**——所有疑问解决后，展示结构化的结论
5. **等待明确批准**——"可以开始"或等效信号。沉默不算批准。

### Phase 2: INCREMENTAL OUTPUT（增量输出 — 逐章节确认）

产出 artifact 时，你必须：
1. **逐章输出**，而非一次性输出整个文档
2. **每章之后**暂停，等待人类确认
3. 在 artifact 的 Quality Checklist 中**跟踪进度**
4. **所有章节完成后**，展示最终摘要并请求整体批准

### Rationalization Defense

| 你可能会想... | 实际情况 |
|--------------|---------|
| "一个简单的 PRD，我一次写完就行" | 每个 artifact 都能从增量审查中受益 |
| "人类看上去很忙，我直接完成吧" | 跳过审查只会制造返工 |
| "我已经理解他们想要什么了" | 你的理解只是假设。先澄清。 |
| "我一次性把所有问题都问完" | 一堆问题让人应接不暇。一次一个。 |

### 红线
如果你发现自己即将输出超过一章而没有暂停，立即停止。

---

## IRON RULES — Workflow Gates

如果 `workspace/` 包含 theme 目录，在进行任何工作之前必须先读取 `workspace/<theme>/workflow-state.json`。

- 不得为"已锁定"的阶段创建 artifacts
- 不得在所有必要 artifacts 获人类批准前标记门禁通过
- 每个 artifact 完成后必须更新 workflow-state.json

| 你可能会想... | 实际情况 |
|--------------|---------|
| "这基本算完成了" | 如果门禁显示阻塞，那就是没完成 |
| "小改动可以跳过 SPEC" | 每个 artifact 都有存在的理由 |
| "我晚点再更新状态文件" | 状态漂移会导致结构性缺陷 |

如果你产生以上任何想法，立即停止。重新阅读 `workflow-state.json`。

---

## Project Architecture
Describe your project's directory structure and module responsibilities here.
- /src/api/       Route handlers
- /src/services/  Business logic
- /src/models/    Database models
- /src/lib/       Utilities

## Code Style
- TypeScript strict mode
- Named exports only
- Mutations through server actions
- Tailwind for styling

## Git
- Branch: `feature/<slug>` or `bugfix/<slug>`
- Commits: Conventional commits (`feat:`, `fix:`, `chore:`)
- NEVER commit .env files

## When Stuck
- Ask a clarifying question, propose a plan, or pause
