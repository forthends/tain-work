@AGENTS.md

---

# Session Start

Project context is auto-injected via the `SessionStart` hook at the beginning of
every session. Look for a `<system-reminder>` containing the **Project Context
Briefing** — it includes your git user, matched role, workspace state, memory
stats, knowledge summaries, and recent commits.

**会话启动时：**

1. 阅读 `<system-reminder>` 中的 Project Context Briefing
2. 如果 briefing 显示匹配到角色 → 读取对应的 `agents/<role>/agent.md`
   - 宣告："我当前以 <role> 角色行动。可用 skills：<list>"
3. 如果 briefing 显示"未匹配" → 询问用户：
   "你今天以什么角色行动？
    - 产品经理 (product-manager)
    - 技术负责人 (tech-lead)
    - 审查者 (reviewer)
    - 测试工程师 (qa-engineer)
    - 知识管理员 (knowledge-manager)"
   选择后，读取对应的 `agents/<role>/agent.md`
4. 人类可随时覆盖角色："切换到审查者角色"
