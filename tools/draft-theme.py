"""Draft a dark theme from the daytime colors (Dec 18; used for Stormy night).

Every name in theme.css's :root whose value holds a literal color (and isn't one of the roles the theme already
sets) gets a first-draft value, worked out from its daytime color:
- light colors (backgrounds, paper) turn into dark plum surfaces, lighter in step with how dark they were by day;
- dark colors (inks, text) turn into light, slightly lavender text;
- gold (the daytime highlight) turns into the storm glow, keeping its see-through amount;
- white glows turn into a faint storm haze; shadows turn darker and stronger;
- mid colors (the waves, the pegs) keep their hue, darker and quieter.
Names that point at another name (var(--…)) follow that name and are left alone.

It prints the block to paste (or --write puts it into the [data-look="storm"] block, replacing an earlier draft).
The draft is a starting point: look at the game and tune by hand.
Usage: python3 tools/draft-theme.py [--write]
"""
import re, sys, colorsys, os

THEME = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'theme.css')
GLOW = (142, 162, 190)   # the storm glow
PLUM_HUE = 280 / 360
START, END = '  /* ---- first draft from tools/draft-theme.py', '  /* ---- end of the first draft ---- */'


def to_rgb(tok):
    tok = tok.strip()
    if tok.startswith('#'):
        h = tok[1:]
        if len(h) == 3: h = ''.join(c * 2 for c in h)
        return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)), None
    m = re.match(r'rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:\s*[,/]\s*([\d.]+))?\s*\)', tok)
    if m: return tuple(int(m.group(i)) for i in (1, 2, 3)), (float(m.group(4)) if m.group(4) else None)
    if tok == 'white': return (255, 255, 255), None
    if tok == 'black': return (0, 0, 0), None
    return None, None


def fmt(rgb, a):
    r, g, b = (max(0, min(255, round(c))) for c in rgb)
    return f'#{r:02X}{g:02X}{b:02X}' if a is None else f'rgba({r}, {g}, {b}, {round(a, 2)})'


def storm(rgb, a):
    r, g, b = (c / 255 for c in rgb)
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    hue = h * 360
    if s > 0.4 and 28 <= hue <= 62 and 0.45 < l < 0.8:      # gold (not cream): the storm glow
        return fmt(GLOW, a)
    if a is not None and l > 0.9:                              # white glows: a faint haze
        return fmt(GLOW, a * 0.5)
    if a is not None and l < 0.35:                             # shadows: darker and stronger
        return fmt((0, 0, 0), min(0.85, a * 2))
    if l >= 0.62:                                              # light: a dark plum surface
        nl = 0.08 + (1 - l) * 0.55
        ns = min(s, 0.22) if s > 0.25 else 0.16
        nh = h if s > 0.25 else PLUM_HUE
    elif l <= 0.42:                                            # dark: light text
        nl = 0.93 - l * 0.45
        ns, nh = min(s, 0.2) * 0.7, (h if s > 0.15 else PLUM_HUE)
    else:                                                      # mid: same hue, darker and quieter
        nl, ns, nh = l * 0.62, s * 0.6, h
    nr, ng, nb = colorsys.hls_to_rgb(nh, nl, ns)
    return fmt((nr * 255, ng * 255, nb * 255), a)


COLOR = re.compile(r'#[0-9A-Fa-f]{6}\b|#[0-9A-Fa-f]{3}\b|rgba?\([^)]*\)|(?<![\w-])(?:white|black)(?![\w-])')


def main():
    text = open(THEME).read()
    day = re.sub(r'/\*.*?\*/', '', text[:text.index('[data-look="dark"]')], flags=re.S)
    sb = text.index('[data-look="storm"] {')
    se = text.index('\n}', sb)
    block = text[sb:se]
    if START in block: block = block[:block.index(START)] + block[block.index(END) + len(END):]
    already = set(re.findall(r'(--[\w-]+)\s*:', re.sub(r'/\*.*?\*/', '', block, flags=re.S)))
    lines = []
    for name, val in re.findall(r'(--[\w-]+)\s*:\s*([^;]+);', day):
        val = val.strip()
        if name in already or val.startswith('url(') or not COLOR.search(val): continue
        lines.append(f'  {name}: {COLOR.sub(lambda m: storm(*to_rgb(m.group(0))), val)};')
    draft = START + ': every part with its own color; tune by hand ---- */\n' + '\n'.join(lines) + '\n' + END
    if '--write' in sys.argv:
        new_block = block.rstrip() + '\n' + draft
        open(THEME, 'w').write(text[:sb] + new_block + text[se:])
        print(len(lines), 'names drafted into the storm block')
    else:
        print(draft)


if __name__ == '__main__':
    main()
