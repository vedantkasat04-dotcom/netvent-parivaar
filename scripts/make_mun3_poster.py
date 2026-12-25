"""Makes the NetVent MUN 3.0 poster (portrait) and banner (landscape).
Run: python3 scripts/make_mun3_poster.py   (needs Pillow; fonts converted to /tmp/fonts/*.ttf)"""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUB = os.path.join(ROOT, "artifacts/netvent/public")
FONTS = "/tmp/fonts"
NAVY = (10, 22, 40); GOLD = (212, 160, 23); CREAM = (246, 244, 238); TEAL = (63, 167, 150)

def font(name, size, wght):
    f = ImageFont.truetype(f"{FONTS}/{name}.ttf", size)
    f.set_variation_by_axes([wght])
    return f

def tracked(d, xy, text, f, fill, track=0, anchor="l"):
    x, y = xy
    widths = [d.textlength(c, font=f) for c in text]
    total = sum(widths) + track * (len(text) - 1)
    if anchor == "c": x -= total / 2
    for c, w in zip(text, widths):
        d.text((x, y), c, font=f, fill=fill); x += w + track
    return total

def cover(img, w, h, focus=(0.5, 0.5)):
    r = max(w / img.width, h / img.height)
    img = img.resize((int(img.width * r) + 1, int(img.height * r) + 1), Image.LANCZOS)
    x = int((img.width - w) * focus[0]); y = int((img.height - h) * focus[1])
    return img.crop((x, y, x + w, y + h))

def gradient_v(w, h, top_a, bottom_a, start=0.0, end=1.0):
    g = Image.new("L", (w, h))
    px = g.load()
    for y in range(h):
        t = min(1, max(0, (y / h - start) / (end - start)))
        a = int(top_a + (bottom_a - top_a) * t)
        for x in range(w): px[x, y] = a
    return g

def gradient_h(w, h, left_a, right_a, start=0.0, end=1.0):
    g = Image.new("L", (w, h))
    px = g.load()
    for x in range(w):
        t = min(1, max(0, (x / w - start) / (end - start)))
        a = int(left_a + (right_a - left_a) * t)
        for y in range(h): px[x, y] = a
    return g

def logo(h):
    lg = Image.open(os.path.join(PUB, "logo.png")).convert("RGBA")
    return lg.resize((int(lg.width * h / lg.height), h), Image.LANCZOS)

def poster():
    W, H = 1080, 1350
    base = Image.new("RGB", (W, H), NAVY)
    photo = cover(Image.open(os.path.join(PUB, "gallery/hero-mun2.jpg")).convert("RGB"), W, 820, (0.5, 0.45))
    base.paste(photo, (0, 0))
    navy = Image.new("RGB", (W, H), NAVY)
    mask = Image.new("L", (W, H), 0)
    mask.paste(gradient_v(W, 820, 120, 255, 0.0, 1.0), (0, 0))
    mask.paste(255, (0, 820, W, H))
    base = Image.composite(navy, base, mask)
    d = ImageDraw.Draw(base)

    tracked(d, (80, 80), "NETVENT PARIVAAR PRESENTS", font("inter", 24, 600), CREAM, 5)
    d.line([(80, 130), (200, 130)], fill=GOLD, width=4)

    tracked(d, (84, 470), "NETVENT", font("bricolage-grotesque", 64, 500), CREAM, 14)
    big = font("bricolage-grotesque", 270, 800)
    d.text((72, 745), "MUN", font=big, fill=GOLD, anchor="ls")
    d.text((72, 965), "3.0", font=big, fill=CREAM, anchor="ls")
    d.text((640, 940), "Model United", font=font("bricolage-grotesque", 46, 600), fill=CREAM, anchor="ls")
    d.text((640, 988), "Nations", font=font("bricolage-grotesque", 46, 600), fill=CREAM, anchor="ls")

    # info block
    y = 1020
    pill_f = font("bricolage-grotesque", 52, 800)
    txt = "17TH & 18TH APRIL 2027"
    tw = d.textlength(txt, font=pill_f)
    d.rounded_rectangle([80, y, 80 + tw + 64, y + 96], radius=48, fill=GOLD)
    d.text((80 + 32, y + 48), txt, font=pill_f, fill=NAVY, anchor="lm")
    d.text((80, y + 150), "Navrachana University, Vadodara", font=font("bricolage-grotesque", 44, 600), fill=CREAM, anchor="lm")
    tracked(d, (80, y + 186), "EARLY BIRD REGISTRATIONS OPEN", font("inter", 26, 700), GOLD, 4)

    lg = logo(84)
    base.paste(lg, (W - 80 - lg.width, H - 56 - lg.height), lg)
    d.text((80, H - 56), "netventparivaar.in", font=font("inter", 30, 600), fill=CREAM, anchor="ls")
    return base

def banner():
    W, H = 1600, 900
    base = Image.new("RGB", (W, H), NAVY)
    photo = cover(Image.open(os.path.join(PUB, "gallery/gallery-03.jpg")).convert("RGB"), 1100, H, (0.5, 0.35))
    base.paste(photo, (W - 1100, 0))
    navy = Image.new("RGB", (W, H), NAVY)
    mask = Image.new("L", (W, H), 255)
    mask.paste(gradient_h(1100, H, 255, 70, 0.0, 0.75), (W - 1100, 0))
    base = Image.composite(navy, base, mask)
    d = ImageDraw.Draw(base)

    tracked(d, (90, 90), "NETVENT PARIVAAR PRESENTS", font("inter", 24, 600), CREAM, 5)
    d.line([(90, 140), (210, 140)], fill=GOLD, width=4)
    tracked(d, (94, 215), "NETVENT", font("bricolage-grotesque", 56, 500), CREAM, 12)
    d.text((82, 255), "MUN 3.0", font=font("bricolage-grotesque", 250, 800), fill=GOLD)
    d.text((92, 535), "Model United Nations", font=font("bricolage-grotesque", 44, 600), fill=CREAM)

    pill_f = font("bricolage-grotesque", 44, 800)
    txt = "17TH & 18TH APRIL 2027"
    tw = d.textlength(txt, font=pill_f)
    d.rounded_rectangle([90, 640, 90 + tw + 56, 640 + 84], radius=42, fill=GOLD)
    d.text((90 + 28, 640 + 42), txt, font=pill_f, fill=NAVY, anchor="lm")
    d.text((90, 780), "Navrachana University, Vadodara", font=font("bricolage-grotesque", 40, 600), fill=CREAM, anchor="lm")
    tracked(d, (90, 820), "EARLY BIRD REGISTRATIONS OPEN", font("inter", 24, 700), GOLD, 4)
    return base

if __name__ == "__main__":
    out = os.path.join(PUB, "events")
    poster().save(os.path.join(out, "mun-3-poster.jpg"), quality=88, optimize=True)
    banner().save(os.path.join(out, "mun-3-banner.jpg"), quality=86, optimize=True)
    print("done")
