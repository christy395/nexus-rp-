#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DEST = resolve(ROOT, 'game/leonida');
const REPO = 'https://github.com/bridge-mind/leonida.git';
const REVISION = 'c09af18f0a19145930cfb7654498c3ae5e9cba91';

function run(command, args, cwd = ROOT) {
  const result = spawnSync(command, args, { cwd, stdio: 'inherit', shell: false });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(command + ' failed with exit code ' + result.status);
}

function patch(path, transform) {
  const absolute = resolve(DEST, path);
  const before = readFileSync(absolute, 'utf8');
  const after = transform(before);
  if (after === before) throw new Error('Expected NEXUS patch did not apply to ' + path + '; upstream may have changed.');
  writeFileSync(absolute, after);
}

if (existsSync(DEST)) {
  console.error('game/leonida already exists. Remove that local folder yourself if you intentionally want a clean re-clone.');
  process.exit(1);
}

mkdirSync(dirname(DEST), { recursive: true });
try {
  run('git', ['clone', '--depth=1', '--filter=blob:none', '--no-checkout', REPO, DEST]);
  run('git', ['fetch', '--depth=1', 'origin', REVISION], DEST);
  run('git', ['checkout', '--detach', REVISION], DEST);
  patch('index.html', (source) => source.replace('<title>LEONIDA</title>', '<title>NEXUS RP</title>'));
  patch('src/core/Game.ts', (source) => {
    const marker = 'type ModuleLoader = () => Promise<{ default: SystemModule }>;';
    const safeSet = "const NEXUS_ENABLED_SYSTEMS = new Set(['audio', 'camera', 'economy', 'interiors', 'navigation', 'peds', 'player', 'traffic', 'ui', 'vehicles', 'world']);\n\n";
    if (!source.includes(marker)) throw new Error('Could not find the LEONIDA system-loader marker.');
    let updated = source.replace(marker, safeSet + marker);
    const loadMarker = "const id = path.split('/').slice(-2, -1)[0];";
    if (!updated.includes(loadMarker)) throw new Error('Could not find the LEONIDA system discovery marker.');
    updated = updated.replace(loadMarker, loadMarker + '\n      if (!NEXUS_ENABLED_SYSTEMS.has(id)) continue;');
    return updated;
  });
  writeFileSync(resolve(DEST, 'NEXUS-UPSTREAM.txt'), 'NEXUS RP uses bridge-mind/leonida at ' + REVISION + '.\nThe upstream MIT licence is retained in LICENSE.\nOnly the reviewed civilian foundation systems are enabled.\n');
  console.log('NEXUS RP client source prepared at game/leonida');
  console.log('Next: npm ci --prefix game/leonida && npm run typecheck --prefix game/leonida');
} catch (error) {
  rmSync(DEST, { recursive: true, force: true });
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
