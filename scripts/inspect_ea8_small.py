from PIL import Image

p = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793670359702_ea8da3da.png"
im = Image.open(p)
# Save as 320px width
w, h = im.size
im.resize((320, int(h * 320 / w))).save("scripts/ea8_small.png")
print("Saved scripts/ea8_small.png")
