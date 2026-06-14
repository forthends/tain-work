# SessionStart 钩子启动简报 — 设计规格

> 版本 0.1 | 2026-06-14
> 状态：设计阶段（design），待评审
> 关联：治理框架设计规格（2026-06-14-governance-framework-design.md）

---

## 1. 概述

### 1.1 定位

为 AI 协作治理框架提供**跨平台 SessionStart 钩子启动简报**。当开发者在 Claude Code 或 Cursor IDE 中打开本项目的仓库并启动新会话时，钩子自动运行 Node.js 脚本，收集项目上下文（角色、工作流状态、记忆状态、知识库摘要、近期提交），将结构化简报注入 AI 系统提示词。

### 1.2 核心原则

- **增强而非阻塞**：启动简报的任何文件缺失或解析失败都不阻塞会话启动
- **跨平台复用**：单一 Node.js 脚本通过环境变量自动检测平台，适配不同输出格式
- **最小依赖**：仅依赖 Node.js 运行时和 `git` 命令，不使用第三方 npm 包
- **信息密度优先**：标准简报控制在 40-60 行，五区块结构清晰，可快速扫描

### 1.3 设计决策汇总

| 决策点 | 选项 | 选择 | 理由 |
|--------|------|------|------|
| 简报信息范围 | A-最小 B-标准 C-完整 | **B-标准简报** | 角色+workspace+memory+knowledge+git 五区块，信息充分且上下文消耗可控 |
| 脚本语言 | A-Shell B-Python C-Node.js | **C-Node.js** | JSON 解析能力，与未来 CLI 客户端统一技术栈 |
| 平台检测方式 | A-自动检测 B-传参 C-双脚本 | **A-环境变量自动检测** | 零配置，脚本自适应输出格式 |
| 输出格式 | — | Claude Code: 纯文本 / Cursor: JSON | 匹配各平台钩子协议 |

---

## 2. 目录结构

```
project-root/
├── .claude/
│   └── settings.json              # Claude Code 钩子配置
├── .cursor/
│   └── hooks.json                 # Cursor 钩子配置
└── scripts/
    └── session-start.js           # 共享启动脚本（Node.js，无依赖）
```

---

## 3. 架构与数据流

```
IDE 启动新会话
  │
  ├─ Claude Code:  .claude/settings.json → hooks.SessionStart
  └─ Cursor:       .cursor/hooks.json    → hooks.sessionStart
                                          │
                                          ▼
                              node scripts/session-start.js
                                │
                                ├─ 检测平台（CLAUDE_PROJECT_DIR / CURSOR_PROJECT_DIR）
                                ├─ execSync('git config user.name')
                                ├─ 读取 members.json → JSON.parse → 角色匹配
                                ├─ 读取 memory/index.json → JSON.parse → 会话统计
                                ├─ fs.readdirSync('workspace/') → 发现 themes
                                │   └─ 各 theme 读取 workflow-state.json
                                ├─ 读取 knowledge/stable/*.md → 摘要提取
                                ├─ execSync('git log --oneline -3')
                                │
                                ▼
                              stdout 输出
                                │
                  ┌─────────────┴─────────────┐
                  ▼                           ▼
          Claude Code                    Cursor
      纯文本 → <system-reminder>    JSON: {"additional_context": "..."}
```

---

## 4. 输出内容结构（标准简报）

五区块，按优先级排列。每区块约 5-15 行，总计 40-60 行。

### 4.1 ROLE 区块（必出）

```
👤 ROLE
  git user:     <git config user.name>
  role:         <匹配到的角色名> | ❌ 未匹配（members.json 无此用户）
  agent file:   agents/<role>/agent.md
  skills:       <skill1>, <skill2>, <skill3>
```

数据来源：`git config user.name` + `members.json`。

### 4.2 WORKSPACE 区块

```
📊 WORKSPACE
  themes:       <count> active
  <theme1>:     <phase> — <status>
    artifacts:  <artifact1> (✅), <artifact2> (⏳)
  <theme2>:     <phase> — <status>
  ⚠️  locked:     <theme>/<phase> — gate not passed
```

数据来源：`workspace/` 目录扫描 + 各 theme 的 `workflow-state.json`。无 themes 时输出 "No active workspace themes"。

### 4.3 MEMORY 区块

```
🧠 MEMORY
  total sessions:   <N>
  pending facts:    <N>
  last sync:        <YYYY-MM-DD HH:mm> | never
```

数据来源：`memory/index.json`。文件不存在时跳过整个区块。

### 4.4 KNOWLEDGE 区块

```
📚 KNOWLEDGE
  stable:
    - architecture.md — <技术栈：Framework + Language>
    - coding-standards.md — <2-3 条关键规范>
    - design-system.md — <组件库 + 主色调>
  dynamic:
    - business-rules.md — <规则条数>
    - decisions.md — <决策条目数>
```

数据来源：`knowledge/stable/*.md` 和 `knowledge/dynamic/*.md`。摘要提取策略：
- `architecture.md` → 匹配 `## 技术栈` 下前两项
- `coding-standards.md` → 匹配 `## 安全规范` 下前两条
- `design-system.md` → 匹配 `## 组件库` 行 + `Primary:` 颜色
- `business-rules.md` → 统计 `## 当前有效规则` 下条目数
- `decisions.md` → 统计 `###` 标题数

