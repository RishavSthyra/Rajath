"""Export the supplied PDF artwork, unchanged, for web and favicon use."""
from pathlib import Path
import pymupdf

root = Path(__file__).resolve().parents[1]
output = root / "public" / "assets" / "brand"
output.mkdir(parents=True, exist_ok=True)
document = pymupdf.open(r"C:\Users\HP\Downloads\RC logo.pdf")
page = document[0]
# PDF-space crop boxes preserve the source logo, including its white background.
page.get_pixmap(matrix=pymupdf.Matrix(2, 2), clip=pymupdf.Rect(170, 125, 775, 790)).save(output / "rajath-logo.png")
icon_box = pymupdf.Rect(165, 110, 775, 720)
for size, name in [(512, "rajath-symbol.png"), (180, "apple-touch-icon.png"), (48, "favicon.png")]:
    page.get_pixmap(matrix=pymupdf.Matrix(size / 610, size / 610), clip=icon_box).save(output / name)
print("Exported Rajath logo, symbol, favicon and Apple touch icon from supplied PDF.")
