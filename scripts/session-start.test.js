// scripts/session-start.test.js
const { describe, it } = require('node:test');
const assert = require('node:assert');

const sessionStart = require('./session-start.js');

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
    assert.deepStrictEqual(result.skills, ['draw-prototype', 'generate-checklist', 'write-acceptance-report', 'write-prd']);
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
    assert.match(output, /feature-a:\s+design/);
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
    const deps = {
      env: { CLAUDE_PROJECT_DIR: '/test-project' },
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

// Run tests if executed directly
if (require.main === module) {
  require('node:test').run({ files: [__filename] });
}
