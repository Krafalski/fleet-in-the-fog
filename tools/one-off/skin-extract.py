# Takes the old CSS (docs/archive/css-v1) and keeps only the "look": colors, edges, shadows, fonts, motion.
# Layout (sizes, spacing, display, position, grid, flex) is dropped: the new bones CSS owns that.
import re, sys
LOOK = re.compile(r'^(color|background(-.*)?|border(-.*)?|outline(-.*)?|box-shadow|text-shadow|filter|backdrop-filter|opacity|'
                  r'font-family|font-weight|font-style|letter-spacing|text-transform|text-decoration(-.*)?|text-underline-offset|'
                  r'animation(-.*)?|transition(-.*)?|transform(-origin|-box)?|fill|stroke(-.*)?|cursor|caret-color|accent-color|'
                  r'mask(-.*)?|-webkit-mask(-.*)?|mix-blend-mode|will-change|font-variant(-.*)?|font-feature-settings|-webkit-tap-highlight-color|color-scheme)$')
LAYOUT_VARS = re.compile(r'^--(slot-|lead|trail|fog-w|fog-h|row-h|tray-|screen-|gutter|gap)')
# border-width changes size; keep it (a 1-2px line) but border: 0 / none resets are fine too.

def strip_comments(s): return re.sub(r'/\*.*?\*/', '', s, flags=re.S)

def parse(s, i=0):
    """returns list of nodes: ('rule', sel, body) | ('at', prelude, children|None, raw) ; and end index"""
    nodes = []; n = len(s)
    while i < n:
        while i < n and s[i] in ' \t\r\n;': i += 1
        if i >= n or s[i] == '}': return nodes, i + 1
        j = i; depth = 0; q = None
        while j < n:
            c = s[j]
            if q:
                if c == q: q = None
            elif c in '"\'': q = c
            elif c == '(': depth += 1
            elif c == ')': depth -= 1
            elif c == '{' and depth == 0: break
            elif c == ';' and depth == 0: break
            j += 1
        prelude = s[i:j].strip()
        if j >= n or s[j] == ';':  # @import etc.
            i = j + 1; continue
        if prelude.startswith('@keyframes') or prelude.startswith('@font-face'):
            k = j; d = 0
            while True:
                if s[k] == '{': d += 1
                elif s[k] == '}':
                    d -= 1
                    if d == 0: break
                k += 1
            nodes.append(('raw', prelude + ' ' + s[j:k+1])); i = k + 1; continue
        if prelude.startswith('@'):
            kids, i = parse(s, j + 1)
            nodes.append(('at', prelude, kids)); continue
        # a rule: read the body to the matching }
        k = j + 1; q = None; d = 0
        while k < n:
            c = s[k]
            if q:
                if c == q: q = None
            elif c in '"\'': q = c
            elif c == '(': d += 1
            elif c == ')': d -= 1
            elif c == '}' and d == 0: break
            k += 1
        nodes.append(('rule', prelude, s[j+1:k])); i = k + 1
    return nodes, i

def decls(body):
    out = []; cur = ''; d = 0; q = None
    for c in body:
        if q:
            cur += c
            if c == q: q = None
            continue
        if c in '"\'': q = c
        elif c == '(': d += 1
        elif c == ')': d -= 1
        if c == ';' and d == 0: out.append(cur.strip()); cur = ''
        else: cur += c
    if cur.strip(): out.append(cur.strip())
    return [x for x in out if x]

def keep(sel, body):
    pseudo = '::before' in sel or '::after' in sel or '::-webkit' in sel or '::placeholder' in sel
    kept = []
    props = {d.split(':', 1)[0].strip().lower() for d in decls(body) if ':' in d}
    if pseudo and props <= {'content', 'position', 'inset', 'top', 'left', 'right', 'bottom'}:
        return []  # a bigger tap target around a small button: the bones files make their own where needed
    for d in decls(body):
        if ':' not in d: continue
        prop = d.split(':', 1)[0].strip().lower()
        if pseudo or LOOK.match(prop) or (prop.startswith('--') and not LAYOUT_VARS.match(prop)):
            kept.append(d)
    return kept

def emit(nodes, ind='  '):
    out = []
    for nd in nodes:
        if nd[0] == 'raw': out.append(ind + nd[1])
        elif nd[0] == 'rule':
            k = keep(nd[1], nd[2])
            if k: out.append(f"{ind}{nd[1]} {{ {'; '.join(k)}; }}")
        else:
            pre, kids = nd[1], nd[2]
            if pre.startswith('@layer'):  # the old file's own layer: flatten (the caller gives the sub-layer)
                out.extend(emit(kids, ind))
            else:
                inner = emit(kids, ind + '  ')
                if inner: out.append(f"{ind}{pre} {{\n" + '\n'.join(inner) + f"\n{ind}}}")
    return out

if __name__ == '__main__':
    path, layer = sys.argv[1], sys.argv[2]
    nodes, _ = parse(strip_comments(open(path).read()))
    body = emit(nodes)
    print(f"/* from {path.split('css-v1/')[1]} */\n@layer {layer} {{\n" + '\n'.join(body) + "\n}\n")
