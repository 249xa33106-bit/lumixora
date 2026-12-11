from PIL import Image

for name in ["media_1793507888764_73cedeba.png", "media_1793504341547_c5770f32.png", "media_1793444294226_f1312daa.png"]:
    p = rf"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\{name}"
    try:
        im = Image.open(p)
        print(f"{name}: size={im.size}, mode={im.mode}")
    except Exception as e:
        print(f"{name}: {e}")
