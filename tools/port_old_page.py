#!/usr/bin/env python3
"""Put an old-site page (or a freshly generated Pokemon page) into the new site.

- adds the shared header (assets/core.css + assets/site.js): Ho-Oh / Lugia themes,
  light / dark, blind switch, companion view
- removes the old dark/light color variables and body.light rules, so the page uses the
  new theme colors (the old header and menu stay in the HTML but are hidden by core.css)
- renames links to pages that were merged (areadex -> areas, itemdex -> items, ...)

Usage: python3 tools/port_old_page.py PAGE.html [...]
Run it again on pokemon/*.html after tools/generate_pokemon_pages.py.
Safe to run twice (already ported pages are skipped).
When assets change, bump ?v=N in every page (cache busting, GitHub Pages caches 10 min).
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MARK = '<!-- jrh-ported -->'
OLD_THEME_VARS = {'--bg', '--surface', '--surface2', '--border', '--text', '--text-muted',
                  '--accent', '--main', '--highlight'}
RENAMES = {'areadex.html': 'areas.html', 'itemdex.html': 'items.html',
           'trainerdex.html': 'trainers.html', 'progression.html': 'tracker.html'}
BLIND_NOTES = {
    'areas': 'Blind mode: encounter tables, trainers and items are hidden on area sheets.',
}
AREA_BLIND_CSS = ('<style>html[data-blind="1"] .section-enc, html[data-blind="1"] .section-trainer, '
                  'html[data-blind="1"] .section-item { display: none !important; }</style>')


def tool_for(path: Path) -> str:
    rel = path.relative_to(ROOT).as_posix()
    if rel.startswith('pokemon/'):
        return 'pokedex'
    if rel.startswith('areas/'):
        return 'areas'
    return {'pokedex.html': 'pokedex', 'areas.html': 'areas', 'calculator.html': 'calculator',
            'tracker.html': 'tracker', 'tracker-run.html': 'tracker', 'mechanics.html': 'mechanics',
            'story.html': 'story'}.get(rel, '')


def strip_root_vars(css_block: str) -> str:
    """Drop the old theme variables from a :root { ... } block, keep everything else."""
    def keep(decl: str) -> bool:
        name = decl.split(':', 1)[0].strip()
        return name not in OLD_THEME_VARS
    inner = css_block[css_block.index('{') + 1:css_block.rindex('}')]
    decls = [d for d in inner.split(';') if d.strip() and keep(d)]
    return ':root{' + ';'.join(d.strip() for d in decls) + (';' if decls else '') + '}'


def port(path: Path) -> bool:
    text = path.read_text(encoding='utf-8')
    if MARK in text:
        return False
    rel_root = '../' * (len(path.relative_to(ROOT).parts) - 1)
    tool = tool_for(path)

    # 1. old theme colors -> new tokens
    text = re.sub(r':root\s*\{[^}]*\}', lambda m: strip_root_vars(m.group(0)), text, count=1)
    text = re.sub(r'(?m)^[ \t]*body\.light[^{]*\{[^}]*\}[ \t]*\n?', '', text)
    text = re.sub(r'body\.light[^{]*\{[^}]*\}', '', text)  # rules sharing a line with others

    # 2. shared head
    head = (MARK + '\n'
            '<link rel="preconnect" href="https://fonts.googleapis.com">\n'
            '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&display=swap">\n'
            '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@2.47.0/tabler-icons.min.css">\n'
            f'<link rel="stylesheet" href="{rel_root}assets/core.css?v=2">\n'
            '<style>:root{--surface2:var(--surface-2);--main:var(--accent);--highlight:var(--link);}</style>\n'
            + (AREA_BLIND_CSS + '\n' if tool == 'areas' and rel_root else '') +
            f'<script src="{rel_root}assets/site.js?v=2"></script>\n')
    text = text.replace('<style>', head + '<style>', 1)

    attrs = f' data-tool="{tool}"' if tool else ''
    note = BLIND_NOTES.get(tool) if tool == 'areas' else None
    if note:
        attrs += f' data-blind-note="{note}"'
    text = re.sub(r'<html([^>]*)>', lambda m: f'<html{m.group(1)}{attrs}>', text, count=1)

    # 3. shared header mount right after <body>
    text = re.sub(r'(<body[^>]*>)', r'\1\n<div id="site-header"></div>', text, count=1)

    # 4. merged pages
    for old, new in RENAMES.items():
        text = text.replace(old, new)

    path.write_text(text, encoding='utf-8')
    return True


def main():
    files = [Path(a).resolve() for a in sys.argv[1:]]
    done = sum(port(f) for f in files)
    print(f'ported {done} of {len(files)} pages')


if __name__ == '__main__':
    main()
