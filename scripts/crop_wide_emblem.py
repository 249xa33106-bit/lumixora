from PIL import Image

p = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793504341547_c5770f32.png"
im = Image.open(p)
w, h = im.size

# Let's crop wider:
# The emblem is centered horizontally around w//2 = 512
# Let's crop X=[300, 724] (width 424), Y=[30, 330] (height 300)
crop1 = im.crop((300, 30, 724, 330))
crop1.save("scripts/wide_emblem.png")
print("Saved scripts/wide_emblem.png with size", crop1.size)
