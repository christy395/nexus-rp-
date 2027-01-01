import { readFile, writeFile, rm } from 'node:fs/promises';
import path from 'node:path';

const indexPath = path.resolve(process.argv[2] ?? 'assets/game/index.html');
const root = path.dirname(indexPath);
const fileFor = (url) => path.resolve(root, decodeURIComponent(url.split(/[?#]/, 1)[0]));
let html = await readFile(indexPath, 'utf8');
const used = [];

const styles = [...html.matchAll(/<link\\b[^>]*\\brel=["']stylesheet["'][^>]*>/gi)];
if (!styles.length) throw new Error('No Vite stylesheet link found.');
for (const [tag] of styles) {
  const href = tag.match(/\\bhref=["']([^"']+)["']/i)?.[1];
  if (!href) throw new Error('Stylesheet link without href.');
  const cssPath = fileFor(href);
  const css = await readFile(cssPath, 'utf8');
  used.push(cssPath);
  // A function replacement preserves "$$", "$&" and "$'" literally.
  html = html.replace(tag, () => '<style>\\n' + css.replace(/<\\/style/gi, '<\\\\/style') + '\\n</style>');
}

const scripts = [...html.matchAll(/<script\\b[^>]*\\bsrc=["']([^"']+)["'][^>]*>\\s*<\\/script>/gi)];
if (!scripts.length) throw new Error('No Vite game script found.');
const inlined = [];
for (const [tag, src] of scripts) {
  if (!/\\btype=["']module["']/i.test(tag)) throw new Error('Expected an ES module.');
  const jsPath = fileFor(src);
  const js = await readFile(jsPath, 'utf8');
  used.push(jsPath);
  inlined.push('<script type="module">\\n' + js.replace(/<\\/script/gi, '<\\\\/script') + '\\n</script>');
  html = html.replace(tag, () => '');
}
const end = html.lastIndexOf('</body>');
if (end < 0) throw new Error('No </body> in game page.');
html = html.slice(0, end) + inlined.join('\\n') + '\\n' + html.slice(end);

await writeFile(indexPath, html, 'utf8');
for (const file of used) await rm(file, { force: true });
console.log('Inlined ' + styles.length + ' stylesheet(s), ' + scripts.length + ' script(s).');
