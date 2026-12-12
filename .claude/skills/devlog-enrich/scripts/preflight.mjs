#!/usr/bin/env node
// Preflight for the devlog-enrich skill: checks that this machine can run the skill and prints the fix for
// whatever is missing. Plain Node, no dependencies, Windows / macOS / Linux.
//
//   node .claude/skills/devlog-enrich/scripts/preflight.mjs           one PASS / WARN / FAIL line per check
//   node .claude/skills/devlog-enrich/scripts/preflight.mjs --json    the same as JSON, plus what was discovered
//   node .claude/skills/devlog-enrich/scripts/preflight.mjs --state   only the Perforce workspace state, as JSON
//
// Exit code 0 when every required check passes, 1 otherwise. It only reads: nothing is installed, synced or saved.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import os from 'node:os';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const platform = process.platform === 'win32' ? 'win' : process.platform === 'darwin' ? 'mac' : 'linux';
const args = new Set(process.argv.slice(2));
const SETUP = '.claude/skills/devlog-enrich/references/setup.md';
const CONFIG = '.claude/devlog-enrich.local.json';

const results = [];
const facts = { platform, root };

const fixes = {
  node: {
    win: 'winget install OpenJS.NodeJS.LTS   (then open a new terminal)',
    mac: 'brew install node',
    linux: 'Install Node.js 22 or later from https://nodejs.org or your package manager',
  },
  git: {
    win: 'winget install Git.Git   (then open a new terminal)',
    mac: 'brew install git   (or: xcode-select --install)',
    linux: 'sudo apt install git   (or your distribution\'s equivalent)',
  },
  p4: {
    win: 'winget install Perforce.P4V   (the P4 Apps installer; keep "Command-Line Client (P4)" ticked, then open a new terminal)',
    mac: 'brew install --cask p4',
    linux: 'Install the "helix-cli" package from https://package.perforce.com',
  },
  p4env: {
    win: 'p4 set P4PORT=<server address from team onboarding>   and   p4 set P4USER=<your Perforce user>',
    mac: 'p4 set P4PORT=<server address from team onboarding>   and   p4 set P4USER=<your Perforce user>',
    linux: 'export P4PORT=<server address from team onboarding> and P4USER=<your Perforce user> in your shell profile',
  },
  ffmpeg: { win: 'winget install Gyan.FFmpeg', mac: 'brew install ffmpeg', linux: 'sudo apt install ffmpeg' },
  blender: { win: 'winget install BlenderFoundation.Blender', mac: 'brew install --cask blender', linux: 'sudo snap install blender --classic' },
};
const fix = name => fixes[name][platform];

function run(cmd, cmdArgs, options = {}) {
  const r = spawnSync(cmd, cmdArgs, { encoding: 'utf8', timeout: 20000, cwd: root, windowsHide: true, ...options });
  return {
    ok: !r.error && r.status === 0,
    missing: r.error?.code === 'ENOENT',
    timedOut: r.error?.code === 'ETIMEDOUT',
    out: (r.stdout || '').trim(),
    err: ((r.stderr || '').trim() || r.error?.message || ''),
  };
}

// Parses `p4 -ztag` output. A new record starts whenever the first key of the first record comes round again.
function ztag(text) {
  const records = [];
  let firstKey = null;
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    const match = /^\.\.\. (\S+) ?(.*)$/.exec(line);
    if (!match) continue;
    if (firstKey === null) firstKey = match[1];
    if (match[1] === firstKey || !current) records.push(current = {});
    current[match[1]] = match[2];
  }
  return records;
}

function record(level, name, status, detail, howToFix) {
  results.push({ name, level, status, detail, fix: status === 'PASS' ? undefined : howToFix });
}
const pass = (level, name, detail) => record(level, name, 'PASS', detail);
const fail = (name, detail, howToFix) => record('required', name, 'FAIL', detail, howToFix);
const warn = (level, name, detail, howToFix) => record(level, name, 'WARN', detail, howToFix);
const skip = (level, name, because) => record(level, name, 'SKIP', 'not checked: ' + because);

function readConfig() {
  const path = join(root, CONFIG);
  if (!existsSync(path)) return {};
  try { return JSON.parse(readFileSync(path, 'utf8')); }
  catch (error) { warn('optional', 'local config', CONFIG + ' is not valid JSON: ' + error.message, 'Fix or delete ' + CONFIG); return {}; }
}

// ---- The site repository -------------------------------------------------------------------------------------

