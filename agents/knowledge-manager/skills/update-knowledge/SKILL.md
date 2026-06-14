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

### 阶段一：评估
1. 读取 `memory/index.json` — 注意 `pending_facts` 和 `last_knowledge_sync`
2. 读取自上次同步以来的新 L1 事实（`memory/facts/`）
3. 按稳定性和目标层级对每条事实进行分类：
   - `temporary` → `knowledge/temporary/`（仅当前迭代有效）
   - `dynamic` → `knowledge/dynamic/`（跨多个迭代有效）
   - `stable` → `knowledge/stable/`（需人类批准后升级）
4. 检查是否与已有知识矛盾
5. 向人类展示评估摘要
6. 等待人类批准

### 阶段二：执行
1. 将新事实追加到 `knowledge/dynamic/business-rules.md` 或 `knowledge/dynamic/decisions.md`
2. 归档 `knowledge/temporary/` 中已完成的临时上下文
3. 对于 stable 升级：展示拟议的 `knowledge/stable/` 变更并请求明确批准
4. 更新 `memory/index.json` → `last_knowledge_sync` 并重置 `pending_facts`
5. 产出 `workspace/<theme>/summary/knowledge-update.md`

## 矛盾处理
如果新事实与已有知识矛盾：
1. 在评估摘要中明确标记
2. 同时展示旧事实和新事实及其来源
3. 让人类决定：更新旧知识 / 拒绝新事实 / 标记为"上下文相关"

## Input
- `memory/index.json`
- `memory/facts/*.jsonl`
- 当前 `knowledge/` 内容

## Output
- 更新后的 `knowledge/dynamic/*.md`
- 更新后的 `knowledge/stable/*.md`（需批准）
- 更新后的 `knowledge/temporary/*.md`
- `workspace/<theme>/summary/knowledge-update.md`
- 更新后的 `memory/index.json`

## Quality Checklist
- [ ] 自上次同步以来的所有新事实已评估
- [ ] 矛盾已标记，未静默解决
- [ ] `last_knowledge_sync` 时间戳已更新
- [ ] 归档内容已移动，而非删除
- [ ] 知识更新摘要记录了变更内容和原因

## Gotchas
- 未经人类明确批准，绝不修改 `knowledge/stable/`
- L1 中标记为 `supersedes` 的事实意味着旧知识必须归档，而非删除
- 只出现一次的事实是 `temporary`——需要反复出现才能升级为 `dynamic`
