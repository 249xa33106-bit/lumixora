from PIL import Image

p = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793504341547_c5770f32.png"
im = Image.open(p)

# Emblem is rows 50 to 320, center columns
im.crop((350, 40, 674, 330)).save("scripts/test_emblem_320.png")
im.crop((150, 330, 874, 430)).save("scripts/test_text_lumixora.png")
print("Saved test_emblem_320.png and test_text_lumixora.png")
