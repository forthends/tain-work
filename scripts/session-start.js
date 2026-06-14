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

module.exports = {
  detectPlatform,
  getProjectRoot,
  collectGitUser,
  collectRecentGit,
};

// Standalone execution
if (require.main === module) {
  main(process.env, process.cwd()).catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
