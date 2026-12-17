"""Contact sheet: python3 -I sheet.py out.png cell files..."""
import sys, os
from PIL import Image, ImageDraw
out, cell = sys.argv[1], int(sys.argv[2]); fs = sys.argv[3:]
cols = 6; rows = (len(fs) + cols - 1) // cols
S = Image.new('RGB', (cols * cell, rows * (cell + 16)), 'white'); d = ImageDraw.Draw(S)
for i, f in enumerate(fs):
    try:
        im = Image.open(f); im.thumbnail((cell - 6, cell - 6))
        if im.mode in ('RGBA', 'LA', 'P'):
            bg = Image.new('RGB', im.size, (200, 200, 200) if 'trace' in f else 'white'); im = im.convert('RGBA'); bg.paste(im, mask=im.split()[-1]); im = bg
        x, y = (i % cols) * cell, (i // cols) * (cell + 16)
        S.paste(im.convert('RGB'), (x + 3, y + 3))
    except Exception as e:
        pass
    d.text(((i % cols) * cell + 4, (i // cols) * (cell + 16) + cell + 1), os.path.basename(f), fill='black')
S.save(out)
