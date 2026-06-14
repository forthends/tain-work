@AGENTS.md

---

# Session Start

Project context is auto-injected via the `SessionStart` hook at the beginning of
every session. Look for a `<system-reminder>` containing the **Project Context
Briefing** — it includes your git user, matched role, workspace state, memory
stats, knowledge summaries, and recent commits.

**On session start:**

1. Read the `<system-reminder>` Project Context Briefing
2. If the briefing shows a matched role → read the listed `agents/<role>/agent.md`
   - Announce: "I'm acting as <role>. Available skills: <list>"
3. If the briefing shows "未匹配" → ask the user:
   "Which role are you acting as today?
    - 产品经理 (product-manager)
    - 技术负责人 (tech-lead)
    - 审查者 (reviewer)
    - 测试工程师 (qa-engineer)
    - 知识管理员 (knowledge-manager)"
   After selection, read the corresponding `agents/<role>/agent.md`
4. Human can override at any time: "切换到审查者角色"
