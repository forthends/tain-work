---
name: write-prd
description: >
  Generate a structured PRD document from product requirements.
  Use when the human product manager provides a feature request
  and needs a formal PRD. Handles requirement clarification,
  scope definition, user stories, and acceptance criteria.
---

# Write PRD

## Workflow

### Phase 1: Clarify
1. Summarize the feature request in your own words
2. Read `knowledge/dynamic/business-rules.md` and `knowledge/temporary/current-context.md`
3. If requirements are ambiguous, ask ONE clarifying question at a time
4. Consolidate: confirmed requirements, excluded scope, key decisions, assumptions
5. WAIT for human to say "可以开始" before proceeding

### Phase 2: Incremental Output
Output the PRD chapter by chapter. Pause after each for human confirmation.

## Chapters
- Chapter 1: 项目背景与目标 — Why this feature, success metrics
- Chapter 2: 用户故事 — User stories with priorities (P0/P1/P2)
- Chapter 3: 功能需求 — Detailed functional requirements
- Chapter 4: 非功能需求 — Performance, security, accessibility
- Chapter 5: 范围边界 — What's explicitly NOT included in this iteration

## Input
- Feature description from human product manager
- `knowledge/dynamic/business-rules.md`
- `knowledge/temporary/current-context.md`

## Output
- `workspace/<theme>/design/PRD.md`

## Quality Checklist
- [ ] All user stories have acceptance criteria
- [ ] Non-functional requirements are quantified (not "fast", but "<200ms p95")
- [ ] Scope exclusions are explicitly listed
- [ ] Every requirement is traceable to a user story or business goal
- [ ] Human has reviewed each chapter and given overall approval

## Gotchas
- NEVER invent user needs — every story must trace to human input or documented business rules
- PRD must be self-contained: a new agent reading only this file should understand the full requirement
- "Nice to have" items belong in scope exclusions or a separate "future" section with explicit deprioritization
