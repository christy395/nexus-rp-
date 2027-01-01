import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, writeFile, access, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import test from 'node:test';

const script = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'inline-game-assets.mjs',
);

test('inliner preserves dollar replacement tokens in CSS and JavaScript', async () => {
  const root = await mkdtemp(path.join(os.tmpdir(), 'nexus-inline-test-'));
  try {
    const assets = path.join(root, 'assets');
    await mkdir(assets);
    const css = "/* literal CSS tokens: $$ $& $' */\nbody { --literal: \"$& $$ $'\"; }\n";
    const js = String.raw`/* literal JS tokens: $$ $& $' */
const marker = "$$ $& $'";
console.log(marker);
void import('./assets/physics.js');
`;
    const cssPath  = path.join(assets, 'app.css');
    const jsPath = path.join(assets, 'app.js');
    const physicsPath = path.join(assets, 'physics.js');
    const indexPath = path.join(root, 'index.html');

    await writeFile(cssPath, css, 'utf8');
    await writeFile(jsPath, js, 'utf8');
    await writeFile(physicsPath, physicsChunk, 'utf8');
    await writeFile(
      indexPath,
      '<!doctype html><html><head><link rel="stylesheet" href="./assets/app.css"></head>' +
        '<body><div id="loading">Loading</div>' +
        '<script type="module" src="./assets/app.js"></script></body></html>',
      'utf8',
    );

    const result = spawnSync(process.execPath, [script, indexPath], {
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);

    const html = await readFile(indexPath, 'utf8');
    assert.ok(html.includes(css.trim()), 'CSS contents must remain byte-for-byte text');
    assert.ok(html.includes(js.trim()), 'JavaScript contents must remain byte-for-byte text');
    assert.match(html, /<style>/);
    assert.match(html, /<script type="module">/);
    assert.doesNotMatch(html, /<link\b[^>]*rel=["']stylesheet["']/i);
    assert.doesNotMatch(html, /<script\b[^>]*\bsrc=/i);
    await assert.rejects(access(cssPath));
    await assert.rejects(access(jsPath));
    assert.equal(await readFile(physicsPath, 'utf8'), physicsChunk, 'deferred physics chunks must remain beside the HTML page');
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
 */\nconst marker = \"$     const js = "/* literal JS tokens: $$ $& $' */\nconst marker = \"$$ $& $'\";\nconsole.log(marker);\n";
    const cssPath  = path.join(assets, 'app.css');
    const jsPath = path.join(assets, 'app.js');
    const indexPath = path.join(root, 'index.html');

    await writeFile(cssPath, css, 'utf8');
    await writeFile(jsPath, js, 'utf8');
    await writeFile(
      indexPath,
      '<!doctype html><html><head><link rel="stylesheet" href="./assets/app.css"></head>' +
        '<body><div id="loading">Loading</div>' +
        '<script type="module" src="./assets/app.js"></script></body></html>',
      'utf8',
    );

    const result = spawnSync(process.execPath, [script, indexPath], {
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);

    const html = await readFile(indexPath, 'utf8');
    assert.ok(html.includes(css.trim()), 'CSS contents must remain byte-for-byte text');
    assert.ok(html.includes(js.trim()), 'JavaScript contents must remain byte-for-byte text');
    assert.match(html, /<style>/);
    assert.match(html, /<script type="module">/);
    assert.doesNotMatch(html, /<link\b[^>]*rel=["']stylesheet["']/i);
    assert.doesNotMatch(html, /<script\b[^>]*\bsrc=/i);
    await assert.rejects(access(cssPath));
    await assert.rejects(access(jsPath));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
\";\nconsole.log(marker);\nvoid import('./assets/physics.js');\n";
    const physicsChunk = 'export const engineReady = true;\\n';
    const cssPath = path.join(assets, 'app.css');
    const jsPath = path.join(assets, 'app.js');
    const indexPath = path.join(root, 'index.html');

    await writeFile(cssPath, css, 'utf8');
    await writeFile(jsPath, js, 'utf8');
    await writeFile(
      indexPath,
      '<!doctype html><html><head><link rel="stylesheet" href="./assets/app.css"></head>' +
        '<body><div id="loading">Loading</div>' +
        '<script type="module" src="./assets/app.js"></script></body></html>',
      'utf8',
    );

    const result = spawnSync(process.execPath, [script, indexPath], {
      encoding: 'utf8',
    });
    assert.equal(result.status, 0, result.stderr || result.stdout);

    const html = await readFile(indexPath, 'utf8');
    assert.ok(html.includes(css.trim()), 'CSS contents must remain byte-for-byte text');
    assert.ok(html.includes(js.trim()), 'JavaScript contents must remain byte-for-byte text');
    assert.match(html, /<style>/);
    assert.match(html, /<script type="module">/);
    assert.doesNotMatch(html, /<link\b[^>]*rel=["']stylesheet["']/i);
    assert.doesNotMatch(html, /<script\b[^>]*\bsrc=/i);
    await assert.rejects(access(cssPath));
    await assert.rejects(access(jsPath));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
