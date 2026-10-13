#!/usr/bin/env python3
"""Trace the FETSA seal from fetsa-logo.jpg and derive the logo set in src/assets/logo/.

    python scripts/logo/build_logo.py

Produces fetsa-seal.svg (full colour), fetsa-seal-knockout.svg (white, for rust and dark
surfaces), fetsa-seal-mono.svg (one colour, rust-700), fetsa-mark.svg (gear and bulb on a
bone plate, the favicon source) and fetsa-lockup.svg / fetsa-lockup-knockout.svg
(seal plus the FETSA wordmark, horizontal).

The seal is traced, not redrawn (PRD, Logo usage). The source is a 640px JPEG, so the pixels
are upsampled 3x and split into four flat layers (rim, ribbon tails, rust, black) before
tracing; thin lettering is kept by thresholding brightness, which a JPEG stores at full
resolution, instead of colour, which it stores at half. The original vector, if one exists,
replaces all of this.

Needs: pip install vtracer numpy pillow fonttools brotli   (build tooling only; nothing
here is a project dependency and the output SVGs need none of it).
"""
import re
import sys
import tempfile
from pathlib import Path

import numpy as np
import vtracer
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / "fetsa-logo.jpg"
FONT = ROOT / "src" / "assets" / "fonts" / "archivo-latin-wght-normal.woff2"
OUT = ROOT / "src" / "assets" / "logo"

# Brand colours (tokens.css) and the two greys sampled from the source seal.
RUST, BONE, WHITE, BLACK = "#6B1D05", "#FAF7F5", "#FFFFFF", "#000000"
TAIL_GREY, RIM_GREY = "#7F655D", "#AA9087"
S = 3  # upsampling factor
GEAR_CENTRE = (960, 810)  # at 3x, measured from the source
GEAR_RADIUS = 372  # at 3x; the gear and its rim lie inside, the inner ring outside
FAVICON_RADIUS = 150  # at 1x; keeps the inner ring, gear and bulb, drops the lettering and outer ring


# ── masks ────────────────────────────────────────────────────────────────────────────────
def l8(mask):
    return Image.fromarray((mask * 255).astype(np.uint8), "L")


def opened(mask, n):
    return np.asarray(l8(mask).filter(ImageFilter.MinFilter(n)).filter(ImageFilter.MaxFilter(n))) > 0


def grow(mask, n):
    return np.asarray(l8(mask).filter(ImageFilter.MaxFilter(n))) > 0


def smooth_bool(mask, sigma):
    return np.asarray(l8(mask).filter(ImageFilter.GaussianBlur(sigma))) > 127


def smooth(a, sigma):
    image = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8), "L")
    return np.asarray(image.filter(ImageFilter.GaussianBlur(sigma))).astype(float) / 255


def build_masks():
    source = Image.open(SOURCE).convert("RGB")
    width, height = source.size
    big_image = source.resize((width * S, height * S), Image.BICUBIC)
    big = np.asarray(big_image).astype(float)
    luma = np.asarray(big_image.convert("L")).astype(float)
    sat = (big.max(2) - big.min(2)) / np.maximum(big.max(2), 1)
    yy, xx = np.mgrid[0 : height * S, 0 : width * S]
    gear_zone = ((xx - GEAR_CENTRE[0]) ** 2 + (yy - GEAR_CENTRE[1]) ** 2) < GEAR_RADIUS**2

    tail = opened((sat < 0.14) & (luma > 70) & (luma < 190), 11) & ~gear_zone  # neutral grey ribbon tails
    ink = (smooth(np.clip((255 - luma) / (255 - 45), 0, 1), 1.5) > 0.5) & ~tail
    core = (luma < 80) & (sat < 0.5)
    # Black exists in three places only: the bulb and the two ribbon folds.
    allowed = (
        ((xx > 820) & (xx < 1080) & (yy > 610) & (yy < 1000))
        | ((xx > 380) & (xx < 560) & (yy > 1470) & (yy < 1620))
        | ((xx > 1350) & (xx < 1510) & (yy > 1470) & (yy < 1620))
    )
    black = ink & grow(core, 7) & allowed
    rust = smooth_bool(ink & ~black, 2.6)
    black = smooth_bool(black, 1.8)
    tail = smooth_bool(tail, 2.0)
    rim = smooth_bool(grow(rust & gear_zone, 19) & ~rust & gear_zone & ~black, 2.4)  # the gear's light rim
    return {"rim": rim, "tail": tail, "rust": rust, "black": black}, (width * S, height * S)


