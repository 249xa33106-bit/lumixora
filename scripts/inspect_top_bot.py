from PIL import Image
import numpy as np

for name in ["media_1793507888764_73cedeba.png", "media_1793504341547_c5770f32.png"]:
    p = rf"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\{name}"
    im = Image.open(p)
    arr = np.array(im)
    h, w = arr.shape[:2]
    # Check top half vs bottom half: where is the text and where is the emblem?
    # Top 350 rows
    top_half = im.crop((0, 0, w, 360))
    top_half.save(f"scripts/top_{name}")
    bot_half = im.crop((0, 350, w, h))
    bot_half.save(f"scripts/bot_{name}")
    print(f"Saved top and bot for {name}")
