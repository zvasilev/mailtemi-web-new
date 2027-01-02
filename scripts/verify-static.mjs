import assert from 'node:assert/strict';
import { readdir, readFile, access } from 'node:fs/promises';
import { join, extname } from 'node:path';
const root = new URL('../dist/', import.meta.url);
const content = new URL('../src/content/blog/', import.meta.url);
assert.equal((await readFile(new URL('CNAME', root), 'utf8')).trim(), 'mailtemi.com');
async function exists(path) { try { await access(path); return true; } catch { return false; } }
async function walk(dir) {
  const files = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(path)); else files.push(path);
  }
  return files;
}
const { fileURLToPath } = await import('node:url');
const files = await walk(fileURLToPath(root));
for (const path of files.filter(path => extname(path) === '.html')) {
  const html = await readFile(path, 'utf8');
  assert.ok(!html.includes('data-blog-editor'), `Local editor leaked into ${path}`);
  // A shared link shows this picture. A redirect and a page kept out of search have none.
  const shared = /property="og:image" content="https:\/\/mailtemi\.com(\/[^"]+\.jpg)"/.exec(html)?.[1];
  assert.ok(shared ? await exists(new URL(`.${shared}`, root)) : /name="robots" content="noindex/.test(html), `No picture for shared links in ${path}`);
  for (const match of html.matchAll(/(?:href|src)="(\/(?!\/)[^"?#]*)(?:[?#][^"]*)?"/g)) {
    const target = new URL(`.${decodeURI(match[1])}`, root);
    assert.ok(await exists(target) && (extname(target.pathname) || await exists(new URL('index.html', target.href.endsWith('/') ? target : target.href + '/'))), `Broken internal link ${match[1]} in ${path}`);
  }
}
for (const lang of ['en', 'bg']) {
  const prefix = lang === 'en' ? '' : 'bg/';
  assert.ok(!await exists(new URL(prefix + 'drafts/index.html', root)));
  const rss = await readFile(new URL(prefix + 'rss.xml', root), 'utf8');
  const source = new URL(lang + '/', content);
  for (const name of await readdir(source)) {
    if (!/\.mdx?$/.test(name)) continue;
    const text = await readFile(new URL(name, source), 'utf8');
    const front = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---/.exec(text)?.[1];
    if (!/^draft:\s*true\s*$/m.test(front ?? '')) continue;
    const slug = name.replace(/\.mdx?$/, '');
    assert.ok(!await exists(new URL(prefix + `blog/${slug}/index.html`, root)), `Draft route: ${slug}`);
    assert.ok(!rss.includes(`/blog/${slug}/`), `Draft in RSS: ${slug}`);
  }
  for (const slug of ['terms', 'privacy']) {
    const html = await readFile(new URL(prefix + slug + '/index.html', root), 'utf8');
    assert.ok(html.includes(`${prefix}legal/#${slug}`), `Missing legacy legal redirect: ${prefix}${slug}`);
  }
}
assert.ok(!await exists(new URL('__editor/', root)));
// The host serves 404.html for every wrong address: a redirect there reloads forever.
const notFound = await readFile(new URL('404.html', root), 'utf8');
assert.ok(!/http-equiv="refresh"/i.test(notFound) && notFound.includes('notfound'), '404.html is not the "not found" page');
console.log(`Verified ${files.filter(path => extname(path) === '.html').length} static pages: internal links, domain, drafts, editor exclusion and legal redirects.`);

const legacyRoutes = JSON.parse((await readFile(new URL('../tests/legacy-routes.json', import.meta.url), 'utf8')).replace(/^\uFEFF/, ''));
for (const route of legacyRoutes) {
  assert.ok(await exists(new URL(`.${route}index.html`, root)), `Missing legacy route: ${route}`);
}
console.log(`Verified ${legacyRoutes.length} existing website routes.`);