# ── tracing ──────────────────────────────────────────────────────────────────────────────
def trace_layer(name, mask, workdir):
    png, svg = workdir / "layer.png", workdir / "layer.svg"
    Image.fromarray(np.where(mask, 0, 255).astype(np.uint8), "L").save(png)
    vtracer.convert_image_to_svg_py(
        str(png), str(svg), colormode="binary", mode="spline", filter_speckle=40 if name == "rim" else 10,
        corner_threshold=85, length_threshold=3.5 if name == "black" else 10.0,  # fine curves for the bulb threads, coarse elsewhere to keep the files small
         max_iterations=10, splice_threshold=45, path_precision=1,
    )
    text = svg.read_text()
    shapes = []
    for d, tx, ty in re.findall(r'<path d="([^"]+)"[^>]*transform="translate\(([-\d.]+),([-\d.]+)\)"', text):
        numbers = [float(n) for n in re.findall(r"-?\d+\.?\d*", d)]
        points = [((numbers[i] + float(tx)) / S, (numbers[i + 1] + float(ty)) / S) for i in range(0, len(numbers), 2)]
        xs, ys = [x for x, _ in points], [y for _, y in points]
        shapes.append({"d": points_to_path(d, points), "bounds": (min(xs), min(ys), max(xs), max(ys))})
    return shapes


def number(value):
    """Shortest text for a value at 0.1 precision: 12.3, -.5, 7."""
    text = f"{value:.1f}".rstrip("0").rstrip(".")
    text = re.sub(r"^(-?)0\.", r"\1.", text)
    return text if text not in ("", "-", "-0") else "0"


def points_to_path(template, points):
    """Rebuild a path from its commands (M, C, L, Z) with the transformed points.

    Points are snapped to 0.1 first, then written as relative offsets from the snapped previous
    point, so the shorter encoding reproduces the snapped shape exactly."""
    commands = re.findall(r"[MCLZ]", template)
    counts = {"M": 1, "L": 1, "C": 3}
    snapped = [(round(x * 10) / 10, round(y * 10) / 10) for x, y in points]
    out, i, current = [], 0, (0.0, 0.0)
    for command in commands:
        if command == "Z":
            out.append("z")
            continue
        chunk = snapped[i : i + counts[command]]
        i += counts[command]
        if command == "M":
            out.append("M")
            values = [chunk[0][0], chunk[0][1]]
        else:
            out.append(command.lower())
            values = [v for x, y in chunk for v in (x - current[0], y - current[1])]
        out.append(" ".join(number(v) for v in values))
        current = chunk[-1]
    return "".join(out).replace(" -", "-")


def extent_from(shape, centre):
    """How far the shape's bounding box reaches from `centre`, along either axis."""
    x0, y0, x1, y1 = shape["bounds"]
    return max(abs(x0 - centre[0]), abs(x1 - centre[0]), abs(y0 - centre[1]), abs(y1 - centre[1]))


# ── svg assembly ─────────────────────────────────────────────────────────────────────────
def layer_group(name, paths, fill, opacity=None):
    attrs = f'id="{name}" fill="{fill}"' + (f' fill-opacity="{opacity}"' if opacity else "")
    return f"<g {attrs}>" + "".join(f'<path d="{shape["d"]}"/>' for shape in paths) + "</g>"


def seal_groups(layers, palette):
    """palette: fill and optional opacity per layer."""
    return "".join(layer_group(n, layers[n], *palette[n]) for n in ("rim", "tail", "rust", "black") if layers[n])


FULL = {"rim": (RIM_GREY,), "tail": (TAIL_GREY,), "rust": (RUST,), "black": (BLACK,)}
KNOCKOUT = {"rim": (WHITE, 0.45), "tail": (WHITE, 0.45), "rust": (WHITE,), "black": (WHITE,)}
MONO = {"rim": (RUST, 0.45), "tail": (RUST, 0.45), "rust": (RUST,), "black": (RUST,)}


def svg(viewbox, body, title):
    x, y, w, h = viewbox
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x:.1f} {y:.1f} {w:.1f} {h:.1f}" role="img">'
        f"<title>{title}</title>{body}</svg>\n"
    )


