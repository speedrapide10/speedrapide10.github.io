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
:root {{ --bg: #18223b; --panel: #243356; --ink: #f1f5fd; --accent: #96c3ff; --signal: #ff9075; --muted: #bccbe6; --sans: M }}
* {{ margin: 0; box-sizing: border-box }}
body {{ width: 1200px; height: 630px; padding: 64px 72px; position: relative; overflow: hidden; color: var(--ink); font-family: M;
  background: radial-gradient(ellipse 900px 640px at 0 0, #1c4b9c, transparent), var(--bg) }}
b {{ font-size: 34px; color: #c3daf9 }}
h1 {{ position: absolute; left: 70px; {place}; font-size: {size}px; font-weight: 800; line-height: 1.06; letter-spacing: -.03em; text-wrap: balance }}
i {{ position: absolute; left: 72px; bottom: 60px; font: 600 28px M; color: #bccbe6 }}
div {{ position: absolute; {box} }}
{css}
</style>{brand}<h1>{title}</h1><i>oussama.speednight.win</i><div>{art}</div>'''

BRAND = '<b>Oussama Karem</b>'
# The home images show the name the way the first screen of the site does.
NAME = '''h1 { display: grid; font-weight: 900; line-height: .95; letter-spacing: -.045em; text-transform: uppercase }
u { color: var(--bg); text-decoration: none; -webkit-text-stroke: .045em var(--ink); paint-order: stroke fill }
em { margin-top: 26px; color: var(--accent); font: 750 46px/1.2 M; letter-spacing: -.02em; text-transform: none }
'''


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
        Image.open(png).convert('RGB').save(out, optimize=True)


jobs = []
for lang, (title, name) in HOME.items():
    dist = ROOT / 'dist' / ('' if lang == 'en' else 'fr')
    box = 'right: 64px; bottom: 0; width: 430px; height: 255px; padding: 30px 35px 0; border-radius: 32px 32px 0 0; background: radial-gradient(ellipse at 70% 0, #2566d6, transparent 70%), #1b5bc6'
    jobs.append((PAGE.format(font=FONT.as_uri(), place='top: 68px; width: 1000px', size=138, box=box, brand='', css=NAME + 'svg { width: 100%; overflow: hidden }',
                             title=f'<span>Oussama</span><u>Karem</u><em>{escape(title)}</em>', art=svg(dist / 'index.html', 'data-tux')), ROOT / 'public' / name))
    for md in sorted((ROOT / 'src/content/projects' / lang).glob('*.md')):
        title = re.search(r'^title: "(.*)"$', md.read_text(), re.M)[1]
        box = 'right: 64px; top: 130px; width: 520px; height: 370px; padding: 0 60px; display: grid; place-items: center; border: 1px solid #6b8ac4; border-radius: 32px; background: radial-gradient(ellipse at 15% 0, #1c4b9c, transparent 75%), var(--panel)'
        jobs.append((PAGE.format(font=FONT.as_uri(), place='top: 150px; width: 500px', size=62, box=box, brand=BRAND, css=CSS, title=escape(title),
                                 art=svg(dist / 'projects' / md.stem / 'index.html', 'data-diagram')), ROOT / 'public/og' / f'{lang}-{md.stem}.png'))

with ThreadPoolExecutor(4) as pool:
    list(pool.map(lambda job: render(*job), jobs))
print(f'{len(jobs)} images rendered')
