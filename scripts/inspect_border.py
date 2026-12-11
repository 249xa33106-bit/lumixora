import cv2
import numpy as np
from PIL import Image

src_path = r"C:\Users\moham\.gemini\antigravity\brain\2656b0ad-60b6-41c6-8341-0b4b35cdac5a\.user_uploaded\media_1793523805432_13477fb3.png"
img_pil = Image.open(src_path).convert("RGBA")
arr = np.array(img_pil)
rgb = arr[:, :, :3]

# Compute brightness / max channel
brightness = np.max(rgb, axis=2)

# Check the edges: where is border_max coming from?
print("Top edge max:", np.max(brightness[0, :]))
print("Bottom edge max:", np.max(brightness[-1, :]))
print("Left edge max:", np.max(brightness[:, 0]))
print("Right edge max:", np.max(brightness[:, -1]))

# Print values along perimeter
print("Perimeter histogram of brightness:")
for t in [0, 1, 2, 5, 10, 20, 50]:
    count = np.sum(brightness < t)
    print(f"Pixels < {t}: {count} / {1024*1024} ({count*100/(1024*1024):.1f}%)")
