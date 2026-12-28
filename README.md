# oussama.speednight.win

Portfolio of Oussama Karem, network and security engineer. Static site built with [Astro](https://astro.build), in English and French, served by Cloudflare Pages.

## Develop

Needs Node 24 (see `.node-version`).

```bash
npm ci
npm run dev      # http://localhost:4321
npm run build    # types, build, links, metadata, translations: any error stops it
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
| The CV | nothing to do: `/cv/` is built from the same text as the home page and prints on A4 |
| Share images | `npm run build`, then `python3 scripts/share-images.py` after changing a project title or drawing |

A project needs both language files with the same name. The build fails if one is missing.

## Live data

The terminal's `trace` uses `/cdn-cgi/trace` (Cloudflare) and the browser's own timings, so it only shows Cloudflare details on the deployed site. The build id in the footer is the deployed commit.

The Upptime figures are left out on purpose: those checks open a TCP connection to names proxied by Cloudflare, so they stay green even when the origin is down.

`public/_headers` lists the only external hosts the page may contact. Update it when adding another.
