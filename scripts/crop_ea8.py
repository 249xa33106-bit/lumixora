from PIL import Image
import numpy as np

src = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793670359702_ea8da3da.png"
im = Image.open(src)
print("Size:", im.size)

# Let's crop left half vs right half to see where the emblem is
w, h = im.size
left = im.crop((0, 0, w//2, h))
right = im.crop((w//2, 0, w, h))

left.save("scripts/test_left.png")
right.save("scripts/test_right.png")
print("Saved left and right test crops")
