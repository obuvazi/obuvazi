from pathlib import Path

from PIL import Image


SIZES = [
    (750, 1334),
    (1170, 2532),
    (1179, 2556),
    (1242, 2688),
    (1284, 2778),
    (1290, 2796),
]

source = Image.open("images/obuvazi-logo.jpg").convert("RGB")
output_dir = Path("images/splash")
output_dir.mkdir(parents=True, exist_ok=True)

for width, height in SIZES:
    side = int(width * 0.72)
    logo = source.resize((side, side), Image.Resampling.LANCZOS)
    splash = Image.new("RGB", (width, height), (12, 13, 15))
    splash.paste(logo, ((width - side) // 2, (height - side) // 2))
    splash.save(output_dir / f"obuvazi-{width}x{height}.png", optimize=True)
