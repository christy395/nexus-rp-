import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const indexPath = path.resolve(process.argv[2] ?? 'assets/game/index.html');
const assetRoot = path.dirname(indexPath);
let html = await readFile(indexPath, 'utf8');
let cssCount = 0;
let jsCount = 0;

const stylesheetTags = [...html.matchAll(/<link\\b[^>]*\\brel=["']stylesheet["'][^>]*>/gi)];
if (stylesheetTags.length === 0) {
  throw new Error('No Vite stylesheet link found in the Android game page.');
}

for (const match of stylesheetTags) {
  const href = match[0].match(/\\bhref=["']([^"']+)["']/i)?.[1];
  if (!href) throw new Error('Found a stylesheet link without an href.');
  const cssPath = path.resolve(assetRoot, decodeURIComponent(href.split(/[?#]/, 1)[0]));
  const css = await readFile(cssPath, 'utf8');
  const inlineTag = `<style data-nexus-inline="true">\\n${css.replace(/<\\/style/gi, '<\\\\/style')}\\n</style>`;
  html = html.replace(match[0], inlineTag);
  cssCount += 1;
}

const scriptTags = [...html.matchAll(/<script\\b([^>]*)\\bsrc=["']([^"']+)["']([^>]*)>\\s*<\\/script>/gi)];
if (scriptTags.length === 0) {
  throw new Error('No external Vite game script found in the Android game page.');
}

for (const match of scriptTags) {
  const attributes = `${match[1]} ${match[3]}`;
  if (!/\\btype=["']module["']/i.test(attributes)) {
    throw new Error('Expected the bundled game script to be an ES module.');
  }
  const src = match[2];
  const jsPath = path.resolve(assetRoot, decodeURIComponent(src.split(/[?#]/, 1)[0]));
  const js = await readFile(jsPath, 'utf8');
  const inlineTag = `<script type="module" data-nexus-inline="true">\\n${js.replace(/<\\/script/gi, '<\\\\/script')}\\n</script>`;
  html = html.replace(match[0], inlineTag);
  jsCount += 1;
}

await writeFile(indexPath, html, 'utf8');
console.log(`NEXUS Android page is self-contained: embedded ${cssCount} stylesheet(s) and ${jsCount} JavaScript module(s).`);
