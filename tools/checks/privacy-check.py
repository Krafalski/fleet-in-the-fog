#!/usr/bin/env python3
"""Privacy check: no personal names or family mentions in the code or the docs, since the repo is public.

Run from the repo root: python3 tools/checks/privacy-check.py
It fails (exit 1) and lists each line that names the designer or mentions family. The license's copyright line and
the game's own address (README, index.html) are the only places a name belongs, and they're left alone.
"""
import pathlib, re, sys

ROOTS = ['src', 'docs', 'tools', 'dev', 'public', 'README.md', 'AGENTS.md', 'index.html']
EXTS = {'.ts', '.tsx', '.js', '.css', '.html', '.md', '.txt', '.py', '.json'}
WORDS = re.compile(r'\b(karo|mom|mum)\b', re.IGNORECASE)
SKIP = {'tools/checks/privacy-check.py'}  # names the words it looks for

def files():
    for root in ROOTS:
        p = pathlib.Path(root)
        if p.is_file(): yield p
        elif p.is_dir(): yield from (f for f in p.rglob('*') if f.is_file() and f.suffix in EXTS and 'node_modules' not in f.parts)

found = []
for f in files():
    if f.as_posix() in SKIP: continue
    for n, line in enumerate(f.read_text(errors='ignore').splitlines(), 1):
        if WORDS.search(line): found.append(f'{f}:{n}: {line.strip()[:120]}')

if found:
    print('Privacy check: personal names or family mentions in public files:')
    print('\n'.join(found))
    sys.exit(1)
print('Privacy check: no personal names or family mentions.')
