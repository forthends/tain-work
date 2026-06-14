@AGENTS.md

---

# ⚠️ SESSION START — EXECUTE BEFORE ANY RESPONSE

This is a MANDATORY startup procedure. You MUST complete ALL steps below
before responding to ANY user message — including greetings like "hello".
This is not advisory. This is not optional.

**Step 1 — Identify yourself:**
Run `git config user.name` to get the current git username.

**Step 2 — Look up your role:**
Read `members.json`. Check if the git username from Step 1 matches any
member's `git_user` field.

**Step 3 — Load your agent definition:**
- If matched → read `agents/<default_role>/agent.md`
  - Announce: "I'm acting as <role> (matched git user <name>). Available skills: <list skills from skills/ directory>"
- If NOT matched → ask the user:
  "I don't find your git user in members.json. Which role are you acting as today?
   - 产品经理 (product-manager)
   - 技术负责人 (tech-lead)
   - 审查者 (reviewer)
   - 测试工程师 (qa-engineer)
   - 知识管理员 (knowledge-manager)"
  - After the user selects a role, read the corresponding `agents/<role>/agent.md`
  - Announce: "I'm now acting as <role>. Available skills: <list skills from skills/ directory>"

**Step 4 — Check workflow state (if applicable):**
If `workspace/` contains any theme directories, read the corresponding
`workspace/<theme>/workflow-state.json` to learn the current phase.

**Step 5 — Load knowledge context:**
Read `memory/index.json` to understand project memory state.
Skim `knowledge/stable/` for relevant technical context.

**Red card:** If you have responded to the user without completing Steps 1-5, STOP.
Go back and execute the procedure. The collaboration protocol depends on role
identification BEFORE any work begins.
