# One-time (CSS refactor phase 4, Dec 18): drops the bare-button lines (padding: 0, border: 0, background: none,
# font: inherit, cursor: pointer, color: inherit) from rules whose class is only ever on a <button>, now that
# styles/elements.css gives every button those. Dry run by default; --write applies. Checked with style-diff.
import re,glob,sys,os
R='/home/claude/fog/rebuild/src'
tsx=''.join(open(f).read() for f in glob.glob(R+'/**/*.tsx',recursive=True))
tags={}  # opening tags
for m in re.finditer(r'<([a-zA-Z][\w.]*)\b([^<>]*?(?:\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}[^<>]*?)*)>',tsx,re.S):
    tag,attrs=m.group(1),m.group(2)
    if 'className' not in attrs: continue
    for c in re.findall(r"[\w-]+",attrs): tags.setdefault(c,set()).add(tag)
# Checked by hand: classes only ever on <button> that the tag scan can't see (set through a variable), and
# rules whose last part is `button` or the buttons inside .fleet__years.
HAND={'primary-btn','outline-btn','link-btn','keep-playing__btn'}
HAND_SEL={'.fleet__years > *'}
DROP=['padding: 0','border: 0','background: none','background: transparent','font: inherit','cursor: pointer','color: inherit']
total=0; report=[]
write='--write' in sys.argv
for f in glob.glob(R+'/**/*.css',recursive=True):
    if f.endswith('elements.css') or '/dev/' in f: continue
    s=open(f).read(); out=s
    for m in re.finditer(r'([^{};/]+)\{([^{}]*)\}',s):
        sel,body=m.group(1).strip(),m.group(2)
        if '@' in sel or ':' in sel.replace('::','') and not re.search(r':(not|where|is)\(',sel) and ':' in sel: 
            # skip pseudo-class rules (hover etc.) to keep it simple
            if re.search(r':(hover|active|focus|disabled|checked)',sel): continue
        parts=[p.strip() for p in sel.split(',')]
        ok=True
        for p in parts:
            if p in HAND_SEL: continue
            last=re.split(r'[\s>+~]+',p)[-1]
            if last=='button': continue
            if '::' in last: ok=False;break
            cls=re.findall(r'\.([\w-]+)',last)
            if not cls or not last.startswith('.') and not last.startswith('button'): ok=False;break
            if last.startswith('button'): continue
            if cls[0] in HAND: continue
            t=tags.get(cls[0])
            if not t or t!={'button'}: ok=False;break
        if not ok: continue
        decls=[d.strip() for d in body.split(';') if d.strip()]
        keep=[d for d in decls if d not in DROP]
        if len(keep)==len(decls): continue
        total+=len(decls)-len(keep); report.append((os.path.relpath(f,R),sel[:60],[d for d in decls if d in DROP]))
        newbody=' '+'; '.join(keep)+(';' if keep else '')+' ' if keep else ' '
        out=out.replace(m.group(0), m.group(1)+'{'+newbody+'}',1)
    if write and out!=s: open(f,'w').write(out)
for r in report: print(r)
print(total,'declarations')
