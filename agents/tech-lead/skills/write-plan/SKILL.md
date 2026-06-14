---
name: write-plan
description: >
  Write an implementation plan from a SPEC. Use after the SPEC is
  approved. Breaks down the technical specification into actionable
  implementation tasks with clear ordering, dependencies, and
  verification criteria for each task.
---

# Write PLAN

## Workflow

### Phase 1: Clarify
1. Read `workspace/<theme>/design/SPEC.md`
2. Check `repos/` structure to understand which repos are affected
3. Identify task ordering constraints (what must be done first, what can be parallel)
4. Confirm task granularity approach with human
5. WAIT for confirmation

### Phase 2: Incremental Output
Output the PLAN task by task, or in logical groups.

## Task Format
Each task:
```
### Task N: [Name]
- Repo: repos/<service>
- Depends on: [task IDs or "none"]
- Files: [list of files to create/modify]
- Verification: [how to verify this task is complete]
- Estimated effort: [S/M/L]
```

## Input
- `workspace/<theme>/design/SPEC.md`

## Output
- `workspace/<theme>/design/PLAN.md`

## Quality Checklist
- [ ] Every SPEC section has corresponding implementation tasks
- [ ] Task dependencies are explicitly declared (no implicit ordering)
- [ ] Each task has a clear, executable verification step
- [ ] No task is larger than "can be implemented in one session"
- [ ] Parallel-able tasks are clearly marked

## Gotchas
- PLAN is the bridge between SPEC and code — if a task is unclear, the SPEC is unclear
- Don't group unrelated changes into one task to "save time"
- Task dependency graph must be a DAG — cycles mean the SPEC needs revision
