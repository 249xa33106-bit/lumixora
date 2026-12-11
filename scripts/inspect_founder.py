import os
from PIL import Image
import numpy as np

src_path = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793523805432_13477fb3.png"
img = Image.open(src_path).convert("RGBA")
w, h = img.size
print(f"Original size: {w}x{h}")

# The user image is 1024x1024 (or similar square).
# Inside, there is a circular ring with the founder portrait, and his head pokes slightly out at the top of the ring, but outside the ring and head everything is pitch black (RGB near 0,0,0).
# Let's inspect pixel values outside.
data = np.array(img)
r, g, b, a = data[:, :, 0], data[:, :, 1], data[:, :, 2], data[:, :, 3]

# Check corners:
print("Corner [0,0]:", data[0, 0])
print("Corner [0,w-1]:", data[0, w-1])
print("Corner [h-1,0]:", data[h-1, 0])
print("Corner [h-1,w-1]:", data[h-1, w-1])

# Flood fill / connected component from corners for pitch-black background:
# Since background is completely black (or very close to 0), let's find the threshold.
# Let's measure maximum brightness of pixels at the outer border (margin 10px):
border_mask = np.zeros((h, w), dtype=bool)
border_mask[0:15, :] = True
border_mask[-15:, :] = True
border_mask[:, 0:15] = True
border_mask[:, -15:] = True

border_max = np.max(data[border_mask, :3])
print(f"Max RGB in 15px border: {border_max}")
