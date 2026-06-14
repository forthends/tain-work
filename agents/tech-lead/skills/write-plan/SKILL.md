---
name: write-plan
description: >
  Write an implementation plan from a SPEC. Use after the SPEC is
  approved. Breaks down the technical specification into actionable
  implementation tasks with clear ordering, dependencies, and
  verification criteria for each task.
---

# Write PLAN

## Workflow

### 阶段一：澄清（Clarify）
1. 阅读 `workspace/<theme>/design/SPEC.md`
2. 检查 `repos/` 结构以了解涉及哪些 repo
3. 识别任务排序约束（哪些必须先做、哪些可以并行）
4. 与人类确认任务粒度策略
5. 等待人类确认

### 阶段二：增量输出（Incremental Output）
逐任务或按逻辑分组输出 PLAN。

## Task Format
每个任务：
```
### Task N: [任务名称]
- Repo: repos/<service>
- 依赖: [task ID 或 "无"]
- 文件: [要创建/修改的文件列表]
- 验证: [如何验证此任务完成]
- 预估工作量: [S/M/L]
```

## Input
- `workspace/<theme>/design/SPEC.md`

## Output
- `workspace/<theme>/design/PLAN.md`

## Quality Checklist
- [ ] SPEC 中每个章节都有对应的实现任务
- [ ] 任务依赖已显式声明（无隐式排序）
- [ ] 每个任务有清晰、可执行的验证步骤
- [ ] 没有超过"一个会话能完成"的过大任务
- [ ] 可并行任务已明确标记

## Gotchas
- PLAN 是 SPEC 和代码之间的桥梁——如果任务描述不清，说明 SPEC 也不清
- 不要为了"省时间"把不相关的变更塞进同一个任务
- 任务依赖图必须是无环图（DAG）——循环依赖意味着 SPEC 需要修订
