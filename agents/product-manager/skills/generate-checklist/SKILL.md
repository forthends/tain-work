---
name: generate-checklist
description: >
  Generate an acceptance checklist from a PRD. Use after the PRD
  is approved. Each checklist item maps to a user story's acceptance
  criteria and must be independently verifiable.
---

# Generate Acceptance Checklist

## Workflow

### 阶段一：澄清（Clarify）
1. 阅读 `workspace/<theme>/design/PRD.md`
2. 从用户故事中识别每个可测试的验收标准
3. 确认："我将为以下用户故事生成验收清单项：[列表]。是否有需要增加或跳过的？"
4. 等待人类确认

### 阶段二：增量输出（Incremental Output）
1. 按用户故事分组输出验收清单
2. 每项：可执行、可验证、二值判断（通过/不通过）
3. 展示完整清单 → 请求批准

## Input
- `workspace/<theme>/design/PRD.md`

## Output
- `workspace/<theme>/design/acceptance-checklist.md`

## Checklist Item Format
```
- [ ] [Story ID] 具体可验证行为的描述
  - 验证方式：[manual review / automated test / 具体命令]
  - 预期结果：[具体的预期结果]
```

## Quality Checklist（针对验收清单本身）
- [ ] PRD 中的每个用户故事至少有一个验收清单项
- [ ] 每一项都可独立验证
- [ ] 没有模糊项，如"功能正常"或"看起来不错"
- [ ] 每一项都指定了验证方式

## Gotchas
- 无法独立验证的验收清单项不是真正的验收清单项
- 不要复制 PRD——验收清单项是关于验证，不是描述
- 按用户故事分组，确保可追溯性清晰
