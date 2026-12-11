"""Génère une vidéo de test « vérité terrain » pour valider la synchronisation du calque.

Chaque image contient :
  - un code-barres en haut (numéro d'image sur 20 bits + parité), lu
    automatiquement par l'interface pour mesurer les décalages ;
  - le numéro d'image en clair, en grand ;
  - les 10 joueurs dessinés aux positions EXACTES renvoyées par le moteur
    (même fonction Python : olb_engine.positions.players_at).

Si le calque est bien synchronisé, chaque cercle du calque entoure
parfaitement le disque incrusté, à toutes les vitesses et en pas à pas.

Usage (depuis la racine du dépôt) :
  python tools/generate_test_video.py --fps 25 --seconds 60 --out samples/test_25fps_h264.mp4
  python tools/generate_test_video.py --fps 30000/1001 --codec h265 --out samples/test_2997fps_h265.mp4
  python tools/generate_test_video.py --fps 25 --codec vp9 --out samples/test_25fps_vp9.webm

Prérequis (outil de développement, NON embarqué dans l'application) :
  ffmpeg dans le PATH, Pillow, numpy.
"""

from __future__ import annotations

import argparse
import json
import subprocess
import sys
from fractions import Fraction
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "engine"))

from olb_engine.positions import (  # noqa: E402
    COURT_BOTTOM,
    COURT_LEFT,
    COURT_RIGHT,
    COURT_TOP,
    players_at,
)

# Spécification du code-barres, dupliquée dans app/src/sync/barcode.ts.
BARCODE_X0 = 0.05  # fraction de la largeur
BARCODE_Y0 = 0.015  # fraction de la hauteur
BARCODE_H = 0.05
BARCODE_CELLS = 23  # 2 gardes + 20 bits + 1 parité
BARCODE_W = 0.90
DATA_BITS = 20

HOME = (37, 99, 235)
AWAY = (234, 88, 12)
COURT = (205, 170, 125)
LINES = (255, 255, 255)
BG = (30, 30, 30)

CODECS = {
    "h264": ["-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags", "+faststart"],
    "h265": ["-c:v", "libx265", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-tag:v", "hvc1", "-movflags", "+faststart"],
    "vp9": ["-c:v", "libvpx-vp9", "-b:v", "0", "-crf", "24", "-row-mt", "1", "-deadline", "good", "-cpu-used", "4"],
}


def barcode_cells(frame: int) -> list[int]:
    bits = [(frame >> (DATA_BITS - 1 - i)) & 1 for i in range(DATA_BITS)]
    parity = sum(bits) % 2
    return [1, 0, *bits, parity]


def render(frame: int, fps: float, w: int, h: int, font_big, font_small) -> Image.Image:
    img = Image.new("RGB", (w, h), BG)
    d = ImageDraw.Draw(img)

    # Terrain simplifié.
    l, r, t, b = COURT_LEFT * w, COURT_RIGHT * w, COURT_TOP * h, COURT_BOTTOM * h
    d.rectangle([l, t, r, b], fill=COURT, outline=LINES, width=3)
    d.line([(l + r) / 2, t, (l + r) / 2, b], fill=LINES, width=3)
    cr = (b - t) * 0.15
    d.ellipse([(l + r) / 2 - cr, (t + b) / 2 - cr, (l + r) / 2 + cr, (t + b) / 2 + cr], outline=LINES, width=3)

    # Code-barres (blanc = 1, noir = 0) sur fond gris moyen.
    cell_w = BARCODE_W * w / BARCODE_CELLS
    y0, y1 = BARCODE_Y0 * h, (BARCODE_Y0 + BARCODE_H) * h
    d.rectangle([BARCODE_X0 * w - 6, y0 - 4, (BARCODE_X0 + BARCODE_W) * w + 6, y1 + 4], fill=(128, 128, 128))
    for i, bit in enumerate(barcode_cells(frame)):
        x = BARCODE_X0 * w + i * cell_w
        d.rectangle([x + 1, y0, x + cell_w - 2, y1], fill=(255, 255, 255) if bit else (0, 0, 0))

    # Numéro d'image et temps de présentation théorique.
    label = f"IMAGE {frame:06d}"
    d.text((BARCODE_X0 * w, y1 + 0.012 * h), label, fill=(255, 255, 255), font=font_big)
    d.text((0.62 * w, y1 + 0.03 * h), f"t = {frame / fps:9.4f} s   {fps:.3f} img/s", fill=(220, 220, 220), font=font_small)

    # Joueurs.
    radius = max(6, round(h * 0.018))
    for p in players_at(frame, fps):
        cx, cy = p.x * w, p.y * h
        color = HOME if p.team == "home" else AWAY
        d.ellipse([cx - radius, cy - radius, cx + radius, cy + radius], fill=color, outline=(0, 0, 0), width=2)
        d.text((cx, cy), str(p.number), fill=(255, 255, 255), font=font_small, anchor="mm")
    return img


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--fps", default="25", help="cadence, ex. 25, 50, 30000/1001")
    ap.add_argument("--seconds", type=float, default=60)
    ap.add_argument("--size", default="1280x720")
    ap.add_argument("--codec", choices=sorted(CODECS), default="h264")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()

    fps_frac = Fraction(args.fps)
    fps = float(fps_frac)
    w, h = (int(v) for v in args.size.lower().split("x"))
    n_frames = int(round(args.seconds * fps))
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)

    try:
        font_big = ImageFont.load_default(size=round(h * 0.07))
        font_small = ImageFont.load_default(size=round(h * 0.025))
    except TypeError:  # Pillow sans FreeType
        font_big = font_small = ImageFont.load_default()

    cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{w}x{h}",
        "-framerate", f"{fps_frac.numerator}/{fps_frac.denominator}", "-i", "-",
        *CODECS[args.codec],
        "-r", f"{fps_frac.numerator}/{fps_frac.denominator}",
        str(out),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    assert proc.stdin
    for f in range(n_frames):
        proc.stdin.write(render(f, fps, w, h, font_big, font_small).tobytes())
        if f % 250 == 0:
            print(f"  image {f}/{n_frames}", file=sys.stderr)
    proc.stdin.close()
    if proc.wait() != 0:
        sys.exit("échec ffmpeg")

    meta = {
        "generator": "olb-spike/tools/generate_test_video.py",
        "fps": fps,
        "fps_num": fps_frac.numerator,
        "fps_den": fps_frac.denominator,
        "frame_count": n_frames,
        "width": w,
        "height": h,
        "codec": args.codec,
    }
    out.with_suffix(".json").write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(f"OK : {out} ({n_frames} images, {fps:.3f} img/s, {args.codec})")


if __name__ == "__main__":
    main()
