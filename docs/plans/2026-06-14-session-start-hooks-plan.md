# SessionStart 钩子启动简报 — 实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 实现跨平台 SessionStart 钩子启动脚本，IDE 启动新会话时自动注入项目上下文简报（角色、workspace、memory、knowledge、近期 git）。

**Architecture:** 三个文件——`.claude/settings.json` 和 `.cursor/hooks.json` 各自定义钩子配置，都调用 `scripts/session-start.js`。脚本通过环境变量自动检测平台，输出纯文本（Claude Code）或 JSON（Cursor），零 npm 依赖，仅需 Node.js 内置模块。

**Tech Stack:** Node.js 22（`node:fs`, `node:child_process`, `node:path`），`node:test` + `node:assert` 测试框架。

---

## 文件结构

```
project-root/
├── .claude/
│   └── settings.json              # Task 1 — Claude Code 钩子配置
├── .cursor/
│   └── hooks.json                 # Task 2 — Cursor 钩子配置
└── scripts/
    ├── session-start.js           # Tasks 3-11 — 启动脚本本体
    └── session-start.test.js      # Tasks 3-11 — TDD 测试
```

---

### Task 1: 创建 Claude Code 钩子配置

**Files:**
- Create: `.claude/settings.json`

- [ ] **Step 1: 写入 settings.json**

```json
{
  "hooks": {
    "SessionStart": [
      {
        "matcher": "",
        "command": "node scripts/session-start.js"
      }
    ]
  }
}
```

- [ ] **Step 2: 验证**

Run: `python3 -c "import json; json.load(open('.claude/settings.json')); print('OK')"`
Expected: `OK`

- [ ] **Step 3: 提交**

```bash
git add .claude/settings.json
git commit -m "feat: add Claude Code SessionStart hook config"
```

---

### Task 2: 创建 Cursor 钩子配置

**Files:**
- Create: `.cursor/hooks.json`

- [ ] **Step 1: 写入 hooks.json**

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

- [ ] **Step 2: 验证**

Run: `python3 -c "import json; json.load(open('.cursor/hooks.json')); print('OK')"`
Expected: `OK`

- [ ] **Step 3: 提交**

```bash
git add .cursor/hooks.json
git commit -m "feat: add Cursor sessionStart hook config"
```

---

### Task 3: 平台检测 + 项目根目录（TDD）

**Files:**
- Create: `scripts/session-start.test.js`
- Create: `scripts/session-start.js`

- [ ] **Step 1: 编写失败测试 — detectPlatform**

```javascript
// scripts/session-start.test.js
const { describe, it } = require('node:test');
const assert = require('node:assert');

// We'll require the module once we create it
let sessionStart;

describe('detectPlatform', () => {
  it('returns "cursor" when CURSOR_PROJECT_DIR is set', () => {
    const result = sessionStart.detectPlatform({ CURSOR_PROJECT_DIR: '/tmp' });
    assert.strictEqual(result, 'cursor');
  });

  it('returns "claude" when CLAUDE_PROJECT_DIR is set (and CURSOR_PROJECT_DIR is not)', () => {
    const result = sessionStart.detectPlatform({ CLAUDE_PROJECT_DIR: '/tmp' });
    assert.strictEqual(result, 'claude');
  });

  it('returns "unknown" when neither is set', () => {
    const result = sessionStart.detectPlatform({});
    assert.strictEqual(result, 'unknown');
  });
});

describe('getProjectRoot', () => {
  it('uses CLAUDE_PROJECT_DIR when set', () => {
    const result = sessionStart.getProjectRoot({ CLAUDE_PROJECT_DIR: '/home/user/project' });
    assert.strictEqual(result, '/home/user/project');
  });

  it('uses CURSOR_PROJECT_DIR when CLAUDE_PROJECT_DIR is not set', () => {
    const result = sessionStart.getProjectRoot({ CURSOR_PROJECT_DIR: '/home/user/project' });
    assert.strictEqual(result, '/home/user/project');
  });

  it('falls back to cwd when neither is set', () => {
    const result = sessionStart.getProjectRoot({}, '/fallback/cwd');
    assert.strictEqual(result, '/fallback/cwd');
  });
});

// Run tests if executed directly
if (require.main === module) {
  require('node:test').run({ files: [__filename] });
}
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node scripts/session-start.test.js`
Expected: `Error: Cannot find module` or `sessionStart is undefined`

- [ ] **Step 3: 创建 session-start.js 骨架并导出函数**

