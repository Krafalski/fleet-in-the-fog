# Fails (exit 1) if the CSS breaks the theme rules (AGENTS.md, Styles):
# - every color lives in theme.css (drawings inside data-URI images don't count)
# - dark-look values live in theme.css too: no [data-look="dark"] rule anywhere else
import re, glob, sys, os
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'src')
bad = []
for f in glob.glob(f'{SRC}/**/*.css', recursive=True):
    name = os.path.relpath(f, SRC)
    if name in ('theme.css', 'styles.css'): continue
    text = re.sub(r'/\*.*?\*/', '', open(f).read(), flags=re.S)
    text = re.sub(r'url\("data:[^"]*"\)', 'url()', text)
    for m in re.finditer(r'#[0-9A-Fa-f]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)|(?<![\w-])(white|black)(?![\w-])', text):
        bad.append(f'{name}: raw color {m.group(0)} (name it in theme.css)')
    if '[data-look' in text: bad.append(f'{name}: a [data-look] rule (dark values go in theme.css)')
print('\n'.join(bad) if bad else 'CSS check: every color and every dark value is in theme.css.')
sys.exit(1 if bad else 0)
