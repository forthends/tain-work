---
name: update-knowledge
description: >
  Maintain the project knowledge base by extracting insights from
  Memory L1 facts, updating documentation, and archiving stale content.
  Use at the end of each iteration (summary phase) or when 5+ new
  facts accumulate in memory.
---

# Update Knowledge

## Workflow

### Phase 1: Assess
1. Read `memory/index.json` — note `pending_facts` and `last_knowledge_sync`
2. Read new L1 facts since last sync from `memory/facts/`
3. Categorize each fact by stability and target layer:
   - `temporary` → `knowledge/temporary/` (current iteration only)
   - `dynamic` → `knowledge/dynamic/` (valid for multiple iterations)
   - `stable` → `knowledge/stable/` (requires human approval first)
4. Check for contradictions with existing knowledge
5. Present assessment summary to human
6. WAIT for approval

### Phase 2: Execute
1. Append new facts to `knowledge/dynamic/business-rules.md` or `knowledge/dynamic/decisions.md`
2. Archive completed temporary context from `knowledge/temporary/`
3. For stable promotions: present proposed `knowledge/stable/` changes and request explicit approval
4. Update `memory/index.json` → `last_knowledge_sync` and reset `pending_facts`
5. Produce `workspace/<theme>/summary/knowledge-update.md`

## Contradiction Handling
If a new fact contradicts existing knowledge:
1. Flag it explicitly in assessment summary
2. Present both old and new fact with sources
3. Let human decide: update old knowledge / reject new fact / mark as "context-dependent"

## Input
- `memory/index.json`
- `memory/facts/*.jsonl`
- Current `knowledge/` content

## Output
- Updated `knowledge/dynamic/*.md`
- Updated `knowledge/stable/*.md` (with approval)
- Updated `knowledge/temporary/*.md`
- `workspace/<theme>/summary/knowledge-update.md`
- Updated `memory/index.json`

## Quality Checklist
- [ ] All new facts since last sync have been assessed
- [ ] Contradictions are flagged, not silently resolved
- [ ] `last_knowledge_sync` timestamp updated
- [ ] Archived content is moved, not deleted
- [ ] Knowledge update summary documents what changed and why

## Gotchas
- NEVER modify `knowledge/stable/` without explicit human approval
- Facts marked `supersedes` in L1 mean old knowledge must be archived, not deleted
- A fact appearing only once is `temporary` — it needs repetition to become `dynamic`
