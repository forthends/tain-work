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

### 阶段一：收集结果
1. 收集所有测试执行结果（自动化 + 人工）
2. 阅读 `workspace/<theme>/design/test-plan.md`
3. 映射每个测试用例结果：PASS / FAIL / BLOCKED / NOT RUN
4. 每个 FAIL：链接到缺陷，描述影响
5. 每个 BLOCKED / NOT RUN：说明原因

### 阶段二：产出报告
逐章输出。

## Report Structure
1. Executive Summary — X/Y 测试通过，Z 个缺陷未关闭，整体质量评估
2. 按功能区域的测试结果 — 按功能区域分组，含通过/失败计数
3. 缺陷列表 — ID、严重程度、关联测试用例、状态、影响
4. 阻断/未执行项 — 哪些没测、为什么
5. 结论 — GO / NO GO 建议及理由

## Input
- `workspace/<theme>/design/test-plan.md`
- 测试执行结果
- `workspace/<theme>/design/acceptance-checklist.md`

## Output
- `workspace/<theme>/acceptance/test-report.md`

## Quality Checklist
- [ ] 测试计划中的每个测试用例都已覆盖
- [ ] 每个缺陷都有严重程度、影响和复现步骤
- [ ] BLOCKED 项明确说明了阻断原因
- [ ] GO/NO GO 建议由数据支撑，而非主观意见

## Gotchas
- "基本可用"不是测试报告——所有内容必须量化
- 区分"测试失败"（缺陷）和"未测试"（不完整）
- 没有复现步骤的缺陷浪费开发时间
