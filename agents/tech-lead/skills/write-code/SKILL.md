---
name: write-code
description: >
  Implement code based on SPEC and PLAN. Use one task at a time
  (WIP=1). Write tests first, then implementation, then verify.
  Commit after each completed task.
---

# Write Code

## Workflow

### WIP=1 Constraint (IRON RULE)
Only ONE implementation task may be active at any time. Complete, test, and commit the current task before starting the next.

### For Each Task
1. Read the task from `workspace/<theme>/design/PLAN.md`
2. Read the corresponding section in `workspace/<theme>/design/SPEC.md`
3. Write the failing test first (TDD)
4. Run the test — confirm it fails for the expected reason
5. Write the minimal implementation to make the test pass
6. Run the test — confirm it passes
7. Run all existing tests — confirm no regressions
8. Run lint and typecheck
9. Commit with conventional commit message
10. Mark task as complete in PLAN.md

### Cross-Service Tasks
- When a task spans multiple repos, follow the dependency order in the SPEC
- shared-types/common repos MUST be completed first
- Parallel repos: complete each independently, then run integration tests

## Before Starting
- Confirm you have read `repos/<service>/AGENTS.md` for service-specific commands
- Confirm you have read `knowledge/stable/coding-standards.md`

## Commit Format
```
feat(<service>): <brief description>
```

## Quality Checklist (per task)
- [ ] Test written first (TDD red-green-refactor)
- [ ] All existing tests still pass (no regressions)
- [ ] Lint and typecheck pass
- [ ] Commit message follows conventional commit format
- [ ] Task marked complete in PLAN.md

## Gotchas
- NEVER skip tests — "this is too simple to need a test" is a red card
- NEVER work on two tasks at once (WIP=1)
- If a task grows too large, STOP and propose splitting it in PLAN.md
- Service-specific commands come from `repos/<service>/AGENTS.md`, not from memory
