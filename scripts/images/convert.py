#!/usr/bin/env python3
"""Convert the curated source photographs to the WebP ladder (PRD: Asset & Image Pipeline).

    npm run images                      # source folder defaults to ../FOSSA_WEB/images
    npm run images -- --source "D:/photos"
    FETSA_PHOTO_SOURCE=... npm run images

Reads scripts/images/manifest.json. For each photo it writes sm/md/lg WebP files plus a tiny
base64 blur placeholder, and a generated manifest.json beside them (slug, sizes, alt, focal
point) for the data layer to read. Photos with consent "cleared" go to
src/assets/images/photos/ (shipped); any other photo goes to .photo-staging/ (gitignored).

EXIF is not copied, so no GPS position or camera serial reaches the site. Quality steps down
until a file fits its size cap (250KB, hero 400KB) and the run fails if it cannot.
Needs Python 3 and Pillow. The size budget itself is enforced by scripts/check-images.mjs.
"""
import argparse
import base64
import io
import json
import os
import re
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = ROOT / "scripts" / "images" / "manifest.json"
OUT_SHIPPED = ROOT / "src" / "assets" / "images" / "photos"
OUT_STAGING = ROOT / ".photo-staging"
DEFAULT_SOURCE = ROOT.parent / "FOSSA_WEB" / "images"

LADDER = (("sm", 640, 78), ("md", 1280, 80), ("lg", 1920, 80))  # name, width px, start quality
BLUR_WIDTH, BLUR_QUALITY = 16, 40  # 16px is 1.4KB gzip lighter than 24px across the set
CAP_BYTES, HERO_CAP_BYTES = 250_000, 400_000
MIN_QUALITY, QUALITY_STEP = 60, 2
SLUG = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def fail(message):
    print(f"error: {message}", file=sys.stderr)
    sys.exit(1)


def load_manifest():
    data = json.loads(MANIFEST.read_text(encoding="utf-8"))
    seen = set()
    for photo in data["photos"]:
        name = photo.get("source", "?")
        for key in ("source", "slug", "class", "consent", "hero", "focal", "alt"):
            if key not in photo:
                fail(f"{name}: missing '{key}' in manifest")
        if not SLUG.match(photo["slug"]):
            fail(f"{name}: slug '{photo['slug']}' is not lowercase-hyphenated")
        if photo["slug"] in seen:
            fail(f"duplicate slug '{photo['slug']}'")
        seen.add(photo["slug"])
        if photo["class"] not in ("keep", "archive"):
            fail(f"{name}: class must be 'keep' or 'archive'")
        if photo["consent"] not in ("cleared", "pending"):
            fail(f"{name}: consent must be 'cleared' or 'pending'")
        if not photo["alt"].strip():
            fail(f"{name}: alt text is empty")
        fx, fy = photo["focal"]
        if not (0 <= fx <= 1 and 0 <= fy <= 1):
            fail(f"{name}: focal point must be two numbers between 0 and 1")
    if sum(1 for p in data["photos"] if p["hero"]) > 1:
        fail("more than one photo is flagged hero")
    return data


def encode(image, quality):
    buffer = io.BytesIO()
    image.save(buffer, "WEBP", quality=quality, method=6)  # no exif= argument: metadata is dropped
    return buffer.getvalue()


def fit_to_cap(image, start_quality, cap, label):
    quality = start_quality
    while True:
        data = encode(image, quality)
        if len(data) <= cap:
            return data, quality
        if quality - QUALITY_STEP < MIN_QUALITY:
            fail(f"{label}: {len(data)} bytes at quality {quality} still exceeds the {cap} byte cap")
        quality -= QUALITY_STEP