```javascript
// scripts/session-start.js
'use strict';

const { execSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

/**
 * Detect which IDE platform is running this script.
 * @param {object} env - process.env-like object
 * @returns {'claude' | 'cursor' | 'unknown'}
 */
function detectPlatform(env) {
  if (env.CURSOR_PROJECT_DIR) return 'cursor';
  if (env.CLAUDE_PROJECT_DIR || env.CLAUDE_CODE_PROJECT_DIR) return 'claude';
  return 'unknown';
}

/**
 * Get the absolute project root directory.
 * @param {object} env - process.env-like object
 * @param {string} defaultCwd - fallback cwd
 * @returns {string}
 */
function getProjectRoot(env, defaultCwd) {
  return env.CLAUDE_PROJECT_DIR || env.CURSOR_PROJECT_DIR || defaultCwd;
}

module.exports = {
  detectPlatform,
  getProjectRoot,
};

// Standalone execution
if (require.main === module) {
  main(process.env, process.cwd()).catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `node scripts/session-start.test.js`
Expected: 5 passed, 0 failed

- [ ] **Step 5: 提交**

```bash
git add scripts/session-start.js scripts/session-start.test.js
git commit -m "feat: add detectPlatform and getProjectRoot with tests"
```

---

### Task 4: Git 信息收集（TDD）

**Files:**
- Modify: `scripts/session-start.test.js`
- Modify: `scripts/session-start.js`

- [ ] **Step 1: 添加失败测试 — collectGitUser + collectRecentGit**

在 `scripts/session-start.test.js` 末尾追加：

```javascript
describe('collectGitUser', () => {
  it('returns trimmed git user name on success', () => {
    const exec = (cmd) => {
      assert.strictEqual(cmd, 'git config user.name');
      return Buffer.from('zhangsan\n');
    };
    const result = sessionStart.collectGitUser(exec);
    assert.strictEqual(result, 'zhangsan');
  });

  it('returns "unknown" when git command fails', () => {
    const exec = (cmd) => {
      throw new Error('Command failed');
    };
    const result = sessionStart.collectGitUser(exec);
    assert.strictEqual(result, 'unknown');
  });

  it('returns "unknown" when output is empty', () => {
    const exec = (cmd) => Buffer.from('  \n');
    const result = sessionStart.collectGitUser(exec);
    assert.strictEqual(result, 'unknown');
  });
});

