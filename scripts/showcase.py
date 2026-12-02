"""Builds the two darkness images for the README from the frames that scripts/preview.mjs renders.

  assets/darkness.png   one screenshot cut into five slanted bands, one per darkness level
  assets/darkness.webp  an animation: a violet scan line sweeps across and steps to the next level

Needs Pillow. Run: python3 scripts/showcase.py
"""
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
FRAMES = ROOT / ".preview" / "frames"
IDS = ["phiolet-deep", "phiolet-between", "phiolet", "phiolet-light", "phiolet-lighter"]
DIAL = 152          # height of the darkness strip at the bottom of each source frame, in pixels
LEAN = 0.12         # how far the cut leans to the right per pixel of height
LINE = (178, 182, 254)

sources = [Image.open(FRAMES / f"{i}.png").convert("RGB") for i in IDS]
W, H = sources[0].size


def bands():
    """One image, five slanted bands. Each cut meets the edge of its stop in the strip."""
    out = sources[0].copy()
    top = H - DIAL
    lines = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    pen = ImageDraw.Draw(lines)
    for k in range(1, 5):
        x = W * k // 5
        mask = Image.new("L", (W, H), 0)
        ImageDraw.Draw(mask).polygon([(x + top * LEAN, 0), (W, 0), (W, H), (x, H), (x, top)], fill=255)
        out.paste(sources[k], (0, 0), mask)
        pen.line([(x + top * LEAN, 0), (x, top)], fill=LINE + (120,), width=3)
    out = Image.alpha_composite(out.convert("RGBA"), lines).convert("RGB")
    out.save(ROOT / "assets" / "darkness.png", optimize=True)
    print("wrote assets/darkness.png", out.size)


def animation(width=1600, hold=1500, sweep_frames=22, frame_ms=40):
    """A scan line sweeps left to right and leaves the next level behind it, then sweeps back to the first."""
    h = round(H * width / W)
    small = [s.resize((width, h), Image.LANCZOS) for s in sources]
    lean = h * LEAN
    pad = 90

    # the scan line with its glow, drawn once on black (at 4x, then scaled down so it is smooth) and added to each frame
    glow_w = int(lean) + 2 * pad

    def stroke(colour, line_width, blur):
        big = Image.new("RGB", (glow_w * 4, h * 4), (0, 0, 0))
        ImageDraw.Draw(big).line([((pad + lean) * 4, -8), (pad * 4, h * 4 + 8)], fill=colour, width=line_width * 4)
        return big.resize((glow_w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(blur))

    glow = ImageChops.add(stroke((52, 46, 132), 34, 24), stroke((104, 96, 236), 6, 5))
    glow = ImageChops.add(glow, stroke((226, 218, 255), 2, 0.4))

    ease = lambda t: 4 * t ** 3 if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2

    def frame(behind, ahead, x):
        """`behind` is shown left of the line whose foot is at x, `ahead` right of it."""
        mask = Image.new("L", (width, h), 0)
        ImageDraw.Draw(mask).polygon([(-10, 0), (x + lean, 0), (x, h), (-10, h)], fill=255)
        out = ahead.copy()
        out.paste(behind, (0, 0), mask)
        left = int(round(x)) - pad
        box = (max(0, left), 0, min(width, left + glow_w), h)
        if box[2] > box[0]:
            piece = glow.crop((box[0] - left, 0, box[2] - left, h))
            out.paste(ImageChops.add(out.crop(box), piece), box)
        return out

    def frames():
        start, end = -lean - pad, width + pad
        for k in range(len(small)):
            nxt = (k + 1) % len(small)
            yield small[k], hold
            for i in range(1, sweep_frames + 1):
                t = ease(i / (sweep_frames + 1))
                if nxt:   # forward: the lighter level follows the line from the left
                    yield frame(small[nxt], small[k], start + t * (end - start)), frame_ms
                else:     # back to the darkest: the line returns from the right
                    yield frame(small[k], small[nxt], end - t * (end - start)), frame_ms

    images, durations = zip(*frames())
    out = ROOT / "assets" / "darkness.webp"
    images[0].save(out, save_all=True, append_images=images[1:], duration=list(durations), loop=0, quality=86, method=5)
    print("wrote assets/darkness.webp", (width, h), len(images), "frames", round(out.stat().st_size / 1e6, 2), "MB")


if __name__ == "__main__":
    bands()
    animation()
