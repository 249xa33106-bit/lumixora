from PIL import Image
import os

folder = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded"
for name in ["media_1793670560966_510ce826.png", "media_1793670559604_c7465dc2.png", "media_1793670552771_18203c10.png", "media_1793670359702_ea8da3da.png", "media_1793670315131_9f1f9878.png"]:
    p = os.path.join(folder, name)
    if os.path.exists(p):
        im = Image.open(p)
        print(f"{name}: size={im.size}, mode={im.mode}")
