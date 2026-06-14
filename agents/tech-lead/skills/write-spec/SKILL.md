---
name: write-spec
description: >
  Write a technical specification from a PRD. Use when the PRD
  is approved and the tech lead needs to define the technical
  approach, API design, data model, and architecture decisions.
---

# Write SPEC

## Workflow

### Phase 1: Clarify
1. Read `workspace/<theme>/design/PRD.md`
2. Cross-reference with `knowledge/stable/architecture.md` and `knowledge/dynamic/decisions.md`
3. Identify technical unknowns and ask ONE question at a time
4. Consolidate technical approach and present summary
5. WAIT for human approval

### Phase 2: Incremental Output
Output the SPEC chapter by chapter.

## Chapters
- Chapter 1: 技术背景与约束 — Existing systems, constraints, assumptions
- Chapter 2: API 设计 — Endpoints, request/response schemas, error codes
- Chapter 3: 数据模型 — Tables, relationships, migrations (for DB changes)
- Chapter 4: 架构决策 — Key technical decisions with rationale (ADR format)
- Chapter 5: 集成点 — External services, internal service dependencies
- Chapter 6: 非功能设计 — Performance targets, security considerations, monitoring

## Input
- `workspace/<theme>/design/PRD.md`
- `knowledge/stable/architecture.md`
- `knowledge/dynamic/decisions.md`

## Output
- `workspace/<theme>/design/SPEC.md`

## Quality Checklist
- [ ] Every API endpoint has request/response schema
- [ ] Data model changes include migration plan
- [ ] Architecture decisions follow ADR format (context, decision, consequences)
- [ ] Integration points list all external dependencies
- [ ] Non-functional requirements have measurable targets

## Gotchas
- SPEC describes WHAT and WHY, not HOW — implementation details go in PLAN
- Don't repeat the PRD — reference it, don't rewrite it
- Cross-service SPECs go in `workspace/<theme>/SPEC.md` (main) and `specs/<repo>.md` (sub)
