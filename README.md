# oussama.speednight.win

Portfolio of Oussama Karem, SysOps engineer. Static site built with [Astro](https://astro.build), in English and French, served by Cloudflare Pages.

## Develop

Needs Node 24 (see `.node-version`).

```bash
npm ci
npm run dev      # http://localhost:4321
npm run check    # types, build, links, metadata, translations
```

Without Node on the host:

```bash
docker build -t portfolio . && docker run --rm -p 8080:80 portfolio
```

## Branches

| Branch | Deploys to |
| --- | --- |
| `dev` | Cloudflare Pages preview, behind Access |
| `WebHost-2025` | https://oussama.speednight.win |

Work on `dev`, look at the preview, then open a pull request to `WebHost-2025`.

## Edit

| To change | Edit |
| --- | --- |
| Any text on the home page | `src/i18n/en.ts` and `src/i18n/fr.ts` |
| A project page | `src/content/projects/{en,fr}/<name>.md` |
| Email and profile links | `src/site.ts` |
| Colours and type | the variables at the top of `src/styles/global.css` |
| The CV | add `public/cv.pdf`: the button and `/cv` switch to it. Without it, they point to LinkedIn |

A project needs both language files with the same name. `npm run check` fails if one is missing.

## Live data

Nothing on the page is an invented number:

- **Service status** comes from the public [Upptime repository](https://github.com/speedrapide10/upptime), read by the visitor's browser.
- **The terminal's `trace`** uses `/cdn-cgi/trace` (Cloudflare) and the browser's own timings. It only shows Cloudflare details on the deployed site.
- **The build id** in the footer is the deployed commit.

`public/_headers` lists the only external hosts the page may contact. Update it when adding another.
