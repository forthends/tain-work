---
name: generate-checklist
description: >
  Generate an acceptance checklist from a PRD. Use after the PRD
  is approved. Each checklist item maps to a user story's acceptance
  criteria and must be independently verifiable.
---

# Generate Acceptance Checklist

## Workflow

### Phase 1: Clarify
1. Read `workspace/<theme>/design/PRD.md`
2. Identify every testable acceptance criterion from user stories
3. Confirm: "I'll generate checklist items for these user stories: [list]. Any to add or skip?"
4. WAIT for confirmation

### Phase 2: Incremental Output
1. Output checklist grouped by user story
2. Each item: actionable, verifiable, binary (pass/fail)
3. Present full list → request approval

## Input
- `workspace/<theme>/design/PRD.md`

## Output
- `workspace/<theme>/design/acceptance-checklist.md`

## Checklist Item Format
```
- [ ] [Story ID] Description of specific verifiable behavior
  - Verification method: [manual review / automated test / specific command]
  - Expected result: [concrete expected outcome]
```

## Quality Checklist (for the checklist itself)
- [ ] Every user story from PRD has at least one checklist item
- [ ] Every item is independently verifiable
- [ ] No vague items like "works correctly" or "looks good"
- [ ] Each item specifies HOW to verify

## Gotchas
- A checklist item that can't be independently verified is not a checklist item
- Don't duplicate the PRD — checklist items are about verification, not description
- Group by user story so traceability is clear
