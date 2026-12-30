"""Adds the hook text to a featured image.

compose(img, 'SKIP THE|RICE') returns a 1600x840 picture: the subject moves right and the
hook sits on solid blocks at the left. Lines are split by |. The last line is the honey one.
Test: python3 daily/hook.py in.jpg out.jpg "SKIP THE|RICE"
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W, H = 1600, 840
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hook-font.ttf')
LEFT, ROOM, RIGHT = 160, 510, 1466   # the 16:10 cards show x 128 to 1472

def subject(im):
    """Left and right edge of the subject, from where the smooth backdrop stops."""
    s = im.convert('L').resize((320, 168)).filter(ImageFilter.GaussianBlur(1)); p = s.load(); hit = []
    for x in range(2, 318):
        n = sum(abs(p[x + 2, y] - p[x - 2, y]) > 14 for y in range(4, 164))
        if n >= 5: hit.append(x)
    return (max(0, hit[0] * 5 - 25), min(W, hit[-1] * 5 + 30)) if hit else (500, 1100)

def make_room(im):
    a, b = subject(im); start = LEFT + ROOM + 40; w = b - a; room = RIGHT - start
    if a >= start or a < 40 or w > room * 1.45: return im, (a, b)
    k = min(1, room / w); nw = int(w * k); x = start + (room - nw) // 2
    # Smooth backdrop: stretch it at the left, squeeze it at the right, keep the subject.
    out = Image.new('RGB', (W, H))
    if k < 1:
        nh = int(H * k); top = int((H - nh) * .62)
        im = im.resize((int(W * k), nh), Image.LANCZOS); full = Image.new('RGB', (im.width, H))
        full.paste(im.crop((0, 0, im.width, 1)).resize((im.width, top + 1)), (0, 0)); full.paste(im, (0, top))
        full.paste(im.crop((0, nh - 1, im.width, nh)).resize((im.width, H - top - nh + 1)), (0, top + nh - 1))
        im = full; a = int(a * k); b = a + nw
    out.paste(im.crop((0, 0, a, H)).resize((x, H), Image.BICUBIC), (0, 0))
    out.paste(im.crop((a, 0, b, H)), (x, 0))
    out.paste(im.crop((b, 0, im.width, H)).resize((max(1, W - x - (b - a)), H), Image.BICUBIC), (x + b - a, 0))
    return out, (a, b)

def compose(im, hook):
    im = im.convert('RGB'); r = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x, y = (im.width - W) // 2, (im.height - H) // 2; im = im.crop((x, y, x + W, y + H))
    im, _ = make_room(im); lines = [l.strip() for l in hook.split('|')]
    size = 124
    while max(ImageFont.truetype(FONT, size).getlength(l) for l in lines) > ROOM - 44: size -= 2
    f = ImageFont.truetype(FONT, size); bh = int(size * 1.24); S = 2
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    top = (H - bh * len(lines)) // 2
    for i, l in enumerate(lines):
        y = top + i * bh; last = i == len(lines) - 1
        d.rounded_rectangle((LEFT, y, LEFT + f.getlength(l) + 44, y + bh + (0 if last else 2)), 12, fill='#ffc21a' if last else '#0c0c0d')
        d.text((LEFT + 22, y + bh / 2), l, font=f, fill='#0c0c0d' if last else '#ffffff', anchor='lm')
    layer = layer.rotate(2.2, Image.BICUBIC, center=(LEFT, H // 2))
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sh.putalpha(layer.getchannel('A').filter(ImageFilter.GaussianBlur(16)).point(lambda v: int(v * .4)))
    out = im.convert('RGBA'); out.alpha_composite(sh); out.alpha_composite(layer)
    return out.convert('RGB')

if __name__ == '__main__':
    compose(Image.open(sys.argv[1]), sys.argv[3]).save(sys.argv[2], quality=92, optimize=True, progressive=True)
