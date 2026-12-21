// Local preflight for a small, public source tree. Never print matched content.
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const max = 8 * 1024 * 1024;
const denied =
  /(?:^|\/)(?:\.env(?!\.example$)[^/]*|\.tk(?:\.[^/]*)?|\.npmrc|\.netrc|\.ssh|\.aws|\.gitmodules|\.config|id_(?:rsa|ed25519)|node_modules|data|exports|private|uploads|secrets?|credentials[^/]*|[^/]*\.(?:log|zip|pem|key|pfx|p12|sqlite\d*|db|bak|sql|dump|har|blend|mp4|mov))(?:$|\/)/i;
const patterns = [
  ['private key', /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/],
  [
    'credential',
    /\b(?:gh[pousr]_[A-Za-z0-9_]{30,}|github_pat_\w{30,}|sk-[\w-]{20,}|AKIA[A-Z0-9]{16}|AIza[\w-]{35}|xox[baprs]-[\w-]{10,})/,
  ],
  [
    'assigned secret',
    /(?:api[_-]?key|password|passwd|token|secret|fal_key)["']?\s*[:=]\s*["']?[\w+/.:=-]{12,}/i,
  ],
  ['auth header', /\bBearer [\w.+/=-]{15,}/i],
  ['credential URL', /[\w+.-]+:\/\/[^\s/:'"]+:[^\s/@'"]+@/],
  [
    'user directory',
    /(?:[A-Z]:[\\/]+(?:Users|Documents and Settings)[\\/]|\/(?:Users|home)\/[\w.-]+\/)/i,
  ],
  ['private network', /\b(?:192\.168|10\.\d{1,3}|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b/],
  [
    'email',
    /[\w.+-]+@(?!users\.noreply\.github\.com\b|example\.(?:com|invalid)\b)[\w.-]+\.[a-z]{2,}\b/i,
  ],
];
export function inspect(name, bytes) {
  const results = [];
  if (denied.test(name)) results.push('restricted path');
  if (bytes.length > max) results.push('large file');
  const text = bytes.toString('utf8');
  for (const [rule, re] of patterns) if (re.test(name) || re.test(text)) results.push(rule);
  if (bytes.includes(0) && !/\.(?:png|gif|webp|jpg)$/i.test(name)) results.push('unreviewed binary');
  return results;
}
export function audit() {
  const git = (...args) =>
    execFileSync('git', args, { maxBuffer: 32 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
  const list = (...args) =>
    git(...args)
      .toString()
      .split('\0')
      .filter(Boolean);
  const seen = new Set(),
    issues = new Set();
  function report(label, rules) {
    for (const rule of rules) issues.add(label + ' — ' + rule);
  }
  function blob(source, entry) {
    const [info, ...path] = entry.split('\t'),
      name = path.join('\t');
    const [mode, , hash] = info.split(' ');
    if (!/^100(644|755)$/.test(mode)) return report(source, ['symlink or non-file']);
    const id = name + ' ' + hash;
    if (seen.has(id)) return;
    seen.add(id);
    if (+git('cat-file', '-s', hash) > max) return report(source, ['large file']);
    report(source + ' ' + name, inspect(name, git('cat-file', 'blob', hash)));
  }
  const paths = list('ls-files', '--cached', '--others', '--exclude-standard', '-z');
  for (const name of paths) {
    if (!existsSync(name)) {
      report(name, ['missing path']);
      continue;
    }
    const stat = lstatSync(name);
    if (!stat.isFile() || stat.size > max) report(name, ['non-file or large file']);
    else report('worktree ' + name, inspect(name, readFileSync(name)));
  }
  for (const row of list('ls-files', '--stage', '-z')) {
    blob('index', row.replace(/^(\d+) ([0-9a-f]+) \d\t/, '$1 blob $2\t'));
  }
  const commits = git('rev-list', '--all').toString().split(/\s+/).filter(Boolean);
  for (const sha of commits) {
    const source = sha.slice(0, 10);
    report(source, inspect('commit', git('cat-file', 'commit', sha)));
    for (const row of list('ls-tree', '-rz', sha)) blob(source, row);
  }
  console.log(
    'Checked',
    paths.length,
    'paths,',
    seen.size,
    'distinct Git files and',
    commits.length,
    'commits.',
  );
  for (const issue of issues) console.error(issue);
  return issues.size;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    if (audit()) process.exitCode = 1;
  } catch {
    console.error('Audit incomplete. Run from the root of a Git checkout with full history.');
    process.exitCode = 2;
  }
}
