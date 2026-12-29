"""Builds demo/marketplace from the MarketPlace repo, with sample data in place of the API.

Run: python3 tools/build_marketplace_demo.py <path to the MarketPlace repo>
Needs Pillow. The prices are made up.
"""
import json
import random
import shutil
import sys
from pathlib import Path

from PIL import Image

source = Path(sys.argv[1]) / "Front-End"
target = Path(__file__).parent.parent / "demo" / "marketplace"

# Folder in MainPage/img -> category id and price range in JOD
folders = {
    "fruit": (1, 0.4, 3), "poultry": (2, 2, 7), "bakery": (3, 0.5, 2), "milk": (4, 0.3, 3),
    "deli": (5, 0.8, 4), "snaks&choclate": (6, 0.25, 2), "disposabels": (7, 0.5, 4),
    "frozen food": (8, 1, 5), "tea&coffe": (9, 1, 7), "drinks": (10, 0.25, 2),
    "clean": (11, 0.9, 6), "cooking": (12, 0.8, 5),
}
per_category = 6
extensions = {".webp", ".jpg", ".jpeg", ".png"}


def small(path, out, size):
    image = Image.open(path).convert("RGBA")
    image.thumbnail((size, size))
    white = Image.new("RGBA", image.size, "white")
    white.alpha_composite(image)
    white.convert("RGB").save(out, quality=78)


if target.exists():
    shutil.rmtree(target)
(target / "MainPage" / "Image").mkdir(parents=True)

random.seed(4)
products = []
for folder, (category, low, high) in folders.items():
    files = sorted(p for p in (source / "MainPage/img" / folder).iterdir() if p.suffix.lower() in extensions)
    for path in files[:per_category]:
        number = len(products) + 1
        small(path, target / "MainPage/Image" / f"p{number}.webp", 360)
        products.append({
            "id": number,
            "name": path.stem.strip(),
            "price": round(random.uniform(low, high) * 20) / 20,
            "fileName": f"p{number}.webp",
            "category_Id": category,
        })

# The pages, with the demo script loaded before the app's own script
for path in source.rglob("*"):
    if path.suffix not in {".html", ".css", ".js"}:
        continue
    out = target / path.relative_to(source)
    out.parent.mkdir(parents=True, exist_ok=True)
    text = path.read_text(encoding="utf-8-sig")
    if path.suffix == ".html":
        root = "../" * (len(path.relative_to(source).parts) - 1)
        text = text.replace("</title>", f'</title>\n    <meta name="robots" content="noindex">\n    <script src="{root}demo.js"></script>', 1)
    out.write_text(text, encoding="utf-8")

# Category pictures. Transparent ones keep their format.
shutil.copytree(source / "MainPage/img/menu", target / "MainPage/img/menu")
(target / "MainPage/img/deli").mkdir()
for path in (source / "MainPage/img/deli").glob("*روست حبش اقتصادي*"):
    image = Image.open(path).convert("RGBA")
    image.thumbnail((200, 200))
    image.save(target / "MainPage/img/deli" / path.name)

script = (Path(__file__).parent / "marketplace-demo.js").read_text(encoding="utf-8")
(target / "demo.js").write_text(script.replace("__PRODUCTS__", json.dumps(products, ensure_ascii=False)), encoding="utf-8")
print(len(products), "products,", sum(p.stat().st_size for p in target.rglob("*") if p.is_file()) // 1024, "KB")
