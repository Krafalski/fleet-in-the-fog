# Fails (exit 1) if the CSS breaks the theme rules (AGENTS.md, Styles):
# - every color lives in theme.css (drawings inside data-URI images don't count)
# - dark-look values live in theme.css too: no [data-look="dark"] rule anywhere else
# - every { has its }: the browser build forgives a stray brace, but Vite's dev server stops (Dec 18)
# - no variable points at itself (--a: var(--a) makes it empty, silently) (Dec 18)
import re, glob, sys, os
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src')  # this file lives in tools/checks/
bad = []
for f in glob.glob(f'{SRC}/**/*.css', recursive=True):
    name = os.path.relpath(f, SRC)
    text = re.sub(r'/\*.*?\*/', '', open(f).read(), flags=re.S)
    depth = 0
    for n, line in enumerate(text.split('\n'), 1):
        depth += line.count('{') - line.count('}')
        if depth < 0: bad.append(f'{name}: a }} with no {{ to close (around line {n})'); break
    if depth > 0: bad.append(f'{name}: {depth} {{ never closed')
    for m in re.finditer(r'(--[\w-]+)\s*:\s*var\((--[\w-]+)\)', text):
        if m.group(1) == m.group(2): bad.append(f'{name}: {m.group(1)} points at itself')
    if name in ('theme.css', 'styles.css'): continue
    text = re.sub(r'url\("data:[^"]*"\)', 'url()', text)
    # [fill="#3E4A47"] picks out a color the art draws (src/styles/skin/ships.css); it names a color, it doesn't use one.
    text = re.sub(r'\[(fill|stroke)="#[0-9A-Fa-f]{3,8}"\]', '[]', text)
    for m in re.finditer(r'#[0-9A-Fa-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|(?<![\w-])(white|black)(?![\w-])', text):
        bad.append(f'{name}: raw color {m.group(0)} (name it in theme.css)')
    if '[data-look' in text: bad.append(f'{name}: a [data-look] rule (dark values go in theme.css)')
print('\n'.join(bad) if bad else 'CSS check: every color and every dark value is in theme.css, and every brace is closed.')
sys.exit(1 if bad else 0)
