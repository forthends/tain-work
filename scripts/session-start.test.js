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

// Run tests if executed directly
if (require.main === module) {
  require('node:test').run({ files: [__filename] });
}
