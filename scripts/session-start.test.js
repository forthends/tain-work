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

// Run tests if executed directly
if (require.main === module) {
  require('node:test').run({ files: [__filename] });
}
