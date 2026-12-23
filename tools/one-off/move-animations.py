"""One-time move (CSS refactor phase 1, Dec 18): every animation goes into styles/animations.css.

What moves, out of styles/skin/carried.css and styles/skin/parts.css:
- every @keyframes;
- every `animation*` declaration (a rule that is only motion, i.e. animation / transform-origin / transform-box /
  will-change, moves whole; any other rule leaves its other declarations where they are);
- every (prefers-reduced-motion: reduce) block, whole;
- the motion sections of parts.css, whole: "Swimming", "Boats come alive", "Animals come alive", and the lobster lines
  and reduce-motion block at its end.

Each piece keeps its layer (skin.base / skin.app / skin.components / skin.parts) and its @media, so the same rule
still wins. In animations.css each layer is grouped Animals, Boats and ships, Other, alphabetical by animation name
(the animal moves keep their own blocks, alphabetical by animal); then rules that only pause or stop an animation;
then the reduced-motion blocks. Run once from the project folder: python3 tools/move-animations.py
"""
import re, os

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'styles')
MOTION_PROPS = ('animation', 'transform-origin', 'transform-box', 'will-change')
LAYERS = ['skin.base', 'skin.app', 'skin.components', 'skin.parts']

ANIMALS = ('albatross', 'barnacle', 'beluga', 'crab', 'creature', 'dolphin', 'hermit', 'lobsterScoot', 'lobsterSwim',
           'manta', 'nautilus', 'octopus', 'rareFocus', 'sandDollar', 'seahorse', 'seal', 'shark', 'sighting',
           'starfish', 'turtle', 'walrus', 'whale', 'winBob')
BOATS = ('boat', 'bob', 'flagFlutter', 'ghost', 'hop', 'iceBreak', 'lamp', 'lobsterDive', 'lobsterSplash', 'nextGlow',
         'oarPull', 'propSpin', 'rock', 'sail', 'sink-away', 'stackPuff', 'subLap', 'wake', 'waterline', 'wheelTurn')


def group_of(name):
    if name.startswith(ANIMALS): return 'Animals'
    if name.startswith(BOATS): return 'Boats and ships'
    return 'Other'


# ---- a small CSS reader: comments, statements, blocks (rules keep their body as text) ----
def scan(text, i, stop):
    """Index of the first `stop` char at depth 0 from i, skipping comments, strings and nested braces/parens."""
    depth = 0
    while i < len(text):
        c = text[i]
        if text.startswith('/*', i): i = text.index('*/', i) + 2; continue
        if c in '"\'':
            j = i + 1
            while text[j] != c: j += 2 if text[j] == '\\' else 1
            i = j + 1; continue
        if depth == 0 and c in stop: return i
        if c in '({': depth += 1
        elif c in ')}': depth -= 1
        i += 1
    return i


def parse(text, start=0, end=None):
    """Nodes: (kind, start, end, extra). kinds: comment, stmt, group (@layer/@media with rules), keyframes, rule."""
    end = len(text) if end is None else end
    nodes, i = [], start
    while i < end:
        if text[i].isspace(): i += 1; continue
        if text.startswith('/*', i):
            j = text.index('*/', i) + 2; nodes.append(('comment', i, j, None)); i = j; continue
        j = scan(text, i, ';{}')
        if j >= end or text[j] == '}': break
        if text[j] == ';': nodes.append(('stmt', i, j + 1, None)); i = j + 1; continue
        prelude = text[i:j].strip()
        k = scan(text, j + 1, '}')
        if prelude.startswith(('@layer', '@media', '@supports')):
            nodes.append(('group', i, k + 1, (prelude, j + 1, k, parse(text, j + 1, k))))
        elif prelude.startswith('@keyframes'):
            nodes.append(('keyframes', i, k + 1, prelude.split()[1]))
        else:
            nodes.append(('rule', i, k + 1, (prelude, j + 1, k)))
        i = k + 1
    return nodes


def decls(body):
    out, i = [], 0
    while i < len(body):
        j = scan(body, i, ';')
        d = body[i:j].strip()
        if d: out.append(d)
        i = j + 1
    return out


def prop(d):
    d = re.sub(r'/\*.*?\*/', '', d, flags=re.S).strip()
    return d.split(':', 1)[0].strip().lower()


