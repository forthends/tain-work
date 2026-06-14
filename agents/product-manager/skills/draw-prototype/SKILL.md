---
name: draw-prototype
description: >
  Generate interaction wireframes or prototypes from a PRD.
  Use when the human product manager wants to visualize the user
  flow before handing off to development. Optional — skip for
  backend-only or minor features.
---

# Draw Prototype

## Workflow

### 阶段一：澄清（Clarify）
1. 阅读 `workspace/<theme>/design/PRD.md`
2. 识别需要可视化的关键用户流程
3. 与人类确认范围："我计划为以下 3 个流程制作原型：[列表]。还有其他需要吗？"
4. 等待人类确认后再开始制作

### 阶段二：增量输出（Incremental Output）
1. 输出流程 1 → 等待反馈
2. 输出流程 2 → 等待反馈
3. 输出最终汇总 → 请求整体批准

## Input
- `workspace/<theme>/design/PRD.md`
- `knowledge/stable/design-system.md`（如存在）

## Output
- `workspace/<theme>/design/prototype.png` 或 `.html`

## Quality Checklist
- [ ] PRD 中所有关键用户流程已覆盖
- [ ] 导航路径已清晰标示
- [ ] 边界状态（空、错误、加载中）已展示
- [ ] 人类已审查每个流程

## Gotchas
- 这是可选 artifact——开始前与人类确认是否需要
- 专注于交互流程，而非像素级视觉效果
- 除非另有要求，使用线框图级别的保真度
