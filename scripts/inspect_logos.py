from PIL import Image
import numpy as np

files = [
    "public/lumixora_logo_icon.png",
    "public/favicon.png",
    "public/lumixora_brand_logo.png",
    "public/lumixora_logo_cleaned.png",
    "public/lumixora_logo.png"
]

for f in files:
    try:
        im = Image.open(f)
        print(f"{f}: size={im.size}, mode={im.mode}")
    except Exception as e:
        print(f"{f}: {e}")
