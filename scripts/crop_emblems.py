from PIL import Image
import numpy as np

for name in ["media_1793507888764_73cedeba.png", "media_1793504341547_c5770f32.png"]:
    p = rf"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\{name}"
    im = Image.open(p)
    arr = np.array(im)
    h, w = arr.shape[:2]
    print(f"--- {name} ({w}x{h}) ---")
    # Let's crop around the emblem (the book and graduation cap)
    # The emblem is usually in the top half or center
    # Let's crop the center 500x500
    cx, cy = w // 2, h // 2
    emblem_crop = im.crop((cx - 200, cy - 200, cx + 200, cy + 200))
    emblem_crop.save(f"scripts/emblem_{name}")
    print(f"Saved scripts/emblem_{name}")