def convert_photo(photo, source_dir, out_dir):
    path = source_dir / photo["source"]
    if not path.is_file() or path.stat().st_size == 0:
        fail(f"{photo['source']}: not found or empty in {source_dir}")
    original_bytes = path.stat().st_size

    with Image.open(path) as opened:
        opened.draft("RGB", (1920, 1920))  # let the JPEG decoder skip full-size decoding
        image = ImageOps.exif_transpose(opened).convert("RGB")
    full_width, full_height = image.size

    cap = HERO_CAP_BYTES if photo["hero"] else CAP_BYTES
    variants = {}
    for name, width, quality in LADDER:
        width = min(width, full_width)
        height = round(full_height * width / full_width)
        resized = image.resize((width, height), Image.LANCZOS)
        label = f"{photo['slug']}-{name}"
        # The hero's cap applies to its largest rendition; smaller ones stay under the normal cap.
        variant_cap = cap if name == "lg" else CAP_BYTES
        data, used = fit_to_cap(resized, quality, variant_cap, label)
        filename = f"{label}.webp"
        (out_dir / filename).write_bytes(data)
        variants[name] = {"file": filename, "width": width, "height": height, "bytes": len(data), "quality": used}

    blur_height = max(1, round(full_height * BLUR_WIDTH / full_width))
    blur = encode(image.resize((BLUR_WIDTH, blur_height), Image.LANCZOS), BLUR_QUALITY)
    blur_uri = "data:image/webp;base64," + base64.b64encode(blur).decode("ascii")

    entry = {
        "slug": photo["slug"],
        "class": photo["class"],
        "hero": photo["hero"],
        "alt": photo["alt"],
        "focal": photo["focal"],
        "width": variants["lg"]["width"],
        "height": variants["lg"]["height"],
        "variants": variants,
        "blur": blur_uri,
    }
    return entry, original_bytes


def write_output(entries, out_dir):
    wanted = {"manifest.json", "runtime.json", "archive.json"}
    for entry in entries:
        wanted.update(v["file"] for v in entry["variants"].values())
    for stale in out_dir.glob("*.webp"):
        if stale.name not in wanted:
            stale.unlink()  # a photo removed from the manifest disappears from the output
    (out_dir / "manifest.json").write_text(
        json.dumps({"photos": entries}, indent=2) + "\n", encoding="utf-8", newline="\n"
    )
    # What the browser reads: no file names, byte sizes or quality (the file is `<slug>-<size>.webp`),
    # and the archive (Our Story) photos in their own file, so only that page downloads them.
    for name, wanted_class in (("runtime.json", "keep"), ("archive.json", "archive")):
        slim = [
            {
                "slug": e["slug"],
                "class": e["class"],
                "hero": e["hero"],
                "alt": e["alt"],
                "focal": e["focal"],
                "width": e["width"],
                "height": e["height"],
                "sizes": [[e["variants"][k]["width"], e["variants"][k]["height"]] for k in ("sm", "md", "lg")],
                "blur": e["blur"],
            }
            for e in entries
            if e["class"] == wanted_class
        ]
        (out_dir / name).write_text(
            json.dumps({"photos": slim}, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n"
        )


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--source", default=os.environ.get("FETSA_PHOTO_SOURCE", str(DEFAULT_SOURCE)))
    args = parser.parse_args()
    source_dir = Path(args.source)
    if not source_dir.is_dir():
        fail(f"source folder not found: {source_dir} (pass --source or set FETSA_PHOTO_SOURCE)")

    manifest = load_manifest()
    groups = {"cleared": [], "pending": []}
    totals = {"before": 0, "after": 0}

    print(f"{'photo':<46}{'original':>10}{'sm':>9}{'md':>9}{'lg':>9}   dest")
    for photo in manifest["photos"]:
        dest = OUT_SHIPPED if photo["consent"] == "cleared" else OUT_STAGING
        dest.mkdir(parents=True, exist_ok=True)
        entry, original_bytes = convert_photo(photo, source_dir, dest)
        groups[photo["consent"]].append(entry)
        shipped = sum(v["bytes"] for v in entry["variants"].values())
        totals["before"] += original_bytes
        totals["after"] += shipped
        sizes = entry["variants"]
        print(
            f"{photo['slug']:<46}{original_bytes / 1e6:>8.1f}MB"
            f"{sizes['sm']['bytes'] / 1e3:>7.0f}KB{sizes['md']['bytes'] / 1e3:>7.0f}KB{sizes['lg']['bytes'] / 1e3:>7.0f}KB"
            f"   {'ship' if photo['consent'] == 'cleared' else 'staging'}{'  (hero)' if photo['hero'] else ''}"
        )

    for consent, out_dir in (("cleared", OUT_SHIPPED), ("pending", OUT_STAGING)):
        if groups[consent] or out_dir.exists():
            out_dir.mkdir(parents=True, exist_ok=True)
            write_output(groups[consent], out_dir)

    count = len(manifest["photos"])
    print(
        f"\n{count} photos: {totals['before'] / 1e6:.0f}MB of originals -> {totals['after'] / 1e6:.2f}MB "
        f"of WebP ({100 * (1 - totals['after'] / totals['before']):.1f}% smaller). "
        f"{len(groups['cleared'])} shipped, {len(groups['pending'])} staged."
    )


if __name__ == "__main__":
    main()
