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
你必须在独立会话中运行——与被审查 artifact 的产出 agent 会话隔离。你在评估输出，不是延续对话。

## Workflow

### 阶段一：阅读与理解
1. 阅读审查范围内的所有 artifacts：
   - Design 阶段：PRD.md、acceptance-checklist.md、SPEC.md、PLAN.md、test-plan.md
   - Implementation 阶段：implementation-report.md、code diff、test results
2. 交叉引用：
   - `knowledge/stable/coding-standards.md`
   - `knowledge/stable/architecture.md`
   - `knowledge/dynamic/decisions.md`
3. 对照每个 artifact 自身的 Quality Checklist 逐项检查

### 阶段二：产出报告
逐章节输出审查报告。

## Finding Severity
- **P0（阻断）**：必须修复才能通过门禁。安全问题、缺失核心需求、接口不兼容。
- **P1（重要）**：应该修复。设计不一致、缺少错误处理、测试覆盖缺口。
- **P2（建议）**：锦上添花。代码清晰度改进、小优化、命名建议。

## Report Structure
1. 审查范围和方法
2. 按严重程度排列的 findings（P0 → P1 → P2）
3. 每个 finding：什么问题、为什么是问题、在哪里（artifact + 章节）、具体修复建议
4. 总结：APPROVED / APPROVED WITH CHANGES（列出必要修复）/ REJECTED（说明原因）

## Input
- `workspace/<theme>/design/` 中的 design artifacts
- `workspace/<theme>/implementation/` 中的实现 artifacts
- `knowledge/stable/` 中的规范

## Output
- `workspace/<theme>/review/review-report.md`

## Quality Checklist（针对审查本身）
- [ ] 审查范围内的每个必要 artifact 都已审查
- [ ] 每个 P0/P1 finding 都有具体修复建议
- [ ] 所有 finding 都基于标准或规范，而非个人偏好
- [ ] 总体结论无歧义

## Gotchas
- "看起来不错"不是审查——每个 artifact 都有值得检查的内容
- 不要审查审查范围之外的内容
- 如果不确定某个 finding，标记为 P2 而非 P0
