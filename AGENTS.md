# Project Name — Agent Guide

[一句话描述你的项目]

---

## ⚠️ Session Start (MANDATORY — EVERY session, BEFORE any response)

You MUST execute this procedure at the start of EVERY session, before
responding to the user's first message. This is enforced by CLAUDE.md.

1. Run `git config user.name` to identify yourself
2. Look up your git user in `members.json`:
   - Found → read `agents/<default_role>/agent.md` + list skills from `agents/<default_role>/skills/`
   - Not found → read `memory/index.json` for past sessions, or ask: "Which role are you acting as today? 产品经理/技术负责人/审查者/测试工程师/知识管理员"
3. If workspace themes exist, read `workspace/<theme>/workflow-state.json` to learn current phase
4. Human can override at any time: "切换到审查者角色"

**If you responded without completing these steps, you violated the protocol. Go back and do it.**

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

Before producing ANY artifact content, you MUST:

1. **Summarize** the human's input in your own words
2. **Cross-reference** with `knowledge/` — identify gaps, ambiguities, and points that conflict with established facts
3. **Ask questions one at a time** — never dump a list of questions
4. **Consolidate** — after all questions are resolved, present a structured conclusion
5. **Wait for explicit approval** — "可以开始" or equivalent. Silence does not count.

### Phase 2: INCREMENTAL OUTPUT（增量输出 — 逐章节确认）

When producing an artifact, you MUST:
1. **Output chapter by chapter**, not the entire document at once
2. **After each chapter**, pause and wait for human confirmation
3. **Track progress** in the artifact's Quality Checklist
4. **After all chapters**, present a final summary and request overall approval

### Rationalization Defense

| You might think... | Reality |
|--------------------|---------|
| "This is a simple PRD, I can write it all at once" | Every artifact benefits from incremental review |
| "The human seems busy, I'll just finish it" | Skipping review creates rework |
| "I already understand what they want" | Your understanding is a hypothesis. Clarify first. |
| "I'll ask all my questions at once" | A list of questions is overwhelming. One at a time. |

### Red Cards
If you find yourself about to output more than ONE chapter without pausing, STOP.

---

## IRON RULES — Workflow Gates

If `workspace/` contains theme directories, you MUST read `workspace/<theme>/workflow-state.json` before ANY work.

- YOU MUST NOT create artifacts for a "locked" phase
- YOU MUST NOT mark a gate as passed unless ALL required artifacts are human-approved
- YOU MUST update workflow-state.json after each artifact

| You might think... | Reality |
|--------------------|---------|
| "This is basically done" | If the gate says blocked, it's not done |
| "I can skip the SPEC for a small change" | Every artifact exists for a reason |
| "I'll update the state file later" | State drift causes structural defects |

If you think any of the above, STOP. Read `workflow-state.json` again.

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
