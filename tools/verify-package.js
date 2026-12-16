// Run through npm so the same npm CLI and Node binary are used on all platforms.
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const dir = mkdtempSync(join(tmpdir(), 'isolated-consumer-'));
const run = (args, cwd) => execFileSync(process.execPath, args, { cwd, encoding: 'utf8' });
const npm = (args, cwd) => run([process.env.npm_execpath, ...args,
  '--offline', '--no-audit', '--no-fund', '--ignore-scripts', '--cache', join(dir,'cache')], cwd);
try {
  const [{filename}] = JSON.parse(npm(['pack', '--json', '--pack-destination', dir], process.cwd()));
  writeFileSync(join(dir, 'package.json'), '{"private":true,"type":"module"}');
  copyFileSync('examples/basic.js', join(dir, 'consumer.js'));
  npm(['install', './' + filename], dir);
  const local = run(['examples/basic.js'], process.cwd());
  const installed = run(['consumer.js'], dir);
  assert.ok(installed.trim().length > 0);
  assert.equal(installed, local);
  console.log('PASS: isolated installation and example output', filename);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
