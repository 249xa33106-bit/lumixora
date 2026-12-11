from PIL import Image

for name in ["media_1793670359702_ea8da3da.png", "media_1793670560966_510ce826.png", "media_1793670552771_18203c10.png"]:
    p = rf"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\{name}"
    im = Image.open(p)
    w, h = im.size
    # crop thumbnail
    im.resize((128, int(h * 128 / w))).save(f"scripts/thumb_{name}")
    print(f"Generated thumb_{name}")
