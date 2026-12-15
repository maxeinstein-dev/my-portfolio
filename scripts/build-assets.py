"""Builds the responsive WebP assets served by the site from the Figma exports in assets-src/.

Run: python scripts/build-assets.py   (needs Pillow)

assets-src/ holds the full-size exports downloaded from Figma and the Magnific MP4s (not committed);
assets/img/ receives one WebP per width, used through srcset/<picture>.
"""
import shutil
import subprocess
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-src"
OUT = ROOT / "assets" / "img"
FRAMES = SRC / "frames"

PROJECTS = ["prumo", "stratega", "rende", "cuponomia", "dockyard"]


def save(img: Image.Image, name: str, quality: int = 80) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / name
    img.save(path, "WEBP", quality=quality, method=6)
    print(f"{path.relative_to(ROOT)}  {img.width}x{img.height}  {path.stat().st_size // 1024} KB")


def widths(src: Path, stem: str, sizes, quality=80, mode=None):
    img = Image.open(src)
    if mode:
        img = img.convert(mode)
    for w in sizes:
        w = min(w, img.width)
        h = round(img.height * w / img.width)
        save(img.resize((w, h), Image.LANCZOS), f"{stem}-{w}.webp", quality)


def poster(project: str, cell: int):
    # First frame of the Figma "Project Loop": shown before the MP4 loads and with reduced motion.
    first = FRAMES / f"{project}_00.png"
    if not first.exists():
        print(f"skip poster {project}: no frame")
        return
    save(Image.open(first).convert("RGB").resize((cell, cell), Image.LANCZOS), f"loop-{project}-poster-{cell}.webp", 80)


def video(project: str, size: int, crf: int):
    """Re-encode a Magnific loop (960 px) to a light H.264 MP4 for the given square size."""
    src = SRC / "video" / f"{project}.mp4"
    out = ROOT / "assets" / "video" / f"{project}-{size}.mp4"
    if not src.exists() or not shutil.which("ffmpeg"):
        print(f"skip video {project}-{size}: missing source or ffmpeg")
        return
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(src),
        "-vf", f"scale={size}:{size}:flags=lanczos", "-an",
        "-c:v", "libx264", "-preset", "veryslow", "-crf", str(crf), "-profile:v", "high",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(out),
    ], check=True)
    print(f"{out.relative_to(ROOT)}  {size}x{size}  {out.stat().st_size // 1024} KB")


def main():
    # Hero (Pixel City): sharp photo revealed by the pointer + dim mosaic base.
    widths(SRC / "hero/city-sharp.jpg", "city-sharp", [800, 1600], 78)
    widths(SRC / "hero/city-pixel.jpg", "city-pixel", [800, 1600], 70)

    # Device showcase: desk + laptop photo and the screen content.
    widths(SRC / "device/desk-laptop.png", "desk-laptop", [800, 1400, 2400], 76)
    # Screen background without text: the texts are HTML on top, so they follow the language.
    widths(SRC / "device/screen-bg.png", "laptop-screen-bg", [480, 900, 1764], 80)

    # Contact: Einstein head states and the icons that pop out of it.
    for state in ["closed", "ajar", "open"]:
        widths(SRC / f"head/{state}.png", f"head-{state}", [320, 675], 82, "RGBA")
    for icon in ["braces", "terminal", "bolt", "code", "git", "database", "lock", "bug"]:
        widths(SRC / f"head/i-{icon}.png", f"head-icon-{icon}", [160], 82, "RGBA")

    # Product pages: the Dockyard settings window (the Prumo prints are copied as they are, already WebP).
    widths(SRC / "dockyard/settings.png", "dockyard-settings", [480, 882], 82)

    # Project loops play the Magnific MP4s in assets/video/; only the posters are built here.
    for p in PROJECTS:
        poster(p, 440)
        video(p, 720, 27)  # desktop/tablet art (440 CSS px, ~1.6x density)
        video(p, 480, 28)  # mobile cards (240 CSS px at 2x)

if __name__ == "__main__":
    main()
