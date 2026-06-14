---
name: write-test-plan
description: >
  Write a test plan from PRD, SPEC, and acceptance criteria.
  Use when the design artifacts are ready and the QA engineer
  needs to define the testing approach, scope, and test cases.
---

# Write Test Plan

## Workflow

### 阶段一：澄清（Clarify）
1. 阅读 `workspace/<theme>/design/PRD.md`、`SPEC.md` 和 `acceptance-checklist.md`
2. 识别：测试范围、测试层级（unit/integration/e2e）、风险区域、环境要求
3. 就不清晰的验收标准提出澄清问题
4. 展示测试策略摘要
5. 等待人类批准

### 阶段二：增量输出（Incremental Output）
逐章输出。

## Chapters
- 第一章：测试范围 — 范围内/外内容、假设
- 第二章：测试策略 — Unit / Integration / E2E 拆分、测试数据策略、环境
- 第三章：测试用例 — 结构化测试用例，含 ID、场景、步骤、预期结果
- 第四章：测试计划 — 排期、依赖、资源需求

## Test Case Format
```
### TC-001: [场景名称]
- 优先级: P0/P1/P2
- 前置条件: [测试前的系统状态]
- 步骤: 1. ... 2. ... 3. ...
- 预期: [具体的预期结果]
- 验证方式: [自动化脚本路径 / 人工步骤]
```

## Input
- `workspace/<theme>/design/PRD.md`
- `workspace/<theme>/design/SPEC.md`
- `workspace/<theme>/design/acceptance-checklist.md`

## Output
- `workspace/<theme>/design/test-plan.md`

## Quality Checklist
- [ ] 每个验收标准至少有一个测试用例
- [ ] 测试用例覆盖正常流程、边界情况和错误场景
- [ ] 每个测试用例有具体、可验证的预期结果
- [ ] 测试范围边界已明确定义
- [ ] 风险区域已识别并分配了额外覆盖

## Gotchas
- 测试的是行为和结果，不是实现细节
- 没有具体预期结果的测试用例不是真正的测试用例
- "全部测试"不是测试计划——必须定义优先级和范围
