// Checks the built site: internal links and anchors resolve, every page has its metadata,
// and every page exists in both languages. Run after `astro build`.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
const errors = [];
const pages = readdirSync(dist, { recursive: true }).filter((f) => f.endsWith('.html'));
const html = new Map(pages.map((p) => [p, readFileSync(join(dist, p), 'utf8')]));
const redirects = readFileSync(join(dist, '_redirects'), 'utf8').split('\n').map((l) => l.split(' ')[0]);

const resolve = (path) => {
  const file = path.endsWith('/') ? `${path}index.html` : path;
  const full = join(dist, file);
  return existsSync(full) && statSync(full).isFile() ? file.slice(1) : null;
};

for (const [page, body] of html) {
  const is404 = page === '404.html';
  for (const [name, re] of Object.entries({
    title: /<title>[^<]+<\/title>/,
    description: /<meta name="description" content="[^"]+"/,
    h1: /<h1[ >]/,
    ...(is404 ? {} : { canonical: /<link rel="canonical"/, hreflang: /hreflang="fr"/ }),
  })) if (!re.test(body)) errors.push(`${page}: missing ${name}`);
  if ((body.match(/<h1[ >]/g) ?? []).length > 1) errors.push(`${page}: more than one h1`);

  for (const [, url] of body.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (!/^[/#]/.test(url) || url.startsWith('//')) continue;
    const [path, hash] = url.split('#');
    if (redirects.includes(path)) continue;
    const target = path ? resolve(path) : page;
    if (!target) errors.push(`${page}: broken link ${url}`);
    else if (hash && !html.get(target)?.includes(`id="${hash}"`)) errors.push(`${page}: missing anchor ${url}`);
  }

  const image = body.match(/property="og:image" content="https:\/\/[^/]+([^"]+)"/)?.[1];
  if (!image || !resolve(image)) errors.push(`${page}: missing share image ${image}`);

  if (!is404) {
    const twin = page.startsWith('fr/') ? page.slice(3) : join('fr', page);
    if (!html.has(twin)) errors.push(`${page}: no translation at ${twin}`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`${pages.length} pages verified`);