function checkRepository() {
  const major = Number(process.versions.node.split('.')[0]);
  if (major >= 22) pass('required', 'node', 'v' + process.versions.node);
  else fail('node', 'v' + process.versions.node + ' is older than 22', fix('node'));

  const git = run('git', ['--version']);
  if (git.ok) pass('required', 'git', git.out);
  else fail('git', git.missing ? 'git is not on PATH' : git.err, fix('git'));

  const isSite = existsSync(join(root, 'templates/devlog-entry.md')) && existsSync(join(root, 'src/content/posts'));
  if (isSite) pass('required', 'devlog repository', root);
  else fail('devlog repository', 'templates/devlog-entry.md or src/content/posts is missing under ' + root, 'Run this from a clone of the devlog site repository');

  if (existsSync(join(root, 'node_modules/astro/package.json'))) pass('required', 'site dependencies', 'node_modules is installed');
  else fail('site dependencies', 'node_modules is missing or incomplete', 'npm ci');

  if (!git.ok) skip('required', 'pre-push check', 'git is missing');
  else {
    const hooks = run('git', ['config', 'core.hooksPath']);
    if (hooks.out === '.githooks') pass('required', 'pre-push check', 'core.hooksPath is .githooks');
    else fail('pre-push check', 'the pre-push entry check is not enabled', 'npm ci   (or: git config core.hooksPath .githooks)');
  }

  const authorsDir = join(root, 'src/content/authors');
  const profiles = existsSync(authorsDir) ? readdirSync(authorsDir).filter(name => name.endsWith('.json')) : [];
  facts.authorProfiles = profiles.map(name => name.replace(/\.json$/, ''));
  if (profiles.length) pass('optional', 'author profiles', profiles.length + ' local profile(s)');
  else warn('optional', 'author profiles', 'no local author profiles; the preview shows no names and credits cannot be checked',
    'Register with /devlog-access in Discord, then: npm run sync:authors');
}

// ---- Perforce ------------------------------------------------------------------------------------------------

function checkPerforce(config) {
  const later = ['perforce settings', 'perforce server', 'perforce login', 'project stream', 'depot read access'];
  const skipRest = (from, because) => { for (const name of later.slice(from)) skip('required', name, because); skip('tier-c', 'workspace on this machine', because); };

  const version = run('p4', ['-V']);
  if (!version.ok) {
    fail('p4 command line', version.missing ? 'p4 is not on PATH' : version.err, fix('p4'));
    return skipRest(0, 'p4 is missing');
  }
  pass('required', 'p4 command line', (/Rev\. (\S+)/.exec(version.out) || [, 'installed'])[1]);

  const settings = Object.fromEntries(run('p4', ['set', '-q']).out.split(/\r?\n/).map(line => /^(P4[A-Z_]+)=(.*)$/.exec(line)).filter(Boolean).map(m => [m[1], m[2]]));
  const port = process.env.P4PORT || settings.P4PORT;
  const user = process.env.P4USER || settings.P4USER;
  if (!port || !user) {
    fail('perforce settings', (!port ? 'P4PORT' : 'P4USER') + ' is not set', fix('p4env'));
    return skipRest(1, 'Perforce settings are missing');
  }
  pass('required', 'perforce settings', 'P4PORT and P4USER are set');

  const info = run('p4', ['-ztag', 'info']);
  if (!info.ok) {
    const untrusted = /p4 trust|authenticity|fingerprint/i.test(info.err);
    fail('perforce server', untrusted ? 'the server is not trusted on this machine yet' : info.timedOut ? 'the server did not answer within 20 seconds' : info.err.split(/\r?\n/).map(line => line.trim()).filter(Boolean).slice(0, 2).join(' '),
      untrusted ? 'p4 trust   (compare the fingerprint with the one in team onboarding before answering yes)'
        : 'Check the network or VPN, and that P4PORT is the address from team onboarding');
    return skipRest(2, 'the server cannot be reached');
  }
  pass('required', 'perforce server', 'reachable');

  const login = run('p4', ['login', '-s']);
  if (!login.ok) {
    fail('perforce login', 'no valid ticket for ' + user, 'p4 login   (type the password yourself; the skill never handles it)');
    return skipRest(3, 'not logged in');
  }
  pass('required', 'perforce login', (/ticket expires in .*/.exec(login.out) || [login.out])[0].replace(/\.$/, ''));

  const clients = ztag(run('p4', ['-ztag', 'clients', '-u', user]).out);
  let stream = config.stream;
  if (!stream) {
    let candidates = [...new Set(clients.map(client => client.Stream).filter(Boolean))];
    if (!candidates.length) candidates = ztag(run('p4', ['-ztag', 'streams']).out).map(s => s.Stream).filter(Boolean);
    const named = candidates.filter(candidate => /heritage/i.test(candidate));
    if (named.length === 1) stream = named[0];
    else if (candidates.length === 1) stream = candidates[0];
    else {
      facts.streamCandidates = named.length ? named : candidates;
      fail('project stream', facts.streamCandidates.length ? 'several streams could be the project: ' + facts.streamCandidates.join(', ') : 'no stream is visible to ' + user,
        'Ask which stream holds the game project, then save {"stream": "//depot/Stream"} in ' + CONFIG);
      return skipRest(4, 'the project stream is not known');
    }
  }
  facts.stream = stream;
  pass('required', 'project stream', stream + (config.stream ? ' (from ' + CONFIG + ')' : ' (discovered)'));

  const latest = run('p4', ['changes', '-m1', '-s', 'submitted', stream + '/...']);
  const change = /^Change (\d+) on (\S+)/.exec(latest.out);
  if (latest.ok && change) { facts.headChange = Number(change[1]); pass('required', 'depot read access', 'latest submitted changelist is ' + change[1] + ' (' + change[2] + ')'); }
  else fail('depot read access', (latest.err || 'no submitted changelists are visible').split(/\r?\n/)[0], 'Ask the depot admin for read access to ' + stream);

  const host = os.hostname().toLowerCase();
  const here = clients.filter(client => client.Stream === stream && (!client.Host || client.Host.toLowerCase() === host) && existsSync(client.Root || ''));
  const workspace = config.client ? clients.find(client => client.client === config.client) : here[0];
  if (workspace) {
    facts.client = workspace.client;
    facts.clientRoot = workspace.Root;
    pass('tier-c', 'workspace on this machine', workspace.client + (here.length > 1 && !config.client ? ' (first of ' + here.length + '; save {"client": "..."} in ' + CONFIG + ' to choose)' : ''));
  } else {
    warn('tier-c', 'workspace on this machine', 'no workspace of ' + stream + ' has its root on this machine; reading history and files still works, editor captures do not',
      'Create a workspace for the stream in P4V and sync it (see ' + SETUP + ')');
  }
}

