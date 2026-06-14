---
name: write-spec
description: >
  Write a technical specification from a PRD. Use when the PRD
  is approved and the tech lead needs to define the technical
  approach, API design, data model, and architecture decisions.
---

# Write SPEC

## Workflow

### 阶段一：澄清（Clarify）
1. 阅读 `workspace/<theme>/design/PRD.md`
2. 交叉引用 `knowledge/stable/architecture.md` 和 `knowledge/dynamic/decisions.md`
3. 识别技术未知项，每次只问一个问题
4. 整合技术方案并展示摘要
5. 等待人类批准

### 阶段二：增量输出（Incremental Output）
逐章输出 SPEC。

## Chapters
- 第一章：技术背景与约束 — 现有系统、约束条件、假设
- 第二章：API 设计 — 端点、请求/响应 schema、错误码
- 第三章：数据模型 — 表结构、关系、迁移方案（涉及数据库变更时）
- 第四章：架构决策 — 关键技术决策及理由（ADR 格式）
- 第五章：集成点 — 外部服务、内部服务依赖
- 第六章：非功能设计 — 性能目标、安全考量、监控方案

## Input
- `workspace/<theme>/design/PRD.md`
- `knowledge/stable/architecture.md`
- `knowledge/dynamic/decisions.md`

## Output
- `workspace/<theme>/design/SPEC.md`

## Quality Checklist
- [ ] 每个 API 端点都有请求/响应 schema
- [ ] 数据模型变更包含迁移方案
- [ ] 架构决策遵循 ADR 格式（背景、决策、后果）
- [ ] 集成点列出了所有外部依赖
- [ ] 非功能需求有可量化的目标

## Gotchas
- SPEC 描述 WHAT 和 WHY，不是 HOW——实现细节放在 PLAN 中
- 不要重复 PRD——引用它，而非重写它
- 跨服务 SPEC 放在 `workspace/<theme>/SPEC.md`（主）和 `specs/<repo>.md`（子）
