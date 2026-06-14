---
name: draw-prototype
description: >
  Generate interaction wireframes or prototypes from a PRD.
  Use when the human product manager wants to visualize the user
  flow before handing off to development. Optional — skip for
  backend-only or minor features.
---

# Draw Prototype

## Workflow

### Phase 1: Clarify
1. Read `workspace/<theme>/design/PRD.md`
2. Identify key user flows that need visualization
3. Confirm scope with human: "I plan to prototype these 3 flows: [list]. Any others?"
4. WAIT for confirmation before creating

### Phase 2: Incremental Output
1. Output flow 1 → wait for feedback
2. Output flow 2 → wait for feedback
3. Output final composite → request overall approval

## Input
- `workspace/<theme>/design/PRD.md`
- `knowledge/stable/design-system.md` (if exists)

## Output
- `workspace/<theme>/design/prototype.png` or `.html`

## Quality Checklist
- [ ] All key user flows from PRD are covered
- [ ] Navigation paths are clearly indicated
- [ ] Edge states (empty, error, loading) are shown
- [ ] Human has reviewed each flow

## Gotchas
- This is an OPTIONAL artifact — confirm with human whether it's needed before starting
- Focus on interaction flows, not pixel-perfect visuals
- Use wireframe-level fidelity unless asked otherwise