function workspaceState(client) {
  if (!client) return { client: null };
  const have = /^Change (\d+)/.exec(run('p4', ['-c', client, 'changes', '-m1', '//' + client + '/...#have']).out);
  const opened = run('p4', ['-c', client, 'opened']).out.split(/\r?\n/).filter(line => line.startsWith('//'));
  const pending = run('p4', ['-c', client, 'changes', '-s', 'pending', '-c', client]).out.split(/\r?\n/).filter(line => line.startsWith('Change'));
  return { client, haveChange: have ? Number(have[1]) : null, openedFiles: opened.length, pendingChangelists: pending.length };
}

// ---- Optional tools ------------------------------------------------------------------------------------------

function checkOptionalTools() {
  for (const [tool, flag, purpose] of [['ffmpeg', '-version', 'converting clips and screenshots'], ['blender', '--version', 'rendering FBX or GLB source art']]) {
    const found = run(tool, [flag]);
    if (found.ok) pass('optional', tool, found.out.split(/\r?\n/)[0].slice(0, 60));
    else warn('optional', tool, 'not on PATH; the skill skips ' + purpose, fix(tool));
  }
}

// ---- Report --------------------------------------------------------------------------------------------------

const config = readConfig();
if (args.has('--state')) {
  checkPerforce(config);
  console.log(JSON.stringify(workspaceState(facts.client)));
  process.exit(facts.client ? 0 : 1);
}

checkRepository();
checkPerforce(config);
checkOptionalTools();
if (facts.client) facts.workspaceState = workspaceState(facts.client);

const failed = results.filter(result => result.status === 'FAIL');
const warned = results.filter(result => result.status === 'WARN');
if (args.has('--json')) {
  console.log(JSON.stringify({ ok: failed.length === 0, results, facts }, null, 2));
} else {
  for (const result of results) {
    console.log(result.status.padEnd(5) + ' ' + ('[' + result.level + ']').padEnd(11) + ' ' + result.name + ': ' + result.detail);
    if (result.fix) console.log('      fix: ' + result.fix);
  }
  if (facts.workspaceState) console.log('\nWorkspace state: have changelist ' + facts.workspaceState.haveChange + ', ' + facts.workspaceState.openedFiles + ' opened file(s), ' + facts.workspaceState.pendingChangelists + ' pending changelist(s)');
  console.log('\n' + (failed.length ? failed.length + ' required check(s) failed. Fix them, then run this again. Full walkthrough: ' + SETUP
    : 'Ready.' + (warned.length ? ' ' + warned.length + ' warning(s): the skill runs with reduced scope.' : '')));
}
process.exit(failed.length ? 1 : 0);
