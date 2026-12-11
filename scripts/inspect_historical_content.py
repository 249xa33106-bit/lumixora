from PIL import Image
import numpy as np

for name in ["media_1793507888764_73cedeba.png", "media_1793504341547_c5770f32.png"]:
    p = rf"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\{name}"
    im = Image.open(p)
    arr = np.array(im)
    corners = [arr[0,0], arr[0,-1], arr[-1,0], arr[-1,-1]]
    print(f"{name} corners: {corners}")
