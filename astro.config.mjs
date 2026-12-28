import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { existsSync } from 'node:fs';
import { appendFile, readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

/** Adapts the build output to how Cloudflare serves it. */
function cloudflarePages() {
  return {
    name: 'cloudflare-pages',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const dist = fileURLToPath(dir);

        // Rocket Loader (on for this zone) defers every script it finds, including the
        // theme script that must run before first paint. data-cfasync="false" opts out.
        for (const file of await readdir(dist, { recursive: true })) {
          if (!file.endsWith('.html')) continue;
          const path = join(dist, file);
          const html = await readFile(path, 'utf8');
          await writeFile(
            path,
            html.replace(/<script(?![^>]*(?:data-cfasync|application\/ld\+json))/g, '<script data-cfasync="false"'),
          );
        }

        // /cv serves the PDF once public/cv.pdf exists, and LinkedIn until then.
        const cv = existsSync(join(dist, 'cv.pdf'))
          ? '/cv /cv.pdf 302\n'
          : '/cv https://www.linkedin.com/in/oussama-karem/ 302\n/cv.pdf https://www.linkedin.com/in/oussama-karem/ 302\n';
        await appendFile(join(dist, '_redirects'), cv);
      },
    },
  };
}

export default defineConfig({
  site: 'https://oussama.speednight.win',
  trailingSlash: 'always',
  i18n: { locales: ['en', 'fr'], defaultLocale: 'en' },
  // Small fonts would become data: URIs, which the Content-Security-Policy blocks.
  vite: { build: { assetsInlineLimit: (path) => (path.endsWith('.woff2') ? false : undefined) } },
  markdown: { shikiConfig: { theme: 'github-dark-high-contrast' } },
  integrations: [
    sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', fr: 'fr' } } }),
    cloudflarePages(),
  ],
});
