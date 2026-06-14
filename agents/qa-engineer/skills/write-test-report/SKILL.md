---
name: write-test-report
description: >
  Generate a test report summarizing test execution results,
  defect status, and overall quality assessment. Use after
  test execution is complete. Every finding must be traceable
  to a test case and relevant artifact.
---

# Write Test Report

## Workflow

### Phase 1: Gather Results
1. Collect all test execution results (automated + manual)
2. Read `workspace/<theme>/design/test-plan.md`
3. Map each test case result: PASS / FAIL / BLOCKED / NOT RUN
4. For each FAIL: link to defect, describe impact
5. For BLOCKED / NOT RUN: explain why

### Phase 2: Produce Report
Output chapter by chapter.

## Report Structure
1. Executive Summary — X/Y tests passed, Z defects open, overall quality assessment
2. Test Results by Area — grouped by functional area, with pass/fail counts
3. Defect List — ID, severity, test case reference, status, impact
4. Blocked / Not Run Items — what wasn't tested and why
5. Conclusion — GO / NO GO recommendation with rationale

## Input
- `workspace/<theme>/design/test-plan.md`
- Test execution results
- `workspace/<theme>/design/acceptance-checklist.md`

## Output
- `workspace/<theme>/acceptance/test-report.md`

## Quality Checklist
- [ ] Every test case from the test plan is accounted for
- [ ] Every defect has severity, impact, and reproduction steps
- [ ] BLOCKED items clearly state what's blocking them
- [ ] GO/NO GO recommendation is supported by data, not opinion

## Gotchas
- "Mostly working" is not a test report — quantify everything
- Distinguish between "test failed" (defect) and "test not run" (incomplete)
- A defect without reproduction steps wastes developer time
