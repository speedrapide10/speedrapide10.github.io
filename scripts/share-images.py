#!/usr/bin/env python3
"""Renders the share images in public/ from the project titles and drawings.

Run it after changing a title or a drawing. Needs google-chrome and Pillow, and installed npm packages.
The drawings are read from the built pages, so run `npm run build` first.
"""
import re
import subprocess
import tempfile
from concurrent.futures import ThreadPoolExecutor
from html import escape
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
FONT = ROOT / 'node_modules/@fontsource-variable/mona-sans/files/mona-sans-latin-wght-normal.woff2'
HOME = {'en': ('Network & security engineer', 'og.png'), 'fr': ('Ingénieur réseau et sécurité', 'og-fr.png')}
CSS = re.search(r'<style>(.*?)</style>', (ROOT / 'src/components/Diagram.astro').read_text(), re.S)[1]
PAGE = '''<!doctype html><meta charset="utf-8"><style>
@font-face {{ font-family: M; src: url({font}); font-weight: 200 900 }}
:root {{ --bg: #2a2933; --panel: #353440; --ink: #e6e4ee; --accent: #b9abf5; --signal: #f79a83 }}
* {{ margin: 0; box-sizing: border-box }}
body {{ width: 1200px; height: 630px; padding: 64px 72px; position: relative; overflow: hidden; color: var(--ink); font-family: M;
  background: radial-gradient(ellipse 900px 640px at 0 0, #4a36a3, transparent), var(--bg) }}
b {{ font-size: 34px; color: #cfc5f7 }}
h1 {{ position: absolute; left: 70px; {place}; font-size: {size}px; font-weight: 800; line-height: 1.06; letter-spacing: -.03em; text-wrap: balance }}
i {{ position: absolute; left: 72px; bottom: 60px; font: 600 28px M; color: #b9b6c7 }}
div {{ position: absolute; {box} }}
{css}
</style><b>Oussama Karem</b><h1>{title}</h1><i>oussama.speednight.win</i><div>{art}</div>'''


def svg(page: Path, marker: str) -> str:
    return re.search(rf'<svg[^>]*{marker}.*?</svg>', page.read_text(), re.S)[0]


def render(html: str, out: Path) -> None:
    with tempfile.TemporaryDirectory() as tmp:
        src, png = Path(tmp, 'p.html'), Path(tmp, 'p.png')
        src.write_text(html)
        subprocess.run(['google-chrome', '--headless=new', '--disable-gpu', '--hide-scrollbars', '--allow-file-access-from-files',
                        f'--user-data-dir={tmp}/profile', '--window-size=1200,630', f'--screenshot={png}', src.as_uri()],
                       check=True, capture_output=True, timeout=60)
        out.parent.mkdir(exist_ok=True)
        Image.open(png).convert('RGB').quantize(200, dither=Image.Dither.FLOYDSTEINBERG).save(out, optimize=True)


jobs = []
for lang, (title, name) in HOME.items():
    dist = ROOT / 'dist' / ('' if lang == 'en' else 'fr')
    box = 'right: 64px; bottom: 0; width: 430px; height: 255px; padding: 30px 35px 0; border-radius: 32px 32px 0 0; background: radial-gradient(ellipse at 70% 0, #6a4ddb, transparent 70%), #4c2dc0'
    jobs.append((PAGE.format(font=FONT.as_uri(), place='top: 150px; width: 900px', size=86, box=box, css='svg { width: 100%; overflow: hidden }',
                             title=escape(title), art=svg(dist / 'index.html', 'data-tux')), ROOT / 'public' / name))
    for md in sorted((ROOT / 'src/content/projects' / lang).glob('*.md')):
        title = re.search(r'^title: "(.*)"$', md.read_text(), re.M)[1]
        box = 'right: 64px; top: 130px; width: 520px; height: 370px; padding: 0 60px; display: grid; place-items: center; border: 1px solid #5a5870; border-radius: 32px; background: radial-gradient(ellipse at 15% 0, #4a36a3, transparent 75%), var(--panel)'
        jobs.append((PAGE.format(font=FONT.as_uri(), place='top: 150px; width: 500px', size=62, box=box, css=CSS, title=escape(title),
                                 art=svg(dist / 'projects' / md.stem / 'index.html', 'data-diagram')), ROOT / 'public/og' / f'{lang}-{md.stem}.png'))

with ThreadPoolExecutor(4) as pool:
    list(pool.map(lambda job: render(*job), jobs))
print(f'{len(jobs)} images rendered')