KEYFRAMES = set()


def names_in(ds):
    found = []
    for d in ds:
        if prop(d).startswith('animation'):
            for w in re.findall(r'[A-Za-z][\w-]*', d.split(':', 1)[1]):
                if w in KEYFRAMES and w not in found: found.append(w)
    return found


# ---- collect what moves ----
class Piece:
    def __init__(self, layer, media, text, name, kind, block=None, order=0):
        self.layer, self.media, self.text, self.name, self.kind, self.block, self.order = layer, media, text, name, kind, block, order


pieces, edits, counter = [], [], [0]


def add(**kw):
    counter[0] += 1; pieces.append(Piece(order=counter[0], **kw))


def walk(text, nodes, layer, media, whole_from=None):
    pending = []  # comments just before the next node
    in_whole = False; block_key = None; section = None
    for n in nodes:
        kind, s, e, extra = n
        if kind == 'comment':
            body = text[s:e]
            if whole_from is not None:
                if body.startswith('/* ---'):
                    title = body[6:].strip()
                    in_whole = title.startswith(('Swimming', 'Boats come alive', 'Animals come alive', 'Reduce motion'))
                    section = title.split()[0] if in_whole else None
                    block_key = ''
                    if in_whole and section in ('Swimming', 'Boats'): pending.append(n)  # its words stay with its rules
                    elif in_whole: edits.append((s, e, ''))
                    if in_whole: continue
                elif in_whole and section == 'Animals':
                    block_key = 'zz-temporary' if title_of(body).startswith('TEMPORARY') else title_of(body)
            pending.append(n); continue
        here_comments = pending; pending = []
        if kind == 'group':
            prelude, bs, be, children = extra
            if prelude.startswith('@layer'):
                walk(text, children, prelude.split()[1], media, whole_from)
            elif 'prefers-reduced-motion' in prelude:
                add(layer=layer, media=media, text=''.join(text[c[1]:c[2]] + '\n' for c in here_comments) + text[s:e], name=None, kind='reduce')
                for c in here_comments: edits.append((c[1], c[2], ''))
                edits.append((s, e, ''))
            else:
                walk(text, children, layer, media + [prelude], None)
                if in_whole:  # a media query inside a moved section moves whole (none today)
                    pass
            continue
        if kind == 'keyframes':
            blk = (section, block_key) if in_whole else None
            add(layer=layer, media=media, text=''.join(text[c[1]:c[2]] + '\n' for c in here_comments) + text[s:e], name=extra, kind='keyframes', block=blk)
            for c in here_comments: edits.append((c[1], c[2], ''))
            edits.append((s, e, '')); continue
        if kind == 'rule':
            prelude, bs, be = extra
            ds = decls(text[bs:be]); props = [prop(d) for d in ds]
            ns = names_in(ds)
            moving = [d for d in ds if prop(d).startswith('animation')]
            pure = all(p.startswith(MOTION_PROPS) for p in props)
            if in_whole or (moving and pure):
                add(layer=layer, media=media, text=''.join(text[c[1]:c[2]] + '\n' for c in here_comments) + text[s:e].strip(),
                    name=ns[0] if ns else None, kind='rule', block=(section, block_key) if in_whole else None)
                for c in here_comments: edits.append((c[1], c[2], ''))
                edits.append((s, e, ''))
            elif moving:
                add(layer=layer, media=media, text=f'{prelude} {{ ' + '; '.join(moving) + '; }', name=ns[0] if ns else None, kind='rule')
                keep = [d for d in ds if not prop(d).startswith('animation')]
                edits.append((bs, be, ' ' + '; '.join(keep) + '; '))
            continue


def title_of(comment):
    t = comment[2:].strip()
    return re.split(r'[:,.(]', t, maxsplit=1)[0].strip()


def apply(text, eds):
    for s, e, new in sorted(eds, key=lambda x: -x[0]):
        text = text[:s] + new + text[e:]
    # tidy: empty @media blocks and runs of blank lines
    for _ in range(3):
        text = re.sub(r'\n?[ \t]*@media[^{}]*\{\s*\}', '', text)
    text = re.sub(r'\n[ \t]*\n([ \t]*\n)+', '\n\n', text)
    text = re.sub(r'[ \t]+\n', '\n', text)
    return text


