# 功能开发工作流

## 阶段序列

```
design → review → implementation → acceptance → summary
```

## 阶段详表

| 阶段 | 参与者（人） | 参与者（Agent） | 必需产物 | 门禁 |
|------|------------|----------------|---------|------|
| design | 产品、技术、测试 | 产品经理、技术负责人、测试工程师 | PRD.md、acceptance-checklist.md、SPEC.md、PLAN.md、test-plan.md、（prototype.png 可选） | 所有产物经协作者审核通过 |
| review | 产品、技术、测试 | 审查者 | review-report.md | 评审报告无未解决的 P0 问题 |
| implementation | 技术 | 技术负责人 | implementation-report.md | Code review 通过、无严重漏洞、覆盖所有功能 |
| acceptance | 测试、产品 | 测试工程师、产品经理 | test-report.md、acceptance-report.md | 测试报告通过 + 验收报告签字 |
| summary | 项目管理、KM | 知识管理员 | knowledge-update.md | 知识库已更新 |

## 角色激活顺序

1. **design**: 产品经理 → 技术负责人 → 测试工程师（顺序激活，后续角色依赖前序产物）
2. **review**: 审查者（独立会话，不继承实施Agent上下文）
3. **implementation**: 技术负责人（WIP=1）
4. **acceptance**: 测试工程师 → 产品经理
5. **summary**: 知识管理员

## 跨服务任务

当任务涉及 2+ repos 时：
- 技术负责人在 design 阶段判断是否需要跨服务协调
- 如需，使用主 SPEC（`workspace/<theme>/SPEC.md`）+ 子 SPEC（`workspace/<theme>/specs/<repo>.md`）
- implementation 阶段按 DAG 依赖顺序执行
- e2e 集成测试在 acceptance 阶段执行