### 4.5 RECENT GIT 区块

```
📝 RECENT GIT (last 3)
  <hash> <relative_date> <message>
  <hash> <relative_date> <message>
  <hash> <relative_date> <message>
```

数据来源：`git log --oneline -3 --format="%h %ar %s"`。

---

## 5. 钩子配置文件

### 5.1 Claude Code — `.claude/settings.json`

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "",
        "hooks": [{"type": "command", "command": "node scripts/session-start.js"}]
      }
    ]
  }
}
```

平台检测：脚本检测到 `CLAUDE_PROJECT_DIR`（或 `CLAUDE_CODE_PROJECT_DIR`）环境变量存在。输出纯文本，Claude Code 将其以 `<system-reminder>` 形式注入上下文。

### 5.2 Cursor — `.cursor/hooks.json`

```json
{
  "version": 1,
  "hooks": {
    "sessionStart": [
      {
        "command": "node scripts/session-start.js",
        "timeout": 15
      }
    ]
  }
}
```

平台检测：脚本检测到 `CURSOR_PROJECT_DIR` 环境变量存在。输出 JSON 格式：
```json
{"additional_context": "<简报纯文本内容>"}
```

### 5.3 配置文件策略

- 两个配置文件均提交到版本控制，作为框架基础设施的一部分
- 各自 IDE 只消费自己的配置文件，互不干扰
- 用户如果只用其中一个 IDE，另一个配置文件只是无害的死文件

---

## 6. 脚本设计

### 6.1 接口

```
输入：  无命令行参数
       读取环境变量：CLAUDE_PROJECT_DIR | CURSOR_PROJECT_DIR
       项目根目录 = process.env.CLAUDE_PROJECT_DIR || process.env.CURSOR_PROJECT_DIR || process.cwd()
输出：  stdout
       Claude Code 模式：纯文本
       Cursor 模式：JSON {"additional_context": "..."}
```

### 6.2 模块结构

```
session-start.js
├── detectPlatform()        → 'claude' | 'cursor' | 'unknown'
├── getProjectRoot()        → 项目根目录绝对路径
├── collectGitUser()        → string (execSync)
├── collectRole()           → {matched, role, agentFile, skills[]} (解析 members.json)
├── collectWorkspace()      → {themes: [{name, phase, status, artifacts}]} (扫描 workspace/)
├── collectMemory()         → {totalSessions, pendingFacts, lastSync} (解析 memory/index.json)
├── collectKnowledge()      → {stable: {...}, dynamic: {...}} (解析 knowledge/*.md)
├── collectRecentGit()      → string[] (execSync)
├── formatOutput()          → 组装五区块纯文本
└── main()                  → 串联 + 按平台输出
```

### 6.3 异常处理原则

| 场景 | 行为 |
|------|------|
| `git config user.name` 无输出 | 输出 "git user: unknown" |
| `members.json` 不存在/解析失败 | 输出 "role: members.json unavailable" |
| `memory/index.json` 不存在 | 跳过 MEMORY 区块 |
| `workspace/` 无 themes | 输出 "No active workspace themes" |
| `knowledge/stable/` 无文件 | 跳过对应子项的摘要行 |
| 脚本执行超时（15s） | IDE 钩子超时机制接管，不阻塞会话启动 |
| Node.js 不在 PATH | 钩子命令执行失败，IDE 跳过注入并继续启动 |

**铁律：启动简报是增强，不是门禁。任何错误都不应阻塞会话启动。**

---

## 7. 测试策略

### 7.1 单元测试

使用 Node.js 内置 `node:test` 模块（Node 20+），对每个 `collect*` 函数独立测试。文件系统和 git 调用通过依赖注入方式 mock。

### 7.2 集成测试场景

| 场景 | 预期 |
|------|------|
| 正常项目（完整 files） | 五区块全部有内容 |
| 空项目（无 workspace themes、无 memory index、无 knowledge） | ROLE + GIT 正常，其余区块输出占位文本 |
| members.json 缺失 | ROLE 显示 "unavailable" |
| 缺失 git 仓库 | RECENT GIT 显示 "git repository not available" |
| Cursor 模式（设 CURSOR_PROJECT_DIR） | stdout 输出合法 JSON，`additional_context` 字段包含简报 |
| Claude Code 模式（不设环境变量） | stdout 输出纯文本 |

### 7.3 IDE 实测

- Claude Code 中开启新会话，观察 `<system-reminder>` 是否包含简报
- Cursor 中开启新会话，观察 Agent 是否在首轮回复中引用了简报信息

---

## 8. 框架边界

- ❌ 不做 CLI 工具（本次只做启动脚本，CLI 留待未来）
- ❌ 不做热重载或文件监听（钩子在会话开始时触发，状态快照足矣）
- ❌ 不做 Windows 专项适配（依赖 Node.js 跨平台能力，但不测试 Windows）
- ❌ 不修改现有 AGENTS.md / CLAUDE.md 内容（本次变更是新增文件）

---

*本规格基于 2026-06-14 头脑风暴协作生成。*