files = {}
for f in ['skin/carried.css', 'skin/parts.css']:
    files[f] = open(os.path.join(ROOT, f)).read()
    KEYFRAMES.update(re.findall(r'@keyframes\s+([\w-]+)', files[f]))
for f, text in files.items():
    edits.clear()
    walk(text, parse(text), None, [], whole_from=True if f.endswith('parts.css') else None)
    open(os.path.join(ROOT, f), 'w').write(apply(text, list(edits)))

# ---- write animations.css ----
def group_hint(text):
    if re.search(r'\.cp\b|\.cp-|creature|sighting|swim', text): return 'Animals'
    if re.search(r'\.bp\b|\.bp-|boat|harbor', text): return 'Boats and ships'
    return 'Other'


def dedent(t):
    lines = t.split('\n')
    if len(lines) == 1: return t.strip()
    # the first line was cut at its start; the rest keep the file's indentation: take off what they share
    rest = [l for l in lines[1:] if l.strip()]
    pad = min((len(l) - len(l.lstrip()) for l in rest), default=0)
    first_pad = 0 if lines[0].startswith(' ') else pad
    return '\n'.join([lines[0].strip()] + [l[min(pad, len(l) - len(l.lstrip())):] if l.strip() else '' for l in lines[1:]])


def media_wrap(p):
    t = dedent(p.text)
    for m in reversed(p.media): t = f'{m} {{ {t} }}' if '\n' not in t else f'{m} {{\n{t}\n}}'
    return t


out = ['''/* Every animation in the game, in one place (CSS refactor phase 1, Dec 18; moved here by tools/move-animations.py).
   Each layer keeps the order it had: skin.base, skin.app, skin.components, skin.parts (see styles/skin/carried.css).
   Inside each layer: Animals, Boats and ships, Other, alphabetical by animation name (the animal moves of "Animals
   come alive" keep their own blocks, alphabetical by animal); then rules that only pause or stop a move; then what
   reduced motion changes.

   Animals come alive: each rule starts with one :is(...) list of the places a move plays, the real places first, then
   four TEMPORARY preview places (Your fleet) to remove once Karo has reviewed the moves. Edit by hand. */
@layer skin.base, skin.app, skin.components, skin.parts;
''']
for layer in LAYERS:
    mine = [p for p in pieces if p.layer == layer]
    if not mine: continue
    out.append(f'\n@layer {layer} {{\n')
    named = [p for p in mine if p.kind != 'reduce' and (p.name or p.block is not None)]
    stops = [p for p in mine if p.kind != 'reduce' and not p.name and p.block is None]
    reduce = [p for p in mine if p.kind == 'reduce']
    def unit(p):
        # (group, key). Animal moves keep their own blocks; everything else goes by its animation name, and a
        # moved section's set-up lines (no animation name) go first in their group.
        if p.block and p.block[0] == 'Animals' and p.block[1]:
            return 'Animals', ('block', p.block[1])
        if p.name: return group_of(p.name), ('name', p.name)
        return group_hint(p.text), ('setup', '')
    for g in ['Animals', 'Boats and ships', 'Other']:
        units = {}
        for p in named:
            gname, key = unit(p)
            if gname == g: units.setdefault(key, []).append(p)
        if not units: continue
        out.append(f'\n/* ======== {g} ======== */\n')
        def sortkey(k):
            kind, v = k
            return (0 if kind == 'setup' else 2 if v == 'zz-temporary' else 1, v.lower())
        for key in sorted(units, key=sortkey):
            for p in sorted(units[key], key=lambda p: p.order):
                out.append(media_wrap(p) + '\n')
    if stops:
        out.append('\n/* ======== Pauses and stops ======== */\n')
        for p in sorted(stops, key=lambda p: p.order): out.append(media_wrap(p) + '\n')
    if reduce:
        out.append('\n/* ======== Reduced motion ======== */\n')
        for p in sorted(reduce, key=lambda p: p.order): out.append(media_wrap(p) + '\n')
    out.append('\n}\n')
open(os.path.join(ROOT, 'animations.css'), 'w').write(''.join(out))
print(len(pieces), 'pieces moved')
