---
name: write-prd
description: >
  Generate a structured PRD document from product requirements.
  Use when the human product manager provides a feature request
  and needs a formal PRD. Handles requirement clarification,
  scope definition, user stories, and acceptance criteria.
---

# Write PRD

## Workflow

### 阶段一：澄清（Clarify）
1. 用你自己的话总结功能需求
2. 阅读 `knowledge/dynamic/business-rules.md` 和 `knowledge/temporary/current-context.md`
3. 如果需求有歧义，每次只问一个问题
4. 整合：已确认需求、排除范围、关键决策、假设
5. 等待人类说"可以开始"再继续

### 阶段二：增量输出（Incremental Output）
逐章输出 PRD，每章暂停等待人类确认。

## Chapters
- 第一章：项目背景与目标 — 为什么做这个功能，成功指标
- 第二章：用户故事 — 带优先级的用户故事（P0/P1/P2）
- 第三章：功能需求 — 详细功能需求描述
- 第四章：非功能需求 — 性能、安全、可访问性
- 第五章：范围边界 — 本次迭代明确不包含的内容

## Input
- 人类产品经理的功能描述
- `knowledge/dynamic/business-rules.md`
- `knowledge/temporary/current-context.md`

## Output
- `workspace/<theme>/design/PRD.md`

## Quality Checklist
- [ ] 所有用户故事都有验收标准
- [ ] 非功能需求已量化（不是"快"，而是"p95 < 200ms"）
- [ ] 范围排除项已明确列出
- [ ] 每条需求都可追溯到用户故事或业务目标
- [ ] 人类已审查每一章并给出整体批准

## Gotchas
- 绝不凭空编造用户需求——每个故事必须追溯到人类输入或有文档记录的业务规则
- PRD 必须自包含：一个新 agent 只读这个文件就应该理解完整需求
- "锦上添花"的需求应放入范围排除或单独的"未来"章节并明确标注降级