describe('collectRecentGit', () => {
  it('returns array of commit lines on success', () => {
    const exec = (cmd) => {
      assert.match(cmd, /^git log/);
      return Buffer.from('abc1234 2 hours ago feat: add feature\ndef5678 1 day ago fix: fix bug\n');
    };
    const result = sessionStart.collectRecentGit(exec, 3);
    assert.deepStrictEqual(result, [
      'abc1234 2 hours ago feat: add feature',
      'def5678 1 day ago fix: fix bug',
    ]);
  });

  it('returns empty array when git command fails', () => {
    const exec = (cmd) => {
      throw new Error('not a git repository');
    };
    const result = sessionStart.collectRecentGit(exec, 3);
    assert.deepStrictEqual(result, []);
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node scripts/session-start.test.js`
Expected: 5 passed, 4 failed (collectGitUser and collectRecentGit not defined)

- [ ] **Step 3: 实现 collectGitUser + collectRecentGit**

在 `scripts/session-start.js` 中 `getProjectRoot` 之后、`module.exports` 之前添加：

```javascript
/**
 * Get current git user name.
 * @param {function} exec - execSync-compatible function
 * @returns {string}
 */
function collectGitUser(exec) {
  try {
    const user = exec('git config user.name').toString().trim();
    return user || 'unknown';
  } catch {
    return 'unknown';
  }
}

/**
 * Get recent git log entries.
 * @param {function} exec - execSync-compatible function
 * @param {number} count - number of entries
 * @returns {string[]}
 */
function collectRecentGit(exec, count) {
  try {
    const output = exec(`git log --oneline -${count} --format="%h %ar %s"`).toString().trim();
    if (!output) return [];
    return output.split('\n');
  } catch {
    return [];
  }
}
```

更新 `module.exports`：

```javascript
module.exports = {
  detectPlatform,
  getProjectRoot,
  collectGitUser,
  collectRecentGit,
};
```

- [ ] **Step 4: 运行测试确认通过**

Run: `node scripts/session-start.test.js`
Expected: 9 passed, 0 failed

- [ ] **Step 5: 提交**

```bash
git add scripts/session-start.js scripts/session-start.test.js
git commit -m "feat: add collectGitUser and collectRecentGit with tests"
```

---

### Task 5: 角色收集（TDD）

**Files:**
- Modify: `scripts/session-start.test.js`
- Modify: `scripts/session-start.js`

- [ ] **Step 1: 添加失败测试 — collectRole**

在测试文件中追加：

```javascript
describe('collectRole', () => {
  const fsStub = (files) => ({
    readFileSync: (filePath, encoding) => {
      if (!files[filePath]) {
        const err = new Error('ENOENT');
        err.code = 'ENOENT';
        throw err;
      }
      return files[filePath];
    },
    existsSync: (filePath) => filePath in files,
    readdirSync: () => [],
  });

  it('matches git user to members.json and returns role with skills', () => {
    const files = {
      '/project/members.json': JSON.stringify({
        members: [
          { name: '张三', git_user: 'zhangsan', default_role: 'product-manager', roles: ['product-manager'] },
          { name: '李四', git_user: 'lisi', default_role: 'tech-lead', roles: ['tech-lead', 'qa-engineer'] },
        ],
      }),
      '/project/agents/product-manager/agent.md': '# Product Manager Agent\n',
    };
    const deps = {
      ...fsStub(files),
      readdirSync: (dirPath) => {
        if (dirPath === '/project/agents/product-manager/skills') {
          return [
            { name: 'write-prd', isDirectory: () => true },
            { name: 'draw-prototype', isDirectory: () => true },
            { name: 'generate-checklist', isDirectory: () => true },
            { name: 'write-acceptance-report', isDirectory: () => true },
          ];
        }
        return [];
      },
    };
    const result = sessionStart.collectRole('zhangsan', '/project', deps);
    assert.strictEqual(result.matched, true);
    assert.strictEqual(result.role, 'product-manager');
    assert.strictEqual(result.name, '张三');
    assert.strictEqual(result.agentFile, 'agents/product-manager/agent.md');
    assert.deepStrictEqual(result.skills, ['write-prd', 'draw-prototype', 'generate-checklist', 'write-acceptance-report']);
  });

  it('returns unmatched when git user not in members.json', () => {
    const files = {
      '/project/members.json': JSON.stringify({
        members: [{ name: '张三', git_user: 'zhangsan', default_role: 'product-manager', roles: ['product-manager'] }],
      }),
    };
    const result = sessionStart.collectRole('unknown_user', '/project', fsStub(files));
    assert.strictEqual(result.matched, false);
    assert.strictEqual(result.role, null);
    assert.strictEqual(result.gitUser, 'unknown_user');
  });

  it('returns unavailable when members.json does not exist', () => {
    const result = sessionStart.collectRole('zhangsan', '/project', fsStub({}));
    assert.strictEqual(result.matched, false);
    assert.strictEqual(result.error, 'members.json unavailable');
  });

  it('returns unavailable when members.json is invalid JSON', () => {
    const files = { '/project/members.json': 'not valid json{' };
    const result = sessionStart.collectRole('zhangsan', '/project', fsStub(files));
    assert.strictEqual(result.matched, false);
    assert.strictEqual(result.error, 'members.json unavailable');
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node scripts/session-start.test.js`
Expected: 9 passed, 4 failed (collectRole not defined)

- [ ] **Step 3: 实现 collectRole**

在 `scripts/session-start.js` 中添加：

```javascript
/**
 * Match git user to members.json and load role info.
 * @param {string} gitUser - git config user.name value
 * @param {string} projectRoot - project root directory
 * @param {object} fs - fs-compatible object (fs or stub)
 * @returns {{matched: boolean, role: string|null, name: string|null, agentFile: string|null, skills: string[], gitUser: string, error?: string}}
 */
function collectRole(gitUser, projectRoot, fs) {
  const result = { matched: false, role: null, name: null, agentFile: null, skills: [], gitUser };

  let members;
  try {
    const raw = fs.readFileSync(path.join(projectRoot, 'members.json'), 'utf-8');
    members = JSON.parse(raw);
  } catch {
    result.error = 'members.json unavailable';
    return result;
  }

  const member = members.members?.find((m) => m.git_user === gitUser);
  if (!member) return result;

  result.matched = true;
  result.role = member.default_role;
  result.name = member.name;
  result.agentFile = `agents/${member.default_role}/agent.md`;

  // List available skills for this role
  const skillsDir = path.join(projectRoot, 'agents', member.default_role, 'skills');
  try {
    const entries = fs.readdirSync(skillsDir, { withFileTypes: true });
    result.skills = entries
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();
  } catch {
    // Skills directory doesn't exist — leave skills as empty array
  }

  return result;
}
```

更新 `module.exports` 添加 `collectRole`。

- [ ] **Step 4: 运行测试确认通过**

Run: `node scripts/session-start.test.js`
Expected: 13 passed, 0 failed

- [ ] **Step 5: 提交**

```bash
git add scripts/session-start.js scripts/session-start.test.js
git commit -m "feat: add collectRole with members.json lookup and skill discovery"
```

---

### Task 6: Memory 收集（TDD）

**Files:**
- Modify: `scripts/session-start.test.js`
- Modify: `scripts/session-start.js`

- [ ] **Step 1: 添加失败测试 — collectMemory**

在测试文件中追加：

```javascript
describe('collectMemory', () => {
  it('parses memory/index.json and returns stats', () => {
    const files = {
      '/project/memory/index.json': JSON.stringify({
        themes: ['feature-a'],
        last_session: '2026-06-14T10:00:00Z',
        total_sessions: 5,
        pending_facts: 3,
        last_knowledge_sync: '2026-06-13T18:00:00Z',
      }),
    };
    const result = sessionStart.collectMemory('/project', {
      readFileSync: (fp, enc) => files[fp],
      existsSync: (fp) => fp in files,
    });
    assert.strictEqual(result.totalSessions, 5);
    assert.strictEqual(result.pendingFacts, 3);
    assert.strictEqual(result.lastSync, '2026-06-13T18:00:00Z');
  });

  it('returns null when memory/index.json does not exist', () => {
    const result = sessionStart.collectMemory('/project', {
      readFileSync: () => { throw Object.assign(new Error(), { code: 'ENOENT' }); },
      existsSync: () => false,
    });
    assert.strictEqual(result, null);
  });

  it('returns null when memory/index.json is invalid JSON', () => {
    const result = sessionStart.collectMemory('/project', {
      readFileSync: () => 'bad json',
      existsSync: () => true,
    });
    assert.strictEqual(result, null);
  });

  it('handles missing fields gracefully', () => {
    const result = sessionStart.collectMemory('/project', {
      readFileSync: () => '{}',
      existsSync: () => true,
    });
    assert.strictEqual(result.totalSessions, 0);
    assert.strictEqual(result.pendingFacts, 0);
    assert.strictEqual(result.lastSync, null);
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node scripts/session-start.test.js`
Expected: 13 passed, 4 failed (collectMemory not defined)

- [ ] **Step 3: 实现 collectMemory**

在 `scripts/session-start.js` 中添加：

```javascript
/**
 * Read memory/index.json and extract high-level stats.
 * @param {string} projectRoot
 * @param {object} fs
 * @returns {{totalSessions: number, pendingFacts: number, lastSync: string|null}|null}
 */
function collectMemory(projectRoot, fs) {
  try {
    if (!fs.existsSync(path.join(projectRoot, 'memory', 'index.json'))) return null;
    const raw = fs.readFileSync(path.join(projectRoot, 'memory', 'index.json'), 'utf-8');
    const data = JSON.parse(raw);
    return {
      totalSessions: data.total_sessions ?? 0,
      pendingFacts: data.pending_facts ?? 0,
      lastSync: data.last_knowledge_sync ?? null,
    };
  } catch {
    return null;
  }
}
```

更新 `module.exports` 添加 `collectMemory`。

- [ ] **Step 4: 运行测试确认通过**

Run: `node scripts/session-start.test.js`
Expected: 17 passed, 0 failed

- [ ] **Step 5: 提交**

```bash
git add scripts/session-start.js scripts/session-start.test.js
git commit -m "feat: add collectMemory with graceful missing-file handling"
```

---

### Task 7: Workspace 收集（TDD）

**Files:**
- Modify: `scripts/session-start.test.js`
- Modify: `scripts/session-start.js`

- [ ] **Step 1: 添加失败测试 — collectWorkspace**

在测试文件中追加：

```javascript
describe('collectWorkspace', () => {
  it('scans workspace/ and reads workflow-state.json for each theme', () => {
    const files = {
      '/project/workspace/feature-a/workflow-state.json': JSON.stringify({
        theme: 'feature-a',
        current_phase: 'design',
        phases: { design: { status: 'in_progress', artifacts: { 'PRD.md': 'pending', 'SPEC.md': 'pending' } } },
      }),
      '/project/workspace/feature-b/workflow-state.json': JSON.stringify({
        theme: 'feature-b',
        current_phase: 'review',
        phases: { review: { status: 'in_progress', artifacts: { 'review-report.md': 'pending' } } },
      }),
      '/project/workspace/empty-theme/workflow-state.json': 'invalid json',
    };
    const fs = {
      readFileSync: (fp, enc) => {
        if (fp in files) return files[fp];
        const err = new Error('ENOENT');
        err.code = 'ENOENT';
        throw err;
      },
      existsSync: (fp) => fp in files,
      readdirSync: (dirPath) => {
        if (dirPath === '/project/workspace') {
          return [
            { name: 'feature-a', isDirectory: () => true },
            { name: 'feature-b', isDirectory: () => true },
            { name: 'empty-theme', isDirectory: () => true },
            { name: 'README.md', isDirectory: () => false },
          ];
        }
        return [];
      },
      statSync: (fp) => ({ isDirectory: () => true }),
    };
    const result = sessionStart.collectWorkspace('/project', fs);
    assert.strictEqual(result.themes.length, 2);
    assert.strictEqual(result.themes[0].name, 'feature-a');
    assert.strictEqual(result.themes[0].phase, 'design');
    assert.strictEqual(result.themes[1].name, 'feature-b');
    assert.strictEqual(result.themes[1].phase, 'review');
  });

  it('returns empty themes array when workspace/ does not exist', () => {
    const fs = {
      readdirSync: () => { const e = new Error('ENOENT'); e.code = 'ENOENT'; throw e; },
      existsSync: () => false,
      readFileSync: () => { throw new Error('ENOENT'); },
    };
    const result = sessionStart.collectWorkspace('/project', fs);
    assert.deepStrictEqual(result.themes, []);
  });

  it('skips themes without workflow-state.json', () => {
    const files = {};
    const fs = {
      readFileSync: (fp) => { throw Object.assign(new Error(), { code: 'ENOENT' }); },
      existsSync: (fp) => fp in files,
      readdirSync: (dirPath) => {
        return [{ name: 'no-state', isDirectory: () => true }];
      },
    };
    const result = sessionStart.collectWorkspace('/project', fs);
    assert.deepStrictEqual(result.themes, []);
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node scripts/session-start.test.js`
Expected: 17 passed, 3 failed (collectWorkspace not defined)

- [ ] **Step 3: 实现 collectWorkspace**

在 `scripts/session-start.js` 中添加：

```javascript
/**
 * Scan workspace/ for active themes and their workflow state.
 * @param {string} projectRoot
 * @param {object} fs
 * @returns {{themes: Array<{name: string, phase: string, status: string, artifacts: object}>}}
 */
function collectWorkspace(projectRoot, fs) {
  const themes = [];
  const workspaceDir = path.join(projectRoot, 'workspace');

  let entries;
  try {
    entries = fs.readdirSync(workspaceDir, { withFileTypes: true });
  } catch {
    return { themes };
  }

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;

    const stateFile = path.join(workspaceDir, entry.name, 'workflow-state.json');
    try {
      const raw = fs.readFileSync(stateFile, 'utf-8');
      const state = JSON.parse(raw);
      themes.push({
        name: state.theme || entry.name,
        phase: state.current_phase || 'unknown',
        status: state.phases?.[state.current_phase]?.status || 'unknown',
        artifacts: state.phases?.[state.current_phase]?.artifacts || {},
      });
    } catch {
      // Skip themes without valid workflow-state.json
    }
  }

  return { themes };
}
```

更新 `module.exports` 添加 `collectWorkspace`。

- [ ] **Step 4: 运行测试确认通过**

Run: `node scripts/session-start.test.js`
Expected: 20 passed, 0 failed

- [ ] **Step 5: 提交**

```bash
git add scripts/session-start.js scripts/session-start.test.js
git commit -m "feat: add collectWorkspace with theme scanning and state parsing"
```

---

### Task 8: Knowledge 摘要收集（TDD）

**Files:**
- Modify: `scripts/session-start.test.js`
- Modify: `scripts/session-start.js`

- [ ] **Step 1: 添加失败测试 — collectKnowledge**

在测试文件中追加：

```javascript
describe('collectKnowledge', () => {
  it('extracts summaries from knowledge files', () => {
    const files = {
      '/project/knowledge/stable/architecture.md': '## 技术栈\n- 前端：React + TypeScript\n- 后端：Fastify + TypeScript\n',
      '/project/knowledge/stable/coding-standards.md': '## 安全规范\n- SQL 查询使用参数化\n- 用户输入必须校验\n',
      '/project/knowledge/stable/design-system.md': '## 组件库\n- Ant Design 5.x\n## 色彩系统\n- Primary: #1677ff\n',
      '/project/knowledge/dynamic/business-rules.md': '## 当前有效规则\n- 规则一\n- 规则二\n- 规则三\n',
      '/project/knowledge/dynamic/decisions.md': '### 2026-01-01 第一个决策\n### 2026-02-01 第二个决策\n',
    };
    const result = sessionStart.collectKnowledge('/project', {
      readFileSync: (fp, enc) => files[fp],
      existsSync: (fp) => fp in files,
    });
    assert.ok(result.stable.architecture.includes('React + TypeScript'));
    assert.ok(result.stable.codingStandards.includes('SQL 查询使用参数化'));
    assert.ok(result.stable.designSystem.includes('#1677ff'));
    assert.strictEqual(result.dynamic.businessRulesCount, 3);
    assert.strictEqual(result.dynamic.decisionsCount, 2);
  });

  it('returns minimal info when knowledge files are missing', () => {
    const result = sessionStart.collectKnowledge('/project', {
      readFileSync: () => { throw Object.assign(new Error(), { code: 'ENOENT' }); },
      existsSync: () => false,
    });
    assert.strictEqual(result.stable.architecture, null);
    assert.strictEqual(result.stable.codingStandards, null);
    assert.strictEqual(result.stable.designSystem, null);
    assert.strictEqual(result.dynamic.businessRulesCount, null);
    assert.strictEqual(result.dynamic.decisionsCount, null);
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node scripts/session-start.test.js`
Expected: 20 passed, 2 failed (collectKnowledge not defined)

- [ ] **Step 3: 实现 collectKnowledge**

在 `scripts/session-start.js` 中添加：

```javascript
/**
 * Extract summaries from knowledge/ markdown files.
 * @param {string} projectRoot
 * @param {object} fs
 * @returns {{stable: {architecture: string|null, codingStandards: string|null, designSystem: string|null}, dynamic: {businessRulesCount: number|null, decisionsCount: number|null}}}
 */
function collectKnowledge(projectRoot, fs) {
  const result = {
    stable: { architecture: null, codingStandards: null, designSystem: null },
    dynamic: { businessRulesCount: null, decisionsCount: null },
  };

  // Architecture — extract first 2 tech stack items
  try {
    const arch = fs.readFileSync(path.join(projectRoot, 'knowledge/stable/architecture.md'), 'utf-8');
    const techSection = arch.match(/## 技术栈\n([\s\S]*?)(?=\n##|$)/);
    if (techSection) {
      const items = techSection[1].match(/- .+/g);
      if (items) result.stable.architecture = items.slice(0, 2).map(s => s.replace(/^- /, '').trim()).join(', ');
    }
  } catch {}

  // Coding standards — extract first 2 security rules
  try {
    const standards = fs.readFileSync(path.join(projectRoot, 'knowledge/stable/coding-standards.md'), 'utf-8');
    const secSection = standards.match(/## 安全规范\n([\s\S]*?)(?=\n##|$)/);
    if (secSection) {
      const items = secSection[1].match(/- .+/g);
      if (items) result.stable.codingStandards = items.slice(0, 2).map(s => s.replace(/^- /, '').trim()).join('; ');
    }
  } catch {}

  // Design system — extract component library + primary color
  try {
    const ds = fs.readFileSync(path.join(projectRoot, 'knowledge/stable/design-system.md'), 'utf-8');
    const compLib = ds.match(/## 组件库\n- (.+)/);
    const primary = ds.match(/Primary: (#[0-9a-fA-F]+)/);
    const parts = [];
    if (compLib) parts.push(compLib[1].trim());
    if (primary) parts.push(primary[1].trim());
    if (parts.length) result.stable.designSystem = parts.join(', ');
  } catch {}

  // Business rules — count entries under "当前有效规则"
  try {
    const br = fs.readFileSync(path.join(projectRoot, 'knowledge/dynamic/business-rules.md'), 'utf-8');
    const rulesSection = br.match(/## 当前有效规则\n([\s\S]*?)(?=\n##|$)/);
    if (rulesSection) {
      result.dynamic.businessRulesCount = (rulesSection[1].match(/\n- /g) || []).length;
    }
  } catch {}

  // Decisions — count ### headers
  try {
    const decisions = fs.readFileSync(path.join(projectRoot, 'knowledge/dynamic/decisions.md'), 'utf-8');
    result.dynamic.decisionsCount = (decisions.match(/^### /gm) || []).length;
  } catch {}

  return result;
}
```

更新 `module.exports` 添加 `collectKnowledge`。

- [ ] **Step 4: 运行测试确认通过**

Run: `node scripts/session-start.test.js`
Expected: 22 passed, 0 failed

- [ ] **Step 5: 提交**

```bash
git add scripts/session-start.js scripts/session-start.test.js
git commit -m "feat: add collectKnowledge with markdown summary extraction"
```

---

### Task 9: 输出格式化 + main 入口（TDD）

**Files:**
- Modify: `scripts/session-start.test.js`
- Modify: `scripts/session-start.js`

- [ ] **Step 1: 添加失败测试 — formatOutput + main**

在测试文件中追加：

```javascript
describe('formatOutput', () => {
  const roleData = {
    matched: true,
    role: 'tech-lead',
    name: '李四',
    agentFile: 'agents/tech-lead/agent.md',
    skills: ['write-code', 'write-plan', 'write-spec'],
    gitUser: 'lisi',
  };

  const workspaceData = {
    themes: [
      { name: 'feature-a', phase: 'design', status: 'in_progress', artifacts: { 'PRD.md': 'approved' } },
    ],
  };

  const memoryData = { totalSessions: 5, pendingFacts: 3, lastSync: '2026-06-13T18:00:00Z' };

  const knowledgeData = {
    stable: { architecture: 'React, Fastify', codingStandards: 'SQL参数化; 输入校验', designSystem: 'Ant Design, #1677ff' },
    dynamic: { businessRulesCount: 3, decisionsCount: 2 },
  };

  const gitLog = ['abc1234 2 hours ago feat: add feature'];

  it('renders all five sections when all data is available', () => {
    const output = sessionStart.formatOutput(roleData, workspaceData, memoryData, knowledgeData, gitLog);
    assert.match(output, /👤 ROLE/);
    assert.match(output, /git user:\s+lisi/);
    assert.match(output, /role:\s+tech-lead/);
    assert.match(output, /skills:\s+write-code, write-plan, write-spec/);
    assert.match(output, /📊 WORKSPACE/);
    assert.match(output, /feature-a\s+design/);
    assert.match(output, /🧠 MEMORY/);
    assert.match(output, /total sessions:\s+5/);
    assert.match(output, /📚 KNOWLEDGE/);
    assert.match(output, /React/);
    assert.match(output, /📝 RECENT GIT/);
    assert.match(output, /abc1234/);
  });

  it('shows unmatched role gracefully', () => {
    const unmatched = { matched: false, role: null, name: null, agentFile: null, skills: [], gitUser: 'unknown' };
    const output = sessionStart.formatOutput(unmatched, { themes: [] }, null, null, []);
    assert.match(output, /role:\s+❌ 未匹配/);
  });

  it('shows "No active workspace themes" when empty', () => {
    const output = sessionStart.formatOutput(roleData, { themes: [] }, null, null, []);
    assert.match(output, /No active workspace themes/);
  });

  it('omits MEMORY section when memory data is null', () => {
    const output = sessionStart.formatOutput(roleData, workspaceData, null, null, []);
    assert.doesNotMatch(output, /🧠 MEMORY/);
  });

  it('omits RECENT GIT section when gitLog is empty', () => {
    const output = sessionStart.formatOutput(roleData, workspaceData, memoryData, null, []);
    assert.doesNotMatch(output, /📝 RECENT GIT/);
  });

  it('shows sections header and footer', () => {
    const output = sessionStart.formatOutput(roleData, { themes: [] }, null, null, []);
    assert.match(output, /Project Context Briefing/);
    assert.match(output, /═/);
  });
});

describe('main', () => {
  it('outputs plain text when platform is claude', async () => {
    const lines = [];
    const fakeConsole = { log: (s) => lines.push(s) };
    const env = { CLAUDE_PROJECT_DIR: '/test-project' };
    const deps = {
      env,
      cwd: '/test-project',
      fs: {
        readFileSync: () => '{}',
        existsSync: () => false,
        readdirSync: () => [],
      },
      execSync: () => Buffer.from('zhangsan'),
      console: fakeConsole,
    };
    await sessionStart.main(deps);
    const output = lines.join('\n');
    assert.match(output, /👤 ROLE/);
    assert.doesNotMatch(output, /^\{"additional_context"/);
  });

  it('outputs JSON when platform is cursor', async () => {
    const lines = [];
    const deps = {
      env: { CURSOR_PROJECT_DIR: '/test-project' },
      cwd: '/test-project',
      fs: {
        readFileSync: () => '{}',
        existsSync: () => false,
        readdirSync: () => [],
      },
      execSync: () => Buffer.from('zhangsan'),
      console: { log: (s) => lines.push(s) },
    };
    await sessionStart.main(deps);
    const output = lines.join('\n');
    const parsed = JSON.parse(output);
    assert.ok(typeof parsed.additional_context === 'string');
    assert.match(parsed.additional_context, /👤 ROLE/);
  });
});
```

- [ ] **Step 2: 运行测试确认失败**

Run: `node scripts/session-start.test.js`
Expected: 22 passed, 8 failed (formatOutput + main not defined)

- [ ] **Step 3: 实现 formatOutput + main**

在 `scripts/session-start.js` 中替换现有的 `main()` 调用和添加 `formatOutput`：

```javascript
/**
 * Assemble the five-section briefing text.
 * @param {object} role
 * @param {object} workspace
 * @param {object|null} memory
 * @param {object|null} knowledge
 * @param {string[]|null} gitLog
 * @returns {string}
 */
function formatOutput(role, workspace, memory, knowledge, gitLog) {
  const lines = [];
  const sep = '═'.repeat(46);

  lines.push(sep);
  lines.push('  Project Context Briefing');
  lines.push(sep);
  lines.push('');

  // ROLE section
  lines.push('👤 ROLE');
  lines.push(`  git user:     ${role.gitUser}`);
  if (role.matched) {
    lines.push(`  role:         ${role.role} (${role.name})`);
    lines.push(`  agent file:   ${role.agentFile}`);
    lines.push(`  skills:       ${role.skills.join(', ') || '(none)'}`);
  } else if (role.error) {
    lines.push(`  role:         ${role.error}`);
  } else {
    lines.push('  role:         ❌ 未匹配（members.json 无此用户）');
  }
  lines.push('');

  // WORKSPACE section
  lines.push('📊 WORKSPACE');
  if (workspace.themes.length === 0) {
    lines.push('  No active workspace themes');
  } else {
    lines.push(`  themes:       ${workspace.themes.length} active`);
    for (const theme of workspace.themes) {
      lines.push(`  ${theme.name}:   ${theme.phase} — ${theme.status}`);
    }
  }
  lines.push('');

  // MEMORY section (optional)
  if (memory) {
    lines.push('🧠 MEMORY');
    lines.push(`  total sessions:   ${memory.totalSessions}`);
    lines.push(`  pending facts:    ${memory.pendingFacts}`);
    lines.push(`  last sync:        ${memory.lastSync || 'never'}`);
    lines.push('');
  }

  // KNOWLEDGE section (optional)
  if (knowledge) {
    const { stable, dynamic } = knowledge;
    const hasStable = stable.architecture || stable.codingStandards || stable.designSystem;
    const hasDynamic = dynamic.businessRulesCount !== null || dynamic.decisionsCount !== null;
    if (hasStable || hasDynamic) {
      lines.push('📚 KNOWLEDGE');
      if (hasStable) {
        lines.push('  stable:');
        if (stable.architecture) lines.push(`    - architecture.md — ${stable.architecture}`);
        if (stable.codingStandards) lines.push(`    - coding-standards.md — ${stable.codingStandards}`);
        if (stable.designSystem) lines.push(`    - design-system.md — ${stable.designSystem}`);
      }
      if (hasDynamic) {
        lines.push('  dynamic:');
        if (dynamic.businessRulesCount !== null) lines.push(`    - business-rules.md — ${dynamic.businessRulesCount} rules`);
        if (dynamic.decisionsCount !== null) lines.push(`    - decisions.md — ${dynamic.decisionsCount} decisions`);
      }
      lines.push('');
    }
  }

  // RECENT GIT section
  if (gitLog && gitLog.length > 0) {
    lines.push('📝 RECENT GIT (last 3)');
    for (const entry of gitLog) {
      lines.push(`  ${entry}`);
    }
    lines.push('');
  }

  lines.push(sep);

  return lines.join('\n');
}

/**
 * Main entry point. Collects all context and outputs formatted briefing.
 * @param {object} [deps] - dependency injection for testing
 */
async function main(deps) {
  const env = deps?.env || process.env;
  const cwd = deps?.cwd || process.cwd();
  const fs_ = deps?.fs || fs;
  const exec = deps?.execSync || execSync;
  const console_ = deps?.console || console;

  const platform = detectPlatform(env);
  const projectRoot = getProjectRoot(env, cwd);

  const gitUser = collectGitUser(exec);
  const role = collectRole(gitUser, projectRoot, fs_);
  const workspace = collectWorkspace(projectRoot, fs_);
  const memory = collectMemory(projectRoot, fs_);
  const knowledge = collectKnowledge(projectRoot, fs_);
  const gitLog = collectRecentGit(exec, 3);

  const text = formatOutput(role, workspace, memory, knowledge, gitLog);

  if (platform === 'cursor') {
    console_.log(JSON.stringify({ additional_context: text }));
  } else {
    console_.log(text);
  }
}

module.exports = {
  detectPlatform,
  getProjectRoot,
  collectGitUser,
  collectRecentGit,
  collectRole,
  collectMemory,
  collectWorkspace,
  collectKnowledge,
  formatOutput,
  main,
};

if (require.main === module) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
```

- [ ] **Step 4: 运行测试确认通过**

Run: `node scripts/session-start.test.js`
Expected: 30 passed, 0 failed

- [ ] **Step 5: 提交**

```bash
git add scripts/session-start.js scripts/session-start.test.js
git commit -m "feat: add formatOutput and main with dual-platform output support"
```

---

### Task 10: 真实环境集成验证

**Files:**
- None (verification only)

- [ ] **Step 1: 验证脚本可在真实项目中运行**

Run: `node scripts/session-start.js`
Expected: 输出五区块简报，包含当前 git user、角色（未匹配，因为 members.json 为空数组）、workspace 状态

- [ ] **Step 2: 验证 Cursor JSON 模式输出**

Run: `CURSOR_PROJECT_DIR=$(pwd) node scripts/session-start.js`
Expected: stdout 是合法 JSON，`additional_context` 字段包含五区块文本

- [ ] **Step 3: 验证脚本超时不阻塞（快速检查）**

Run: `timeout 3 node scripts/session-start.js || echo "Timeout test passed"`
Expected: 2 秒内完成

- [ ] **Step 4: 验证 .claude/settings.json 和 .cursor/hooks.json 都存在且合法**

Run: `python3 -c "import json; json.load(open('.claude/settings.json')); json.load(open('.cursor/hooks.json')); print('Both configs valid')"`
Expected: `Both configs valid`

- [ ] **Step 5: 提交最终验证**

```bash
git add -A
git commit -m "chore: final verification — all hook configs and startup script verified"
```

---

## 自审清单

1. **Spec coverage**: 所有 spec 中的函数（detectPlatform, getProjectRoot, collectGitUser, collectRole, collectWorkspace, collectMemory, collectKnowledge, collectRecentGit, formatOutput, main）都有对应 Task。两个钩子配置文件各有一个 Task。异常处理（missing files, invalid JSON, empty output）在测试用例中覆盖。

2. **Placeholder scan**: 无 TBD/TODO。所有步骤包含完整代码，所有测试包含具体断言。

3. **Type consistency**: `collectRole` 返回值结构在 Task 5 定义，在 Task 9 的 `formatOutput` 测试中保持一致使用。所有函数签名和返回值类型在各 Task 中一致。

---

*Plan ready for execution. 10 tasks, estimated 1-1.5 hours.*
