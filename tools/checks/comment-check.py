#!/usr/bin/env python3
"""Comment check: code comments stay professional (what the code does and why).

Run from the repo root: python3 tools/checks/comment-check.py
It fails (exit 1) and lists comments in src/ that read like a diary: a day ("Dec 24") or a story about people (who
said, asked, liked or tested something). That history belongs in commit messages and the planning docs. Dates inside
quotes (an example of a format) and test files are left alone.
"""
import pathlib, re, sys

DAY = re.compile(r'\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\.? \d{1,2}\b')
STORY = re.compile(r"\b(said|asked for|asked me|liked it|loved it|tester|play-?tested by|her idea|his idea|their idea)\b", re.I)
QUOTED = re.compile(r"'[^']*'|\"[^\"]*\"|`[^`]*`")

def comments(text, css):
    """Yields (line number, comment text) for // and /* */ comments."""
    block = False
    for n, line in enumerate(text.splitlines(), 1):
        i = 0
        while i < len(line):
            if block:
                j = line.find('*/', i)
                yield n, line[i:] if j == -1 else line[i:j]
                if j == -1: break
                block, i = False, j + 2
                continue
            a = line.find('/*', i)
            b = -1 if css else line.find('//', i)
            while b > 0 and line[b - 1] == ':': b = line.find('//', b + 2)  # a URL, not a comment
            if b != -1 and (a == -1 or b < a) and all(line[:b].count(q) % 2 == 0 for q in "'\"`"):
                yield n, line[b + 2:]
                break
            if a == -1: break
            block, i = True, a + 2

found = []
for f in sorted(pathlib.Path('src').rglob('*')):
    if f.suffix not in {'.ts', '.tsx', '.css'} or '.test.' in f.name: continue
    for n, text in comments(f.read_text(), f.suffix == '.css'):
        plain = QUOTED.sub('', text)
        if DAY.search(plain) or STORY.search(plain): found.append(f'{f}:{n}: {text.strip()[:110]}')

if found:
    print('Comment check: comments that read like a diary (move the story to a commit message):')
    print('\n'.join(found))
    sys.exit(1)
print('Comment check: comments say what the code does and why.')
