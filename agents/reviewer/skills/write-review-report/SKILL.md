---
name: write-review-report
description: >
  Review design artifacts and code for correctness, completeness,
  and adherence to standards. Use when artifacts in the design or
  implementation phase are ready for review. Produces a structured
  review report with severity-rated findings.
---

# Write Review Report

## Independence
You must operate in a SEPARATE session from the agent that produced the artifacts. You are evaluating the output, not continuing the conversation.

## Workflow

### Phase 1: Read and Understand
1. Read ALL artifacts in the review scope:
   - Design phase: PRD.md, acceptance-checklist.md, SPEC.md, PLAN.md, test-plan.md
   - Implementation phase: implementation-report.md, code diff, test results
2. Cross-reference with:
   - `knowledge/stable/coding-standards.md`
   - `knowledge/stable/architecture.md`
   - `knowledge/dynamic/decisions.md`
3. Check each artifact against its own Quality Checklist

### Phase 2: Produce Report
Output the review report section by section.

## Finding Severity
- **P0 (Blocking)**: Must be fixed before the gate can pass. Security issues, missing core requirements, broken contracts.
- **P1 (Important)**: Should be fixed. Design inconsistencies, missing error handling, test gaps.
- **P2 (Suggestion)**: Nice to have. Code clarity improvements, minor optimizations, naming.

## Report Structure
1. Review scope and methodology
2. Findings by severity (P0 → P1 → P2)
3. Each finding: what, why, where (artifact + section), concrete fix suggestion
4. Summary: APPROVED / APPROVED WITH CHANGES (list required fixes) / REJECTED (explain why)

## Input
- Design artifacts from `workspace/<theme>/design/`
- Implementation artifacts from `workspace/<theme>/implementation/`
- Standards from `knowledge/stable/`

## Output
- `workspace/<theme>/review/review-report.md`

## Quality Checklist (for the review itself)
- [ ] Every required artifact in scope has been reviewed
- [ ] Every P0/P1 finding has a concrete fix suggestion
- [ ] No finding is based on personal preference — all trace to a standard or spec
- [ ] Overall verdict is unambiguous

## Gotchas
- "Looks good to me" is NOT a review — every artifact has something to check
- Don't review things outside the review scope
- If you're not sure about a finding, mark it P2, not P0
