---
name: write-test-plan
description: >
  Write a test plan from PRD, SPEC, and acceptance criteria.
  Use when the design artifacts are ready and the QA engineer
  needs to define the testing approach, scope, and test cases.
---

# Write Test Plan

## Workflow

### Phase 1: Clarify
1. Read `workspace/<theme>/design/PRD.md`, `SPEC.md`, and `acceptance-checklist.md`
2. Identify: test scope, test levels (unit/integration/e2e), risk areas, environment requirements
3. Ask clarifying questions about unclear acceptance criteria
4. Present testing approach summary
5. WAIT for human approval

### Phase 2: Incremental Output
Output chapter by chapter.

## Chapters
- Chapter 1: 测试范围 — What's in scope, what's out, assumptions
- Chapter 2: 测试策略 — Unit / Integration / E2E split, test data strategy, environment
- Chapter 3: 测试用例 — Structured test cases with ID, scenario, steps, expected result
- Chapter 4: 测试计划 — Schedule, dependencies, resource requirements

## Test Case Format
```
### TC-001: [Scenario Name]
- Priority: P0/P1/P2
- Precondition: [state before test]
- Steps: 1. ... 2. ... 3. ...
- Expected: [concrete expected result]
- Verification: [automated script path / manual steps]
```

## Input
- `workspace/<theme>/design/PRD.md`
- `workspace/<theme>/design/SPEC.md`
- `workspace/<theme>/design/acceptance-checklist.md`

## Output
- `workspace/<theme>/design/test-plan.md`

## Quality Checklist
- [ ] Every acceptance criterion has at least one test case
- [ ] Test cases cover happy path, edge cases, and error scenarios
- [ ] Each test case has a concrete, verifiable expected result
- [ ] Testing scope boundaries are explicitly defined
- [ ] Risk areas are identified and given extra coverage

## Gotchas
- Don't test implementation details — test behavior and outcomes
- A test case without a concrete expected result is not a test case
- "Test everything" is not a test plan — define priorities and scope
