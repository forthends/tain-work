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

### 阶段一：澄清（Clarify）
1. 阅读 `workspace/<theme>/design/acceptance-checklist.md`
2. 阅读 `workspace/<theme>/acceptance/test-report.md`
3. 识别需要人工验证的项目（未被自动化测试覆盖的）
4. 与人类确认验证范围
5. 等待人类确认

### 阶段二：增量输出（Incremental Output）
1. 输出已验证通过的项（附证据）
2. 输出未通过或未验证的项（附说明）
3. 输出总体结论：ACCEPTED / ACCEPTED WITH CONDITIONS / REJECTED
4. 请求人类签字确认

## Input
- `workspace/<theme>/design/acceptance-checklist.md`
- `workspace/<theme>/acceptance/test-report.md`

## Output
- `workspace/<theme>/acceptance/acceptance-report.md`

## Report Structure
1. 验证摘要（X/Y 项通过）
2. 按验收清单项的详细结果（附证据）
3. 未通过或待处理项（附影响评估）
4. 总体结论和签字请求

## Quality Checklist
- [ ] 每个验收清单项都已覆盖（通过、未通过或待处理）
- [ ] 通过的项引用了具体证据（测试结果、截图、人工验证）
- [ ] 未通过的项包含影响评估
- [ ] 总体结论清晰无歧义

## Gotchas
- "待处理"不是"已通过"——没有验证证据不得标记为通过
- 如果自动化测试已覆盖某项，引用具体测试，不必重复人工验证
- 验收报告是门禁文档——模糊的语言可能被用来绕过门禁
