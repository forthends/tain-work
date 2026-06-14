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

/**
 * Match git user to members.json and load role info.
 * @param {string} gitUser - git config user.name value
 * @param {string} projectRoot - project root directory
 * @param {object} fs - fs-compatible object (fs or stub)
 * @returns {{matched: boolean, role: string|null, name: string|null, agentFile: string|null, skills: string[], gitUser: string, error?: string}}
 */
function collectRole(gitUser, projectRoot, deps) {
  const result = { matched: false, role: null, name: null, agentFile: null, skills: [], gitUser };

  let members;
  try {
    const raw = deps.readFileSync(path.join(projectRoot, 'members.json'), 'utf-8');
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
    const entries = deps.readdirSync(skillsDir, { withFileTypes: true });
    result.skills = entries
      .filter((e) => e.isDirectory())
      .map((e) => e.name)
      .sort();
  } catch {
    // Skills directory doesn't exist — leave skills as empty array
  }

  return result;
}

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
      result.dynamic.businessRulesCount = (rulesSection[1].match(/- .+/g) || []).length;
    }
  } catch {}

  // Decisions — count ### headers
  try {
    const decisions = fs.readFileSync(path.join(projectRoot, 'knowledge/dynamic/decisions.md'), 'utf-8');
    result.dynamic.decisionsCount = (decisions.match(/^### /gm) || []).length;
  } catch {}

  return result;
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
};

// Standalone execution
if (require.main === module) {
  main(process.env, process.cwd()).catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
