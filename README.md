# tain-work

AI-assisted software development agent governance framework — structured roles, skills, and workflows that orchestrate multi-agent collaboration in Claude Code and Cursor.

## Overview

tain-work is a **meta-framework** that sits above your codebase and governs how AI agents collaborate with human developers. It defines five role-based agents, each with specialized skills, and enforces a five-phase feature-development workflow with gated progression. A session-start hook auto-injects project context (role, workspace state, knowledge, memory, recent commits) at the beginning of every session.

## Architecture

```
project-root/
├── agents/              # 5 role-based agents, each with agent.md + skills/
│   ├── product-manager/ # PRD, acceptance checklists, prototypes
│   ├── tech-lead/       # Technical specs, implementation plans, coding
│   ├── reviewer/        # Independent code review (isolated context)
│   ├── qa-engineer/     # Test plans, test reports, defect tracking
│   └── knowledge-manager/ # Knowledge base curation, memory refinement
├── workflows/           # 5-phase feature-development state machine
├── knowledge/           # Tiered knowledge base
│   ├── stable/          # Architecture, coding standards, design system
│   ├── dynamic/         # Business rules, technical decisions
│   └── temporary/       # Current context (ephemeral)
├── memory/              # Persistent memory across sessions
│   ├── sessions/        # L0 — raw session logs
│   └── facts/           # L1 — extracted, curated facts
├── workspace/           # Per-theme workspace with workflow-state.json
├── scripts/             # Session-start hook (Node.js)
├── docs/                # Design specs and implementation plans
├── repos/               # Sub-service repositories (cross-service projects)
│   └── .gitkeep
├── skills/              # Shared skills across agents
│   └── .gitkeep
├── AGENTS.md            # Agent governance framework index
├── CLAUDE.md            # Session start protocol (references AGENTS.md)
├── members.json         # Team member → role mapping
└── .claude/settings.json # Claude Code hook configuration
```

## Agents & Skills

| Agent | Role | Skills |
|-------|------|--------|
| Product Manager | Requirements, PRD, acceptance | `write-prd`, `generate-checklist`, `draw-prototype`, `write-acceptance-report` |
| Tech Lead | Specs, plans, implementation | `write-spec`, `write-plan`, `write-code` |
| Reviewer | Independent review | `write-review-report` |
| QA Engineer | Testing, defects | `write-test-plan`, `write-test-report` |
| Knowledge Manager | Knowledge curation | `update-knowledge` |

## Workflow

Feature development follows a **5-phase gated state machine**:

```
design → review → implementation → acceptance → summary
```

| Phase | Participants | Required Artifacts | Gate |
|-------|-------------|-------------------|------|
| **design** | PM, Tech Lead, QA | PRD, acceptance-checklist, SPEC, PLAN, test-plan | All artifacts reviewed |
| **review** | Reviewer | review-report | No unresolved P0 issues |
| **implementation** | Tech Lead | implementation-report | Code review passed, no critical vulnerabilities |
| **acceptance** | QA, PM | test-report, acceptance-report | Tests pass + acceptance signed off |
| **summary** | Knowledge Manager | knowledge-update | Knowledge base updated |

Each workspace theme tracks its phase via `workspace/<theme>/workflow-state.json`.

## Quick Start

```bash
# Clone
git clone https://github.com/forthends/tain-work.git
cd tain-work

# Install (session-start hook only dependency — Node.js)
pnpm install

# Run tests
pnpm test --run --no-color

# Configure team
# Edit members.json to add team members and their default roles:
# {
#   "members": [
#     { "git_user": "Your Name", "default_role": "tech-lead", "name": "Your Name" }
#   ]
# }
```

## How It Works

1. **Session Start**: When you start a Claude Code or Cursor session, the `SessionStart` hook runs `scripts/session-start.js`
2. **Context Injection**: It collects git user, matches against `members.json`, scans workspace themes, memory stats, knowledge summaries, and recent commits
3. **Briefing Display**: A formatted **Project Context Briefing** is injected as a `<system-reminder>` block
4. **Role Activation**: If a role matches, CLAUDE.md instructs the agent to load `agents/<role>/agent.md` and announce its role and available skills
5. **Workflow Enforcement**: Agents reference `workspace/<theme>/workflow-state.json` and follow the gated phase progression

## Collaboration Protocol

All agents follow two iron rules:

### Phase 1: CLARIFY
Before producing any artifact: summarize input, cross-reference with knowledge, ask questions one at a time, consolidate, and wait for explicit approval.

### Phase 2: INCREMENTAL OUTPUT
When producing artifacts: output chapter by chapter, pause after each for confirmation, track progress in the artifact's quality checklist.

## Platform Support

| Platform | Config | Hook Mechanism |
|----------|--------|---------------|
| Claude Code | `.claude/settings.json` | `SessionStart` hook → `node scripts/session-start.js` |
| Cursor | `.cursor/hooks.json` | Hook triggers same script, outputs JSON format |

## Git Conventions

- Branches: `feature/<slug>` or `bugfix/<slug>`
- Commits: [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `chore:`)
- Never commit `.env` files

## License

MIT
