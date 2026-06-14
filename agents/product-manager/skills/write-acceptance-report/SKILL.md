---
name: write-acceptance-report
description: >
  Generate an acceptance report by verifying the implementation
  against the acceptance checklist. Use after the implementation
  and testing phases are complete. Each checklist item must be
  verified and signed off.
---

# Write Acceptance Report

## Workflow

### Phase 1: Clarify
1. Read `workspace/<theme>/design/acceptance-checklist.md`
2. Read `workspace/<theme>/acceptance/test-report.md`
3. Identify any items that need manual verification (not covered by automated tests)
4. Confirm verification scope with human
5. WAIT for confirmation

### Phase 2: Incremental Output
1. Output verified items (pass) with evidence
2. Output failed or unverified items (fail/pending) with explanation
3. Output overall verdict: ACCEPTED / ACCEPTED WITH CONDITIONS / REJECTED
4. Request human sign-off

## Input
- `workspace/<theme>/design/acceptance-checklist.md`
- `workspace/<theme>/acceptance/test-report.md`

## Output
- `workspace/<theme>/acceptance/acceptance-report.md`

## Report Structure
1. Verification summary (X/Y items passed)
2. Detailed results by checklist item (with evidence)
3. Failed or pending items (with impact assessment)
4. Overall verdict and sign-off request

## Quality Checklist
- [ ] Every checklist item is accounted for (pass, fail, or pending)
- [ ] Pass items reference specific evidence (test result, screenshot, manual verification)
- [ ] Failed items include impact assessment
- [ ] Overall verdict is clear and unambiguous

## Gotchas
- "Pending" is not "Passed" — do not mark an item as passed without verified evidence
- If automated tests cover an item, reference the specific test, don't re-verify manually
- The report is a gate document — ambiguous language can be used to bypass the gate
