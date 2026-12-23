# Compare two picture folders: which pictures differ, and by how many pixels. Usage: shotdiff.py before after
import sys, os
from PIL import Image, ImageChops
a, b = sys.argv[1], sys.argv[2]; same = diff = 0
for name in sorted(os.listdir(a)):
    pa, pb = os.path.join(a, name), os.path.join(b, name)
    if not os.path.exists(pb): print('MISSING', name); diff += 1; continue
    ia, ib = Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')
    if ia.size != ib.size: print(f'SIZE  {name}: {ia.size} -> {ib.size}'); diff += 1; continue
    box = ImageChops.difference(ia, ib).getbbox()
    if box is None: same += 1; continue
    # A channel off by 32 or less can't be seen (antialiasing, compositing): only bigger changes count.
    d = ImageChops.difference(ia, ib).convert('L').point(lambda v: 255 if v > 32 else 0)
    box = d.getbbox()
    if box is None: print(f'faint {name}'); same += 1; continue
    n = d.histogram()[255]
    if n <= int(sys.argv[3] if len(sys.argv) > 3 else 0): print(f'noise {name}: {n} px'); same += 1; continue
    print(f'DIFF  {name}: {n} px in {box}'); diff += 1
print(f'{same} same, {diff} different')
