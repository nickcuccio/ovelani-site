#!/usr/bin/env python3
"""Make an Ovelani YouTube Short (1080x1920, ~30s, silent) from a small JSON spec.

Usage: python3 make_short.py spec.json out.mp4

spec.json:
{
  "hook": "Missed calls are costing you customers.",
  "points": ["Point one (max ~70 chars)", "Point two", "Point three"],
  "cta": "Full guide at ovelani.com/guides"
}
This folder starts with "_" so GitHub Pages (Jekyll) does not publish it.
"""
import json, os, subprocess, sys, tempfile, textwrap
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
CREAM, INK, ORANGE, BURNT, BODY = "#F6EFE3", "#1F1A17", (232, 101, 26), "#B8470C", "#3A322C"
FD = "/usr/share/fonts/opentype/inter/"

def font(name, size):
    for p in (FD + name, "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def ell(d, cx, cy, rx, ry, **k):
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], **k)

def base(dark=False):
    im = Image.new("RGB", (W, H), INK if dark else CREAM)
    d = ImageDraw.Draw(im)
    line = (90, 60, 40) if dark else (240, 205, 178)
    ell(d, W + 60, 120, 460, 300, outline=line, width=5)
    ell(d, -120, H - 80, 380, 250, outline=line, width=5)
    # logo
    ell(d, 120, 150, 40, 27, outline=(240, 170, 130), width=6)
    ell(d, 120, 150, 17, 11, fill=ORANGE)
    d.text((180, 118), "ovelani", font=font("InterDisplay-SemiBold.otf", 58), fill=CREAM if dark else INK)
    return im, d

def ovel(d, cx, cy, s=3.0, mood="listening"):
    """Draw Ovel (Ovelani's AI mascot): orange oval with a face, rings around it."""
    O = (232, 101, 26)
    def e(rx, ry, **k): ell(d, cx, cy, rx * s, ry * s, **k)
    e(58, 40, outline=(240, 190, 160), width=max(3, int(1.6 * s)))
    e(49, 33, outline=(236, 150, 100), width=max(4, int(2.2 * s)))
    e(40, 27, fill=O)
    w = max(4, int(2.8 * s))
    if mood == "happy":
        for ex in (-16, 7):
            d.arc([cx + ex * s, cy - 9 * s, cx + (ex + 9) * s, cy - 1 * s], 200, 340, fill=INK, width=w)
        d.chord([cx - 13 * s, cy - 2 * s, cx + 13 * s, cy + 20 * s], 0, 180, fill=INK)
    else:
        for ex in (-11.5, 11.5):
            ell(d, cx + ex * s, cy - 4 * s, 4.6 * s, 6 * s, fill=INK)
        d.arc([cx - 10 * s, cy - 2 * s, cx + 10 * s, cy + 13 * s], 20, 160, fill=INK, width=w)

def wrap(d, text, f, maxw):
    words, lines, cur = text.split(), [], ""
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) <= maxw:
            cur = t
        else:
            lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines

def block(d, text, f, y, fill, spacing=1.15, x=100):
    for ln in wrap(d, text, f, W - 2 * x):
        d.text((x, y), ln, font=f, fill=fill)
        y += int(f.size * spacing)
    return y

def frames(spec, outdir):
    paths = []
    # 1. hook (dark)
    im, d = base(dark=True)
    ovel(d, W // 2, 470, 3.2)
    d.text((100, 680), "OVEL, OVELANI'S AI, SAYS", font=font("Inter-SemiBold.otf", 40), fill=(247, 160, 106))
    block(d, spec["hook"], font("InterDisplay-SemiBold.otf", 100), 750, CREAM, 1.12)
    paths.append(im)
    # 2..n points
    n = len(spec["points"])
    for i, p in enumerate(spec["points"], 1):
        im, d = base()
        cx, cy = W // 2, 640
        ell(d, cx, cy, 300, 200, outline=(245, 205, 180), width=8)
        ell(d, cx, cy, 220, 146, outline=(240, 170, 130), width=10)
        ell(d, cx, cy, 130, 86, fill=ORANGE)
        num = str(i)
        f = font("InterDisplay-SemiBold.otf", 120)
        d.text((cx - d.textlength(num, font=f) / 2, cy - 75), num, font=f, fill=CREAM)
        d.text((100, 960), f"STEP {i} OF {n}", font=font("Inter-SemiBold.otf", 38), fill=BURNT)
        block(d, p, font("InterDisplay-SemiBold.otf", 84), 1030, INK, 1.15)
        paths.append(im)
    # last: CTA (dark)
    im, d = base(dark=True)
    ovel(d, W // 2, 500, 3.2, "happy")
    block(d, "Want AI that works for your business?", font("InterDisplay-SemiBold.otf", 96), 740, CREAM, 1.12)
    y = block(d, spec.get("cta", "Ask Ovel for a free AI Snapshot at ovelani.com"), font("Inter-Regular.otf", 56), 1140, (234, 223, 203), 1.3)
    d.rounded_rectangle([100, y + 60, W - 100, y + 200], radius=70, fill=ORANGE)
    t, f = "ovelani.com", font("InterDisplay-SemiBold.otf", 64)
    d.text(((W - d.textlength(t, font=f)) / 2, y + 92), t, font=f, fill=INK)
    paths.append(im)
    out = []
    for i, im in enumerate(paths):
        p = os.path.join(outdir, f"f{i:02d}.png"); im.save(p); out.append(p)
    return out

def main(spec_path, out_mp4):
    spec = json.load(open(spec_path))
    tmp = tempfile.mkdtemp()
    imgs = frames(spec, tmp)
    durs = [4.0] + [6.0] * len(spec["points"]) + [5.0]
    fade = 0.5
    args = []
    for p, dur in zip(imgs, durs):
        args += ["-loop", "1", "-framerate", "30", "-t", str(dur), "-i", p]
    # simple crossfade chain (fast to render)
    filt = []
    for i, dur in enumerate(durs):
        filt.append(f"[{i}:v]format=yuv420p,setsar=1[v{i}]")
    last = "v0"; offset = durs[0] - fade
    for i in range(1, len(durs)):
        filt.append(f"[{last}][v{i}]xfade=transition=fade:duration={fade}:offset={offset:.2f}[x{i}]")
        last = f"x{i}"; offset += durs[i] - fade
    cmd = ["ffmpeg", "-y", "-loglevel", "error", *args, "-filter_complex", ";".join(filt),
           "-map", f"[{last}]", "-c:v", "libx264", "-preset", "veryfast", "-crf", "30",
           "-pix_fmt", "yuv420p", "-movflags", "+faststart", out_mp4]
    subprocess.run(cmd, check=True)
    print(out_mp4, os.path.getsize(out_mp4), "bytes")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
