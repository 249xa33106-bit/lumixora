from PIL import Image
import numpy as np

for name in ["media_1793670359702_ea8da3da.png", "media_1793670560966_510ce826.png", "media_1793670552771_18203c10.png"]:
    p = rf"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\{name}"
    im = Image.open(p)
    arr = np.array(im)
    corners = [arr[0, 0], arr[0, -1], arr[-1, 0], arr[-1, -1]]
    print(f"--- {name} ---")
    print(f"Corners: {corners}")
    # Sample center
    h, w = arr.shape[:2]
    print(f"Center pixel: {arr[h//2, w//2]}")
