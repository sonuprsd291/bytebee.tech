"""Adds the hook text to a featured image.

compose(img, 'SKIP|THE RICE', 'panel right') returns a 1600x840 picture: the product moves to one side
and the hook takes the other. Lines are split by |. The last line is the punchline.
Styles: slabs, panel, sticker, bubble, poster, tape. Add "right" to put the text on the right.
Test: python3 daily/hook.py in.jpg out.jpg "SKIP|THE RICE" "sticker right"
"""
import colorsys, os, sys, zlib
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

INK, HONEY, CREAM, WHITE = '#0c0c0d', '#ffc21a', '#fff6df', '#ffffff'
STYLES = ('slabs', 'panel', 'sticker', 'bubble', 'poster', 'tape')
S = 2   # shapes are drawn at twice the size and scaled down, for smooth edges

def fit(lines, room, tall, start=170):
    """The largest size at which every line fits the width and all of them fit the height."""
    z = start
    while z > 40:
        f = ImageFont.truetype(FONT, z * S)
        if max(f.getlength(l) for l in lines) <= room * S and z * 1.12 * len(lines) <= tall: break
        z -= 2
    return z, ImageFont.truetype(FONT, z * S)

def art(style, lines, right, dark):
    """The hook on a clear 1600x840 layer, always drawn for the left side. Returns it and its shadow strength."""
    L = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(L); n = len(lines); X = 160
    def turn(im, deg): return im.rotate(-deg if right else deg, Image.BICUBIC, center=((X + 250) * S, H * S // 2))
    def box(b, r, **k): d.rounded_rectangle([v * S for v in b], r * S, **k)
    def put(x, y, t, f, fill, anchor='lm', **k): d.text((x * S, y * S), t, font=f, fill=fill, anchor=anchor, **k)
    if style == 'slabs':
        z, f = fit(lines, 464, 500, 132); bh = z * 1.24; top = (H - bh * n) / 2
        for i, l in enumerate(lines):
            y = top + i * bh; w = f.getlength(l) / S + 44; x = X if not right else X + 508 - w; last = i == n - 1
            box((x, y, x + w, y + bh + (0 if last else 2)), 12, fill=HONEY if last else INK); put(x + 22, y + bh / 2, l, f, INK if last else WHITE)
        return turn(L, 2.2), .4
    if style == 'panel':     # a full-height slanted panel
        e = 24 if not right else -24
        def poly(a, b, c): d.polygon([(v * S, w * S) for v, w in a], fill=c)
        if not right: poly([(0, 0), (738, 0), (640, H), (0, H)], None, HONEY); poly([(0, 0), (714, 0), (616, H), (0, H)], None, INK)
        else: poly([(0, 0), (640, 0), (738, H), (0, H)], None, HONEY); poly([(0, 0), (616, 0), (714, H), (0, H)], None, INK)
        z, f = fit(lines, 448, 560, 150); bh = z * 1.08; top = (H - bh * n) / 2
        for i, l in enumerate(lines): put(X + 6, top + bh * (i + .5), l, f, HONEY if i == n - 1 else CREAM)
        return L, .45
    if style == 'sticker':   # a round honey sticker
        import math
        cx, cy, r = X + 256, H / 2, 258
        pts = [((cx + (r if k % 2 else r - 20) * math.cos(k * math.pi / 28)) * S, (cy + (r if k % 2 else r - 20) * math.sin(k * math.pi / 28)) * S) for k in range(56)]
        d.polygon(pts, fill=HONEY if not dark == 'honey' else INK); a = INK if not dark == 'honey' else HONEY
        d.ellipse([(cx - 222) * S, (cy - 222) * S, (cx + 222) * S, (cy + 222) * S], outline=a, width=5 * S)
        z, f = fit(lines, 372, 290, 120); bh = z * 1.06; top = cy - bh * n / 2
        for i, l in enumerate(lines): put(cx, top + bh * (i + .5), l, f, a, 'mm')
        return turn(L, 8), .45
    if style == 'bubble':    # a cream speech bubble that points at the product
        z, f = fit(lines, 424, 420, 124); bh = z * 1.12; w = max(f.getlength(l) for l in lines) / S + 72; h = bh * n + 64
        x = X if right else X + max(0, 496 - w); y = (H - h) / 2 - 30
        tail = [(x + w - 150, y + h - 14), (x + w - 50, y + h - 14), (x + w + 10, y + h + 78)] if not right else [(x + 150, y + h - 14), (x + 50, y + h - 14), (x - 10, y + h + 78)]
        d.polygon([(v * S, q * S) for v, q in tail], fill=CREAM if dark != 'light' else INK)
        bg = CREAM if dark != 'light' else INK; box((x, y, x + w, y + h), 38, fill=bg)
        for i, l in enumerate(lines):
            t = y + 32 + bh * i
            if i == n - 1: box((x + 24, t + 2, x + 48 + f.getlength(l) / S, t + bh - 2), 12, fill=HONEY)
            put(x + 36, t + bh / 2, l, f, INK if dark != 'light' or i == n - 1 else CREAM)
        return L, .4
    if style == 'poster':    # oversized outlined type with a honey bar under the last line
        z, f = fit(lines, 500, 600, 168); bh = z * 1.04; top = (H - bh * n) / 2
        w = f.getlength(lines[-1]) / S; y = top + bh * n
        for i, l in enumerate(lines): put(X + 6, top + bh * (i + .5), l, f, HONEY if i == n - 1 else WHITE, stroke_width=int(z * .1) * S, stroke_fill=INK)
        box((X + 2, y + 22, X + 6 + w, y + 40), 9, fill=HONEY, outline=INK, width=4 * S)
        return turn(L, 3), .35
    # tape: strips that cross at small angles
    z, f = fit(lines, 480, 420, 112); bh = z * 1.3; top = (H - bh * n * 1.06) / 2
    for i, l in enumerate(lines):
        T = Image.new('RGBA', L.size, (0, 0, 0, 0)); t = ImageDraw.Draw(T); y = top + i * bh * 1.06; w = f.getlength(l) / S; c = INK if i % 2 != (n - 1) % 2 else HONEY
        t.rectangle([-200 * S, y * S, (X + w + 40) * S, (y + bh) * S], fill=c)
        t.text(((X + 8) * S, (y + bh / 2) * S), l, font=f, fill=CREAM if c == INK else INK, anchor='lm')
        L.alpha_composite(T.rotate([-2, 1.5, -1][i % 3], Image.BICUBIC, center=(X * S, (y + bh / 2) * S)))
    return L, .4

def compose(im, hook, style='', seed=''):
    """style: '', 'panel', 'panel right' ... An empty style is picked from the seed, so a post keeps its look."""
    k = zlib.crc32(seed.encode()); right = 'right' in style or (not style and k // 7 % 2 == 1); name = style.replace('right', '').replace('left', '').strip() or STYLES[k % len(STYLES)]
    assert name in STYLES, f'unknown hook style {name}'
    im = im.convert('RGB'); r = max(W / im.width, H / im.height)
    im = im.resize((round(im.width * r), round(im.height * r)), Image.LANCZOS)
    x, y = (im.width - W) // 2, (im.height - H) // 2; im = im.crop((x, y, x + W, y + H))
    if right: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im, _ = make_room(im)
    if right: im = im.transpose(Image.FLIP_LEFT_RIGHT)
    lines = [l.strip() for l in hook.split('|')]
    z = im.resize((8, 4)).getpixel((6 if right else 1, 1)); h, s, v = colorsys.rgb_to_hsv(*[c / 255 for c in z])
    dark = 'honey' if .08 < h < .17 and s > .45 and v > .6 else 'light' if v > .75 and s < .4 else 'dark'
    layer, power = art(name, lines, right, dark)
    layer = layer.resize((W, H), Image.LANCZOS)
    if right:   # move the finished art to the other side; panels and tape also start from that edge
        if name in ('panel', 'tape'):
            layer = place_right(name, lines, dark)
        else:
            m = Image.new('RGBA', (W, H), (0, 0, 0, 0)); m.paste(layer, (W - 2 * 160 - 512, 0)); layer = m
    sh = Image.new('RGBA', (W, H), (0, 0, 0, 0)); sh.putalpha(layer.getchannel('A').filter(ImageFilter.GaussianBlur(16)).point(lambda a: int(a * power)))
    out = im.convert('RGBA'); out.alpha_composite(sh); out.alpha_composite(layer); return out.convert('RGB')

def place_right(name, lines, dark):
    """Draw the backing for the right edge by mirroring it, then set the type the normal way round."""
    L = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); d = ImageDraw.Draw(L); n = len(lines); X = W - 160 - 470
    if name == 'panel':
        for off, c in ((0, HONEY), (24, INK)): d.polygon([(v * S, w * S) for v, w in ((W - 738 + off, 0), (W, 0), (W, H), (W - 640 + off, H))], fill=c)
        z, f = fit(lines, 448, 560, 150); bh = z * 1.08; top = (H - bh * n) / 2
        for i, l in enumerate(lines): d.text(((X + 20) * S, (top + bh * (i + .5)) * S), l, font=f, fill=HONEY if i == n - 1 else CREAM, anchor='lm')
    else:
        z, f = fit(lines, 480, 420, 112); bh = z * 1.3; top = (H - bh * n * 1.06) / 2
        for i, l in enumerate(lines):
            T = Image.new('RGBA', L.size, (0, 0, 0, 0)); t = ImageDraw.Draw(T); y = top + i * bh * 1.06; w = f.getlength(l) / S; c = INK if i % 2 != (n - 1) % 2 else HONEY; x = W - 160 - w
            t.rectangle([(x - 40) * S, y * S, (W + 200) * S, (y + bh) * S], fill=c); t.text(((x - 8) * S, (y + bh / 2) * S), l, font=f, fill=CREAM if c == INK else INK, anchor='lm')
            L.alpha_composite(T.rotate([2, -1.5, 1][i % 3], Image.BICUBIC, center=((W - 160) * S, (y + bh / 2) * S)))
    return L.resize((W, H), Image.LANCZOS)

if __name__ == '__main__':
    compose(Image.open(sys.argv[1]), sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else '', sys.argv[2]).save(sys.argv[2], quality=92, optimize=True, progressive=True)
