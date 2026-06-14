# 编码规范

> 最后更新：YYYY-MM-DD
> 稳定性：stable（项目级，规范变更时更新）

## 通用原则
- 代码格式由 linter/formatter 自动管理，不要在 AGENTS.md 中重复
- 仅列出与工具默认配置不同的规则

## 语言特定规范
### [Language/Framework]
- [规则1]
- [规则2]

## 安全规范
- SQL 查询使用参数化，禁止字符串拼接
- 用户输入必须校验和清理
- 敏感配置通过环境变量注入，禁止硬编码

## 测试规范
- 新功能必须有测试
- 使用 [test framework] 和 [assertion library]
- 不使用 mock 数据库 — 使用测试数据库

## Git 规范
- 分支命名：`feature/<slug>` / `bugfix/<slug>`
- Commit：Conventional Commits（`feat:`, `fix:`, `chore:`）
- PR 标题：`[<service>] <description>`