def wordmark(text, cap_height, tracking_em=-0.01):
    """Outline `text` in Archivo 800; return (path, width) with the baseline at y=0, cap top at -cap_height."""
    font = instancer.instantiateVariableFont(TTFont(FONT), {"wght": 800})
    glyphs, cmap, units = font.getGlyphSet(), font.getBestCmap(), font["head"].unitsPerEm
    scale = cap_height / font["OS/2"].sCapHeight
    x, parts = 0.0, []
    for char in text:
        name = cmap[ord(char)]
        pen = SVGPathPen(glyphs, ntos=lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
        glyphs[name].draw(TransformPen(pen, (scale, 0, 0, -scale, x, 0)))
        parts.append(pen.getCommands())
        x += glyphs[name].width * scale + tracking_em * units * scale
    return " ".join(parts), x - tracking_em * units * scale


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    masks, _ = build_masks()
    with tempfile.TemporaryDirectory() as tmp:
        layers = {name: trace_layer(name, mask, Path(tmp)) for name, mask in masks.items()}

    bounds = [shape["bounds"] for paths in layers.values() for shape in paths]
    x0, y0 = min(b[0] for b in bounds), min(b[1] for b in bounds)
    x1, y1 = max(b[2] for b in bounds), max(b[3] for b in bounds)
    seal_box = (x0, y0, x1 - x0, y1 - y0)
    centre = (GEAR_CENTRE[0] / S, GEAR_CENTRE[1] / S)

    (OUT / "fetsa-seal.svg").write_text(svg(seal_box, seal_groups(layers, FULL), "FETSA seal"), encoding="utf-8", newline="\n")
    (OUT / "fetsa-seal-knockout.svg").write_text(svg(seal_box, seal_groups(layers, KNOCKOUT), "FETSA seal, white"), encoding="utf-8", newline="\n")
    (OUT / "fetsa-seal-mono.svg").write_text(svg(seal_box, seal_groups(layers, MONO), "FETSA seal, one colour"), encoding="utf-8", newline="\n")

    # Favicon mark: the inner ring, gear and bulb (no lettering), full colour on a bone plate.
    def keep(name, shape):
        x0, y0, x1, y1 = shape["bounds"]
        big = max(x1 - x0, y1 - y0) > 100  # the gear and the inner ring; single letters are smaller
        return extent_from(shape, centre) <= FAVICON_RADIUS and (name != "rust" or big)

    core = {n: [p for p in paths if keep(n, p)] for n, paths in layers.items()}
    core["tail"] = []
    pad = 0.12
    side = (FAVICON_RADIUS * 2) / (1 - 2 * pad)
    plate = (centre[0] - side / 2, centre[1] - side / 2, side, side)
    mark_body = (
        f'<rect x="{plate[0]:.1f}" y="{plate[1]:.1f}" width="{side:.1f}" height="{side:.1f}" rx="{side * 0.22:.1f}" fill="{BONE}"/>'
        + seal_groups(core, FULL)
    )
    (OUT / "fetsa-mark.svg").write_text(svg(plate, mark_body, "FETSA"), encoding="utf-8", newline="\n")

    # Horizontal lockup: seal, then FETSA set in Archivo 800 with its cap height at 36% of the seal.
    seal_h = seal_box[3]
    word_path, word_w = wordmark("FETSA", seal_h * 0.36)
    gap = seal_h * 0.2
    word_x = seal_box[0] + seal_box[2] + gap
    word_y = seal_box[1] + seal_h / 2 + seal_h * 0.36 / 2
    total_w = (word_x + word_w) - seal_box[0]
    box = (seal_box[0], seal_box[1], total_w, seal_h)
    word = lambda fill: f'<path transform="translate({word_x:.1f} {word_y:.1f})" fill="{fill}" d="{word_path}"/>'
    (OUT / "fetsa-lockup.svg").write_text(svg(box, seal_groups(layers, FULL) + word(RUST), "FETSA"), encoding="utf-8", newline="\n")
    (OUT / "fetsa-lockup-knockout.svg").write_text(svg(box, seal_groups(layers, KNOCKOUT) + word(WHITE), "FETSA"), encoding="utf-8", newline="\n")

    for path in sorted(OUT.glob("*.svg")):
        print(f"{path.name:<30}{path.stat().st_size / 1000:>7.1f}KB")


if __name__ == "__main__":
    sys.exit(main())
