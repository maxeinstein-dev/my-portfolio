"""Builds the share images (Open Graph / Twitter, 1200x630) for every page, in the site's current look.

Run: python scripts/build-og-images.py
Renders scripts/og/template.html with headless Chrome (fonts from Google Fonts, so it needs the network) and writes
assets/og/<page>.jpg (JPEG keeps the city photo under 300 KB, which WhatsApp needs). New file names on purpose: LinkedIn and WhatsApp cache a preview by image URL.
"""
import json
import shutil
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import quote

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "og"
TEMPLATE = (ROOT / "scripts" / "og" / "template.html").as_uri()
IMG = (ROOT / "assets" / "img").as_uri()
CHROME = next(
    (p for p in [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        shutil.which("google-chrome") or "", shutil.which("chromium") or "",
    ] if p and Path(p).exists()),
    None,
)

PAGES = {
    "home": {
        "eyebrow": "Software · Architecture · AI-driven development",
        "title": "Solid code, from *domain* to interface.",
        "stats": [["23,000+", "automated tests written"], ["4", "languages in production"], ["18", "open-source PRs merged"]],
        "city": f"{IMG}/city-sharp-1600.webp",
        "url": "maxsueleinstein.dev",
    },
    "sgw": {
        "eyebrow": "Case · SGW · AlfamaWeb",
        "title": "One CMS, *five* websites and a contract that never breaks.",
        "stats": [["708", "pull requests merged"], ["13,000+", "automated tests"], ["132", "architecture guards"]],
        "city": f"{IMG}/city-sharp-1600.webp",
        "url": "maxsueleinstein.dev/sgw",
    },
}
for slug in ["prumo", "stratega", "rende", "cuponomia", "dockyard"]:
    p = json.loads((ROOT / "content" / "products" / f"{slug}.json").read_text(encoding="utf-8"))
    PAGES[slug] = {
        "eyebrow": p["status"]["en"],
        "name": p["name"],
        "title": p["title"]["en"],
        "chips": p["chips"][:5],  # one line of chips
        "art": f"{IMG}/loop-{slug}-poster-440.webp",
        "fig": f"FIG. {p['num'][2:]} — {p['name'].upper()}",
        "url": f"maxsueleinstein.dev/{slug}",
    }


def main():
    if not CHROME:
        raise SystemExit("Chrome or Edge not found")
    OUT.mkdir(parents=True, exist_ok=True)
    for page, data in PAGES.items():
        out = OUT / f"{page}.jpg"
        with tempfile.TemporaryDirectory() as tmp:
            shot = Path(tmp) / "shot.png"
            subprocess.run([
                CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                "--allow-file-access-from-files", f"--user-data-dir={tmp}", "--window-size=1200,630",
                "--virtual-time-budget=10000", f"--screenshot={shot}", f"{TEMPLATE}#{quote(json.dumps(data))}",
            ], check=True, capture_output=True, timeout=120)
            Image.open(shot).convert("RGB").save(out, "JPEG", quality=86, optimize=True, progressive=True)
        print(f"{out.relative_to(ROOT)}  {out.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
